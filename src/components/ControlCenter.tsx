import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Mic,
  MicOff,
  AudioLines,
  SlidersHorizontal,
  X,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import type { ControlMode, SoundStatus, VoiceStatus } from '../types';

interface ControlCenterProps {
  currentIndex: number;
  totalSlides: number;
  isFullscreen: boolean;
  panelOpen: boolean;
  onTogglePanel: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenOverview: () => void;
  onToggleFullscreen: () => void;
  // Control mode & sensor states
  controlMode: ControlMode;
  onSetControlMode: (mode: ControlMode) => void;
  voiceEnabled: boolean;
  soundEnabled: boolean;
  onToggleVoice: () => void;
  onToggleSound: () => void;
  voiceStatus: VoiceStatus;
  voiceSupported: boolean;
  lastVoiceCommand: string;
  soundStatus: SoundStatus;
  soundSupported: boolean;
  sensitivity: number;
  onSensitivityChange: (value: number) => void;
  waveform: number[];
  peakLevel: number;
  testMicActive: boolean;
  onToggleTestMic: () => void;
  testDetected: boolean;
}

const VOICE_LABEL: Record<VoiceStatus, { text: string; color: string }> = {
  disabled: { text: 'Disabled', color: 'text-slate-400' },
  permission_required: { text: 'Permission required', color: 'text-amber-300' },
  listening: { text: 'Listening', color: 'text-emerald-300' },
  detected: { text: 'Command detected', color: 'text-cyan-200' },
  unavailable: { text: 'Recognition unavailable', color: 'text-rose-300' },
  denied: { text: 'Permission denied', color: 'text-rose-300' },
};

const SOUND_LABEL: Record<SoundStatus, { text: string; color: string }> = {
  disabled: { text: 'Disabled', color: 'text-slate-400' },
  permission_required: { text: 'Permission required', color: 'text-amber-300' },
  listening: { text: 'Monitoring', color: 'text-emerald-300' },
  clap_detected: { text: 'Signal detected', color: 'text-cyan-200' },
  unavailable: { text: 'Mic unavailable', color: 'text-rose-300' },
  denied: { text: 'Permission denied', color: 'text-rose-300' },
};

const MODE_LABELS: { id: ControlMode; short: string }[] = [
  { id: 'keyboard', short: 'Keys' },
  { id: 'voice', short: 'Voice' },
  { id: 'sound', short: 'Clap' },
  { id: 'both', short: 'Both' },
];

