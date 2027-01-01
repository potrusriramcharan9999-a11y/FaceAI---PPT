/**
 * High-clarity mathematical SVD engine for Slide 06.
 * Generates a crisp 60×60 sculptural studio-lit grayscale synthetic portrait matrix A
 * and computes its exact Singular Value Decomposition A = U Σ Vᵀ via symmetric Jacobi
 * eigen-decomposition on AᵀA. Cached once in memory for instant interactive k-slider updates.
 */

export interface SVDResult {
  size: number;
  original: Float64Array; // size * size in [0, 255]
  singularValues: Float64Array; // descending, length = size
  U: Float64Array[];
  V: Float64Array[];
  totalEnergy: number;
}

const SIZE = 60;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function gaussian(x: number, y: number, cx: number, cy: number, rx: number, ry: number): number {
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return Math.exp(-(dx * dx + dy * dy));
}

/**
 * Generates a clean, crisp, high-contrast studio-lit abstract portrait (no distracting grid)
 * with sharp facial planes, luminous catchlights, and sculptural rim lighting.
 */
function buildSyntheticPortrait(n: number): Float64Array {
  const data = new Float64Array(n * n);

  for (let r = 0; r < n; r++) {
    const y = (r / (n - 1)) * 2 - 1;
    for (let c = 0; c < n; c++) {
      const x = (c / (n - 1)) * 2 - 1;

      // Smooth dark studio backdrop with subtle soft radial halo behind head
      let val = 14 + 34 * gaussian(x, y, 0, -0.08, 0.72, 0.78) + 12 * (1 - Math.abs(y) * 0.65);

      // Shoulders silhouette (anti-aliased edge via smoothstep)
      const shoulderD = Math.sqrt(Math.pow(x / 0.86, 2) + Math.pow((y - 1.1) / 0.54, 2));
      const shoulderMask = 1 - smoothstep(0.95, 1.03, shoulderD);
      if (shoulderMask > 0) {
        const coat =
          38 +
          38 * clamp(1 - shoulderD, 0, 1) +
          36 * gaussian(x, y, -0.34, 0.72, 0.36, 0.32) +
          24 * gaussian(x, y, 0.36, 0.76, 0.24, 0.26);
        val = val * (1 - shoulderMask) + coat * shoulderMask;

        // Collar V highlight
        const collar = Math.exp(-Math.pow((Math.abs(x) - (y - 0.52) * 0.75) / 0.055, 2)) * (y > 0.56 && y < 0.88 ? 1 : 0);
        val += 46 * collar * shoulderMask;
      }

      // Neck column with sculpted shadow beneath jawline
      const neckMask = (1 - smoothstep(0.17, 0.22, Math.abs(x))) * smoothstep(0.24, 0.32, y) * (1 - smoothstep(0.7, 0.8, y));
      if (neckMask > 0) {
        const cyl = Math.sqrt(Math.max(0, 1 - Math.pow(x / 0.22, 2)));
        const chinShadow = smoothstep(0.28, 0.52, y) * 0.75 + 0.25;
        const neckVal = (74 + 92 * cyl) * chinShadow;
        val = val * (1 - neckMask) + neckVal * neckMask;
      }

      // Soft ears
      for (const side of [-1, 1]) {
        const earD = Math.sqrt(Math.pow((x - side * 0.455) / 0.07, 2) + Math.pow((y + 0.02) / 0.14, 2));
        const earMask = 1 - smoothstep(0.86, 1.05, earD);
        if (earMask > 0) {
          const earVal = 112 + 34 * clamp(1 - earD, 0, 1) - 36 * gaussian(x, y, side * 0.455, -0.02, 0.032, 0.075);
          val = val * (1 - earMask) + earVal * earMask;
        }
      }

      // Sculptural head oval with crisp jawline taper
      const jawTaper = y > -0.05 ? 1 - 0.16 * Math.pow(clamp((y + 0.05) / 0.62, 0, 1), 1.7) : 1;
      const headRx = 0.44 * jawTaper;
      const headD = Math.sqrt(Math.pow(x / headRx, 2) + Math.pow((y + 0.07) / 0.56, 2));
      const headMask = 1 - smoothstep(0.955, 1.02, headD);

      if (headMask > 0) {
        const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, headD * headD)));
        const keyLight = clamp(0.68 - x * 0.45 - y * 0.22, 0.18, 1.0);
        const rimRight = Math.pow(clamp(x / headRx, 0, 1), 3.2) * (1 - clamp(Math.abs(y + 0.06) / 0.58, 0, 1)) * 0.55;
        let face = 64 + 158 * dome * (0.48 + 0.56 * keyLight) + 78 * rimRight;

        // Forehead & cheekbone sculpting
        face += 30 * gaussian(x, y, -0.08, -0.25, 0.22, 0.11);
        face += 38 * gaussian(x, y, -0.19, 0.04, 0.14, 0.1);
        face += 24 * gaussian(x, y, 0.19, 0.04, 0.13, 0.1);
        face += 22 * gaussian(x, y, 0, 0.4, 0.095, 0.05); // chin highlight

        // Subtle jaw contour shading
        face -= 22 * gaussian(x, y, 0.28, 0.24, 0.13, 0.18);
        face -= 14 * gaussian(x, y, -0.32, 0.22, 0.11, 0.18);

        // Eye sockets
        face -= 68 * gaussian(x, y, -0.165, -0.085, 0.105, 0.06);
        face -= 64 * gaussian(x, y, 0.165, -0.085, 0.105, 0.06);

        // Crisp arched eyebrows
        face -= 115 * gaussian(x, y, -0.165, -0.172 + Math.pow(x + 0.165, 2) * 1.6, 0.115, 0.021);
        face -= 110 * gaussian(x, y, 0.165, -0.172 + Math.pow(x - 0.165, 2) * 1.6, 0.115, 0.021);

        // Upper eyelid crease
        face -= 45 * gaussian(x, y, -0.165, -0.118, 0.078, 0.014);
        face -= 42 * gaussian(x, y, 0.165, -0.118, 0.078, 0.014);

        // Crisp eyes: bright sclera + sharp dark iris + bright specular catchlight
        for (const side of [-1, 1]) {
          const ex = side * 0.165;
          const ey = -0.082;
          const sclera = gaussian(x, y, ex, ey, 0.068, 0.026);
          face += 108 * sclera;
          const irisD = Math.hypot((x - ex) / 0.032, (y - ey) / 0.032);
          const irisMask = 1 - smoothstep(0.75, 1.05, irisD);
          face = face * (1 - irisMask) + 22 * irisMask;
          // Sharp catchlight dot
          face += 185 * gaussian(x, y, ex - 0.011, ey - 0.01, 0.012, 0.012);
        }

        // Crisp nose bridge, tip highlight, side shadow, nostrils
        face += 56 * gaussian(x, y, -0.008, 0.015, 0.042, 0.155);
        face += 52 * gaussian(x, y, -0.006, 0.125, 0.052, 0.038);
        face -= 32 * gaussian(x, y, 0.062, 0.035, 0.038, 0.13);
        face -= 78 * gaussian(x, y, -0.048, 0.156, 0.022, 0.015);
        face -= 78 * gaussian(x, y, 0.048, 0.156, 0.022, 0.015);

        // Philtrum & crisp lips
        face -= 22 * gaussian(x, y, 0, 0.215, 0.022, 0.032);
        const mouthY = 0.275 + 0.024 * Math.pow(x / 0.18, 2);
        face -= 96 * gaussian(x, y, 0, mouthY, 0.125, 0.013); // lip line
        face -= 48 * gaussian(x, y, 0, mouthY - 0.022, 0.095, 0.02); // upper lip
        face += 54 * gaussian(x, y, 0, mouthY + 0.03, 0.078, 0.022); // lower lip light
        face -= 24 * gaussian(x, y, 0, mouthY + 0.062, 0.065, 0.016); // under-lip shadow

        // Hair cap with soft swept hairline & subtle sheen
        const hairLine = -0.355 + 0.065 * Math.cos(x * 4.2) + 0.035 * Math.sin(x * 2.2);
        const hairMask = 1 - smoothstep(hairLine - 0.045, hairLine + 0.045, y);
        if (hairMask > 0) {
          const hairVal =
            20 +
            36 * gaussian(x, y, -0.15, -0.44, 0.26, 0.16) +
            16 * gaussian(x, y, 0.18, -0.48, 0.18, 0.12);
          face = face * (1 - hairMask) + hairVal * hairMask;
        }

        val = val * (1 - headMask) + face * headMask;
      }

      // Soft outer hair crown volume above oval
      const crownD = Math.sqrt(Math.pow(x / 0.48, 2) + Math.pow((y + 0.24) / 0.44, 2));
      const crownMask = (1 - smoothstep(0.92, 1.02, crownD)) * (1 - smoothstep(-0.22, -0.05, y));
      if (crownMask > 0 && headMask < 0.5) {
        const crownVal = 18 + 26 * gaussian(x, y, -0.18, -0.45, 0.26, 0.18);
        val = val * (1 - crownMask * (1 - headMask)) + crownVal * (crownMask * (1 - headMask));
      }

      // Final gentle contrast S-curve for photographic clarity
      const norm = clamp(val / 255, 0, 1);
      const contrast = clamp((norm - 0.46) * 1.16 + 0.48, 0, 1);
      data[r * n + c] = contrast * 255;
    }
  }

  return data;
}

