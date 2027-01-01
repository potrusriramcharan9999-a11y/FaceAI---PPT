import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ScanFace, Sparkles, UserCheck } from 'lucide-react';
import { TEAM_MEMBERS } from '../data/presentationData';

/**
 * Interactive particle-sculpted glowing human face with neural wireframe links,
 * rotating biometric rings, and sweeping horizontal scan beam.
 */
function ParticleFaceHero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 460;
    const H = 500;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    // Deterministic sculptural facial point cloud (norm coords around center)
    interface Pt {
      bx: number;
      by: number;
      bz: number;
      size: number;
      bright: number;
      group: 'contour' | 'eye' | 'nose' | 'mouth' | 'brow' | 'mesh';
    }

    const pts: Pt[] = [];
    const addPt = (x: number, y: number, z: number, size: number, bright: number, group: Pt['group']) => {
      pts.push({ bx: x, by: y, bz: z, size, bright, group });
    };

    // Head contour oval + jawline
    for (let i = 0; i < 48; i++) {
      const t = (i / 48) * Math.PI * 2;
      const jawTaper = Math.sin(t) > 0 ? 1 - 0.17 * Math.pow(Math.sin(t), 1.6) : 1;
      const x = Math.cos(t) * 116 * jawTaper;
      const y = Math.sin(t) * 150;
      const z = -Math.abs(Math.cos(t)) * 22 + 12;
      addPt(x, y, z, 2.0, 0.85, 'contour');
    }

    // Inner facial depth ribs (3D volume illusion)
    const rows = 13;
    for (let r = 0; r < rows; r++) {
      const ny = -0.82 + (r / (rows - 1)) * 1.64; // -0.82..0.82
      const halfWidth = Math.sqrt(Math.max(0.05, 1 - ny * ny)) * (ny > 0 ? 1 - 0.16 * ny : 1);
      const cols = Math.max(5, Math.round(halfWidth * 13));
      for (let c = 0; c < cols; c++) {
        const nx = cols === 1 ? 0 : -1 + (c / (cols - 1)) * 2;
        const x = nx * halfWidth * 108;
        const y = ny * 140;
        const noseBoost = Math.exp(-Math.pow(nx / 0.18, 2) - Math.pow((ny - 0.05) / 0.25, 2)) * 28;
        const z = Math.sqrt(Math.max(0, 1 - nx * nx * 0.85 - ny * ny * 0.82)) * 58 + noseBoost;
        const distCenter = Math.hypot(nx, ny);
        addPt(x, y, z, 1.35 + (1 - Math.min(1, distCenter)) * 0.6, 0.35 + (1 - Math.min(1, distCenter)) * 0.45, 'mesh');
      }
    }

    // Eyebrows
    for (let side of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const t = i / 9;
        const x = side * (22 + t * 48);
        const y = -48 - Math.sin(t * Math.PI) * 9 + t * 3;
        addPt(x, y, 56 - t * 14, 1.9, 0.9, 'brow');
      }
    }

    // Eyes (upper/lower almond + iris center)
    for (let side of [-1, 1]) {
      const cx = side * 44;
      const cy = -26;
      for (let i = 0; i < 18; i++) {
        const t = (i / 18) * Math.PI * 2;
        const x = cx + Math.cos(t) * 20;
        const y = cy + Math.sin(t) * 8.5;
        addPt(x, y, 52, 1.8, 0.98, 'eye');
      }
      // Iris ring
      for (let i = 0; i < 8; i++) {
        const t = (i / 8) * Math.PI * 2;
        addPt(cx + Math.cos(t) * 5.8, cy + Math.sin(t) * 5.8, 56, 1.6, 1, 'eye');
      }
      addPt(cx, cy, 58, 2.7, 1, 'eye');
    }

    // Nose bridge & wings
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      addPt(0, -26 + t * 56, 62 + t * 24, 1.9, 0.92, 'nose');
    }
    for (let i = 0; i < 9; i++) {
      const t = -1 + (i / 8) * 2;
      addPt(t * 21, 31 + Math.abs(t) * 4, 72 - Math.abs(t) * 14, 1.75, 0.88, 'nose');
    }

    // Mouth contour
    for (let i = 0; i < 18; i++) {
      const t = -1 + (i / 17) * 2;
      const x = t * 32;
      const yUpper = 66 - Math.cos(t * Math.PI) * 5;
      const yLower = 74 + Math.cos(t * Math.PI * 0.5) * 6;
      addPt(x, yUpper, 66 - Math.abs(t) * 16, 1.7, 0.9, 'mouth');
      if (i % 2 === 0) addPt(x, yLower, 64 - Math.abs(t) * 16, 1.5, 0.78, 'mouth');
    }

    // Precompute neighbor links once for crisp neural mesh
    const links: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].bx - pts[j].bx, pts[i].by - pts[j].by);
        const maxD = pts[i].group === 'contour' && pts[j].group === 'contour' ? 28 : 26;
        if (d < maxD) links.push([i, j]);
      }
    }

    let rafId = 0;
    const start = performance.now();
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const draw = (now: number) => {
      const t = prefersReduced ? 0 : (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2 - 4;
      const yaw = Math.sin(t * 0.55) * 0.24;
      const pitch = Math.sin(t * 0.37) * 0.08;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      // Scan plane sweeping vertically through face
      const scanY = -165 + ((t * 78) % 330);

      // Project points with subtle perspective
      const proj = pts.map((p) => {
        const x1 = p.bx * cosY + p.bz * sinY;
        const z1 = -p.bx * sinY + p.bz * cosY;
        const y2 = p.by * cosP - z1 * sinP;
        const z2 = p.by * sinP + z1 * cosP;
        const persp = 540 / (540 - z2);
        return {
          x: cx + x1 * persp,
          y: cy + y2 * persp,
          z: z2,
          scanBoost: Math.exp(-Math.pow((p.by - scanY) / 24, 2)),
          p,
        };
      });

      // Ambient holographic aura behind face
      const aura = ctx.createRadialGradient(cx, cy, 12, cx, cy, 200);
      aura.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
      aura.addColorStop(0.5, 'rgba(37, 99, 235, 0.1)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, W, H);

      // Draw connecting wireframe edges
      for (let i = 0; i < links.length; i++) {
        const [aIdx, bIdx] = links[i];
        const a = proj[aIdx];
        const b = proj[bIdx];
        const boost = Math.max(a.scanBoost, b.scanBoost);
        const depthAlpha = Math.max(0.08, Math.min(0.42, (a.z + b.z + 120) / 360));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle =
          boost > 0.35
            ? `rgba(165, 243, 252, ${0.28 + boost * 0.52})`
            : `rgba(56, 189, 248, ${depthAlpha * 0.65})`;
        ctx.lineWidth = boost > 0.4 ? 1.05 : 0.62;
        ctx.stroke();
      }

      // Draw glowing horizontal scan beam
      if (!prefersReduced) {
        const beamY = cy + scanY;
        const beamGrad = ctx.createLinearGradient(cx - 175, beamY, cx + 175, beamY);
        beamGrad.addColorStop(0, 'rgba(34,211,238,0)');
        beamGrad.addColorStop(0.25, 'rgba(34,211,238,0.65)');
        beamGrad.addColorStop(0.5, 'rgba(224,242,254,0.95)');
        beamGrad.addColorStop(0.75, 'rgba(34,211,238,0.65)');
        beamGrad.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cx - 175, beamY - 1, 350, 2);

        const glowGrad = ctx.createLinearGradient(0, beamY - 26, 0, beamY + 26);
        glowGrad.addColorStop(0, 'rgba(34,211,238,0)');
        glowGrad.addColorStop(0.5, 'rgba(34,211,238,0.16)');
        glowGrad.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = glowGrad;
        ctx.fillRect(cx - 165, beamY - 26, 330, 52);
      }

      // Draw glowing face particles
      for (let i = 0; i < proj.length; i++) {
        const q = proj[i];
        const b = Math.min(1, q.p.bright + q.scanBoost * 0.55);
        const r = q.p.size + q.scanBoost * 1.1;
        const isLandmark = q.p.group === 'eye' || q.p.group === 'nose' || q.p.group === 'mouth';

        if (b > 0.72 || isLandmark) {
          ctx.beginPath();
          ctx.arc(q.x, q.y, r * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34, 211, 238, ${0.12 + q.scanBoost * 0.25})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
        ctx.fillStyle =
          q.scanBoost > 0.45
            ? `rgba(240, 249, 255, ${b})`
            : isLandmark
            ? `rgba(103, 232, 249, ${b})`
            : `rgba(56, 189, 248, ${b * 0.85})`;
        ctx.fill();
      }

      // Corner targeting brackets
      const br = 152;
      const len = 26;
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.52)';
      ctx.lineWidth = 1.6;
      const corners = [
        [cx - br, cy - br - 20, 1, 1],
        [cx + br, cy - br - 20, -1, 1],
        [cx - br, cy + br + 20, 1, -1],
        [cx + br, cy + br + 20, -1, -1],
      ];
      for (const [x, y, sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(x + sx * len, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + sy * len);
        ctx.stroke();
      }

      if (!prefersReduced) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative flex items-center justify-center w-full max-w-[460px] aspect-[46/50] mx-auto">
      {/* Rotating precision HUD rings */}
      <div className="absolute inset-4 rounded-full border border-cyan-400/20 animate-slow-orbit pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-cyan-300 shadow-[0_0_16px_#22d3ee]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-400" />
      </div>
      <div className="absolute inset-10 rounded-full border border-dashed border-sky-400/22 animate-slow-orbit-rev pointer-events-none" />
      <div className="absolute inset-16 rounded-full border border-violet-400/12 pointer-events-none" />

      <canvas ref={canvasRef} className="relative z-10 w-full h-full" />

      {/* Floating holographic telemetry pills */}
      <motion.div
        animate={{ y: [-4, 4, -4] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-7 -left-2 md:-left-6 z-20 glass-panel rounded-xl px-3 py-1.5 border border-cyan-400/25"
      >
        <p className="font-mono text-[9px] tracking-[0.2em] text-cyan-300">BIOMETRIC MESH</p>
        <p className="font-mono text-[11px] font-semibold text-white">ACTIVE SCAN</p>
      </motion.div>

      <motion.div
        animate={{ y: [4, -4, 4] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-10 -right-2 md:-right-6 z-20 glass-panel rounded-xl px-3 py-1.5 border border-sky-400/25"
      >
        <p className="font-mono text-[9px] tracking-[0.2em] text-sky-300">EMBEDDING CORE</p>
        <p className="font-mono text-[11px] font-semibold text-white">SVD + ARCFACE</p>
      </motion.div>
    </div>
  );
}

export function Slide01Intro() {
  const letters = 'FACEAI'.split('');

  return (
    <div className="w-full h-full max-w-7xl mx-auto px-6 md:px-12 pt-14 pb-20 flex flex-col justify-center">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left column: Monumental Title & Team Cards */}
        <div className="lg:col-span-7 flex flex-col items-start">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-4 inline-flex items-center gap-2.5 rounded-full glass-panel-cyan px-4 py-1.5 border border-cyan-400/35"
          >
            <ScanFace className="w-3.5 h-3.5 text-cyan-300" />
            <span className="font-mono text-[10.5px] tracking-[0.24em] text-cyan-200 uppercase">
              Mathematics &amp; Technology Project
            </span>
          </motion.div>

          {/* Dramatic letter-by-letter FACEAI reveal */}
          <div className="flex items-baseline overflow-hidden" aria-label="FACEAI">
            {letters.map((ch, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, y: 48, filter: 'blur(12px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: 0.72,
                  delay: 0.1 + idx * 0.065,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="font-display font-extrabold tracking-[-0.04em] text-gradient-hero glow-text-cyan leading-[0.95] inline-block"
                style={{ fontSize: 'clamp(3.6rem, 7.6vw, 6.6rem)' }}
              >
                {ch}
              </motion.span>
            ))}
            <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.65, duration: 0.4 }}
              className="ml-2 h-3 w-3 md:h-4 md:w-4 rounded-full bg-cyan-300 shadow-[0_0_24px_#22d3ee]"
            />
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.45 }}
            className="mt-2 font-heading font-semibold text-white tracking-[-0.01em]"
            style={{ fontSize: 'clamp(1.2rem, 2.3vw, 1.85rem)' }}
          >
            Smart Facial Recognition &amp; Attendance System
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.58 }}
            className="mt-2 flex items-center gap-2 text-cyan-200/90 font-body text-sm md:text-base tracking-wide"
          >
            <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>Redefining the Future of Intelligent Attendance.</span>
          </motion.p>

          {/* Team Members — exact supplied details in floating glass cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.72 }}
            className="mt-7 w-full max-w-2xl"
          >
            <p className="mb-2.5 font-mono text-[10px] tracking-[0.26em] text-slate-400 uppercase flex items-center gap-2">
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Project Team</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TEAM_MEMBERS.map((member, i) => (
                <motion.div
                  key={`${member.index}-${member.name}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.78 + i * 0.08, duration: 0.5 }}
                  whileHover={{ y: -3, borderColor: 'rgba(34,211,238,0.5)' }}
                  className="group glass-panel rounded-xl px-3.5 py-2.5 flex items-center gap-3 border border-slate-700/50 transition-colors"
                >
                  <div className="h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br from-cyan-400/20 to-blue-600/20 border border-cyan-400/30 flex items-center justify-center font-mono text-xs font-semibold text-cyan-200">
                    {String(member.index).padStart(2, '0')}
                  </div>
                  <div className="min-w-0">
                    <p className="font-heading font-semibold text-[12px] text-white tracking-wide truncate">
                      {member.name}
                    </p>
                    <p className="font-mono text-[10.5px] text-cyan-300/90 tracking-wider">
                      {member.id}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right column: Particle Human Face */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.0, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 hidden sm:flex items-center justify-center"
        >
          <ParticleFaceHero />
        </motion.div>
      </div>
    </div>
  );
}
