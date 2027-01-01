import { motion } from 'framer-motion';
import { Camera, ScanFace, CheckCheck, BarChart3, ShieldCheck, Sparkles } from 'lucide-react';
import { FUTURE_SCOPE_ITEMS } from '../data/presentationData';

const ICONS = [Camera, ScanFace, CheckCheck, BarChart3, ShieldCheck];

export function Slide10FutureScope() {
  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      {/* Header */}
      <div className="text-center mb-5">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-[11px] tracking-[0.28em] text-cyan-300 uppercase mb-1.5"
        >
          10 · Future Scope &amp; Conclusion
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="font-display font-bold tracking-[-0.025em] text-white leading-[1.06]"
          style={{ fontSize: 'clamp(1.75rem, 3.6vw, 3.1rem)' }}
        >
          Our Vision:{' '}
          <span className="text-gradient-hero glow-text-cyan">Smart Classroom Attendance</span>
        </motion.h1>
      </div>

      {/* 5 Future Scope Milestones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
        {FUTURE_SCOPE_ITEMS.map((item, idx) => {
          const Icon = ICONS[idx];
          return (
            <motion.div
              key={item.code}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 + idx * 0.08, duration: 0.6 }}
              whileHover={{ y: -4, borderColor: 'rgba(34,211,238,0.55)' }}
              className="group relative glass-panel rounded-2xl p-4 border border-slate-700/50 flex flex-col gap-2.5 overflow-hidden transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold tracking-[0.18em] text-cyan-300">
                  {item.code}
                </span>
                <div className="h-9 w-9 rounded-xl bg-cyan-400/14 border border-cyan-400/30 flex items-center justify-center text-cyan-200 group-hover:scale-110 transition-transform">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <h3 className="font-heading font-semibold text-xs md:text-[13px] text-white leading-snug tracking-wide">
                {item.title}
              </h3>
              <p className="font-body text-[11.5px] text-slate-300/85 leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Central Constellation Finale Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.56, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-3xl glass-panel-cyan border border-cyan-400/35 px-6 md:px-10 py-6 md:py-7 overflow-hidden text-center shadow-[0_0_64px_rgba(34,211,238,0.18)]"
      >
        {/* Subtle constellation lines radiating to student nodes */}
        <svg
          viewBox="0 0 800 180"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
          preserveAspectRatio="none"
        >
          {[
            [60, 40], [110, 145], [200, 30], [600, 30], [690, 145], [740, 42],
          ].map(([x, y], i) => (
            <g key={i}>
              <line
                x1={x}
                y1={y}
                x2="400"
                y2="90"
                stroke="#22d3ee"
                strokeWidth="1"
                strokeDasharray="5 7"
                className="animate-dash-flow"
              />
              <motion.circle
                cx={x}
                cy={y}
                r="4"
                fill="#67e8f9"
                animate={{ opacity: [0.35, 1, 0.35] }}
                transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.3 }}
              />
            </g>
          ))}
        </svg>

        <div className="relative z-10 max-w-3xl mx-auto">
          <p className="font-mono text-[10.5px] md:text-xs tracking-[0.22em] text-cyan-200 uppercase flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            <span>From Manual Attendance to Intelligent Attendance — FACEAI!</span>
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
          </p>

          <motion.div
            initial={{ opacity: 0, letterSpacing: '0.25em', filter: 'blur(8px)' }}
            animate={{ opacity: 1, letterSpacing: '0.06em', filter: 'blur(0px)' }}
            transition={{ delay: 0.8, duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-extrabold text-gradient-hero glow-text-cyan leading-none"
            style={{ fontSize: 'clamp(2.8rem, 6vw, 4.8rem)' }}
          >
            FACEAI.
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
