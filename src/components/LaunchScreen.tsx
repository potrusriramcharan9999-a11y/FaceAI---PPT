import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, RotateCcw, FastForward } from 'lucide-react';

interface LaunchScreenProps {
  onStart: () => void;
}

const INTRO_DURATION = 6.2; // seconds for Acts 1 -> 3 before Title Reveal holds
const ACT_LABELS = [
  { start: 0, end: 1.7, text: 'INITIALIZING NEURAL VISION CORE' },
  { start: 1.7, end: 3.9, text: 'BIOMETRIC MESH · SVD + ARCFACE 512-D' },
  { start: 3.9, end: 5.5, text: 'VECTOR EMBEDDING · COSINE SIMILARITY' },
  { start: 5.5, end: 999, text: 'SYSTEM READY · 10 KEYNOTE SCENES' },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

interface FacePoint {
  fx: number;
  fy: number;
  fz: number;
  sx: number; // start warp position (random spherical)
  sy: number;
  sz: number;
  ox: number; // orbital burst ring target
  oy: number;
  oz: number;
  size: number;
  bright: number;
  landmark: boolean;
  seed: number;
}

function buildIntroParticles(): { pts: FacePoint[]; edges: [number, number][] } {
  const pts: FacePoint[] = [];

  // Deterministic pseudo-random helper
  let s = 1337;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const add = (fx: number, fy: number, fz: number, size: number, bright: number, landmark: boolean) => {
    const angle = rand() * Math.PI * 2;
    const dist = 280 + rand() * 520;
    const ringAngle = (pts.length * 0.6180339) * Math.PI * 2;
    const ringR = 195 + (rand() - 0.5) * 95;
    pts.push({
      fx,
      fy,
      fz,
      sx: Math.cos(angle) * dist,
      sy: Math.sin(angle) * dist * 0.72,
      sz: -420 + rand() * 680,
      ox: Math.cos(ringAngle) * ringR,
      oy: Math.sin(ringAngle) * ringR,
      oz: (rand() - 0.5) * 140,
      size,
      bright,
      landmark,
      seed: rand() * Math.PI * 2,
    });
  };

  // Sculpted head contour oval
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    const jaw = Math.sin(t) > 0 ? 1 - 0.17 * Math.pow(Math.sin(t), 1.65) : 1;
    add(Math.cos(t) * 114 * jaw, Math.sin(t) * 148, -Math.abs(Math.cos(t)) * 22 + 12, 2.0, 0.88, true);
  }

  // Facial 3D surface lattice
  for (let r = 0; r < 11; r++) {
    const ny = -0.82 + (r / 10) * 1.64;
    const hw = Math.sqrt(Math.max(0.05, 1 - ny * ny)) * (ny > 0 ? 1 - 0.16 * ny : 1);
    const cols = Math.max(5, Math.round(hw * 11));
    for (let c = 0; c < cols; c++) {
      const nx = cols === 1 ? 0 : -1 + (c / (cols - 1)) * 2;
      const noseBoost = Math.exp(-Math.pow(nx / 0.18, 2) - Math.pow((ny - 0.05) / 0.25, 2)) * 26;
      const z = Math.sqrt(Math.max(0, 1 - nx * nx * 0.85 - ny * ny * 0.82)) * 56 + noseBoost;
      add(nx * hw * 105, ny * 136, z, 1.35, 0.5, false);
    }
  }

  // Eyebrows
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      add(side * (22 + t * 48), -48 - Math.sin(t * Math.PI) * 9 + t * 3, 56 - t * 14, 1.9, 0.92, true);
    }
  }

  // Eyes + irises
  for (const side of [-1, 1]) {
    const cx = side * 44;
    const cy = -26;
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      add(cx + Math.cos(t) * 20, cy + Math.sin(t) * 8.5, 52, 1.8, 1, true);
    }
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * Math.PI * 2;
      add(cx + Math.cos(t) * 5.6, cy + Math.sin(t) * 5.6, 56, 1.7, 1, true);
    }
    add(cx, cy, 58, 2.8, 1, true);
  }

  // Nose bridge & wings
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    add(0, -26 + t * 56, 62 + t * 24, 1.9, 0.95, true);
  }
  for (let i = 0; i < 9; i++) {
    const t = -1 + (i / 8) * 2;
    add(t * 21, 31 + Math.abs(t) * 4, 72 - Math.abs(t) * 14, 1.75, 0.9, true);
  }

  // Mouth
  for (let i = 0; i < 16; i++) {
    const t = -1 + (i / 15) * 2;
    add(t * 32, 66 - Math.cos(t * Math.PI) * 5, 66 - Math.abs(t) * 16, 1.75, 0.92, true);
    if (i % 2 === 0) add(t * 28, 74 + Math.cos(t * Math.PI * 0.5) * 5.5, 64 - Math.abs(t) * 16, 1.45, 0.78, false);
  }

  // Precompute neighbor edges for wireframe mesh
  const edges: [number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].fx - pts[j].fx, pts[i].fy - pts[j].fy);
      if (d < 27 && (pts[i].landmark || pts[j].landmark || d < 22)) {
        edges.push([i, j]);
      }
    }
  }

  return { pts, edges };
}

