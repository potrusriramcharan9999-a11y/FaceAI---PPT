import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface LaunchScreenProps {
  onStart: () => void;
}

export function LaunchScreen({ onStart }: LaunchScreenProps) {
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

      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center">
        {/* Eyebrow pill */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-cyan-400/30 bg-cyan-950/35 px-4 py-1.5 backdrop-blur-md"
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
          style={{ fontSize: 'clamp(2.8rem, 6.4vw, 5.4rem)' }}
        >
          FACEAI
          <span
            className="block font-heading font-medium text-slate-200/95 tracking-[0.06em] mt-2"
            style={{ fontSize: 'clamp(1rem, 2.1vw, 1.65rem)' }}
          >
            — INTERACTIVE PRESENTATION —
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28 }}
          className="mt-4 max-w-xl text-slate-300/90 font-body text-sm md:text-base tracking-wide"
        >
          Experience the future of intelligent attendance.
        </motion.p>

        {/* Start Button */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.42 }}
          className="mt-10 flex flex-col items-center gap-3"
        >
          <button
            type="button"
            onClick={onStart}
            className="group relative inline-flex items-center gap-3.5 rounded-full px-10 py-4 font-display font-semibold tracking-[0.14em] text-sm md:text-base text-slate-950 bg-gradient-to-r from-cyan-300 via-sky-300 to-cyan-200 shadow-[0_0_38px_rgba(34,211,238,0.45),0_12px_32px_rgba(0,0,0,0.5)] hover:shadow-[0_0_54px_rgba(34,211,238,0.7),0_12px_36px_rgba(0,0,0,0.6)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 cursor-pointer overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <span className="relative">START PRESENTATION</span>
            <ArrowRight className="relative w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
