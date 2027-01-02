import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, RotateCcw, FastForward } from 'lucide-react';

interface LaunchScreenProps {
  onStart: () => void;
}

const INTRO_DURATION = 15.0; // 15-second theatrical opening film

const ACT_LABELS = [
  { start: 0, end: 2.6, text: 'A NEW ERA OF INTELLIGENT VISION' },
  { start: 2.6, end: 5.2, text: 'POWERED BY LINEAR ALGEBRA & DEEP LEARNING' },
  { start: 5.2, end: 8.8, text: 'BIOMETRIC MESH · SVD + ARCFACE 512-D' },
  { start: 8.8, end: 11.4, text: 'EXTRACTING 512-DIMENSIONAL FACE EMBEDDING' },
  { start: 11.4, end: 13.7, text: 'COSINE SIMILARITY · IDENTITY VERIFIED' },
  { start: 13.7, end: 999, text: 'SYSTEM READY · 10 KEYNOTE SCENES' },
];

const MATH_GLYPHS = [
  { text: 'A = UΣVᵀ', angle: -2.4, r: 230, z: -60, size: 22, color: '#a78bfa' },
  { text: 'ℝ⁵¹²', angle: -0.65, r: 255, z: 40, size: 20, color: '#22d3ee' },
  { text: 'Aₖ = UₖΣₖVₖᵀ', angle: 0.72, r: 245, z: -30, size: 18, color: '#38bdf8' },
  { text: 'cos(θ)', angle: 2.35, r: 235, z: 50, size: 19, color: '#67e8f9' },
  { text: 'σ₁ ≥ σ₂ ≥ … ≥ σₖ', angle: 3.1, r: 270, z: -80, size: 15, color: '#c4b5fd' },
  { text: '(A · B) / ||A|| ||B||', angle: -1.55, r: 215, z: 20, size: 15, color: '#7dd3fc' },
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

function smoothWindow(t: number, start: number, fadeIn: number, holdEnd: number, fadeOut: number): number {
  if (t <= start || t >= holdEnd + fadeOut) return 0;
  if (t < start + fadeIn) return easeOutCubic(clamp01((t - start) / fadeIn));
  if (t > holdEnd) return 1 - easeInOutCubic(clamp01((t - holdEnd) / fadeOut));
  return 1;
}

interface IntroParticle {
  // Deep warp start
  sx: number;
  sy: number;
  sz: number;
  // Sculpted 3D face target (Act III)
  fx: number;
  fy: number;
  fz: number;
  // 512-D matrix cylinder/lattice target (Act IV)
  gx: number;
  gy: number;
  gz: number;
  // Final serene orbital ring target (Act VI)
  ox: number;
  oy: number;
  oz: number;
  size: number;
  bright: number;
  landmark: boolean;
  seed: number;
}

function buildIntroParticles(): { pts: IntroParticle[]; edges: [number, number][] } {
  const pts: IntroParticle[] = [];

  let s = 2027;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const add = (fx: number, fy: number, fz: number, size: number, bright: number, landmark: boolean) => {
    const idx = pts.length;
    const angle = rand() * Math.PI * 2;
    const dist = 300 + rand() * 580;

    // 3D embedding lattice cylinder coords (32 cols x ~12 rows)
    const cols = 28;
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const gx = (col / (cols - 1) - 0.5) * 380;
    const gy = (row / 12 - 0.5) * 190;
    const gz = Math.sin((col / cols) * Math.PI * 2) * 58;

    // Final golden-angle orbital constellation
    const ringA = idx * 0.6180339887 * Math.PI * 2;
    const ringR = 230 + (rand() - 0.5) * 110;

    pts.push({
      sx: Math.cos(angle) * dist,
      sy: Math.sin(angle) * dist * 0.72,
      sz: -480 + rand() * 780,
      fx,
      fy,
      fz,
      gx,
      gy,
      gz,
      ox: Math.cos(ringA) * ringR,
      oy: Math.sin(ringA) * ringR * 0.84,
      oz: (rand() - 0.5) * 160,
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
    add(Math.cos(t) * 116 * jaw, Math.sin(t) * 150, -Math.abs(Math.cos(t)) * 22 + 12, 2.0, 0.88, true);
  }

  // Facial 3D surface lattice
  for (let r = 0; r < 11; r++) {
    const ny = -0.82 + (r / 10) * 1.64;
    const hw = Math.sqrt(Math.max(0.05, 1 - ny * ny)) * (ny > 0 ? 1 - 0.16 * ny : 1);
    const cols = Math.max(5, Math.round(hw * 11));
    for (let c = 0; c < cols; c++) {
      const nx = cols === 1 ? 0 : -1 + (c / (cols - 1)) * 2;
      const noseBoost = Math.exp(-Math.pow(nx / 0.18, 2) - Math.pow((ny - 0.05) / 0.25, 2)) * 27;
      const z = Math.sqrt(Math.max(0, 1 - nx * nx * 0.85 - ny * ny * 0.82)) * 58 + noseBoost;
      add(nx * hw * 107, ny * 138, z, 1.35, 0.52, false);
    }
  }

  // Eyebrows
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      add(side * (22 + t * 48), -48 - Math.sin(t * Math.PI) * 9 + t * 3, 56 - t * 14, 1.9, 0.94, true);
    }
  }

  // Eyes + irises
  for (const side of [-1, 1]) {
    const cx = side * 44;
    const cy = -26;
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      add(cx + Math.cos(t) * 20, cy + Math.sin(t) * 8.5, 52, 1.85, 1, true);
    }
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * Math.PI * 2;
      add(cx + Math.cos(t) * 5.6, cy + Math.sin(t) * 5.6, 56, 1.75, 1, true);
    }
    add(cx, cy, 58, 2.9, 1, true);
  }

  // Nose bridge & wings
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    add(0, -26 + t * 56, 62 + t * 24, 1.9, 0.95, true);
  }
  for (let i = 0; i < 9; i++) {
    const t = -1 + (i / 8) * 2;
    add(t * 21, 31 + Math.abs(t) * 4, 72 - Math.abs(t) * 14, 1.8, 0.9, true);
  }

  // Mouth
  for (let i = 0; i < 16; i++) {
    const t = -1 + (i / 15) * 2;
    add(t * 32, 66 - Math.cos(t * Math.PI) * 5, 66 - Math.abs(t) * 16, 1.75, 0.92, true);
    if (i % 2 === 0) add(t * 28, 74 + Math.cos(t * Math.PI * 0.5) * 5.5, 64 - Math.abs(t) * 16, 1.45, 0.78, false);
  }

  // Neighbor edges for wireframe face mesh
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

