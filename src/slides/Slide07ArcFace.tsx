import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ScanFace, Cpu, Sparkles, ArrowRight } from 'lucide-react';

// Deterministic 512-node illustrative embedding values (32 × 16 = 512)
function generateIllustrative512(): number[] {
  const arr: number[] = [];
  for (let i = 0; i < 512; i++) {
    const v = Math.abs(Math.sin(i * 0.41 + Math.cos(i * 0.13) * 2.1));
    arr.push(v);
  }
  return arr;
}

const FEATURES = [
  'Our live system uses ArcFace.',
  'It extracts important facial features.',
  'Each face is converted into a 512-dimensional embedding.',
  'These embeddings are compared with registered student data.',
  'The system predicts the closest matching identity.',
];

// Landmark points for abstract SVG wireframe face mesh
const LANDMARKS = [
  [120, 48], [86, 62], [154, 62], [68, 98], [172, 98],
  [74, 142], [166, 142], [90, 178], [150, 178], [120, 198],
  // Eyes
  [92, 98], [104, 94], [112, 100], [104, 104],
  [148, 98], [136, 94], [128, 100], [136, 104],
  // Nose
  [120, 106], [120, 128], [110, 138], [120, 142], [130, 138],
  // Mouth
  [100, 158], [112, 154], [120, 156], [128, 154], [140, 158], [120, 166],
];

const MESH_EDGES: [number, number][] = [
  [0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 9],
  [1, 10], [1, 11], [2, 14], [2, 15], [10, 11], [11, 12], [12, 13], [13, 10],
  [14, 15], [15, 16], [16, 17], [17, 14], [12, 18], [16, 18], [18, 19],
  [19, 20], [19, 21], [19, 22], [20, 21], [21, 22], [20, 23], [22, 27],
  [23, 24], [24, 25], [25, 26], [26, 27], [23, 28], [28, 27], [21, 25],
  [3, 10], [4, 14], [5, 23], [6, 27], [7, 28], [8, 28], [9, 28],
];

export function Slide07ArcFace() {
  const nodes = useMemo(() => generateIllustrative512(), []);

  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      {/* Header */}
      <div className="mb-5">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-[11px] tracking-[0.28em] text-sky-300 uppercase mb-1.5"
        >
          07 · ArcFace · Facial Feature Extraction
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="font-display font-bold tracking-[-0.025em] text-white leading-[1.06]"
          style={{ fontSize: 'clamp(1.8rem, 3.6vw, 3.1rem)' }}
        >
          ArcFace: <span className="text-gradient-hero">Face Recognition</span>
        </motion.h1>
      </div>

      {/* Main Visual: 3D Face Mesh → Extraction Stream → 512-D Embedding Grid */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.1 }}
        className="glass-panel rounded-3xl border border-sky-400/22 p-5 mb-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
      >
        {/* Left: Wireframe Face Mesh */}
        <div className="lg:col-span-4 flex flex-col items-center relative">
          <div className="relative w-56 h-56 flex items-center justify-center">
            <div className="absolute inset-2 rounded-full border border-cyan-400/18 animate-slow-orbit pointer-events-none" />
            <svg viewBox="0 0 240 230" className="w-full h-full">
              <defs>
                <linearGradient id="meshLine" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0.55" />
                </linearGradient>
              </defs>
              {/* Wireframe links */}
              {MESH_EDGES.map(([a, b], idx) => (
                <line
                  key={idx}
                  x1={LANDMARKS[a][0]}
                  y1={LANDMARKS[a][1]}
                  x2={LANDMARKS[b][0]}
                  y2={LANDMARKS[b][1]}
                  stroke="url(#meshLine)"
                  strokeWidth="1.05"
                  opacity="0.72"
                />
              ))}
              {/* Scanning horizontal laser */}
              <motion.line
                x1="44"
                x2="196"
                stroke="#67e8f9"
                strokeWidth="2"
                initial={{ y1: 40, y2: 40 }}
                animate={{ y1: [40, 200, 40], y2: [40, 200, 40] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              />
              {/* Landmark nodes */}
              {LANDMARKS.map(([x, y], i) => (
                <motion.circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={i === 10 || i === 14 || i === 21 ? 3.5 : 2.3}
                  fill="#e0f2fe"
                  stroke="#22d3ee"
                  strokeWidth="1"
                  animate={{ opacity: [0.55, 1, 0.55] }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: (i % 7) * 0.2 }}
                />
              ))}
            </svg>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
            <ScanFace className="w-3.5 h-3.5" />
            <span>Facial Landmark Mesh</span>
          </div>
        </div>

        {/* Middle: Feature Encoding Connector */}
        <div className="lg:col-span-2 flex flex-col items-center justify-center gap-2 py-2">
          <div className="rounded-2xl glass-panel-cyan border border-cyan-400/40 px-3.5 py-2.5 text-center">
            <Cpu className="w-5 h-5 text-cyan-300 mx-auto mb-1" />
            <p className="font-mono text-[10px] font-semibold tracking-[0.18em] text-white">
              ARCFACE
            </p>
            <p className="font-mono text-[8.5px] text-cyan-200/80">ENCODER</p>
          </div>
          <div className="flex items-center gap-1 text-cyan-300">
            <ArrowRight className="w-4 h-4 hidden lg:block" />
          </div>
        </div>

        {/* Right: 512-Dimensional Embedding Matrix (32 × 16 = 512 real nodes!) */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-white">
                512-DIMENSIONAL FACE EMBEDDING
              </span>
            </div>
            <span className="font-mono text-[9.5px] px-2 py-0.5 rounded-full border border-sky-400/35 bg-sky-500/10 text-sky-200">
              32 × 16 = 512 NODES
            </span>
          </div>

          <div
            className="rounded-2xl bg-slate-950/75 border border-cyan-400/30 p-3 shadow-inner"
            aria-label="Illustrative 512-dimensional embedding visualization"
          >
            <div
              className="grid gap-[2.5px]"
              style={{ gridTemplateColumns: 'repeat(32, minmax(0, 1fr))' }}
            >
              {nodes.map((val, idx) => {
                const isCyan = val > 0.52;
                const alpha = 0.16 + val * 0.78;
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      delay: 0.25 + (idx % 32) * 0.015,
                      duration: 0.35,
                    }}
                    className="aspect-square rounded-[2px]"
                    style={{
                      background: isCyan
                        ? `rgba(34, 211, 238, ${alpha})`
                        : `rgba(129, 140, 248, ${alpha * 0.85})`,
                      boxShadow: val > 0.9 ? '0 0 6px rgba(103,232,249,0.7)' : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>

          <p className="mt-2 font-mono text-[9.5px] text-slate-400 flex items-center justify-between">
            <span>Illustrative visual representation (no fabricated real measurements)</span>
            <span className="text-cyan-300/90">v ∈ ℝ⁵¹²</span>
          </p>
        </div>
      </motion.div>

      {/* Bottom 5 Key Bullets in Sleek Horizontal Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {FEATURES.map((text, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + idx * 0.07 }}
            className="glass-panel rounded-2xl p-3 border border-slate-700/50"
          >
            <span className="font-mono text-[9.5px] tracking-[0.2em] text-cyan-300 block mb-1">
              0{idx + 1}
            </span>
            <p className="font-body text-[12px] text-slate-200 leading-snug">{text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
