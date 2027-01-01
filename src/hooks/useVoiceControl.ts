import { useCallback, useEffect, useRef, useState } from 'react';
import type { VoiceStatus } from '../types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

export type ParsedVoiceCommand =
  | { type: 'next'; label: string }
  | { type: 'prev'; label: string }
  | { type: 'goto'; slide: number; label: string }
  | { type: 'start_listening'; label: string }
  | { type: 'stop_listening'; label: string };

const WORD_TO_NUM: Record<string, number> = {
  one: 1,
  first: 1,
  two: 2,
  second: 2,
  three: 3,
  third: 3,
  four: 4,
  fourth: 4,
  five: 5,
  fifth: 5,
  six: 6,
  sixth: 6,
  seven: 7,
  seventh: 7,
  eight: 8,
  eighth: 8,
  nine: 9,
  ninth: 9,
  ten: 10,
  tenth: 10,
  '1': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
};

function parseVoiceCommand(raw: string): ParsedVoiceCommand | null {
  const text = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return null;

  // Mic control commands
  if (/\bstop listening\b/.test(text)) {
    return { type: 'stop_listening', label: 'STOP LISTENING' };
  }
  if (/\bstart listening\b/.test(text)) {
    return { type: 'start_listening', label: 'START LISTENING' };
  }

  // First / Last slide
  if (/\bfirst slide\b/.test(text)) {
    return { type: 'goto', slide: 1, label: 'FIRST SLIDE' };
  }
  if (/\blast slide\b/.test(text)) {
    return { type: 'goto', slide: 10, label: 'LAST SLIDE' };
  }

  // Specific slide: "go to slide five", "slide 5", etc.
  const gotoMatch = text.match(
    /\b(?:go to |jump to |open )?slide (one|two|three|four|five|six|seven|eight|nine|ten|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|10|[1-9])\b/
  );
  if (gotoMatch) {
    const num = WORD_TO_NUM[gotoMatch[1]];
    if (num >= 1 && num <= 10) {
      return { type: 'goto', slide: num, label: `SLIDE ${String(num).padStart(2, '0')}` };
    }
  }

  // Previous slide
  if (
    /\b(previous slide|previous|go back|move back|back)\b/.test(text)
  ) {
    return { type: 'prev', label: 'PREVIOUS SLIDE' };
  }

  // Next slide
  if (
    /\b(next slide|next|go forward|move forward|continue|proceed)\b/.test(text)
  ) {
    return { type: 'next', label: 'NEXT SLIDE' };
  }

  return null;
}

interface UseVoiceControlOptions {
  enabled: boolean;
  onNext: () => void;
  onPrev: () => void;
  onGoTo: (slideOneBased: number) => void;
  onDisableSelf: () => void;
  onCommandDetected: (label: string) => void;
}

