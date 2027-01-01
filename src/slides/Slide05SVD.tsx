import { motion } from 'framer-motion';

const MATRIX_A = [
  [0.82, 0.74, 0.56, 0.32],
  [0.71, 0.91, 0.68, 0.44],
  [0.48, 0.65, 0.88, 0.72],
  [0.24, 0.42, 0.69, 0.86],
];

const SIGMA_DIAG = ['σ₁', 'σ₂', 'σ₃', 'σ₄'];

function MatrixCard({
  label,
  sub,
  color,
  cells,
  diagonalOnly = false,
  delay = 0,
}: {
  label: string;
  sub: string;
  color: string;
  cells: (string | number)[][];
  diagonalOnly?: boolean;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5 }}
      className="relative glass-panel rounded-2xl p-3.5 border flex flex-col items-center min-w-[138px]"
      style={{ borderColor: `${color}48`, boxShadow: `0 20px 44px -18px ${color}35` }}
    >
      <div className="flex items-center gap-2 mb-2.5">
        <span className="font-display font-bold text-lg" style={{ color }}>
          {label}
        </span>
        <span className="font-mono text-[9px] tracking-[0.16em] text-slate-400 uppercase">
          {sub}
        </span>
      </div>

      {/* Brackets + Matrix Grid */}
      <div className="relative px-2.5 py-2">
        {/* Left & Right matrix brackets */}
        <div
          className="absolute left-0 top-0 bottom-0 w-2 border-l-2 border-t-2 border-b-2 rounded-l-sm"
          style={{ borderColor: `${color}99` }}
        />
        <div
          className="absolute right-0 top-0 bottom-0 w-2 border-r-2 border-t-2 border-b-2 rounded-r-sm"
          style={{ borderColor: `${color}99` }}
        />
        <div className="grid grid-cols-4 gap-1.5">
          {cells.map((row, r) =>
            row.map((val, c) => {
              const isDiag = r === c;
              const num = typeof val === 'number' ? val : isDiag ? 0.95 - r * 0.2 : 0.08;
              return (
                <motion.div
                  key={`${r}-${c}`}
                  animate={
                    diagonalOnly && isDiag
                      ? { scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }
                      : undefined
                  }
                  transition={{ duration: 2.2, repeat: Infinity, delay: r * 0.25 }}
                  className="h-7 w-7 rounded-md flex items-center justify-center font-mono text-[9.5px] font-medium"
                  style={{
                    background:
                      diagonalOnly && !isDiag
                        ? 'rgba(15,23,42,0.45)'
                        : `${color}${Math.round((0.14 + num * 0.52) * 255)
                            .toString(16)
                            .padStart(2, '0')}`,
                    color: diagonalOnly && !isDiag ? 'rgba(100,116,139,0.55)' : '#f8fafc',
                    border: isDiag && diagonalOnly ? `1px solid ${color}` : '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  {typeof val === 'number' ? val.toFixed(1) : val}
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
}

const TERMS = [
  {
    sym: 'A',
    color: '#38bdf8',
    title: 'Original image matrix',
    desc: 'A: Original image matrix',
  },
  {
    sym: 'U',
    color: '#22d3ee',
    title: 'Left singular vectors',
    desc: 'U: Left singular vectors',
  },
  {
    sym: 'Σ',
    color: '#a78bfa',
    title: 'Diagonal matrix',
    desc: 'Σ: Diagonal matrix of singular values',
  },
  {
    sym: 'Vᵀ',
    color: '#60a5fa',
    title: 'Right singular vectors',
    desc: 'Vᵀ: Transpose of right singular vectors',
  },
];

export function Slide05SVD() {
  const sigmaGrid = SIGMA_DIAG.map((_, r) =>
    SIGMA_DIAG.map((__, c) => (r === c ? SIGMA_DIAG[r] : '0'))
  );
  const uGrid = [
    ['u₁₁', 'u₁₂', 'u₁₃', 'u₁₄'],
    ['u₂₁', 'u₂₂', 'u₂₃', 'u₂₄'],
    ['u₃₁', 'u₃₂', 'u₃₃', 'u₃₄'],
    ['u₄₁', 'u₄₂', 'u₄₃', 'u₄₄'],
  ];
  const vtGrid = [
    ['v₁₁', 'v₂₁', 'v₃₁', 'v₄₁'],
    ['v₁₂', 'v₂₂', 'v₃₂', 'v₄₂'],
    ['v₁₃', 'v₂₃', 'v₃₃', 'v₄₃'],
    ['v₁₄', 'v₂₄', 'v₃₄', 'v₄₄'],
  ];

  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      {/* Header */}
      <div className="text-center mb-4">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-[11px] tracking-[0.28em] text-violet-300 uppercase mb-2"
        >
          05 · Singular Value Decomposition
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="font-display font-bold tracking-[-0.02em] text-white"
          style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.75rem)' }}
        >
          SVD:{' '}
          <span className="text-gradient-violet">Singular Value Decomposition</span>
        </motion.h1>
      </div>

      {/* Hero Equation Display */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88, filter: 'blur(8px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mb-5 relative inline-flex items-center justify-center rounded-3xl glass-panel border border-violet-400/30 px-10 md:px-16 py-3.5 shadow-[0_0_54px_rgba(124,58,237,0.2)]"
      >
        <div className="font-display font-extrabold tracking-[0.06em] flex items-center gap-3 md:gap-5" style={{ fontSize: 'clamp(2.2rem, 5vw, 4.1rem)' }}>
          <span className="text-sky-300">A</span>
          <span className="text-slate-500 font-light">=</span>
          <span className="text-cyan-300">U</span>
          <span className="text-violet-300 glow-text-cyan">Σ</span>
          <span className="text-blue-300">
            V<sup className="text-[0.58em] ml-0.5">T</sup>
          </span>
        </div>
      </motion.div>

      {/* Animated Matrix Decomposition Diagram: A → U · Σ · Vᵀ */}
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 mb-5">
        <MatrixCard label="A" sub="m × n" color="#38bdf8" cells={MATRIX_A} delay={0.22} />
        <motion.span
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.38 }}
          className="font-display text-2xl md:text-3xl text-slate-400 font-light"
        >
          =
        </motion.span>
        <MatrixCard label="U" sub="m × m" color="#22d3ee" cells={uGrid} delay={0.42} />
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.54 }}
          className="font-display text-xl text-slate-500"
        >
          ×
        </motion.span>
        <MatrixCard label="Σ" sub="DIAGONAL" color="#a78bfa" cells={sigmaGrid} diagonalOnly delay={0.56} />
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.66 }}
          className="font-display text-xl text-slate-500"
        >
          ×
        </motion.span>
        <MatrixCard label="Vᵀ" sub="n × n" color="#60a5fa" cells={vtGrid} delay={0.68} />
      </div>

      {/* 4 Term Explanation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TERMS.map((t, i) => (
          <motion.div
            key={t.sym}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.72 + i * 0.08 }}
            className="glass-panel rounded-2xl p-3.5 border border-slate-700/50"
          >
            <div className="flex items-center gap-2.5 mb-1">
              <span
                className="font-display font-bold text-lg leading-none px-2 py-0.5 rounded-md border"
                style={{
                  color: t.color,
                  borderColor: `${t.color}45`,
                  background: `${t.color}18`,
                }}
              >
                {t.sym}
              </span>
              <h3 className="font-heading font-semibold text-xs text-white leading-tight">
                {t.title}
              </h3>
            </div>
            <p className="text-[11.5px] text-slate-300/85 leading-snug">{t.desc}</p>
          </motion.div>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.96 }}
        className="mt-4 text-center font-body text-xs md:text-[13px] text-slate-300/90"
      >
        SVD decomposes an image matrix into three components.
      </motion.p>
    </div>
  );
}