export function LaunchScreen({ onStart }: LaunchScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startTimeRef = useRef<number>(0);
  const skippedRef = useRef(false);
  const introDoneRef = useRef(false);
  const showBarsRef = useRef(true);
  const lastFlashActiveRef = useRef(false);
  const lastActIdxRef = useRef(0);
  const prefersReducedRef = useRef(false);

  const [introDone, setIntroDone] = useState(false);
  const [actText, setActText] = useState(ACT_LABELS[0].text);
  const [progress, setProgress] = useState(0);
  const [showBars, setShowBars] = useState(true);
  const [flashAlpha, setFlashAlpha] = useState(0);

  const triggerSkip = useCallback(() => {
    skippedRef.current = true;
    introDoneRef.current = true;
    showBarsRef.current = false;
    lastFlashActiveRef.current = false;
    setIntroDone(true);
    setShowBars(false);
    setProgress(100);
    setActText(ACT_LABELS[3].text);
    setFlashAlpha(0);
  }, []);

  const triggerReplay = useCallback(() => {
    skippedRef.current = false;
    introDoneRef.current = false;
    showBarsRef.current = true;
    lastFlashActiveRef.current = false;
    lastActIdxRef.current = 0;
    startTimeRef.current = performance.now();
    setIntroDone(false);
    setShowBars(true);
    setProgress(0);
    setActText(ACT_LABELS[0].text);
    setFlashAlpha(0);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    prefersReducedRef.current = prefersReduced;

    if (prefersReduced) {
      triggerSkip();
    }

    const { pts, edges } = buildIntroParticles();

    // Ambient background warp stars
    const stars = Array.from({ length: 90 }, (_, i) => ({
      angle: ((i * 137.508) * Math.PI) / 180,
      radius: 0.08 + ((i * 29) % 100) / 100,
      speed: 0.3 + (i % 5) * 0.14,
      size: 0.8 + (i % 3) * 0.6,
      cyan: i % 3 !== 0,
    }));

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    startTimeRef.current = performance.now();
    let rafId = 0;
    let lastProgressPush = 0;

    const frame = (now: number) => {
      const rawElapsed = (now - startTimeRef.current) / 1000;
      const t = skippedRef.current ? 7.2 + rawElapsed : rawElapsed;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const baseScale = Math.min(width / 1200, height / 700, 1.25) * 1.15;

      // Update UI milestone text & timeline cleanly without stale closures
      if (!skippedRef.current && !introDoneRef.current) {
        const pct = Math.min(100, (t / INTRO_DURATION) * 100);
        if (now - lastProgressPush > 45) {
          lastProgressPush = now;
          setProgress(pct);
        }
        const actIdx = ACT_LABELS.findIndex((a) => t >= a.start && t < a.end);
        if (actIdx !== -1 && actIdx !== lastActIdxRef.current) {
          lastActIdxRef.current = actIdx;
          setActText(ACT_LABELS[actIdx].text);
        }
        // Subtle flash right at the transition into title card (5.15s -> 5.95s)
        if (t >= 5.15 && t <= 5.95) {
          const ft = (t - 5.15) / 0.8;
          lastFlashActiveRef.current = true;
          setFlashAlpha(Math.sin(ft * Math.PI) * 0.42);
        } else if (lastFlashActiveRef.current) {
          lastFlashActiveRef.current = false;
          setFlashAlpha(0);
        }
        if (t >= 5.45 && showBarsRef.current) {
          showBarsRef.current = false;
          setShowBars(false);
        }
        if (t >= INTRO_DURATION) {
          introDoneRef.current = true;
          showBarsRef.current = false;
          lastFlashActiveRef.current = false;
          setFlashAlpha(0);
          setIntroDone(true);
          setProgress(100);
          setShowBars(false);
          setActText(ACT_LABELS[3].text);
        }
      }

      // Compute act morph factors
      const warpPhase = clamp01(t / 1.9);
      const formFace = easeOutExpo(clamp01((t - 1.1) / 2.1)); // 0 -> 1 (particles morph into face)
      const disperseToRing = easeInOutCubic(clamp01((t - 4.0) / 1.65)); // 0 -> 1 (face expands into orbital ring)
      const meshAlpha =
        easeOutCubic(clamp01((t - 2.0) / 0.8)) * (1 - easeInOutCubic(clamp01((t - 4.0) / 1.1)));
      const scanActive = t > 2.0 && t < 4.55;
      const scanNorm = clamp01((t - 2.0) / 2.4);
      const scanY = -168 + scanNorm * 336;

      // Central atmospheric radial core glow
      const coreRadius = 180 + Math.sin(t * 1.4) * 24 + disperseToRing * 160;
      const coreAlpha = t < 5.6 ? 0.28 + formFace * 0.14 : 0.2 + Math.sin(t * 1.1) * 0.04;
      const coreGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, coreRadius * baseScale);
      coreGrad.addColorStop(0, `rgba(34, 211, 238, ${coreAlpha})`);
      coreGrad.addColorStop(0.45, `rgba(37, 99, 235, ${coreAlpha * 0.45})`);
      coreGrad.addColorStop(0.8, `rgba(124, 58, 237, ${coreAlpha * 0.18})`);
      coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, width, height);

      // Act 1 Warp starfield streaks
      const streakFade = 1 - easeInOutCubic(clamp01((t - 1.6) / 1.6));
      const maxDim = Math.hypot(width, height) * 0.62;
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const cycle = (st.radius + t * st.speed * (0.25 + streakFade * 0.95)) % 1;
        const rNow = cycle * maxDim;
        const rPrev = Math.max(0, cycle - (0.015 + streakFade * 0.085)) * maxDim;
        const x1 = cx + Math.cos(st.angle) * rNow;
        const y1 = cy + Math.sin(st.angle) * rNow * 0.85;
        const x0 = cx + Math.cos(st.angle) * rPrev;
        const y0 = cy + Math.sin(st.angle) * rPrev * 0.85;
        const alpha = (0.14 + cycle * 0.42) * (0.3 + streakFade * 0.7);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = st.cyan
          ? `rgba(103, 232, 249, ${alpha})`
          : `rgba(167, 139, 250, ${alpha * 0.8})`;
        ctx.lineWidth = st.size;
        ctx.stroke();
      }

      // Precision rotating HUD rings (fade in around face, stay subtly behind title)
      const hudAlpha = easeOutCubic(clamp01((t - 1.4) / 1.2));
      if (hudAlpha > 0.01) {
        const outerR = (210 + disperseToRing * 72) * baseScale;
        ctx.save();
        ctx.translate(cx, cy);

        // Outer solid thin ring with orbiting beacon
        ctx.rotate(t * 0.16);
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(34, 211, 238, ${hudAlpha * (disperseToRing > 0.8 ? 0.16 : 0.34)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Two glowing arc segments
        ctx.beginPath();
        ctx.arc(0, 0, outerR + 10 * baseScale, 0, Math.PI * 0.45);
        ctx.strokeStyle = `rgba(103, 232, 249, ${hudAlpha * 0.55})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, outerR + 10 * baseScale, Math.PI, Math.PI * 1.45);
        ctx.stroke();

        // Orbiting bright beacon node
        ctx.beginPath();
        ctx.arc(outerR, 0, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${hudAlpha * 0.9})`;
        ctx.fill();

        // Inner dashed counter-rotating ring
        ctx.rotate(-t * 0.28);
        ctx.setLineDash([5, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, outerR * 0.78, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(56, 189, 248, ${hudAlpha * (disperseToRing > 0.8 ? 0.14 : 0.28)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Compute shockwave pulse rings during Act 3 burst (t ~ 4.0 -> 5.6)
      if (t > 3.9 && t < 5.7) {
        for (const delay of [0, 0.24]) {
          const wt = clamp01((t - 3.9 - delay) / 1.45);
          if (wt > 0 && wt < 1) {
            const wr = (30 + easeOutCubic(wt) * 520) * baseScale;
            ctx.beginPath();
            ctx.arc(cx, cy, wr, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(103, 232, 249, ${(1 - wt) * 0.55})`;
            ctx.lineWidth = (1 - wt) * 4 + 0.6;
            ctx.stroke();
          }
        }
      }

      // Project all facial / orbital particles
      const yaw = Math.sin(t * 0.7) * 0.28 * (1 - disperseToRing) + (t * 0.12) * disperseToRing;
      const pitch = Math.sin(t * 0.48) * 0.08 * (1 - disperseToRing);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const projected = new Array<{ x: number; y: number; z: number; scanBoost: number; p: FacePoint }>(pts.length);

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        // Interpolate Start -> Face -> Orbital Ring
        const bx = p.sx + (p.fx - p.sx) * formFace;
        const by = p.sy + (p.fy - p.sy) * formFace;
        const bz = p.sz + (p.fz - p.sz) * formFace;

        // Ambient gentle swirl once in orbital title hold
        const swirlA = disperseToRing * (t - 4.0) * 0.22;
        const oxRot = p.ox * Math.cos(swirlA) - p.oy * Math.sin(swirlA);
        const oyRot = p.ox * Math.sin(swirlA) + p.oy * Math.cos(swirlA);

        const tx = bx + (oxRot * 1.48 - bx) * disperseToRing;
        const ty = by + (oyRot * 1.25 - by) * disperseToRing;
        const tz = bz + (p.oz - bz) * disperseToRing;

        // 3D rotation
        const x1 = tx * cosY + tz * sinY;
        const z1 = -tx * sinY + tz * cosY;
        const y2 = ty * cosP - z1 * sinP;
        const z2 = ty * sinP + z1 * cosP;

        const persp = 640 / Math.max(120, 640 - z2);
        const scanBoost = scanActive ? Math.exp(-Math.pow((p.fy - scanY) / 24, 2)) : 0;

        projected[i] = {
          x: cx + x1 * persp * baseScale,
          y: cy + y2 * persp * baseScale,
          z: z2,
          scanBoost,
          p,
        };
      }

      // Draw neural wireframe edges during Act 2
      if (meshAlpha > 0.02) {
        for (let i = 0; i < edges.length; i++) {
          const [aIdx, bIdx] = edges[i];
          const a = projected[aIdx];
          const b = projected[bIdx];
          const boost = Math.max(a.scanBoost, b.scanBoost);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle =
            boost > 0.35
              ? `rgba(224, 242, 254, ${(0.35 + boost * 0.5) * meshAlpha})`
              : `rgba(34, 211, 238, ${0.26 * meshAlpha})`;
          ctx.lineWidth = boost > 0.35 ? 1.15 : 0.72;
          ctx.stroke();
        }
      }

      // Draw glowing particles
      const particleDim = disperseToRing > 0.7 ? 0.38 : 1;
      for (let i = 0; i < projected.length; i++) {
        const q = projected[i];
        const alpha = Math.min(1, (0.35 + formFace * 0.55) * q.p.bright + q.scanBoost * 0.6) * particleDim;
        const radius = (q.p.size + q.scanBoost * 1.4) * (0.75 + baseScale * 0.28);

        if (q.p.landmark && (formFace > 0.4 || q.scanBoost > 0.25) && disperseToRing < 0.85) {
          ctx.beginPath();
          ctx.arc(q.x, q.y, radius * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(34, 211, 238, ${(0.12 + q.scanBoost * 0.28) * particleDim})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(q.x, q.y, radius, 0, Math.PI * 2);
        ctx.fillStyle =
          q.scanBoost > 0.45
            ? `rgba(240, 249, 255, ${Math.min(1, alpha * 1.25)})`
            : q.p.landmark
            ? `rgba(103, 232, 249, ${alpha})`
            : `rgba(96, 165, 250, ${alpha * 0.85})`;
        ctx.fill();
      }

      // Draw sweeping biometric scan laser beam across face (Act 2)
      if (scanActive) {
        const beamY = cy + scanY * baseScale;
        const bw = 200 * baseScale;
        const beamGrad = ctx.createLinearGradient(cx - bw, beamY, cx + bw, beamY);
        beamGrad.addColorStop(0, 'rgba(34,211,238,0)');
        beamGrad.addColorStop(0.25, 'rgba(34,211,238,0.85)');
        beamGrad.addColorStop(0.5, 'rgba(255,255,255,1)');
        beamGrad.addColorStop(0.75, 'rgba(34,211,238,0.85)');
        beamGrad.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cx - bw, beamY - 1.2, bw * 2, 2.4);

        const halo = ctx.createLinearGradient(0, beamY - 30, 0, beamY + 30);
        halo.addColorStop(0, 'rgba(34,211,238,0)');
        halo.addColorStop(0.5, 'rgba(34,211,238,0.2)');
        halo.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(cx - bw, beamY - 30, bw * 2, 60);
      }

      // Corner targeting brackets snapping around face during Act 2
      if (t > 1.8 && t < 4.5) {
        const snap = easeOutExpo(clamp01((t - 1.8) / 0.7));
        const fade = 1 - easeInOutCubic(clamp01((t - 3.9) / 0.6));
        const br = (210 - snap * 44) * baseScale;
        const len = 28 * baseScale;
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.72 * fade * snap})`;
        ctx.lineWidth = 2;
        const corners = [
          [cx - br, cy - br * 1.12, 1, 1],
          [cx + br, cy - br * 1.12, -1, 1],
          [cx - br, cy + br * 1.12, 1, -1],
          [cx + br, cy + br * 1.12, -1, -1],
        ];
        for (const [x, y, sx, sy] of corners) {
          ctx.beginPath();
          ctx.moveTo(x + sx * len, y);
          ctx.lineTo(x, y);
          ctx.lineTo(x, y + sy * len);
          ctx.stroke();
        }
      }

      // Horizontal anamorphic lens flare sweep right before FACEAI title lands (t ~ 4.9 -> 5.8)
      if (t > 4.8 && t < 6.0) {
        const ft = clamp01((t - 4.8) / 1.2);
        const flareAlpha = Math.sin(ft * Math.PI) * 0.7;
        const fw = width * (0.3 + ft * 0.75);
        const flareGrad = ctx.createLinearGradient(cx - fw / 2, cy, cx + fw / 2, cy);
        flareGrad.addColorStop(0, 'rgba(34,211,238,0)');
        flareGrad.addColorStop(0.5, `rgba(224,242,254,${flareAlpha})`);
        flareGrad.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = flareGrad;
        ctx.fillRect(cx - fw / 2, cy - 2, fw, 4);
      }

      // Subtle Act 1 boot pulse ring at origin
      if (t < 1.8 && warpPhase > 0) {
        const pulseR = (10 + easeOutCubic(warpPhase) * 140) * baseScale;
        ctx.beginPath();
        ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - warpPhase) * 0.5})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerSkip]);

  const titleLetters = 'FACEAI'.split('');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(14px)' }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-40 overflow-hidden select-none flex items-center justify-center"
    >
      {/* Full-viewport 60fps Cinematic Intro Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Subtle transition light flash */}
      {flashAlpha > 0.01 && (
        <div
          className="pointer-events-none fixed inset-0 bg-cyan-100 mix-blend-screen z-20"
          style={{ opacity: flashAlpha }}
        />
      )}

      {/* Cinema Letterbox Bars (smoothly open when FACEAI title lands) */}
      <motion.div
        initial={{ height: '9vh' }}
        animate={{ height: showBars ? '9vh' : '0vh' }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed top-0 inset-x-0 z-30 bg-[#010307] border-b border-cyan-400/20"
      />
      <motion.div
        initial={{ height: '9vh' }}
        animate={{ height: showBars ? '9vh' : '0vh' }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed bottom-0 inset-x-0 z-30 bg-[#010307] border-t border-cyan-400/20"
      />

      {/* During Intro Acts 1–3: Floating Cinema Caption + Timeline + Skip */}
      <AnimatePresence>
        {!introDone && (
          <motion.div
            key="intro-hud"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-x-0 bottom-0 z-40 flex flex-col items-center pb-[12vh] px-6 pointer-events-none"
          >
            <motion.p
              key={actText}
              initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.38 }}
              className="font-mono text-[11px] md:text-xs tracking-[0.34em] text-cyan-200/95 uppercase text-center glow-text-cyan mb-4"
            >
              {actText}
            </motion.p>

            {/* Sleek Timeline Bar */}
            <div className="w-60 md:w-80 h-[2px] rounded-full bg-slate-800/80 overflow-hidden mb-4">
              <div
                className="h-full bg-gradient-to-r from-blue-500 via-cyan-300 to-violet-400 shadow-[0_0_12px_#22d3ee]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <button
              type="button"
              onClick={triggerSkip}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full glass-panel border border-cyan-400/25 px-4 py-1.5 font-mono text-[10px] tracking-[0.22em] text-slate-200 hover:text-cyan-200 hover:border-cyan-400/55 transition-colors cursor-pointer"
            >
              <span>SKIP INTRO</span>
              <FastForward className="w-3 h-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Act 4: Monumental Title Card & START PRESENTATION CTA */}
      <AnimatePresence>
        {introDone && (
          <motion.div
            key="title-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65 }}
            className="relative z-30 w-full max-w-4xl flex flex-col items-center text-center px-6"
          >
            {/* Eyebrow pill */}
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-cyan-400/35 bg-cyan-950/40 px-4 py-1.5 backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
              </span>
              <span className="font-mono text-[11px] tracking-[0.26em] text-cyan-200 uppercase">
                System Ready · 10 Keynote Scenes
              </span>
            </motion.div>

            {/* Letter-by-letter dramatic FACEAI reveal */}
            <div className="flex items-baseline justify-center" aria-label="FACEAI">
              {titleLetters.map((ch, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, y: 40, scale: 1.18, filter: 'blur(14px)' }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.72,
                    delay: 0.14 + idx * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-display font-extrabold tracking-[-0.03em] text-gradient-hero glow-text-cyan leading-[0.98] inline-block"
                  style={{ fontSize: 'clamp(3.2rem, 7.6vw, 6.2rem)' }}
                >
                  {ch}
                </motion.span>
              ))}
            </div>

            <motion.span
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.55 }}
              className="block font-heading font-medium text-slate-100/95 tracking-[0.14em] mt-2"
              style={{ fontSize: 'clamp(0.95rem, 1.9vw, 1.45rem)' }}
            >
              — INTERACTIVE PRESENTATION —
            </motion.span>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.72 }}
              className="mt-3.5 max-w-xl text-slate-300/90 font-body text-sm md:text-base tracking-wide"
            >
              Experience the future of intelligent attendance.
            </motion.p>

            {/* Primary CTA + Replay Intro */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.88 }}
              className="mt-9 flex flex-col items-center gap-3.5"
            >
              <button
                type="button"
                onClick={onStart}
                className="group relative inline-flex items-center gap-3.5 rounded-full px-10 py-4 font-display font-semibold tracking-[0.14em] text-sm md:text-base text-slate-950 bg-gradient-to-r from-cyan-300 via-sky-300 to-cyan-200 shadow-[0_0_42px_rgba(34,211,238,0.5),0_12px_32px_rgba(0,0,0,0.55)] hover:shadow-[0_0_60px_rgba(34,211,238,0.8),0_12px_36px_rgba(0,0,0,0.65)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 cursor-pointer overflow-hidden"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <span className="relative">START PRESENTATION</span>
                <ArrowRight className="relative w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={triggerReplay}
                className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.22em] text-slate-400 hover:text-cyan-200 transition-colors cursor-pointer uppercase"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Intro</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
