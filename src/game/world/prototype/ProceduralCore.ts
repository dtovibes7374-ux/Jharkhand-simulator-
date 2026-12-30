import * as THREE from 'three';

export const PALASHPUR_CENTER_X = -320;
export const PALASHPUR_CENTER_Z = 260;
export const PALASHPUR_SIZE = 180;
export const PALASHPUR_HALF = PALASHPUR_SIZE * 0.5;

// ============================================================================
// Seeded PRNG (Mulberry32)
// ============================================================================
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// Real 2D Perlin Noise + Multi-Octave fBm
// ============================================================================
const PERM = new Uint8Array(512);
(function initPerlin() {
  const rng = createSeededRng(75024);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
})();

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function grad(hash: number, x: number, y: number): number {
  switch (hash & 7) {
    case 0: return x + y;
    case 1: return -x + y;
    case 2: return x - y;
    case 3: return -x - y;
    case 4: return x;
    case 5: return -x;
    case 6: return y;
    default: return -y;
  }
}

export function perlin2D(x: number, y: number): number {
  const xi = Math.floor(x) & 255;
  const yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  const u = fade(xf);
  const v = fade(yf);

  const aa = PERM[PERM[xi] + yi];
  const ab = PERM[PERM[xi] + yi + 1];
  const ba = PERM[PERM[xi + 1] + yi];
  const bb = PERM[PERM[xi + 1] + yi + 1];

  const x1 = grad(aa, xf, yf) * (1 - u) + grad(ba, xf - 1, yf) * u;
  const x2 = grad(ab, xf, yf - 1) * (1 - u) + grad(bb, xf - 1, yf - 1) * u;
  return (x1 * (1 - v) + x2 * v) * 0.707;
}

export function fbm2D(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += perlin2D(x * freq, y * freq) * amp;
    norm += amp;
    amp *= 0.48;
    freq *= 2.05;
  }
  return sum / norm;
}

// ============================================================================
// Single Winding Village Road (Kachchi Sadak) & Pond Geometry Queries
// ============================================================================
/** Local X centerline of the winding earthen village road for local Z in [-90, 90] */
export function palashpurRoadCenterX(localZ: number): number {
  return Math.sin(localZ * 0.042) * 14 + Math.sin(localZ * 0.018 + 0.8) * 6;
}

export function palashpurRoadDist(localX: number, localZ: number): number {
  return Math.abs(localX - palashpurRoadCenterX(localZ));
}

export const POND_LOCAL_X = -32;
export const POND_LOCAL_Z = 18;
export const POND_RADIUS_X = 20;
export const POND_RADIUS_Z = 15;
export const POND_WATER_Y = -0.35;

export function palashpurPondFactor(localX: number, localZ: number): number {
  const dx = (localX - POND_LOCAL_X) / POND_RADIUS_X;
  const dz = (localZ - POND_LOCAL_Z) / POND_RADIUS_Z;
  const d = Math.hypot(dx, dz);
  if (d >= 1.25) return 0;
  if (d <= 0.72) return 1;
  const t = (1.25 - d) / 0.53;
  return t * t * (3 - 2 * t);
}