export function ControlCenter({
  currentIndex,
  totalSlides,
  isFullscreen,
  panelOpen,
  onTogglePanel,
  onPrev,
  onNext,
  onOpenOverview,
  onToggleFullscreen,
  controlMode,
  onSetControlMode,
  voiceEnabled,
  soundEnabled,
  onToggleVoice,
  onToggleSound,
  voiceStatus,
  voiceSupported,
  lastVoiceCommand,
  soundStatus,
  soundSupported,
  sensitivity,
  onSensitivityChange,
  waveform,
  peakLevel,
  testMicActive,
  onToggleTestMic,
  testDetected,
}: ControlCenterProps) {
  const voiceMeta = VOICE_LABEL[voiceStatus];
  const soundMeta = SOUND_LABEL[soundStatus];
  const isVoiceActive = voiceStatus === 'listening' || voiceStatus === 'detected';
  const isSoundActive = soundStatus === 'listening' || soundStatus === 'clap_detected';

  return (
    <>
      {/* Expandable Futuristic Voice + Sound Control Center Drawer */}
      <AnimatePresence>
        {panelOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-20 right-4 md:right-6 z-40 w-[330px] max-w-[calc(100vw-2rem)] rounded-2xl glass-panel-strong border border-cyan-400/25 p-4 text-left shadow-2xl"
          >
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-700/50">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.24em] text-cyan-300 uppercase">
                  Control Center
                </p>
                <h3 className="font-heading font-semibold text-sm text-white">
                  Voice &amp; Sound Sensor
                </h3>
              </div>
              <button
                type="button"
                onClick={onTogglePanel}
                aria-label="Close control panel"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation mode pills */}
            <div className="mb-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                  Mode
                </span>
                <span className="font-mono text-[10px] text-cyan-300 uppercase">
                  {controlMode === 'both' ? 'Voice + Sound' : controlMode}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 bg-slate-950/60 p-1 rounded-xl border border-slate-800/80">
                {MODE_LABELS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSetControlMode(m.id)}
                    className={`rounded-lg py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                      controlMode === m.id
                        ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/40'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {m.short}
                  </button>
                ))}
              </div>
            </div>

            {/* Voice Control Module */}
            <div className="rounded-xl bg-slate-900/55 border border-slate-700/50 p-3 mb-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`relative p-2 rounded-lg border ${
                      isVoiceActive
                        ? 'bg-cyan-400/20 border-cyan-300/40 text-cyan-200'
                        : 'bg-slate-800/70 border-slate-700/60 text-slate-400'
                    }`}
                  >
                    {voiceEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                    {isVoiceActive && (
                      <span className="absolute inset-0 rounded-lg border border-cyan-300/60 animate-pulse-ring pointer-events-none" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Voice Control</p>
                    <p className={`font-mono text-[10px] ${voiceMeta.color}`}>
                      {voiceMeta.text}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleVoice}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono font-semibold tracking-wider transition-all cursor-pointer border ${
                    voiceEnabled
                      ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                      : 'bg-slate-800/80 border-slate-600/60 text-slate-300 hover:border-cyan-400/40'
                  }`}
                >
                  {voiceEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              {!voiceSupported && (
                <p className="mt-2 text-[10.5px] text-amber-300/90 leading-snug">
                  Web Speech API isn&apos;t supported in this browser. Try Chrome or Edge, or use Keyboard/Clap control.
                </p>
              )}
              {voiceStatus === 'denied' && (
                <p className="mt-2 text-[10.5px] text-rose-300/90 leading-snug">
                  Microphone access denied. Enable mic permissions in your browser bar to use voice commands.
                </p>
              )}
              {voiceEnabled && voiceSupported && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {['"Next"', '"Back"', '"Slide 5"', '"Last slide"'].map((cmd) => (
                    <span
                      key={cmd}
                      className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-slate-950/70 border border-slate-700/60 text-slate-300"
                    >
                      {cmd}
                    </span>
                  ))}
                  {lastVoiceCommand && (
                    <span className="w-full mt-1 font-mono text-[9.5px] text-cyan-300 truncate">
                      Last: {lastVoiceCommand}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Sound / Clap Sensor Module */}
            <div className="rounded-xl bg-slate-900/55 border border-slate-700/50 p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`relative p-2 rounded-lg border ${
                      isSoundActive
                        ? 'bg-sky-400/20 border-sky-300/40 text-sky-200'
                        : 'bg-slate-800/70 border-slate-700/60 text-slate-400'
                    }`}
                  >
                    <AudioLines className="w-4 h-4" />
                    {testDetected && (
                      <span className="absolute inset-0 rounded-lg border border-cyan-300 animate-pulse-ring pointer-events-none" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Sound Sensor</p>
                    <p className={`font-mono text-[10px] ${soundMeta.color}`}>
                      {soundMeta.text} · 1× Next / 2× Prev
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className={`px-3 py-1 rounded-full text-[10px] font-mono font-semibold tracking-wider transition-all cursor-pointer border ${
                    soundEnabled
                      ? 'bg-cyan-400/20 border-cyan-300/60 text-cyan-100'
                      : 'bg-slate-800/80 border-slate-600/60 text-slate-300 hover:border-cyan-400/40'
                  }`}
                >
                  {soundEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Live Audio Waveform */}
              <div className="h-10 rounded-lg bg-slate-950/80 border border-slate-800/90 px-2 flex items-center justify-between gap-[2px] mb-2.5 overflow-hidden">
                {waveform.map((amp, i) => {
                  const h = Math.max(8, Math.round(amp * 100));
                  const hot = amp > 0.48;
                  return (
                    <div
                      key={i}
                      className="flex-1 rounded-full transition-[height] duration-75"
                      style={{
                        height: `${h}%`,
                        background: !isSoundActive
                          ? 'rgba(71, 85, 105, 0.45)'
                          : hot
                          ? 'linear-gradient(to top, #22d3ee, #e0f2fe)'
                          : 'linear-gradient(to top, #0284c7, #22d3ee)',
                        boxShadow: isSoundActive && hot ? '0 0 8px rgba(34,211,238,0.8)' : 'none',
                      }}
                    />
                  );
                })}
              </div>

              {/* Sensitivity slider */}
              <div className="mb-2.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[9.5px] tracking-wider text-slate-400 uppercase">
                    Sensitivity
                  </span>
                  <span className="font-mono text-[10px] text-cyan-200">
                    {Math.round(sensitivity * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={sensitivity}
                  onChange={(e) => onSensitivityChange(parseFloat(e.target.value))}
                  className="cyber-slider w-full"
                  aria-label="Clap detection sensitivity"
                />
              </div>

              {/* Test mic button & peak readout */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onToggleTestMic}
                  disabled={!soundSupported}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 px-2.5 font-mono text-[10px] tracking-wider border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    testMicActive
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-slate-800/70 border-slate-700/70 text-slate-200 hover:border-cyan-400/40'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>{testMicActive ? (testDetected ? 'CLAP HEARD!' : 'STOP TEST') : 'TEST MIC'}</span>
                </button>
                <span className="font-mono text-[10px] text-slate-400 w-16 text-right">
                  PK {Math.round(peakLevel * 100)}%
                </span>
              </div>

              {soundStatus === 'denied' && (
                <p className="mt-2 text-[10.5px] text-rose-300/90 leading-snug">
                  Microphone permission denied. Allow mic access in browser settings.
                </p>
              )}
              {!soundSupported && (
                <p className="mt-2 text-[10.5px] text-amber-300/90 leading-snug">
                  Web Audio microphone API unavailable in this browser.
                </p>
              )}
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 text-[9.5px] font-mono text-slate-400/90">
              <ShieldCheck className="w-3 h-3 text-cyan-400 shrink-0" />
              <span>Processed locally in browser · Nothing recorded or uploaded</span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Floating Navigation & Sensor Dock */}
      <div className="fixed bottom-4 inset-x-0 z-30 flex items-center justify-between px-4 md:px-7 pointer-events-none">
        {/* Left: Compact Slide Counter & Overview */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenOverview}
            className="glass-panel rounded-full px-3.5 py-2 flex items-center gap-2.5 hover:border-cyan-400/45 transition-colors cursor-pointer"
            title="Slide Overview (O)"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-cyan-300" />
            <span className="font-mono text-xs tracking-[0.14em] text-white">
              {String(currentIndex + 1).padStart(2, '0')}
              <span className="text-slate-500 mx-1">/</span>
              <span className="text-slate-400">{String(totalSlides).padStart(2, '0')}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="glass-panel rounded-full p-2 text-slate-300 hover:text-cyan-200 hover:border-cyan-400/45 transition-colors cursor-pointer hidden sm:flex"
            title="Toggle Fullscreen (F)"
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Center: Prev / Next Pill */}
        <div className="pointer-events-auto glass-panel rounded-full p-1 flex items-center gap-1">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentIndex === 0}
            aria-label="Previous slide"
            className="h-8 w-8 rounded-full flex items-center justify-center text-slate-200 hover:bg-cyan-400/15 hover:text-cyan-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="hidden md:flex items-center gap-1 px-1">
            {Array.from({ length: totalSlides }).map((_, idx) => (
              <div
                key={idx}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? 'w-5 bg-cyan-300 shadow-[0_0_8px_#22d3ee]'
                    : idx < currentIndex
                    ? 'w-1.5 bg-cyan-400/45'
                    : 'w-1.5 bg-slate-600/60'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={onNext}
            disabled={currentIndex === totalSlides - 1}
            aria-label="Next slide"
            className="h-8 w-8 rounded-full flex items-center justify-center text-slate-200 hover:bg-cyan-400/15 hover:text-cyan-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right: Floating Voice + Sound Control Center Trigger */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePanel}
            className={`rounded-full px-3.5 py-2 flex items-center gap-2.5 transition-all cursor-pointer border ${
              panelOpen || isVoiceActive || isSoundActive
                ? 'glass-panel-cyan border-cyan-400/45'
                : 'glass-panel border-slate-700/60 hover:border-cyan-400/40'
            }`}
            title="Voice & Sound Control Center"
          >
            <span className="relative flex items-center">
              <Mic
                className={`w-3.5 h-3.5 ${
                  isVoiceActive ? 'text-cyan-300' : 'text-slate-400'
                }`}
              />
              {isVoiceActive && (
                <span className="absolute -inset-1 rounded-full border border-cyan-300/60 animate-pulse-ring pointer-events-none" />
              )}
            </span>
            <AudioLines
              className={`w-3.5 h-3.5 ${
                isSoundActive ? 'text-sky-300' : 'text-slate-400'
              }`}
            />
            <span className="hidden sm:inline font-mono text-[10.5px] tracking-[0.14em] text-slate-100 uppercase">
              {isVoiceActive && isSoundActive
                ? 'Live'
                : isVoiceActive
                ? 'Voice'
                : isSoundActive
                ? 'Clap'
                : 'Sensors'}
            </span>
            <SlidersHorizontal className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      </div>
    </>
  );
}
