import { useCallback, useEffect, useRef, useState } from 'react';
import type { SoundStatus } from '../types';

interface UseClapDetectorOptions {
  enabled: boolean;
  sensitivity: number; // 0.1 (least sensitive) to 1.0 (most sensitive)
  suppressUntilRef: React.MutableRefObject<number>;
  testMode: boolean;
  onSingleClap: () => void;
  onDoubleClap: () => void;
}

export function useClapDetector({
  enabled,
  sensitivity,
  suppressUntilRef,
  testMode,
  onSingleClap,
  onDoubleClap,
}: UseClapDetectorOptions) {
  const isSupported =
    typeof window !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
    Boolean(window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);

  const [status, setStatus] = useState<SoundStatus>(
    isSupported ? 'disabled' : 'unavailable'
  );
  const [peakLevel, setPeakLevel] = useState(0);
  const [waveform, setWaveform] = useState<number[]>(() => new Array(32).fill(0));
  const [lastTrigger, setLastTrigger] = useState<'none' | 'single' | 'double'>('none');
  const [testDetected, setTestDetected] = useState(false);

  const sensitivityRef = useRef(sensitivity);
  const testModeRef = useRef(testMode);
  const callbacksRef = useRef({ onSingleClap, onDoubleClap });
  sensitivityRef.current = sensitivity;
  testModeRef.current = testMode;
  callbacksRef.current = { onSingleClap, onDoubleClap };

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingClapTimerRef = useRef<number | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  const cleanup = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (pendingClapTimerRef.current !== null) {
      window.clearTimeout(pendingClapTimerRef.current);
      pendingClapTimerRef.current = null;
    }
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
      statusTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setPeakLevel(0);
    setWaveform(new Array(32).fill(0));
  }, []);

  useEffect(() => {
    if (!isSupported) {
      setStatus('unavailable');
      return;
    }

    if (!enabled && !testMode) {
      cleanup();
      setStatus('disabled');
      setTestDetected(false);
      return;
    }

    let cancelled = false;
    setStatus('permission_required');

    const startAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.2;
        source.connect(analyser);

        streamRef.current = stream;
        ctxRef.current = ctx;

        const timeData = new Float32Array(analyser.fftSize);
        const freqData = new Uint8Array(analyser.frequencyBinCount);

        let noiseFloor = 0.015;
        let lastPeakAt = 0;
        let lastCommandAt = 0;
        let clapCount = 0;
        let prevRms = 0;
        let lastUiPush = 0;

        // Timing parameters for crisp clap vs double-clap discrimination
        const PEAK_LOCKOUT_MS = 155; // avoids echo/decay of same clap
        const DOUBLE_CLAP_WINDOW_MS = 460; // wait window to distinguish 1 vs 2 claps
        const COMMAND_COOLDOWN_MS = 650; // avoids accidental cascade

        setStatus('listening');

        const tick = (now: number) => {
          if (cancelled) return;
          analyser.getFloatTimeDomainData(timeData);
          analyser.getByteFrequencyData(freqData);

          let sumSq = 0;
          let peak = 0;
          for (let i = 0; i < timeData.length; i++) {
            const abs = Math.abs(timeData[i]);
            if (abs > peak) peak = abs;
            sumSq += abs * abs;
          }
          const rms = Math.sqrt(sumSq / timeData.length);

          // Adaptive ambient noise floor (slow upward, smooth downward)
          if (rms < noiseFloor * 2.2) {
            noiseFloor = noiseFloor * 0.96 + Math.max(0.008, rms) * 0.04;
          } else {
            noiseFloor = noiseFloor * 0.995 + rms * 0.005;
          }

          // Spectral ratio: claps carry rich mid-high transient energy compared to low rumble/hum
          let midHighEnergy = 0;
          const startBin = 18;
          const endBin = Math.min(220, freqData.length);
          for (let b = startBin; b < endBin; b++) {
            midHighEnergy += freqData[b];
          }
          const avgMidHigh = midHighEnergy / Math.max(1, endBin - startBin);

          // Push compact UI telemetry ~20fps so React renders stay ultra smooth
          if (now - lastUiPush > 48) {
            lastUiPush = now;
            setPeakLevel(Math.min(1, peak * 1.45));
            const bars = 32;
            const step = Math.floor(timeData.length / bars);
            const nextWave: number[] = [];
            for (let b = 0; b < bars; b++) {
              let barMax = 0;
              const start = b * step;
              for (let j = start; j < start + step; j++) {
                const a = Math.abs(timeData[j]);
                if (a > barMax) barMax = a;
              }
              nextWave.push(Math.min(1, barMax * 2.1));
            }
            setWaveform(nextWave);
          }

          // Compute clap threshold from sensitivity slider (higher sensitivity => lower threshold)
          const sens = sensitivityRef.current; // 0.1..1.0
          const peakThreshold = 0.62 - sens * 0.44; // ranges ~0.58 down to ~0.18
          const crestFactor = peak / Math.max(rms, 0.008);
          const suddenRise = rms > prevRms * 1.65 || peak > prevRms * 4.5;
          const aboveFloor = peak > Math.max(peakThreshold, noiseFloor * 4.2);
          const isSharpTransient = crestFactor >= 2.25 && avgMidHigh >= 18;

          const wallNow = Date.now();
          const inSuppression = wallNow < suppressUntilRef.current;

          if (
            peak > 0.08 &&
            aboveFloor &&
            suddenRise &&
            isSharpTransient &&
            wallNow - lastPeakAt > PEAK_LOCKOUT_MS
          ) {
            lastPeakAt = wallNow;

            if (testModeRef.current) {
              setTestDetected(true);
              setStatus('clap_detected');
              if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
              statusTimerRef.current = window.setTimeout(() => {
                if (!cancelled) {
                  setTestDetected(false);
                  setStatus('listening');
                }
              }, 700);
            } else if (!inSuppression && wallNow - lastCommandAt > COMMAND_COOLDOWN_MS) {
              clapCount += 1;
              if (clapCount === 1) {
                if (pendingClapTimerRef.current) window.clearTimeout(pendingClapTimerRef.current);
                pendingClapTimerRef.current = window.setTimeout(() => {
                  if (cancelled) return;
                  if (clapCount === 1) {
                    lastCommandAt = Date.now();
                    setLastTrigger('single');
                    setStatus('clap_detected');
                    callbacksRef.current.onSingleClap();
                    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
                    statusTimerRef.current = window.setTimeout(() => {
                      if (!cancelled) setStatus('listening');
                    }, 820);
                  }
                  clapCount = 0;
                  pendingClapTimerRef.current = null;
                }, DOUBLE_CLAP_WINDOW_MS);
              } else if (clapCount >= 2) {
                if (pendingClapTimerRef.current) {
                  window.clearTimeout(pendingClapTimerRef.current);
                  pendingClapTimerRef.current = null;
                }
                clapCount = 0;
                lastCommandAt = Date.now();
                setLastTrigger('double');
                setStatus('clap_detected');
                callbacksRef.current.onDoubleClap();
                if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
                statusTimerRef.current = window.setTimeout(() => {
                  if (!cancelled) setStatus('listening');
                }, 820);
              }
            }
          }

          prevRms = rms * 0.72 + prevRms * 0.28;
          rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setStatus('denied');
        } else {
          setStatus('unavailable');
        }
      }
    };

    startAudio();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [enabled, testMode, isSupported, cleanup, suppressUntilRef]);

  return {
    isSupported,
    status,
    peakLevel,
    waveform,
    lastTrigger,
    testDetected,
  };
}
