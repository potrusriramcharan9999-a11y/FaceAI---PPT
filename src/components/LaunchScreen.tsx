import { motion } from 'framer-motion';
import { Keyboard, Mic, AudioLines, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import type { ControlMode } from '../types';

interface LaunchScreenProps {
  selectedMode: ControlMode;
  onSelectMode: (mode: ControlMode) => void;
  onStart: () => void;
  voiceSupported: boolean;
  soundSupported: boolean;
}

const MODES: {
  id: ControlMode;
  title: string;
  desc: string;
  badge: string;
  icon: typeof Keyboard;
}[] = [
  {
    id: 'keyboard',
    title: 'Keyboard / Mouse',
    desc: 'Classic precision keynote navigation with arrow keys, spacebar & swipe.',
    badge: 'DEFAULT',
    icon: Keyboard,
  },
  {
    id: 'voice',
    title: 'Voice Control',
    desc: 'Hands-free commands like "Next slide", "Previous", or "Go to slide five".',
    badge: 'WEB SPEECH',
    icon: Mic,
  },
  {
    id: 'sound',
    title: 'Sound Sensor',
    desc: '1 clap moves forward. 2 claps move back. Local peak-detection audio AI.',
    badge: 'WEB AUDIO',
    icon: AudioLines,
  },
  {
    id: 'both',
    title: 'Voice + Sound Sensor',
    desc: 'Full futuristic presenter mode combining speech and clap triggers.',
    badge: 'ULTIMATE',
    icon: Sparkles,
  },
];

export function LaunchScreen({
  selectedMode,
  onSelectMode,
  onStart,
  voiceSupported,
  soundSupported,
}: LaunchScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(12px)' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center px-6 py-6 select-none overflow-hidden"
    >
      {/* Subtle orbital rings behind launch card */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-[640px] h-[640px] rounded-full border border-cyan-400/10 animate-slow-orbit flex items-start justify-center">
          <div className="w-2 h-2 -mt-1 rounded-full bg-cyan-300 shadow-[0_0_16px_#22d3ee]" />
        </div>
        <div className="absolute w-[480px] h-[480px] rounded-full border border-dashed border-blue-400/15 animate-slow-orbit-rev" />
        <div className="absolute w-[320px] h-[320px] rounded-full border border-cyan-300/10" />
      </div>

      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center text-center">
        {/* Eyebrow pill */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-cyan-400/30 bg-cyan-950/35 px-4 py-1.5 backdrop-blur-md"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
          </span>
          <span className="font-mono text-[11px] tracking-[0.26em] text-cyan-200 uppercase">
            System Ready · 10 Keynote Scenes
          </span>
        </motion.div>

        {/* Main heading */}
        <motion.h1
          initial={{ opacity: 0, y: 22, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.85, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-bold tracking-[-0.03em] text-gradient-hero glow-text-cyan leading-[1.02]"
          style={{ fontSize: 'clamp(2.2rem, 5.2vw, 4.3rem)' }}
        >
          FACEAI
          <span className="block font-heading font-medium text-slate-200/95 tracking-[0.06em] mt-1" style={{ fontSize: 'clamp(1rem, 2vw, 1.55rem)' }}>
            — INTERACTIVE PRESENTATION —
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28 }}
          className="mt-3 max-w-xl text-slate-300/90 font-body text-sm md:text-base tracking-wide"
        >
          Experience the future of intelligent attendance.
        </motion.p>

        {/* Control mode selector */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.38 }}
          className="mt-7 w-full"
        >
          <p className="mb-3 font-mono text-[11px] tracking-[0.24em] text-slate-400 uppercase">
            Select Navigation Control Mode
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-left">
            {MODES.map((mode) => {
              const Icon = mode.icon;
              const isSelected = selectedMode === mode.id;
              const needsVoice = mode.id === 'voice' || mode.id === 'both';
              const needsSound = mode.id === 'sound' || mode.id === 'both';
              const unsupportedWarning =
                (needsVoice && !voiceSupported) || (needsSound && !soundSupported);

              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onSelectMode(mode.id)}
                  className={`group relative rounded-2xl p-4 transition-all duration-300 cursor-pointer border text-left ${
                    isSelected
                      ? 'glass-panel-cyan border-cyan-400/60 -translate-y-1 shadow-[0_18px_40px_-14px_rgba(34,211,238,0.4)]'
                      : 'glass-panel border-slate-700/50 hover:border-cyan-400/35 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className={`p-2.5 rounded-xl border transition-colors ${
                        isSelected
                          ? 'bg-cyan-400/20 border-cyan-300/40 text-cyan-200'
                          : 'bg-slate-800/60 border-slate-700/60 text-slate-300 group-hover:text-cyan-200'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`font-mono text-[9px] tracking-[0.18em] px-2 py-0.5 rounded-full border ${
                        isSelected
                          ? 'bg-cyan-400/15 border-cyan-300/40 text-cyan-200'
                          : 'bg-slate-900/60 border-slate-700/50 text-slate-400'
                      }`}
                    >
                      {mode.badge}
                    </span>
                  </div>
                  <h3 className="font-heading font-semibold text-white text-sm mb-1">
                    {mode.title}
                  </h3>
                  <p className="text-[12px] leading-relaxed text-slate-300/80">
                    {mode.desc}
                  </p>
                  {unsupportedWarning && (
                    <p className="mt-2 font-mono text-[10px] text-amber-300/90">
                      Limited browser support
                    </p>
                  )}
                  {isSelected && (
                    <motion.div
                      layoutId="activeModeDot"
                      className="absolute bottom-3 right-3 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Start Button */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.52 }}
          className="mt-8 flex flex-col items-center gap-3"
        >
          <button
            type="button"
            onClick={onStart}
            className="group relative inline-flex items-center gap-3.5 rounded-full px-9 py-4 font-display font-semibold tracking-[0.14em] text-sm md:text-base text-slate-950 bg-gradient-to-r from-cyan-300 via-sky-300 to-cyan-200 shadow-[0_0_38px_rgba(34,211,238,0.45),0_12px_32px_rgba(0,0,0,0.5)] hover:shadow-[0_0_54px_rgba(34,211,238,0.7),0_12px_36px_rgba(0,0,0,0.6)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 cursor-pointer overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <span className="relative">START PRESENTATION</span>
            <ArrowRight className="relative w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400/80" />
            <span>
              {selectedMode === 'keyboard'
                ? 'No microphone permission will be requested.'
                : 'Audio processed locally in-browser only. Zero recording or upload.'}
            </span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
