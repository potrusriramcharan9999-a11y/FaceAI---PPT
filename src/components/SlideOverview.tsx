import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight } from 'lucide-react';
import { SLIDES } from '../data/presentationData';

interface SlideOverviewProps {
  open: boolean;
  currentIndex: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

const PREVIEW_TITLES: Record<number, string> = {
  1: 'Smart Facial Recognition & Attendance',
  2: 'Manual Roll Call Challenges',
  3: 'Proposed Smart Classroom Concept',
  4: 'Six-Stage AI Recognition Pipeline',
  5: 'A = U Σ Vᵀ Matrix Decomposition',
  6: 'Interactive Rank-k Reconstruction',
  7: '512-Dimensional Face Embedding',
  8: 'Angular Similarity & Threshold',
  9: 'Live Deployed Web Application',
  10: 'Roadmap & Keynote Finale',
};

export function SlideOverview({ open, currentIndex, onSelect, onClose }: SlideOverviewProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#02050d]/92 backdrop-blur-2xl px-6 md:px-10 py-6"
          onClick={onClose}
        >
          <div
            className="mx-auto w-full max-w-6xl flex flex-col h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700/40">
              <div>
                <p className="font-mono text-[11px] tracking-[0.26em] text-cyan-300 uppercase">
                  Keynote Navigator
                </p>
                <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight">
                  Slide Overview <span className="text-slate-500 font-normal text-lg ml-1">10 Scenes</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-2 rounded-full glass-panel px-4 py-2 text-xs font-mono tracking-wider text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                <span>ESC</span>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-y-auto thin-scroll pr-1 pb-4 my-auto">
              {SLIDES.map((slide, idx) => {
                const active = idx === currentIndex;
                return (
                  <motion.button
                    key={slide.code}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03, duration: 0.3 }}
                    onClick={() => {
                      onSelect(idx);
                      onClose();
                    }}
                    className={`group relative rounded-2xl p-4 text-left transition-all duration-300 cursor-pointer overflow-hidden border aspect-[16/10] flex flex-col justify-between ${
                      active
                        ? 'glass-panel-cyan border-cyan-300/70 shadow-[0_0_30px_rgba(34,211,238,0.28)] scale-[1.02]'
                        : 'glass-panel border-slate-700/50 hover:border-cyan-400/40 hover:-translate-y-1'
                    }`}
                  >
                    {/* Visual ambient accent corner */}
                    <div
                      className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full blur-2xl opacity-35 group-hover:opacity-60 transition-opacity"
                      style={{ background: slide.accent }}
                    />
                    <div className="relative flex items-center justify-between">
                      <span
                        className="font-mono text-xs font-semibold tracking-[0.2em]"
                        style={{ color: slide.accent }}
                      >
                        {slide.code}
                      </span>
                      {active ? (
                        <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/40 text-cyan-200 tracking-wider">
                          LIVE
                        </span>
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-300 transition-colors" />
                      )}
                    </div>
                    <div className="relative">
                      <p className="font-mono text-[9px] tracking-[0.2em] text-slate-400 uppercase mb-0.5">
                        {slide.eyebrow}
                      </p>
                      <h3 className="font-heading font-semibold text-sm text-white leading-tight">
                        {slide.shortTitle}
                      </h3>
                      <p className="text-[10.5px] text-slate-400 mt-1 line-clamp-1">
                        {PREVIEW_TITLES[slide.number]}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
