import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  SlidersHorizontal,
  Columns2,
  ArrowRight,
  Sparkles,
  Layers,
  Eye,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { getEnergyRetained, getPortraitSVD, reconstructRankK } from '../utils/svdEngine';

const DISPLAY_RES = 320;

/**
 * Renders an n×n matrix onto a high-resolution display canvas with high-quality
 * bilinear/bicubic smoothing so both Original and Reconstructed portraits look crisp.
 */
function drawMatrixToCanvas(canvas: HTMLCanvasElement | null, data: Float64Array, n: number) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const off = document.createElement('canvas');
  off.width = n;
  off.height = n;
  const offCtx = off.getContext('2d');
  if (!offCtx) return;

  const imgData = offCtx.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const v = Math.max(0, Math.min(255, Math.round(data[i])));
    const p = i * 4;
    // Crisp high-contrast photographic monochrome with subtle cool clarity
    imgData.data[p] = v;
    imgData.data[p + 1] = Math.min(255, Math.round(v * 1.015));
    imgData.data[p + 2] = Math.min(255, Math.round(v * 1.035));
    imgData.data[p + 3] = 255;
  }
  offCtx.putImageData(imgData, 0, 0);

  canvas.width = DISPLAY_RES;
  canvas.height = DISPLAY_RES;
  ctx.clearRect(0, 0, DISPLAY_RES, DISPLAY_RES);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(off, 0, 0, DISPLAY_RES, DISPLAY_RES);
}

const PRESET_K = [1, 3, 8, 16, 32, 60];

const HIGHLIGHT_POINTS = [
  {
    icon: Sparkles,
    accent: '#22d3ee',
    bg: 'rgba(34, 211, 238, 0.12)',
    border: 'rgba(34, 211, 238, 0.42)',
    lead: 'Select the top-k',
    rest: ' important singular values.',
  },
  {
    icon: Layers,
    accent: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(56, 189, 248, 0.4)',
    lead: 'Use their corresponding components',
    rest: ' to reconstruct the image.',
  },
  {
    icon: Eye,
    accent: '#a78bfa',
    bg: 'rgba(167, 139, 250, 0.12)',
    border: 'rgba(167, 139, 250, 0.4)',
    lead: 'Approximation:',
    rest: ' The reconstructed image is an approximation of the original image.',
  },
  {
    icon: TrendingUp,
    accent: '#34d399',
    bg: 'rgba(52, 211, 153, 0.11)',
    border: 'rgba(52, 211, 153, 0.4)',
    lead: 'Higher k',
    rest: ' generally preserves more image details.',
  },
  {
    icon: TrendingDown,
    accent: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.11)',
    border: 'rgba(251, 191, 36, 0.4)',
    lead: 'Lower k',
    rest: ' reduces data but may lose facial information.',
  },
];