function jacobiEigen(S: Float64Array, n: number): { eigenvalues: Float64Array; eigenvectors: Float64Array } {
  const A = new Float64Array(S);
  const V = new Float64Array(n * n);
  for (let i = 0; i < n; i++) V[i * n + i] = 1;

  const maxSweeps = 16;
  const eps = 1e-9;

  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let offDiagSum = 0;
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = A[p * n + q];
        if (Math.abs(apq) < eps) continue;
        offDiagSum += apq * apq;

        const app = A[p * n + p];
        const aqq = A[q * n + q];
        const tau = (aqq - app) / (2 * apq);
        const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;

        A[p * n + p] = app - t * apq;
        A[q * n + q] = aqq + t * apq;
        A[p * n + q] = 0;
        A[q * n + p] = 0;

        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue;
          const arp = A[r * n + p];
          const arq = A[r * n + q];
          A[r * n + p] = c * arp - s * arq;
          A[p * n + r] = A[r * n + p];
          A[r * n + q] = s * arp + c * arq;
          A[q * n + r] = A[r * n + q];
        }

        for (let r = 0; r < n; r++) {
          const vrp = V[r * n + p];
          const vrq = V[r * n + q];
          V[r * n + p] = c * vrp - s * vrq;
          V[r * n + q] = s * vrp + c * vrq;
        }
      }
    }
    if (offDiagSum < 1e-6) break;
  }

  const eigenvalues = new Float64Array(n);
  for (let i = 0; i < n; i++) eigenvalues[i] = Math.max(0, A[i * n + i]);
  return { eigenvalues, eigenvectors: V };
}