function formatTime(sec: number): string {
  const s = Math.max(0, Math.min(INTRO_DURATION, sec));
  return `00:${String(Math.floor(s)).padStart(2, '0')}`;
}

export function LaunchScreen({ onStart }: LaunchScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startTimeRef = useRef<number>(0);
  const skippedRef = useRef(false);
  const introDoneRef = useRef(false);
  const showBarsRef = useRef(true);
  const lastFlashActiveRef = useRef(false);
  const lastActIdxRef = useRef(0);

  const [introDone, setIntroDone] = useState(false);
  const [actText, setActText] = useState(ACT_LABELS[0].text);
  const [elapsedSec, setElapsedSec] = useState(0);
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
    setElapsedSec(INTRO_DURATION);
    setActText(ACT_LABELS[5].text);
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
    setElapsedSec(0);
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
    if (prefersReduced) {
      triggerSkip();
    }

    const { pts, edges } = buildIntroParticles();

    // 140 radial warp stars for deep cinema parallax
    const stars = Array.from({ length: 140 }, (_, i) => ({
      angle: ((i * 137.508) * Math.PI) / 180,
      radius: 0.05 + ((i * 31) % 100) / 100,
      speed: 0.22 + (i % 6) * 0.11,
      size: 0.7 + (i % 3) * 0.55,
      tint: i % 4 === 0 ? 'violet' : i % 3 === 0 ? 'white' : 'cyan',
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
    let lastUiPush = 0;

    const frame = (now: number) => {
      const rawElapsed = (now - startTimeRef.current) / 1000;
      const t = skippedRef.current ? 16.5 + rawElapsed : rawElapsed;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const baseScale = Math.min(width / 1220, height / 700, 1.24) * 1.1;

      // Clean milestone UI updates (never stale closure)
      if (!skippedRef.current && !introDoneRef.current) {
        if (now - lastUiPush > 55) {
          lastUiPush = now;
          setProgress(Math.min(100, (t / INTRO_DURATION) * 100));
          setElapsedSec(t);
        }
        const actIdx = ACT_LABELS.findIndex((a) => t >= a.start && t < a.end);
        if (actIdx !== -1 && actIdx !== lastActIdxRef.current) {
          lastActIdxRef.current = actIdx;
          setActText(ACT_LABELS[actIdx].text);
        }
        // Subtle theatrical flash right as match bursts into title card
        if (t >= 12.95 && t <= 13.85) {
          const ft = (t - 12.95) / 0.9;
          lastFlashActiveRef.current = true;
          setFlashAlpha(Math.sin(ft * Math.PI) * 0.44);
        } else if (lastFlashActiveRef.current) {
          lastFlashActiveRef.current = false;
          setFlashAlpha(0);
        }
        if (t >= 13.5 && showBarsRef.current) {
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
          setElapsedSec(INTRO_DURATION);
          setShowBars(false);
          setActText(ACT_LABELS[5].text);
        }
      }

      // Morph curves across the 6 theatrical acts
      const toFace = easeOutExpo(clamp01((t - 4.4) / 2.2)); // Act II->III
      const toGrid = easeInOutCubic(clamp01((t - 8.7) / 1.55)); // Act III->IV
      const toRing = easeInOutCubic(clamp01((t - 11.5) / 1.85)); // Act IV->VI

      const meshAlpha =
        smoothWindow(t, 5.2, 1.0, 8.2, 0.95);

      const mathAlpha = smoothWindow(t, 2.3, 0.9, 4.9, 1.0);

      // Dual biometric scan passes during Act III
      const scan1 = t > 5.7 && t < 7.25 ? clamp01((t - 5.7) / 1.55) : -1;
      const scan2 = t > 7.25 && t < 8.65 ? 1 - clamp01((t - 7.25) / 1.4) : -1;
      const activeScanNorm = scan1 >= 0 ? scan1 : scan2;
      const scanActive = activeScanNorm >= 0;
      const scanY = -172 + activeScanNorm * 344;
      const scanIsViolet = scan2 >= 0;

      // Central atmospheric radial core glow (breathes & shifts hue gently across acts)
      const nebulaR = (210 + Math.sin(t * 0.9) * 32 + toRing * 165) * baseScale;
      const nebulaAlpha =
        t < 1.5
          ? easeOutCubic(t / 1.5) * 0.34
          : t < 13.7
          ? 0.28 + toFace * 0.1 * (1 - toRing) + (scanIsViolet ? 0.08 : 0)
          : 0.22 + Math.sin(t * 0.9) * 0.035;
      const coreGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, nebulaR);
      coreGrad.addColorStop(
        0,
        scanIsViolet
          ? `rgba(129, 140, 248, ${nebulaAlpha})`
          : `rgba(34, 211, 238, ${nebulaAlpha})`
      );
      coreGrad.addColorStop(0.42, `rgba(37, 99, 235, ${nebulaAlpha * 0.5})`);
      coreGrad.addColorStop(0.76, `rgba(124, 58, 237, ${nebulaAlpha * 0.22})`);
      coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, width, height);

      // Act I & II radial warp starfield streaks (calm down smoothly by Act VI)
      const streakIntensity = 1 - easeInOutCubic(clamp01((t - 3.6) / 3.2));
      const maxDim = Math.hypot(width, height) * 0.65;
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const speedMul = 0.16 + streakIntensity * 0.88;
        const cycle = (st.radius + t * st.speed * speedMul) % 1;
        const rNow = cycle * maxDim;
        const rPrev = Math.max(0, cycle - (0.012 + streakIntensity * 0.095)) * maxDim;
        const x1 = cx + Math.cos(st.angle) * rNow;
        const y1 = cy + Math.sin(st.angle) * rNow * 0.86;
        const x0 = cx + Math.cos(st.angle) * rPrev;
        const y0 = cy + Math.sin(st.angle) * rPrev * 0.86;
        const alpha = (0.1 + cycle * 0.4) * (0.28 + streakIntensity * 0.72);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle =
          st.tint === 'violet'
            ? `rgba(167, 139, 250, ${alpha * 0.8})`
            : st.tint === 'white'
            ? `rgba(224, 242, 254, ${alpha * 0.85})`
            : `rgba(103, 232, 249, ${alpha})`;
        ctx.lineWidth = st.size;
        ctx.stroke();
      }

      // Act I expanding sonar boot rings
      if (t < 3.4) {
        for (let k = 0; k < 3; k++) {
          const wt = clamp01((t - k * 0.55) / 1.9);
          if (wt > 0 && wt < 1) {
            ctx.beginPath();
            ctx.arc(cx, cy, (20 + easeOutCubic(wt) * 320) * baseScale, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - wt) * 0.36})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        }
      }

      // Precision rotating HUD rings (fade in during Act II, stay subtly behind Title)
      const hudAlpha = easeOutCubic(clamp01((t - 2.2) / 1.8));
      if (hudAlpha > 0.01) {
        const ringAlphaMul = toRing > 0.7 ? 0.2 : 0.42;
        const outerR = (218 + toGrid * 24 + toRing * 68) * baseScale;
        ctx.save();
        ctx.translate(cx, cy);

        // Main outer ring with glowing arc segments
        ctx.rotate(t * 0.14);
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(34, 211, 238, ${hudAlpha * ringAlphaMul * 0.75})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, outerR + 12 * baseScale, 0, Math.PI * 0.42);
        ctx.strokeStyle = `rgba(103, 232, 249, ${hudAlpha * (toRing > 0.7 ? 0.28 : 0.65)})`;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, outerR + 12 * baseScale, Math.PI, Math.PI * 1.42);
        ctx.stroke();

        // Orbiting bright beacon node
        ctx.beginPath();
        ctx.arc(outerR, 0, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${hudAlpha * 0.9})`;
        ctx.fill();

        // Dashed counter-rotating inner ring + precision tick marks
        ctx.rotate(-t * 0.25);
        ctx.setLineDash([5, 11]);
        ctx.beginPath();
        ctx.arc(0, 0, outerR * 0.78, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(129, 140, 248, ${hudAlpha * ringAlphaMul * 0.65})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.setLineDash([]);

        if (toRing < 0.85) {
          for (let deg = 0; deg < 360; deg += 15) {
            const rad = (deg * Math.PI) / 180;
            const major = deg % 45 === 0;
            const r1 = outerR * (major ? 0.87 : 0.91);
            const r2 = outerR * 0.95;
            ctx.beginPath();
            ctx.moveTo(Math.cos(rad) * r1, Math.sin(rad) * r1);
            ctx.lineTo(Math.cos(rad) * r2, Math.sin(rad) * r2);
            ctx.strokeStyle = `rgba(103, 232, 249, ${hudAlpha * (major ? 0.45 : 0.18) * (1 - toRing)})`;
            ctx.lineWidth = major ? 1.4 : 0.8;
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Act II floating glowing mathematical formulas in 3D space
      if (mathAlpha > 0.02) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < MATH_GLYPHS.length; i++) {
          const g = MATH_GLYPHS[i];
          const a = g.angle + (t - 2.3) * 0.16;
          const gx = Math.cos(a) * g.r * baseScale;
          const gy = Math.sin(a) * g.r * 0.52 * baseScale;
          const driftY = Math.sin(t * 1.4 + i) * 8;
          ctx.font = `600 ${Math.round(g.size * baseScale)}px "Space Grotesk", "JetBrains Mono", sans-serif`;
          ctx.fillStyle = g.color;
          ctx.globalAlpha = mathAlpha * (0.48 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + i)));
          ctx.fillText(g.text, cx + gx, cy + gy + driftY);
        }
        ctx.restore();
      }

      // Project particles smoothly across: Warp -> Face -> 512-D Grid -> Orbital Constellation
      const yaw =
        toRing > 0.01
          ? (t - 11.5) * 0.16
          : toGrid > 0.01
          ? Math.sin(t * 0.8) * 0.36 * toGrid
          : Math.sin(t * 0.65) * 0.28;
      const pitch = Math.sin(t * 0.44) * 0.08 * (1 - toRing);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const projected = new Array<{ x: number; y: number; z: number; scanBoost: number; p: IntroParticle }>(pts.length);

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        // Stage 1: Warp -> Face
        let tx = p.sx + (p.fx - p.sx) * toFace;
        let ty = p.sy + (p.fy - p.sy) * toFace;
        let tz = p.sz + (p.fz - p.sz) * toFace;

        // Stage 2: Face -> 512-D Embedding Matrix Cylinder
        tx = tx + (p.gx - tx) * toGrid;
        ty = ty + (p.gy - ty) * toGrid;
        tz = tz + (p.gz - tz) * toGrid;

        // Stage 3: Matrix -> Serene Orbital Constellation behind title
        const swirl = toRing * (t - 11.5) * 0.14;
        const oxR = p.ox * Math.cos(swirl) - p.oy * Math.sin(swirl);
        const oyR = p.ox * Math.sin(swirl) + p.oy * Math.cos(swirl);
        tx = tx + (oxR * 1.4 - tx) * toRing;
        ty = ty + (oyR * 1.24 - ty) * toRing;
        tz = tz + (p.oz - tz) * toRing;

        // 3D rotation
        const x1 = tx * cosY + tz * sinY;
        const z1 = -tx * sinY + tz * cosY;
        const y2 = ty * cosP - z1 * sinP;
        const z2 = ty * sinP + z1 * cosP;

        const persp = 660 / Math.max(120, 660 - z2);
        const scanBoost = scanActive ? Math.exp(-Math.pow((p.fy - scanY) / 24, 2)) : 0;

        projected[i] = {
          x: cx + x1 * persp * baseScale,
          y: cy + y2 * persp * baseScale,
          z: z2,
          scanBoost,
          p,
        };
      }

      // Draw neural wireframe mesh during Act III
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
              ? scanIsViolet
                ? `rgba(196, 181, 253, ${(0.38 + boost * 0.5) * meshAlpha})`
                : `rgba(224, 242, 254, ${(0.38 + boost * 0.5) * meshAlpha})`
              : `rgba(34, 211, 238, ${0.28 * meshAlpha})`;
          ctx.lineWidth = boost > 0.35 ? 1.2 : 0.72;
          ctx.stroke();
        }
      }

      // Draw particles (morphing into crisp glowing square nodes during Act IV 512-D matrix!)
      const particleDim = toRing > 0.7 ? 0.36 : toFace < 0.2 ? 0.55 : 1;
      const drawAsSquares = toGrid > 0.3 && toRing < 0.65;
      for (let i = 0; i < projected.length; i++) {
        const q = projected[i];
        const alpha =
          Math.min(1, (0.35 + toFace * 0.55) * q.p.bright + q.scanBoost * 0.65) * particleDim;
        const r = (q.p.size + q.scanBoost * 1.45) * (0.76 + baseScale * 0.26);

        if (drawAsSquares) {
          const side = r * 2.2;
          const pulse = 0.6 + 0.4 * Math.sin(t * 4.5 + q.p.seed);
          ctx.fillStyle =
            i % 3 === 0
              ? `rgba(167, 139, 250, ${alpha * pulse})`
              : `rgba(34, 211, 238, ${alpha * pulse})`;
          ctx.fillRect(q.x - side / 2, q.y - side / 2, side, side);
        } else {
          if (q.p.landmark && (toFace > 0.4 || q.scanBoost > 0.25) && toRing < 0.8) {
            ctx.beginPath();
            ctx.arc(q.x, q.y, r * 2.6, 0, Math.PI * 2);
            ctx.fillStyle = scanIsViolet
              ? `rgba(129, 140, 248, ${(0.14 + q.scanBoost * 0.3) * particleDim})`
              : `rgba(34, 211, 238, ${(0.13 + q.scanBoost * 0.3) * particleDim})`;
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
          ctx.fillStyle =
            q.scanBoost > 0.45
              ? `rgba(240, 249, 255, ${Math.min(1, alpha * 1.25)})`
              : q.p.landmark
              ? `rgba(103, 232, 249, ${alpha})`
              : `rgba(96, 165, 250, ${alpha * 0.85})`;
          ctx.fill();
        }
      }

      // Sweeping dual biometric laser beam (Act III)
      if (scanActive) {
        const beamY = cy + scanY * baseScale;
        const bw = 205 * baseScale;
        const beamGrad = ctx.createLinearGradient(cx - bw, beamY, cx + bw, beamY);
        const mid = scanIsViolet ? 'rgba(196,181,253,0.9)' : 'rgba(34,211,238,0.9)';
        beamGrad.addColorStop(0, 'rgba(34,211,238,0)');
        beamGrad.addColorStop(0.25, mid);
        beamGrad.addColorStop(0.5, 'rgba(255,255,255,1)');
        beamGrad.addColorStop(0.75, mid);
        beamGrad.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cx - bw, beamY - 1.3, bw * 2, 2.6);

        const halo = ctx.createLinearGradient(0, beamY - 34, 0, beamY + 34);
        halo.addColorStop(0, 'rgba(34,211,238,0)');
        halo.addColorStop(0.5, scanIsViolet ? 'rgba(129,140,248,0.22)' : 'rgba(34,211,238,0.22)');
        halo.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(cx - bw, beamY - 34, bw * 2, 68);
      }

      // Corner targeting brackets snapping around face during Act III
      if (t > 5.0 && t < 8.95) {
        const snap = easeOutExpo(clamp01((t - 5.0) / 0.8));
        const fade = 1 - easeInOutCubic(clamp01((t - 8.2) / 0.7));
        const br = (218 - snap * 48) * baseScale;
        const len = 30 * baseScale;
        ctx.strokeStyle = `rgba(103, 232, 249, ${0.78 * fade * snap})`;
        ctx.lineWidth = 2.1;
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

      // Act V: Cosine Similarity Vector Convergence (A & B swing together -> Match!)
      const vecAlpha = smoothWindow(t, 11.2, 0.45, 12.6, 0.65);
      if (vecAlpha > 0.02) {
        const converge = easeInOutCubic(clamp01((t - 11.35) / 1.25));
        const angleA = -0.35;
        const angleB = -0.35 - (1 - converge) * 0.95; // closes cleanly to θ → 0°
        const len = 185 * baseScale;
        const ox = cx - 40 * baseScale;
        const oy = cy + 68 * baseScale;

        // Angular arc
        ctx.beginPath();
        ctx.arc(ox, oy, 72 * baseScale, angleB, angleA);
        ctx.strokeStyle = `rgba(52, 211, 153, ${vecAlpha * 0.85})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Vector A (cyan)
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(angleA) * len, oy + Math.sin(angleA) * len);
        ctx.strokeStyle = `rgba(34, 211, 238, ${vecAlpha})`;
        ctx.lineWidth = 3.2;
        ctx.stroke();

        // Vector B (violet -> emerald when matched)
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(angleB) * len, oy + Math.sin(angleB) * len);
        ctx.strokeStyle =
          converge > 0.85
            ? `rgba(52, 211, 153, ${vecAlpha})`
            : `rgba(167, 139, 250, ${vecAlpha})`;
        ctx.lineWidth = 3.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(ox, oy, 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 250, 252, ${vecAlpha})`;
        ctx.fill();
      }

      // Act V Triple Shockwave Burst right on Identity Verification (t ~ 12.4 -> 14.2)
      if (t > 12.35 && t < 14.4) {
        for (const delay of [0, 0.22, 0.44]) {
          const wt = clamp01((t - 12.35 - delay) / 1.45);
          if (wt > 0 && wt < 1) {
            ctx.beginPath();
            ctx.arc(cx, cy, (26 + easeOutCubic(wt) * 580) * baseScale, 0, Math.PI * 2);
            ctx.strokeStyle =
              delay === 0.22
                ? `rgba(167, 139, 250, ${(1 - wt) * 0.5})`
                : `rgba(103, 232, 249, ${(1 - wt) * 0.6})`;
            ctx.lineWidth = (1 - wt) * 4.5 + 0.6;
            ctx.stroke();
          }
        }
      }

      // Anamorphic horizontal lens flare sweeping across into Title Reveal
      if (t > 12.55 && t < 13.95) {
        const ft = clamp01((t - 12.55) / 1.4);
        const flareAlpha = Math.sin(ft * Math.PI) * 0.78;
        const fw = width * (0.28 + ft * 0.85);
        const flareGrad = ctx.createLinearGradient(cx - fw / 2, cy, cx + fw / 2, cy);
        flareGrad.addColorStop(0, 'rgba(34,211,238,0)');
        flareGrad.addColorStop(0.5, `rgba(224,242,254,${flareAlpha})`);
        flareGrad.addColorStop(1, 'rgba(34,211,238,0)');
        ctx.fillStyle = flareGrad;
        ctx.fillRect(cx - fw / 2, cy - 2.4, fw, 4.8);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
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
      {/* Full-viewport 60fps 15s Theatrical Intro Canvas */}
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
        initial={{ height: '9.5vh' }}
        animate={{ height: showBars ? '9.5vh' : '0vh' }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed top-0 inset-x-0 z-30 bg-[#010307] border-b border-cyan-400/20"
      />
      <motion.div
        initial={{ height: '9.5vh' }}
        animate={{ height: showBars ? '9.5vh' : '0vh' }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed bottom-0 inset-x-0 z-30 bg-[#010307] border-t border-cyan-400/20"
      />

      {/* During Intro Acts I–V: Floating Cinema Caption + Timecode + Timeline + Skip */}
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
              initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45 }}
              className="font-mono text-[11px] md:text-xs tracking-[0.34em] text-cyan-100 uppercase text-center glow-text-cyan mb-3.5"
            >
              {actText}
            </motion.p>

            {/* Sleek Timeline Bar with Timecode */}
            <div className="w-64 md:w-96 flex items-center gap-3 mb-4">
              <span className="font-mono text-[10px] text-cyan-300/90 tabular-nums">
                {formatTime(elapsedSec)}
              </span>
              <div className="flex-1 h-[2.5px] rounded-full bg-slate-800/85 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 via-cyan-300 to-violet-400 shadow-[0_0_12px_#22d3ee]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {formatTime(INTRO_DURATION)}
              </span>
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

      {/* Act VI: Monumental Title Card & START PRESENTATION CTA */}
      <AnimatePresence>
        {introDone && (
          <motion.div
            key="title-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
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
                  initial={{ opacity: 0, y: 42, scale: 1.2, filter: 'blur(14px)' }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.78,
                    delay: 0.14 + idx * 0.075,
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
              transition={{ duration: 0.65, delay: 0.58 }}
              className="block font-heading font-medium text-slate-100/95 tracking-[0.14em] mt-2"
              style={{ fontSize: 'clamp(0.95rem, 1.9vw, 1.45rem)' }}
            >
              — INTERACTIVE PRESENTATION —
            </motion.span>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.76 }}
              className="mt-3.5 max-w-xl text-slate-300/90 font-body text-sm md:text-base tracking-wide"
            >
              Experience the future of intelligent attendance.
            </motion.p>

            {/* Primary CTA + Replay Intro */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.92 }}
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
                <span>Replay 15s Intro</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
