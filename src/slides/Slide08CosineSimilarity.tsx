import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldAlert } from 'lucide-react';

export function Slide08CosineSimilarity() {
  // Angle in degrees between vector A (fixed at 22°) and vector B (22° + angleDeg)
  const [angleDeg, setAngleDeg] = useState(22);
  const [threshold, setThreshold] = useState(0.5);

  const rad = (angleDeg * Math.PI) / 180;
  const similarity = Math.cos(rad);
  const isRecognized = similarity >= threshold;

  // SVG vector geometry around origin (cx, cy)
  const cx = 92;
  const cy = 212;
  const R = 148;
  const baseDeg = 18;
  const aRad = (baseDeg * Math.PI) / 180;
  const bRad = ((baseDeg + angleDeg) * Math.PI) / 180;

  const ax = cx + Math.cos(aRad) * R;
  const ay = cy - Math.sin(aRad) * R;
  const bx = cx + Math.cos(bRad) * R;
  const by = cy - Math.sin(bRad) * R;

  // Glowing arc path between A and B
  const arcR = 56;
  const arcX1 = cx + Math.cos(aRad) * arcR;
  const arcY1 = cy - Math.sin(aRad) * arcR;
  const arcX2 = cx + Math.cos(bRad) * arcR;
  const arcY2 = cy - Math.sin(bRad) * arcR;
  const largeArc = angleDeg > 180 ? 1 : 0;

  const midRad = ((baseDeg + angleDeg / 2) * Math.PI) / 180;
  const labelX = cx + Math.cos(midRad) * (arcR + 20);
  const labelY = cy - Math.sin(midRad) * (arcR + 20);

  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      {/* Header */}
      <div className="mb-4">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-[11px] tracking-[0.28em] text-indigo-300 uppercase mb-1.5"
        >
          08 · Cosine Similarity
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="font-display font-bold tracking-[-0.025em] text-white leading-[1.06]"
          style={{ fontSize: 'clamp(1.85rem, 3.6vw, 3.1rem)' }}
        >
          <span className="text-gradient-violet">Cosine Similarity</span>
        </motion.h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Live Animated Vector Angle Visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="lg:col-span-6 glass-panel rounded-3xl border border-indigo-400/25 p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-[10px] tracking-[0.22em] text-indigo-200 uppercase">
              Interactive Vector Space
            </span>
            <span className="font-mono text-[9.5px] text-amber-300/90">
              ILLUSTRATIVE VALUES
            </span>
          </div>

          <svg viewBox="0 0 320 260" className="w-full max-h-[250px] mx-auto my-auto">
            <defs>
              <marker id="arrowA" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#22d3ee" />
              </marker>
              <marker id="arrowB" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#a78bfa" />
              </marker>
            </defs>

            {/* Subtle axes & concentric polar rings */}
            <line x1={cx - 48} y1={cy} x2={cx + 188} y2={cy} stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
            <line x1={cx} y1={cy + 30} x2={cx} y2={cy - 180} stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
            {[60, 105, 148].map((r) => (
              <circle
                key={r}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="rgba(129,140,248,0.12)"
                strokeDasharray="4 6"
              />
            ))}

            {/* Glowing Angular Sector Fill */}
            <path
              d={`M ${cx} ${cy} L ${arcX1} ${arcY1} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcX2} ${arcY2} Z`}
              fill={isRecognized ? 'rgba(52,211,153,0.16)' : 'rgba(251,113,133,0.16)'}
            />
            <path
              d={`M ${arcX1} ${arcY1} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcX2} ${arcY2}`}
              fill="none"
              stroke={isRecognized ? '#34d399' : '#fb7185'}
              strokeWidth="2.4"
            />
            <text
              x={labelX}
              y={labelY}
              fill="#f8fafc"
              fontSize="11"
              fontFamily="JetBrains Mono"
              fontWeight="600"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              θ={angleDeg}°
            </text>

            {/* Vector A */}
            <line
              x1={cx}
              y1={cy}
              x2={ax}
              y2={ay}
              stroke="#22d3ee"
              strokeWidth="3"
              strokeLinecap="round"
              markerEnd="url(#arrowA)"
            />
            <text x={ax + 8} y={ay + 4} fill="#67e8f9" fontSize="13" fontFamily="Space Grotesk" fontWeight="700">
              A
            </text>

            {/* Vector B */}
            <line
              x1={cx}
              y1={cy}
              x2={bx}
              y2={by}
              stroke="#a78bfa"
              strokeWidth="3"
              strokeLinecap="round"
              markerEnd="url(#arrowB)"
            />
            <text x={bx + 8} y={by - 4} fill="#c4b5fd" fontSize="13" fontFamily="Space Grotesk" fontWeight="700">
              B
            </text>

            {/* Origin node */}
            <circle cx={cx} cy={cy} r="4.5" fill="#f8fafc" stroke="#22d3ee" strokeWidth="1.5" />
            <text x={cx - 16} y={cy + 16} fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono">
              O
            </text>
          </svg>

          {/* Angle Preset Buttons + Slider */}
          <div className="space-y-2.5 pt-2 border-t border-slate-700/45">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.18em] text-slate-300 uppercase">
                Angle θ Between Vectors
              </span>
              <div className="flex gap-1.5">
                {[
                  { label: 'Close', deg: 18 },
                  { label: 'Borderline', deg: 58 },
                  { label: 'Unknown', deg: 78 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setAngleDeg(p.deg)}
                    className={`px-2 py-0.5 rounded font-mono text-[9.5px] border cursor-pointer transition-colors ${
                      angleDeg === p.deg
                        ? 'bg-indigo-400/25 border-indigo-300/60 text-white'
                        : 'bg-slate-900/60 border-slate-700/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={110}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="cyber-slider w-full"
              aria-label="Angle between vectors A and B"
            />
          </div>
        </motion.div>

        {/* Right: Formula + Similarity Meter + Decision + Explanation */}
        <motion.div
          initial={{ opacity: 0, x: 22 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.18 }}
          className="lg:col-span-6 flex flex-col justify-between gap-3.5"
        >
          {/* Formula Card */}
          <div className="glass-panel rounded-2xl border border-indigo-400/30 p-4 text-center">
            <p className="font-mono text-[9.5px] tracking-[0.24em] text-indigo-300 uppercase mb-1.5">
              Cosine Similarity Formula
            </p>
            <div className="font-display font-bold text-xl md:text-2xl text-white tracking-wide flex flex-wrap items-center justify-center gap-2">
              <span className="text-slate-300 font-medium">Similarity</span>
              <span className="text-slate-500">=</span>
              <span className="inline-flex flex-col items-center leading-tight">
                <span className="border-b border-cyan-300/55 px-2 pb-0.5 text-cyan-200">
                  A · B
                </span>
                <span className="pt-0.5 text-sm md:text-base text-violet-200">
                  ||A|| ||B||
                </span>
              </span>
            </div>
          </div>

          {/* Live Similarity Meter & Recognized / Unknown Decision */}
          <div
            className={`rounded-2xl p-4 border transition-colors ${
              isRecognized
                ? 'bg-emerald-950/35 border-emerald-400/45 shadow-[0_0_28px_rgba(52,211,153,0.14)]'
                : 'bg-rose-950/30 border-rose-400/45 shadow-[0_0_28px_rgba(251,113,133,0.14)]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="font-mono text-[10px] tracking-[0.2em] text-slate-300 uppercase">
                  Illustrative Score (cos {angleDeg}°)
                </p>
                <p className="font-display font-bold text-3xl text-white">
                  {similarity.toFixed(2)}
                </p>
              </div>
              <div
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-bold tracking-[0.16em] border ${
                  isRecognized
                    ? 'bg-emerald-400/20 border-emerald-300/60 text-emerald-200'
                    : 'bg-rose-400/20 border-rose-300/60 text-rose-200'
                }`}
              >
                {isRecognized ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
                <span>{isRecognized ? 'RECOGNIZED' : 'UNKNOWN'}</span>
              </div>
            </div>

            {/* Meter bar with threshold marker */}
            <div className="relative h-3 rounded-full bg-slate-900/90 border border-slate-700/60 overflow-visible mb-2">
              <motion.div
                className="h-full rounded-full"
                animate={{
                  width: `${Math.max(2, ((similarity + 1) / 2) * 100)}%`,
                  background: isRecognized
                    ? 'linear-gradient(90deg, #22d3ee, #34d399)'
                    : 'linear-gradient(90deg, #fb7185, #f59e0b)',
                }}
                transition={{ duration: 0.25 }}
              />
              {/* Threshold marker */}
              <div
                className="absolute top-1/2 -translate-y-1/2 w-1 h-5 rounded-full bg-white shadow-[0_0_10px_#fff]"
                style={{ left: `${((threshold + 1) / 2) * 100}%` }}
                title={`Threshold = ${threshold.toFixed(2)}`}
              />
            </div>

            <div className="flex items-center justify-between gap-3 font-mono text-[10px] text-slate-300">
              <span>Threshold: {threshold.toFixed(2)}</span>
              <input
                type="range"
                min={0.3}
                max={0.95}
                step={0.05}
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                className="cyber-slider w-36"
                aria-label="Recognition threshold"
              />
            </div>
          </div>

          {/* Concise Term Breakdown */}
          <div className="glass-panel rounded-2xl border border-slate-700/50 p-3.5 grid grid-cols-1 gap-1.5 text-[11.5px] text-slate-200/90">
            <p>• Compares two facial embeddings.</p>
            <p>• Measures how similar two faces are mathematically.</p>
            <p>• A higher score indicates a closer match.</p>
            <p>• A threshold helps decide whether a face is recognized or unknown.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
