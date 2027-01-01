import { motion } from 'framer-motion';
import {
  ExternalLink,
  UploadCloud,
  ScanFace,
  CheckCircle2,
  FlaskConical,
  Cpu,
  Layers,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import { LIVE_FACEAI_URL } from '../data/presentationData';

const HIGHLIGHTS = [
  { icon: FlaskConical, text: 'We performed SVD experiments using Kaggle Notebooks.' },
  { icon: Cpu, text: 'We developed an ArcFace-based recognition pipeline.' },
  { icon: Layers, text: 'We integrated facial recognition into a live website.' },
  { icon: Globe, text: 'Users can upload a face image and check the predicted identity.' },
];

export function Slide09LiveDemo() {
  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      {/* Header */}
      <div className="mb-5">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-[11px] tracking-[0.28em] text-cyan-300 uppercase mb-1.5"
        >
          09 · Live FaceAI Website Demonstration
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="font-display font-bold tracking-[-0.025em] text-white leading-[1.06]"
          style={{ fontSize: 'clamp(1.75rem, 3.4vw, 2.95rem)' }}
        >
          Live Website <span className="text-gradient-hero">Demonstration</span>
        </motion.h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Highlights + Live CTA */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="lg:col-span-5 flex flex-col gap-3"
        >
          {HIGHLIGHTS.map((h, i) => {
            const Icon = h.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="glass-panel rounded-2xl p-3.5 border border-slate-700/50 flex items-center gap-3.5"
              >
                <div className="h-10 w-10 shrink-0 rounded-xl bg-cyan-400/14 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <p className="font-body text-sm text-slate-100 leading-snug">{h.text}</p>
              </motion.div>
            );
          })}

          {/* Primary Live Website CTA */}
          <div className="mt-2 flex flex-col items-start gap-2.5">
            <a
              href={LIVE_FACEAI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-3 rounded-full px-7 py-3.5 font-display font-bold text-sm tracking-[0.12em] text-slate-950 bg-gradient-to-r from-cyan-300 via-sky-300 to-cyan-200 shadow-[0_0_34px_rgba(34,211,238,0.45)] hover:shadow-[0_0_52px_rgba(34,211,238,0.72)] hover:scale-[1.03] active:scale-[0.98] transition-all overflow-hidden"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="relative">OPEN LIVE FACEAI WEBSITE</span>
              <ExternalLink className="relative w-4 h-4" />
            </a>
            <span className="font-mono text-[11px] text-cyan-300/90 break-all">
              {LIVE_FACEAI_URL}
            </span>
          </div>
        </motion.div>

        {/* Right: Perspective Futuristic Browser Mockup (Illustrative UI Preview) */}
        <motion.div
          initial={{ opacity: 0, rotateY: -12, x: 24, scale: 0.94 }}
          animate={{ opacity: 1, rotateY: -5, x: 0, scale: 1 }}
          whileHover={{ rotateY: 0, scale: 1.02 }}
          transition={{ duration: 0.85, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
          style={{ perspective: '1200px' }}
        >
          <div className="relative rounded-3xl glass-panel-strong border border-cyan-400/35 overflow-hidden shadow-[0_36px_80px_-20px_rgba(0,0,0,0.85),0_0_48px_rgba(34,211,238,0.16)]">
            {/* Browser Chrome */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/90 border-b border-slate-700/60">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <div className="flex-1 mx-4 rounded-full bg-slate-900/90 border border-slate-700/70 px-3 py-1 flex items-center gap-2 text-[10.5px] font-mono text-slate-300 truncate">
                <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{LIVE_FACEAI_URL}</span>
              </div>
              <span className="font-mono text-[9px] px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-200 whitespace-nowrap">
                UI CONCEPT
              </span>
            </div>

            {/* Mockup Body */}
            <div className="relative p-5 bg-gradient-to-br from-[#050c1d] via-[#071229] to-[#040915]">
              {/* Top mockup app header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-cyan-400/20 border border-cyan-300/40 flex items-center justify-center text-cyan-200">
                    <ScanFace className="w-4 h-4" />
                  </div>
                  <span className="font-display font-bold text-sm text-white tracking-wider">FACEAI</span>
                </div>
                <span className="font-mono text-[9.5px] text-cyan-300/90 tracking-widest">
                  ILLUSTRATIVE INTERFACE PREVIEW
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                {/* Upload & Scan Box */}
                <div className="sm:col-span-7 relative rounded-2xl border border-dashed border-cyan-400/45 bg-slate-950/65 p-5 flex flex-col items-center justify-center min-h-[190px] overflow-hidden">
                  <div className="relative h-20 w-20 rounded-2xl border border-cyan-300/45 bg-cyan-400/10 flex items-center justify-center mb-3 overflow-hidden">
                    <ScanFace className="w-10 h-10 text-cyan-300/90" />
                    <div className="absolute inset-x-0 h-0.5 bg-cyan-200 shadow-[0_0_12px_#22d3ee] animate-scan-sweep" />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-white">
                    <UploadCloud className="w-4 h-4 text-cyan-300" />
                    <span>Upload Facial Image</span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-slate-400 text-center">
                    Click button to open real live web app
                  </p>
                </div>

                {/* Predicted Identity Status Panel */}
                <div className="sm:col-span-5 rounded-2xl glass-panel border border-slate-700/60 p-4 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[9.5px] tracking-[0.2em] text-slate-400 uppercase mb-2">
                      Recognition Output
                    </p>
                    <div className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-3 mb-2.5">
                      <p className="font-mono text-[9px] text-slate-500 uppercase">Predicted Identity</p>
                      <p className="font-heading font-semibold text-sm text-cyan-200 mt-0.5">
                        Awaiting live test…
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/35 p-2.5 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span className="font-mono text-[9.5px] text-emerald-200 leading-tight">
                      STATUS: PIPELINE READY
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-center font-mono text-[9.5px] text-slate-400/90">
                Illustrative interface representation — not an actual screenshot or fabricated prediction result.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