/** Smooth heightfield in world coords inside Palashpur patch, returning null outside */
export function samplePalashpurWorldHeight(wx: number, wz: number): number | null {
  const lx = wx - PALASHPUR_CENTER_X;
  const lz = wz - PALASHPUR_CENTER_Z;
  if (Math.abs(lx) > PALASHPUR_HALF || Math.abs(lz) > PALASHPUR_HALF) return null;

  // Smooth edge feathering so the Perlin patch blends seamlessly into the flat outer terrain
  const edgeX = Math.max(0, Math.min(1, (PALASHPUR_HALF - Math.abs(lx)) / 18));
  const edgeZ = Math.max(0, Math.min(1, (PALASHPUR_HALF - Math.abs(lz)) / 18));
  const mask = edgeX * edgeX * (3 - 2 * edgeX) * edgeZ * edgeZ * (3 - 2 * edgeZ);

  // Rolling Perlin base hills
  let h = (fbm2D(lx * 0.018 + 3.1, lz * 0.018 - 1.7, 4) + 0.35) * 4.2;

  // Scenic low hillock in the southwest corner behind the village
  const hillDist = Math.hypot((lx + 48) * 0.9, (lz + 52) * 1.1);
  if (hillDist < 42) {
    const t = (42 - hillDist) / 42;
    h += t * t * (3 - 2 * t) * 13.5;
  }

  // Secondary gentle eastern ridge for long golden sunset shadows
  const ridgeDist = Math.hypot((lx - 58) * 1.1, (lz + 38) * 0.8);
  if (ridgeDist < 34) {
    const t = (34 - ridgeDist) / 34;
    h += t * t * (3 - 2 * t) * 8.2;
  }

  // Gently flatten the village center courtyard band along the kachchi sadak
  const rd = palashpurRoadDist(lx, lz);
  if (rd < 12) {
    const flatT = rd <= 4.5 ? 1 : (12 - rd) / 7.5;
    const smoothFlat = flatT * flatT * (3 - 2 * flatT);
    const roadGrade = 0.65 + Math.sin(lz * 0.03) * 0.35;
    h = h * (1 - smoothFlat) + roadGrade * smoothFlat;
  }

  // Flatten farm field terrace on the east side
  if (lx > 18 && lx < 56 && lz > 6 && lz < 48) {
    const fx = Math.min((lx - 18) / 6, (56 - lx) / 6, 1);
    const fz = Math.min((lz - 6) / 6, (48 - lz) / 6, 1);
    const fm = Math.max(0, Math.min(1, fx * fz));
    h = h * (1 - fm * 0.85) + 0.55 * (fm * 0.85);
  }

  // Carve village pond basin
  const pf = palashpurPondFactor(lx, lz);
  if (pf > 0) {
    h = h * (1 - pf) + -1.85 * pf;
  }

  return h * mask;
}

// ============================================================================
// Bridson's 2D Poisson Disk Scattering
// ============================================================================
export function poissonDiskScatter(
  width: number,
  height: number,
  minDist: number,
  rng: () => number,
  maxAttempts = 20
): [number, number][] {
  const cellSize = minDist / Math.SQRT2;
  const cols = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);
  const grid = new Int32Array(cols * rows).fill(-1);
  const points: [number, number][] = [];
  const active: number[] = [];

  const insertPoint = (px: number, py: number) => {
    const idx = points.length;
    points.push([px, py]);
    active.push(idx);
    const cx = Math.floor(px / cellSize);
    const cy = Math.floor(py / cellSize);
    if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) grid[cy * cols + cx] = idx;
  };

  insertPoint(rng() * width, rng() * height);

  while (active.length > 0 && points.length < 480) {
    const aIdx = Math.floor(rng() * active.length);
    const [bx, by] = points[active[aIdx]];
    let found = false;

    for (let k = 0; k < maxAttempts; k++) {
      const ang = rng() * Math.PI * 2;
      const rad = minDist * (1 + rng());
      const nx = bx + Math.cos(ang) * rad;
      const ny = by + Math.sin(ang) * rad;
      if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;

      const cx = Math.floor(nx / cellSize);
      const cy = Math.floor(ny / cellSize);
      let ok = true;
      for (let oy = -2; oy <= 2 && ok; oy++) {
        const gy = cy + oy;
        if (gy < 0 || gy >= rows) continue;
        for (let ox = -2; ox <= 2 && ok; ox++) {
          const gx = cx + ox;
          if (gx < 0 || gx >= cols) continue;
          const pIdx = grid[gy * cols + gx];
          if (pIdx >= 0) {
            const [qx, qy] = points[pIdx];
            if (Math.hypot(nx - qx, ny - qy) < minDist) ok = false;
          }
        }
      }
      if (ok) {
        insertPoint(nx, ny);
        found = true;
        break;
      }
    }

    if (!found) {
      active.splice(aIdx, 1);
    }
  }

  return points;
}