export function Slide06SVDReconstruction() {
  const svd = useMemo(() => getPortraitSVD(), []);
  const [k, setK] = useState(8);
  const [viewMode, setViewMode] = useState<'side' | 'split'>('side');
  const [splitPct, setSplitPct] = useState(50);
  const [playing, setPlaying] = useState(false);

  const origRef = useRef<HTMLCanvasElement | null>(null);
  const reconRef = useRef<HTMLCanvasElement | null>(null);
  const splitOrigRef = useRef<HTMLCanvasElement | null>(null);
  const splitReconRef = useRef<HTMLCanvasElement | null>(null);

  const reconstructed = useMemo(() => reconstructRankK(svd, k), [svd, k]);
  const energyPct = useMemo(() => getEnergyRetained(svd, k), [svd, k]);
  const rmse = useMemo(() => {
    let se = 0;
    for (let i = 0; i < reconstructed.length; i++) {
      const d = svd.original[i] - reconstructed[i];
      se += d * d;
    }
    return Math.sqrt(se / reconstructed.length);
  }, [svd.original, reconstructed]);

  useEffect(() => {
    drawMatrixToCanvas(origRef.current, svd.original, svd.size);
    drawMatrixToCanvas(reconRef.current, reconstructed, svd.size);
    drawMatrixToCanvas(splitOrigRef.current, svd.original, svd.size);
    drawMatrixToCanvas(splitReconRef.current, reconstructed, svd.size);
  }, [svd, reconstructed, viewMode]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setK((prev) => {
        if (prev >= 36) {
          setPlaying(false);
          return 36;
        }
        return prev + 1;
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [playing]);

  const maxSigma = svd.singularValues[0] || 1;
  const visibleBars = 32;

  return (
    <div className="w-full h-full max-w-7xl mx-auto px-5 md:px-10 pt-12 pb-20 flex flex-col justify-center">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-3">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-mono text-[10.5px] tracking-[0.26em] text-cyan-300 uppercase mb-1"
          >
            06 · SVD Feature Reduction &amp; Reconstruction
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-display font-bold tracking-[-0.025em] text-white leading-tight"
            style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)' }}
          >
            Image Reconstruction <span className="text-gradient-hero">Using SVD</span>
          </motion.h1>
        </div>

        {/* Hero Formula Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel-cyan rounded-2xl px-4 py-1.5 border border-cyan-400/40 inline-flex items-center gap-2 shrink-0"
        >
          <span className="font-display font-bold text-lg md:text-xl text-white tracking-wider">
            A<sub className="text-cyan-300 text-xs">k</sub>{' '}
            <span className="text-slate-400 font-normal">=</span>{' '}
            <span className="text-cyan-300">U</span>
            <sub className="text-cyan-200 text-xs">k</sub>{' '}
            <span className="text-violet-300">Σ</span>
            <sub className="text-violet-200 text-xs">k</sub>{' '}
            <span className="text-sky-300">V</span>
            <sub className="text-sky-200 text-xs">k</sub>
            <sup className="text-sky-200 text-xs -ml-1">T</sup>
          </span>
        </motion.div>
      </div>

      {/* Main Interactive Lab Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left 7 cols: HIGH-CLARITY Original vs Reconstructed Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="lg:col-span-7 glass-panel rounded-3xl border border-cyan-400/25 p-4 flex flex-col justify-between"
        >
          {/* Toggle Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="font-mono text-[10px] tracking-[0.2em] text-cyan-200 uppercase">
              Illustrative Synthetic Portrait · {svd.size}×{svd.size} HD Matrix
            </span>
            <div className="flex items-center gap-1 bg-slate-950/70 p-0.5 rounded-lg border border-slate-700/60">
              <button
                type="button"
                onClick={() => setViewMode('side')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono text-[10px] cursor-pointer transition-colors ${
                  viewMode === 'side'
                    ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Columns2 className="w-3 h-3" />
                SIDE BY SIDE
              </button>
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-mono text-[10px] cursor-pointer transition-colors ${
                  viewMode === 'split'
                    ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                SLIDER
              </button>
            </div>
          </div>

          {viewMode === 'side' ? (
            <div className="grid grid-cols-2 gap-4 items-center my-auto">
              {/* LEFT: ORIGINAL IMAGE */}
              <div className="flex flex-col items-center">
                <div className="relative w-full max-w-[270px] aspect-square rounded-2xl overflow-hidden border-2 border-slate-400/50 bg-[#0b1120] shadow-[0_18px_42px_rgba(0,0,0,0.75)]">
                  <canvas
                    ref={origRef}
                    className="w-full h-full block"
                  />
                  <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-slate-950/80 border border-slate-400/45 px-2.5 py-0.5 font-mono text-[9.5px] font-semibold tracking-wider text-white">
                    FULL RANK ({svd.size})
                  </div>
                </div>
                <p className="mt-2 font-mono text-[11px] font-bold tracking-[0.2em] text-white">
                  LEFT: ORIGINAL IMAGE
                </p>
              </div>

              {/* RIGHT: RECONSTRUCTED IMAGE */}
              <div className="flex flex-col items-center">
                <div className="relative w-full max-w-[270px] aspect-square rounded-2xl overflow-hidden border-2 border-cyan-400/65 bg-[#0b1120] shadow-[0_0_38px_rgba(34,211,238,0.28)]">
                  <canvas
                    ref={reconRef}
                    className="w-full h-full block"
                  />
                  <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-cyan-950/90 border border-cyan-300/60 px-2.5 py-0.5 font-mono text-[9.5px] font-semibold tracking-wider text-cyan-100">
                    TOP k = {k}
                  </div>
                  <div className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-md bg-slate-950/85 border border-cyan-400/45 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-cyan-200">
                    {energyPct.toFixed(1)}% ENERGY
                  </div>
                </div>
                <p className="mt-2 font-mono text-[11px] font-bold tracking-[0.2em] text-cyan-300">
                  RIGHT: RECONSTRUCTED IMAGE
                </p>
              </div>
            </div>
          ) : (
            /* Interactive Split Comparison Slider */
            <div className="flex flex-col items-center my-auto">
              <div className="relative w-full max-w-[295px] aspect-square rounded-2xl overflow-hidden border-2 border-cyan-400/60 bg-[#0b1120] shadow-[0_0_40px_rgba(34,211,238,0.28)] select-none">
                <canvas ref={splitReconRef} className="absolute inset-0 w-full h-full block" />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                >
                  <canvas ref={splitOrigRef} className="w-full h-full block" />
                </div>
                <div
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-cyan-300 shadow-[0_0_12px_#22d3ee]"
                  style={{ left: `${splitPct}%` }}
                />
                <span className="pointer-events-none absolute top-2.5 left-2.5 rounded bg-slate-950/85 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-white">
                  ORIGINAL
                </span>
                <span className="pointer-events-none absolute top-2.5 right-2.5 rounded bg-cyan-950/90 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-cyan-200">
                  k={k}
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={splitPct}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  aria-label="Compare original and reconstructed image"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                />
              </div>
              <p className="mt-2 font-mono text-[10.5px] tracking-[0.18em] text-cyan-200">
                DRAG ACROSS IMAGE TO COMPARE ({splitPct}%)
              </p>
            </div>
          )}

          {/* Pipeline strip */}
          <div className="mt-3 pt-2.5 border-t border-slate-700/45 flex flex-wrap items-center justify-center gap-1.5 font-mono text-[10px] text-slate-200">
            <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-600/60">Original Image</span>
            <ArrowRight className="w-3 h-3 text-cyan-400" />
            <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-600/60">Matrix Decomposition</span>
            <ArrowRight className="w-3 h-3 text-cyan-400" />
            <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 font-semibold">Top-k Selection</span>
            <ArrowRight className="w-3 h-3 text-cyan-400" />
            <span className="px-2 py-0.5 rounded bg-violet-500/20 border border-violet-400/50 text-violet-100 font-semibold">Reconstructed Image</span>
          </div>
        </motion.div>

        {/* Right 5 cols: Controls + Spectrum + HIGHLIGHTED KEY POINTS */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.16 }}
          className="lg:col-span-5 flex flex-col justify-between gap-2.5"
        >
          {/* Compact Top-k Control Panel */}
          <div className="glass-panel rounded-2xl border border-slate-700/50 p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.22em] text-cyan-300 uppercase">
                  Top-k Rank Control
                </p>
                <p className="font-display font-bold text-lg text-white leading-tight">
                  k = {k} <span className="text-slate-500 font-normal text-xs">/ {svd.size}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!playing && k >= 36) setK(1);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/20 border border-cyan-300/50 px-3 py-1 font-mono text-[10px] font-semibold text-cyan-100 hover:bg-cyan-400/30 transition-colors cursor-pointer"
              >
                {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{playing ? 'PAUSE' : 'ANIMATE'}</span>
              </button>
            </div>

            <input
              type="range"
              min={1}
              max={svd.size}
              value={k}
              onChange={(e) => {
                setPlaying(false);
                setK(Number(e.target.value));
              }}
              className="cyber-slider w-full mb-2"
              aria-label="Top-k singular values"
            />

            <div className="flex flex-wrap gap-1.5">
              {PRESET_K.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setK(val);
                  }}
                  className={`px-2 py-0.5 rounded-md font-mono text-[10px] border transition-colors cursor-pointer ${
                    k === val
                      ? 'bg-cyan-400/25 border-cyan-300/70 text-white font-semibold'
                      : 'bg-slate-900/65 border-slate-700/60 text-slate-400 hover:text-white'
                  }`}
                >
                  k={val}
                </button>
              ))}
            </div>
          </div>

          {/* Compact Singular Value Spectrum */}
          <div className="glass-panel rounded-2xl border border-slate-700/50 px-3.5 py-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[9.5px] tracking-[0.2em] text-violet-300 uppercase">
                Singular Value Spectrum (σᵢ)
              </span>
              <span className="font-mono text-[10px] text-cyan-200 font-semibold">
                {energyPct.toFixed(1)}% · RMSE {rmse.toFixed(1)}
              </span>
            </div>
            <div className="h-12 flex items-end gap-[2.5px]">
              {Array.from({ length: visibleBars }).map((_, idx) => {
                const s = svd.singularValues[idx] || 0;
                const pct = Math.max(6, Math.pow(s / maxSigma, 0.55) * 100);
                const retained = idx < k;
                return (
                  <div
                    key={idx}
                    className="flex-1 rounded-t-sm transition-all duration-200"
                    style={{
                      height: `${pct}%`,
                      background: retained
                        ? 'linear-gradient(to top, #0284c7, #22d3ee)'
                        : 'rgba(51, 65, 85, 0.5)',
                      boxShadow: retained && idx < 4 ? '0 0 8px rgba(34,211,238,0.5)' : 'none',
                    }}
                    title={`σ${idx + 1} = ${s.toFixed(1)}`}
                  />
                );
              })}
            </div>
          </div>

          {/* HIGHLIGHTED KEY TAKEAWAYS */}
          <div className="flex flex-col gap-1.5">
            {HIGHLIGHT_POINTS.map((pt, idx) => {
              const Icon = pt.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.24 + idx * 0.06, duration: 0.45 }}
                  whileHover={{ x: 4 }}
                  className="relative rounded-xl px-3 py-2 flex items-center gap-2.5 border backdrop-blur-md transition-transform"
                  style={{
                    background: pt.bg,
                    borderColor: pt.border,
                    boxShadow: `0 6px 20px -10px ${pt.accent}66`,
                  }}
                >
                  <div
                    className="h-6.5 w-6.5 shrink-0 rounded-lg flex items-center justify-center border"
                    style={{
                      color: pt.accent,
                      borderColor: pt.border,
                      background: 'rgba(2, 6, 23, 0.55)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <p className="font-body text-[12px] leading-snug text-white">
                    <span className="font-bold" style={{ color: pt.accent }}>
                      {pt.lead}
                    </span>
                    {pt.rest}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