export function useVoiceControl({
  enabled,
  onNext,
  onPrev,
  onGoTo,
  onDisableSelf,
  onCommandDetected,
}: UseVoiceControlOptions) {
  const isSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const [status, setStatus] = useState<VoiceStatus>(
    isSupported ? 'disabled' : 'unavailable'
  );
  const [lastCommand, setLastCommand] = useState<string>('');
  const [lastTranscript, setLastTranscript] = useState<string>('');

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const enabledRef = useRef(enabled);
  const lastFiredAtRef = useRef(0);
  const lastFiredSignatureRef = useRef('');
  const processedResultIdsRef = useRef<Set<string>>(new Set());
  const detectedTimerRef = useRef<number | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const deniedRef = useRef(false);

  const callbacksRef = useRef({ onNext, onPrev, onGoTo, onDisableSelf, onCommandDetected });
  callbacksRef.current = { onNext, onPrev, onGoTo, onDisableSelf, onCommandDetected };
  enabledRef.current = enabled;

  const clearTimers = useCallback(() => {
    if (detectedTimerRef.current) {
      window.clearTimeout(detectedTimerRef.current);
      detectedTimerRef.current = null;
    }
    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  const stopRecognition = useCallback(() => {
    clearTimers();
    const rec = recognitionRef.current;
    if (rec) {
      rec.onstart = null;
      rec.onend = null;
      rec.onerror = null;
      rec.onresult = null;
      try {
        rec.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    processedResultIdsRef.current.clear();
  }, [clearTimers]);

  useEffect(() => {
    if (!isSupported) {
      setStatus('unavailable');
      return;
    }

    if (!enabled) {
      deniedRef.current = false;
      stopRecognition();
      setStatus('disabled');
      return;
    }

    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      setStatus('unavailable');
      return;
    }

    let cancelled = false;
    deniedRef.current = false;
    setStatus('permission_required');

    const startInstance = () => {
      if (cancelled || !enabledRef.current || deniedRef.current) return;

      const rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.maxAlternatives = 2;

      rec.onstart = () => {
        if (!cancelled && enabledRef.current) {
          setStatus('listening');
        }
      };

      rec.onresult = (event) => {
        if (cancelled || !enabledRef.current) return;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0]?.transcript?.trim() ?? '';
          if (!transcript) continue;

          setLastTranscript(transcript);

          const cmd = parseVoiceCommand(transcript);
          if (!cmd) continue;

          // Build a result-level signature so interim + final for the same speech index fire only once
          const indexKey = `${i}:${cmd.type}:${cmd.type === 'goto' ? cmd.slide : ''}`;
          if (processedResultIdsRef.current.has(indexKey)) continue;

          const now = Date.now();
          const sig = `${cmd.type}:${cmd.type === 'goto' ? cmd.slide : ''}`;
          const cooldown = sig === lastFiredSignatureRef.current ? 1150 : 520;
          if (now - lastFiredAtRef.current < cooldown) continue;

          processedResultIdsRef.current.add(indexKey);
          lastFiredAtRef.current = now;
          lastFiredSignatureRef.current = sig;

          setLastCommand(cmd.label);
          setStatus('detected');
          callbacksRef.current.onCommandDetected(cmd.label);

          if (cmd.type === 'next') callbacksRef.current.onNext();
          else if (cmd.type === 'prev') callbacksRef.current.onPrev();
          else if (cmd.type === 'goto') callbacksRef.current.onGoTo(cmd.slide);
          else if (cmd.type === 'stop_listening') callbacksRef.current.onDisableSelf();

          if (detectedTimerRef.current) window.clearTimeout(detectedTimerRef.current);
          detectedTimerRef.current = window.setTimeout(() => {
            if (!cancelled && enabledRef.current && !deniedRef.current) {
              setStatus('listening');
            }
          }, 950);
          break;
        }
      };

      rec.onerror = (event) => {
        if (cancelled) return;
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          deniedRef.current = true;
          setStatus('denied');
        } else if (event.error === 'audio-capture') {
          deniedRef.current = true;
          setStatus('unavailable');
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          // Transient network/recognition error: allow gentle restart in onend
        }
      };

      rec.onend = () => {
        processedResultIdsRef.current.clear();
        if (!cancelled && enabledRef.current && !deniedRef.current) {
          restartTimerRef.current = window.setTimeout(() => {
            if (!cancelled && enabledRef.current && !deniedRef.current) {
              startInstance();
            }
          }, 260);
        }
      };

      recognitionRef.current = rec;
      try {
        rec.start();
      } catch {
        // Browser may throw if called rapidly while stopping; retry briefly
        restartTimerRef.current = window.setTimeout(() => {
          if (!cancelled && enabledRef.current && !deniedRef.current) {
            startInstance();
          }
        }, 450);
      }
    };

    startInstance();

    return () => {
      cancelled = true;
      stopRecognition();
    };
  }, [enabled, isSupported, stopRecognition]);

  return {
    isSupported,
    status,
    lastCommand,
    lastTranscript,
  };
}