// ============================================================================
// Full PBR Procedural Texture Set (Albedo SRGB + Normal/Bump + Roughness)
// ============================================================================
export interface PBRMaterialMaps {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function makeCanvasPair(size = 256) {
  const cAlb = document.createElement('canvas');
  cAlb.width = cAlb.height = size;
  const cHgt = document.createElement('canvas');
  cHgt.width = cHgt.height = size;
  const cRgh = document.createElement('canvas');
  cRgh.width = cRgh.height = size;
  return {
    size,
    cAlb,
    cHgt,
    cRgh,
    alb: cAlb.getContext('2d')!,
    hgt: cHgt.getContext('2d')!,
    rgh: cRgh.getContext('2d')!,
  };
}

/** Converts a grayscale height canvas into a tangent-space normal map CanvasTexture */
function heightToNormalTexture(cHgt: HTMLCanvasElement, strength: number, maxAniso: number): THREE.CanvasTexture {
  const w = cHgt.width;
  const h = cHgt.height;
  const src = cHgt.getContext('2d')!.getImageData(0, 0, w, h).data;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const out = outCtx.createImageData(w, h);

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const inv = 1 / Math.hypot(nx, ny, nz);
      const i = (y * w + x) * 4;
      out.data[i] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      out.data[i + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      out.data[i + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      out.data[i + 3] = 255;
    }
  }
  outCtx.putImageData(out, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, maxAniso);
  return tex;
}

function finalizePBR(
  pair: ReturnType<typeof makeCanvasPair>,
  normalStrength: number,
  maxAniso: number,
  repeat = 1
): PBRMaterialMaps {
  const map = new THREE.CanvasTexture(pair.cAlb);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.max(1, maxAniso);
  map.repeat.set(repeat, repeat);

  const roughnessMap = new THREE.CanvasTexture(pair.cRgh);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.anisotropy = Math.max(1, maxAniso);
  roughnessMap.repeat.set(repeat, repeat);

  const normalMap = heightToNormalTexture(pair.cHgt, normalStrength, maxAniso);
  normalMap.repeat.set(repeat, repeat);

  return { map, normalMap, roughnessMap };
}

export interface PrototypeTextureSet {
  khaprail: PBRMaterialMaps;
  mudWall: PBRMaterialMaps;
  dirtRoad: PBRMaterialMaps;
  grass: PBRMaterialMaps;
  rock: PBRMaterialMaps;
  farmSoil: PBRMaterialMaps;
  bark: PBRMaterialMaps;
  splatMap: THREE.DataTexture;
  chaiSign: THREE.CanvasTexture;
  villageSign: THREE.CanvasTexture;
  dispose: () => void;
}

export function createPrototypeTextures(maxAniso: number): PrototypeTextureSet {
  const rng = createSeededRng(42075);
  const disposables: THREE.Texture[] = [];

  // 1) Khaprail curved terracotta roof tiles
  const kh = makeCanvasPair(256);
  kh.alb.fillStyle = '#7c2d12';
  kh.alb.fillRect(0, 0, 256, 256);
  kh.hgt.fillStyle = '#404040';
  kh.hgt.fillRect(0, 0, 256, 256);
  kh.rgh.fillStyle = '#d4d4d4';
  kh.rgh.fillRect(0, 0, 256, 256);
  const cols = 8;
  const rows = 8;
  const tw = 256 / cols;
  const th = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tw;
      const y = r * th;
      const tone = 0.8 + rng() * 0.4;
      const cr = Math.min(255, Math.round(176 * tone));
      const cg = Math.min(255, Math.round(78 * tone));
      const cb = Math.min(255, Math.round(44 * tone));
      const gAlb = kh.alb.createLinearGradient(x, y, x + tw, y);
      gAlb.addColorStop(0, `rgb(${Math.round(cr * 0.55)},${Math.round(cg * 0.55)},${Math.round(cb * 0.55)})`);
      gAlb.addColorStop(0.5, `rgb(${cr},${cg},${cb})`);
      gAlb.addColorStop(1, `rgb(${Math.round(cr * 0.5)},${Math.round(cg * 0.5)},${Math.round(cb * 0.5)})`);
      kh.alb.fillStyle = gAlb;
      kh.alb.fillRect(x + 1, y + 1, tw - 2, th - 2);
      // Slight moss speck
      if (rng() > 0.65) {
        kh.alb.fillStyle = 'rgba(72, 92, 42, 0.35)';
        kh.alb.fillRect(x + 2, y + th - 6, tw - 4, 5);
      }
      const gH = kh.hgt.createLinearGradient(x, y, x + tw, y);
      gH.addColorStop(0, '#222');
      gH.addColorStop(0.5, '#f0f0f0');
      gH.addColorStop(1, '#222');
      kh.hgt.fillStyle = gH;
      kh.hgt.fillRect(x + 1, y + 1, tw - 2, th - 3);
      const rgVal = Math.round(180 + rng() * 55);
      kh.rgh.fillStyle = `rgb(${rgVal},${rgVal},${rgVal})`;
      kh.rgh.fillRect(x + 1, y + 1, tw - 2, th - 2);
    }
  }
  const khaprail = finalizePBR(kh, 3.6, maxAniso, 3);

  // 2) Warm Jharkhand ochre mud-lime plaster wall
  const mw = makeCanvasPair(256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const n = fbm2D(x * 0.04, y * 0.04, 3);
      const fine = (rng() - 0.5) * 14;
      const r = Math.max(0, Math.min(255, Math.round(220 + n * 24 + fine)));
      const g = Math.max(0, Math.min(255, Math.round(186 + n * 20 + fine)));
      const b = Math.max(0, Math.min(255, Math.round(138 + n * 16 + fine)));
      mw.alb.fillStyle = `rgb(${r},${g},${b})`;
      mw.alb.fillRect(x, y, 2, 2);
      const hv = Math.max(0, Math.min(255, Math.round(128 + n * 70 + fine * 1.4)));
      mw.hgt.fillStyle = `rgb(${hv},${hv},${hv})`;
      mw.hgt.fillRect(x, y, 2, 2);
      const rv = Math.round(215 + n * 22);
      mw.rgh.fillStyle = `rgb(${rv},${rv},${rv})`;
      mw.rgh.fillRect(x, y, 2, 2);
    }
  }
  const mudWall = finalizePBR(mw, 2.0, maxAniso, 2);

  // 3) Packed laterite dirt road (kachchi sadak)
  const dr = makeCanvasPair(256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const n = fbm2D(x * 0.05 + 11, y * 0.05 + 7, 3);
      const pebble = rng() > 0.96 ? 30 : 0;
      const r = Math.max(0, Math.min(255, Math.round(162 + n * 30 + pebble)));
      const g = Math.max(0, Math.min(255, Math.round(112 + n * 24 + pebble * 0.8)));
      const b = Math.max(0, Math.min(255, Math.round(72 + n * 16 + pebble * 0.6)));
      dr.alb.fillStyle = `rgb(${r},${g},${b})`;
      dr.alb.fillRect(x, y, 2, 2);
      const hv = Math.max(0, Math.min(255, Math.round(128 + n * 65 + pebble * 2)));
      dr.hgt.fillStyle = `rgb(${hv},${hv},${hv})`;
      dr.hgt.fillRect(x, y, 2, 2);
      const rv = Math.round(225 + n * 18);
      dr.rgh.fillStyle = `rgb(${rv},${rv},${rv})`;
      dr.rgh.fillRect(x, y, 2, 2);
    }
  }
  const dirtRoad = finalizePBR(dr, 2.6, maxAniso, 14);

  // 4) Lush Jharkhand grass & meadow
  const gr = makeCanvasPair(256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const n = fbm2D(x * 0.06 + 4, y * 0.06 + 9, 3);
      const dry = rng() > 0.88 ? 22 : 0;
      const r = Math.max(0, Math.min(255, Math.round(78 + n * 28 + dry)));
      const g = Math.max(0, Math.min(255, Math.round(118 + n * 38 + dry * 0.4)));
      const b = Math.max(0, Math.min(255, Math.round(46 + n * 14)));
      gr.alb.fillStyle = `rgb(${r},${g},${b})`;
      gr.alb.fillRect(x, y, 2, 2);
      const hv = Math.max(0, Math.min(255, Math.round(120 + n * 85 + (rng() - 0.5) * 40)));
      gr.hgt.fillStyle = `rgb(${hv},${hv},${hv})`;
      gr.hgt.fillRect(x, y, 2, 2);
      const rv = Math.round(212 + n * 25);
      gr.rgh.fillStyle = `rgb(${rv},${rv},${rv})`;
      gr.rgh.fillRect(x, y, 2, 2);
    }
  }
  const grass = finalizePBR(gr, 2.2, maxAniso, 14);

  // 5) Mossy Chota Nagpur granite rock
  const rk = makeCanvasPair(256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const n = fbm2D(x * 0.055 - 3, y * 0.055 + 5, 4);
      const crk = Math.abs(n) < 0.04 ? -28 : 0;
      const r = Math.max(0, Math.min(255, Math.round(110 + n * 38 + crk)));
      const g = Math.max(0, Math.min(255, Math.round(102 + n * 34 + crk)));
      const b = Math.max(0, Math.min(255, Math.round(92 + n * 26 + crk)));
      rk.alb.fillStyle = `rgb(${r},${g},${b})`;
      rk.alb.fillRect(x, y, 2, 2);
      const hv = Math.max(0, Math.min(255, Math.round(128 + n * 100 + crk * 2)));
      rk.hgt.fillStyle = `rgb(${hv},${hv},${hv})`;
      rk.hgt.fillRect(x, y, 2, 2);
      const rv = Math.round(198 + n * 32);
      rk.rgh.fillStyle = `rgb(${rv},${rv},${rv})`;
      rk.rgh.fillRect(x, y, 2, 2);
    }
  }
  const rock = finalizePBR(rk, 3.8, maxAniso, 10);

  // 6) Plowed farm soil furrows
  const fs = makeCanvasPair(128);
  for (let y = 0; y < 128; y++) {
    const furrow = Math.sin(y * 0.45) * 0.5 + 0.5;
    for (let x = 0; x < 128; x += 2) {
      const r = Math.round(98 + furrow * 34);
      const g = Math.round(72 + furrow * 26);
      const b = Math.round(44 + furrow * 16);
      fs.alb.fillStyle = `rgb(${r},${g},${b})`;
      fs.alb.fillRect(x, y, 2, 1);
      const hv = Math.round(70 + furrow * 150);
      fs.hgt.fillStyle = `rgb(${hv},${hv},${hv})`;
      fs.hgt.fillRect(x, y, 2, 1);
      fs.rgh.fillStyle = '#e5e5e5';
      fs.rgh.fillRect(x, y, 2, 1);
    }
  }
  const farmSoil = finalizePBR(fs, 2.5, maxAniso, 4);

  // 7) Rough tree bark
  const bk = makeCanvasPair(128);
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const n = fbm2D(x * 0.14, y * 0.04, 3);
      const r = Math.max(0, Math.min(255, Math.round(86 + n * 28)));
      const g = Math.max(0, Math.min(255, Math.round(62 + n * 22)));
      const b = Math.max(0, Math.min(255, Math.round(44 + n * 16)));
      bk.alb.fillStyle = `rgb(${r},${g},${b})`;
      bk.alb.fillRect(x, y, 2, 2);
      const hv = Math.max(0, Math.min(255, Math.round(128 + n * 95)));
      bk.hgt.fillStyle = `rgb(${hv},${hv},${hv})`;
      bk.hgt.fillRect(x, y, 2, 2);
      bk.rgh.fillStyle = '#dcdcdc';
      bk.rgh.fillRect(x, y, 2, 2);
    }
  }
  const bark = finalizePBR(bk, 3.0, maxAniso, 2);

  // 8) Baked Splat Weight Map (R = Grass, G = Dirt Road/Laterite, B = Rock Slope, A = Pond Bank Mud)
  const spSize = 128;
  const spData = new Uint8Array(spSize * spSize * 4);
  for (let py = 0; py < spSize; py++) {
    const lz = (py / (spSize - 1) - 0.5) * PALASHPUR_SIZE;
    for (let px = 0; px < spSize; px++) {
      const lx = (px / (spSize - 1) - 0.5) * PALASHPUR_SIZE;
      const wx = PALASHPUR_CENTER_X + lx;
      const wz = PALASHPUR_CENTER_Z + lz;
      const h = samplePalashpurWorldHeight(wx, wz) ?? 0;
      const hx = samplePalashpurWorldHeight(wx + 2, wz) ?? h;
      const hz = samplePalashpurWorldHeight(wx, wz + 2) ?? h;
      const slope = Math.hypot(hx - h, hz - h) * 0.5;
      const rd = palashpurRoadDist(lx, lz);
      const pf = palashpurPondFactor(lx, lz);

      const wRoad = rd < 4.2 ? 1 : rd < 8.5 ? 1 - (rd - 4.2) / 4.3 : 0;
      const wRock = slope > 0.24 ? Math.min(1, (slope - 0.24) * 2.8) : h > 7.5 ? Math.min(0.65, (h - 7.5) * 0.12) : 0;
      const wLaterite = Math.max(wRoad, pf > 0.08 && pf < 0.85 ? 0.8 : 0, Math.max(0, fbm2D(lx * 0.03, lz * 0.03, 2) - 0.22) * 1.4);
      const wGrass = Math.max(0.05, 1 - Math.max(wLaterite, wRock));

      const sum = wGrass + wLaterite + wRock + (pf > 0.1 ? 0.45 : 0);
      const idx = (py * spSize + px) * 4;
      spData[idx] = Math.round((wGrass / sum) * 255);
      spData[idx + 1] = Math.round((wLaterite / sum) * 255);
      spData[idx + 2] = Math.round((wRock / sum) * 255);
      spData[idx + 3] = 255;
    }
  }
  const splatMap = new THREE.DataTexture(spData, spSize, spSize, THREE.RGBAFormat);
  splatMap.minFilter = THREE.LinearFilter;
  splatMap.magFilter = THREE.LinearFilter;
  splatMap.wrapS = splatMap.wrapT = THREE.ClampToEdgeWrapping;
  splatMap.colorSpace = THREE.NoColorSpace;
  splatMap.needsUpdate = true;

  // 9) Original Chai Dukan Signboard
  const cSign = document.createElement('canvas');
  cSign.width = 512;
  cSign.height = 160;
  const sc = cSign.getContext('2d')!;
  sc.fillStyle = '#451a03';
  sc.fillRect(0, 0, 512, 160);
  sc.strokeStyle = '#f59e0b';
  sc.lineWidth = 8;
  sc.strokeRect(8, 8, 496, 144);
  sc.fillStyle = '#fef3c7';
  sc.textAlign = 'center';
  sc.font = '900 48px sans-serif';
  sc.fillText('गाँव की चाय दुकान', 256, 72);
  sc.fillStyle = '#fbbf24';
  sc.font = '700 24px sans-serif';
  sc.fillText('गरमा-गरम कुल्हड़ चाय · नाश्ता · पलाशपुर', 256, 122);
  const chaiSign = new THREE.CanvasTexture(cSign);
  chaiSign.colorSpace = THREE.SRGBColorSpace;
  chaiSign.anisotropy = Math.max(1, maxAniso);

  // 10) Village Welcome Wooden Board
  const vSign = document.createElement('canvas');
  vSign.width = 512;
  vSign.height = 160;
  const vc = vSign.getContext('2d')!;
  vc.fillStyle = '#14532d';
  vc.fillRect(0, 0, 512, 160);
  vc.strokeStyle = '#facc15';
  vc.lineWidth = 8;
  vc.strokeRect(8, 8, 496, 144);
  vc.fillStyle = '#fef08a';
  vc.textAlign = 'center';
  vc.font = '900 46px sans-serif';
  vc.fillText('पलाशपुर गाँव', 256, 72);
  vc.fillStyle = '#ffffff';
  vc.font = '700 22px sans-serif';
  vc.fillText('PALASHPUR VILLAGE · JHARKHAND PROTOTYPE', 256, 122);
  const villageSign = new THREE.CanvasTexture(vSign);
  villageSign.colorSpace = THREE.SRGBColorSpace;
  villageSign.anisotropy = Math.max(1, maxAniso);

  [
    khaprail.map, khaprail.normalMap, khaprail.roughnessMap,
    mudWall.map, mudWall.normalMap, mudWall.roughnessMap,
    dirtRoad.map, dirtRoad.normalMap, dirtRoad.roughnessMap,
    grass.map, grass.normalMap, grass.roughnessMap,
    rock.map, rock.normalMap, rock.roughnessMap,
    farmSoil.map, farmSoil.normalMap, farmSoil.roughnessMap,
    bark.map, bark.normalMap, bark.roughnessMap,
    splatMap, chaiSign, villageSign,
  ].forEach((t) => disposables.push(t));

  return {
    khaprail,
    mudWall,
    dirtRoad,
    grass,
    rock,
    farmSoil,
    bark,
    splatMap,
    chaiSign,
    villageSign,
    dispose: () => disposables.forEach((t) => t.dispose()),
  };
}
