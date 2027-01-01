import { useState } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Grid3x3, Layers, ScanFace, GitCompareArrows, UserCheck } from 'lucide-react';
import { WORKFLOW_STAGES } from '../data/presentationData';

const ICONS = [ImagePlus, Grid3x3, Layers, ScanFace, GitCompareArrows, UserCheck];

// Sculpted non-rectangular clip styles giving each stage a unique architectural silhouette
const STAGE_SHAPES = [
  'rounded-tl-[2.2rem] rounded-br-[2.2rem] rounded-tr-xl rounded-bl-xl',
  'rounded-tr-[2.2rem] rounded-bl-[2.2rem] rounded-tl-xl rounded-br-xl',
  'rounded-[1.8rem] rounded-t-[2.6rem]',
  'rounded-tl-[2.4rem] rounded-tr-lg rounded-br-[2.4rem] rounded-bl-lg',
  'rounded-[1.8rem] rounded-b-[2.6rem]',
  'rounded-tr-[2.4rem] rounded-tl-lg rounded-bl-[2.4rem] rounded-br-lg',
];

export function Slide04Workflow() {
  const [activeIdx, setActiveIdx] = useState(2);

  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-6">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-mono text-[11px] tracking-[0.28em] text-blue-300 uppercase mb-2"
          >
            04 · How FaceAI Works
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-bold tracking-[-0.025em] text-white leading-[1.04]"
            style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3.25rem)' }}
          >
            How Does <span className="text-gradient-hero">FaceAI Work?</span>
          </motion.h1>
        </div>
        <p className="font-mono text-[10.5px] tracking-[0.18em] text-slate-400 uppercase">
          Hover or tap any stage to inspect
        </p>
      </div>

      {/* Sculpted Staggered 6-Stage Neural Pipeline */}
      <div className="relative">
        {/* Background flowing neural spline connector */}
        <svg
          viewBox="0 0 1100 320"
          className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full opacity-55"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="pipeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>
          <path
            d="M 110 85 C 260 85, 290 85, 420 85 S 640 85, 960 85 C 1060 85, 1060 235, 960 235 C 820 235, 650 235, 550 235 S 260 235, 110 235"
            fill="none"
            stroke="url(#pipeGrad)"
            strokeWidth="2.2"
            strokeDasharray="8 8"
            className="animate-dash-flow"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {WORKFLOW_STAGES.map((stage, idx) => {
            const Icon = ICONS[idx];
            const isActive = idx === activeIdx;
            // On row 2, display stages left-to-right or clean logical flow with directional badges
            return (
              <motion.button
                key={stage.code}
                type="button"
                initial={{ opacity: 0, y: 28, rotateX: 12 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.1 + idx * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                className={`group relative text-left p-5 transition-all duration-300 cursor-pointer border overflow-hidden ${STAGE_SHAPES[idx]} ${
                  isActive
                    ? 'glass-panel-cyan -translate-y-1.5 shadow-[0_24px_48px_-16px_rgba(34,211,238,0.3)]'
                    : 'glass-panel border-slate-700/50 hover:-translate-y-1'
                }`}
                style={{
                  borderColor: isActive ? `${stage.accent}88` : undefined,
                }}
              >
                {/* Radial hover glow */}
                <div
                  className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl transition-opacity duration-300"
                  style={{
                    background: stage.accent,
                    opacity: isActive ? 0.28 : 0.08,
                  }}
                />

                {/* Top row: Stage number + bespoke icon halo */}
                <div className="relative flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="font-display font-bold text-2xl leading-none tracking-tight"
                      style={{ color: stage.accent }}
                    >
                      {stage.code}
                    </span>
                    <span
                      className="font-mono text-[9px] tracking-[0.2em] px-2 py-0.5 rounded-full border"
                      style={{
                        color: stage.accent,
                        borderColor: `${stage.accent}44`,
                        backgroundColor: `${stage.accent}15`,
                      }}
                    >
                      {stage.tag}
                    </span>
                  </div>
                  <div
                    className="h-11 w-11 rounded-2xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                    style={{
                      color: stage.accent,
                      borderColor: `${stage.accent}45`,
                      background: `radial-gradient(circle, ${stage.accent}22, transparent 75%)`,
                    }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                {/* Title & description */}
                <h3 className="relative font-heading font-semibold text-sm md:text-[15px] text-white tracking-wide mb-1.5">
                  {stage.title}
                </h3>
                <p className="relative font-body text-[12.5px] leading-relaxed text-slate-300/90">
                  {stage.description}
                </p>

                {/* Unique mini visual accent bar per stage */}
                <div className="relative mt-4 h-1 w-full rounded-full bg-slate-800/80 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: stage.accent }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${((idx + 1) / 6) * 100}%` }}
                    transition={{ delay: 0.35 + idx * 0.08, duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom Active Stage Spotlight Bar */}
      <motion.div
        key={activeIdx}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="mt-5 glass-panel rounded-2xl px-5 py-3 border border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
      >
        <div className="flex items-center gap-3">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{
              background: WORKFLOW_STAGES[activeIdx].accent,
              boxShadow: `0 0 12px ${WORKFLOW_STAGES[activeIdx].accent}`,
            }}
          />
          <span className="font-mono text-[11px] tracking-[0.2em] text-slate-300 uppercase">
            STAGE {WORKFLOW_STAGES[activeIdx].code} · {WORKFLOW_STAGES[activeIdx].title}
          </span>
        </div>
        <span className="font-body text-xs text-slate-300/85">
          {WORKFLOW_STAGES[activeIdx].description}
        </span>
      </motion.div>
    </div>
  );
}