let cachedSVD: SVDResult | null = null;

export function getPortraitSVD(): SVDResult {
  if (cachedSVD) return cachedSVD;

  const n = SIZE;
  const A = buildSyntheticPortrait(n);

  const S = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = i; j < n; j++) {
      let sum = 0;
      for (let r = 0; r < n; r++) {
        sum += A[r * n + i] * A[r * n + j];
      }
      S[i * n + j] = sum;
      S[j * n + i] = sum;
    }
  }

  const { eigenvalues, eigenvectors } = jacobiEigen(S, n);
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => eigenvalues[b] - eigenvalues[a]);

  const singularValues = new Float64Array(n);
  const V: Float64Array[] = [];
  const U: Float64Array[] = [];
  let totalEnergy = 0;

  for (let k = 0; k < n; k++) {
    const idx = order[k];
    const lam = eigenvalues[idx];
    const sigma = Math.sqrt(lam);
    singularValues[k] = sigma;
    totalEnergy += lam;

    const vCol = new Float64Array(n);
    for (let r = 0; r < n; r++) vCol[r] = eigenvectors[r * n + idx];
    V.push(vCol);

    const uCol = new Float64Array(n);
    if (sigma > 1e-6) {
      for (let r = 0; r < n; r++) {
        let sum = 0;
        for (let c = 0; c < n; c++) sum += A[r * n + c] * vCol[c];
        uCol[r] = sum / sigma;
      }
    }
    U.push(uCol);
  }

  cachedSVD = { size: n, original: A, singularValues, U, V, totalEnergy };
  return cachedSVD;
}

export function reconstructRankK(svd: SVDResult, k: number): Float64Array {
  const { size: n, singularValues, U, V } = svd;
  const rank = Math.max(1, Math.min(n, Math.floor(k)));
  const out = new Float64Array(n * n);

  for (let i = 0; i < rank; i++) {
    const s = singularValues[i];
    const u = U[i];
    const v = V[i];
    for (let r = 0; r < n; r++) {
      const su = s * u[r];
      const rowOffset = r * n;
      for (let c = 0; c < n; c++) out[rowOffset + c] += su * v[c];
    }
  }

  for (let i = 0; i < out.length; i++) out[i] = clamp(out[i], 0, 255);
  return out;
}

export function getEnergyRetained(svd: SVDResult, k: number): number {
  const rank = Math.max(1, Math.min(svd.size, Math.floor(k)));
  let retained = 0;
  for (let i = 0; i < rank; i++) {
    const s = svd.singularValues[i];
    retained += s * s;
  }
  return svd.totalEnergy > 0 ? (retained / svd.totalEnergy) * 100 : 100;
}
