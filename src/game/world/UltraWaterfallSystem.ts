import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import type { GraphicsQuality } from '../GameState';
import type { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture } from '../textures';
import { applyFoliageWindShader, type WindShaderController } from './AtmosphereAndShaders';

export interface UltraWaterfallSpec {
  id: string;
  name: string;
  hindiName: string;
  districtLabel: string;
  x: number;
  z: number;
  cliffW: number;
  cliffH: number;
  streams: number;
  poolRadius: number;
  poolHex: number;
  canyonWings?: boolean;
  ecoScale?: number;
  cabins?: number;
  hasFoodStall?: boolean;
  hasSouvenirShop?: boolean;
  hasParking?: boolean;
  hasBridge?: boolean;
}

export const ALL_ULTRA_WATERFALL_SPECS: UltraWaterfallSpec[] = [
  // Pilot site (Netarhat / Palamu) — first upgraded & tested site
  {
    id: 'netarhat_wf',
    name: 'UPPER GHAGHRI WATERFALL',
    hindiName: 'ऊपरी घाघरी जलप्रपात · नेतरहाट',
    districtLabel: 'Netarhat · Palamu Eco Park',
    x: 132,
    z: 488,
    cliffW: 34,
    cliffH: 26,
    streams: 3,
    poolRadius: 15.5,
    poolHex: 0x1e7568,
    canyonWings: false,
    ecoScale: 0.95,
    cabins: 2,
    hasFoodStall: true,
    hasSouvenirShop: true,
    hasParking: true,
    hasBridge: true,
  },
  {
    id: 'tamasin_wf',
    name: 'TAMASIN WATERFALL',
    hindiName: 'तमासिन जलप्रपात · चतरा',
    districtLabel: 'Chatra Forest Reserve',
    x: 640,
    z: -60,
    cliffW: 36,
    cliffH: 28,
    streams: 3,
    poolRadius: 16,
    poolHex: 0x0e7490,
    canyonWings: false,
    ecoScale: 1.0,
    cabins: 2,
    hasFoodStall: true,
    hasSouvenirShop: true,
    hasParking: true,
    hasBridge: true,
  },
  {
    id: 'maludah_wf',
    name: 'MALUDAH WATERFALL',
    hindiName: 'मालूदाह जलप्रपात · चतरा',
    districtLabel: 'Chatra Rocky Canyon',
    x: 630,
    z: 120,
    cliffW: 38,
    cliffH: 28,
    streams: 3,
    poolRadius: 16.5,
    poolHex: 0x0c6d8a,
    canyonWings: true,
    ecoScale: 1.0,
    cabins: 2,
    hasFoodStall: true,
    hasSouvenirShop: false,
    hasParking: true,
    hasBridge: true,
  },
  {
    id: 'lodh_wf',
    name: 'LODH FALLS',
    hindiName: 'लोध जलप्रपात · लातेहार',
    districtLabel: 'Jharkhand Highest Waterfall',
    x: -140,
    z: 740,
    cliffW: 42,
    cliffH: 44,
    streams: 4,
    poolRadius: 22,
    poolHex: 0x1a6b63,
    canyonWings: true,
    ecoScale: 1.15,
    cabins: 3,
    hasFoodStall: true,
    hasSouvenirShop: true,
    hasParking: true,
    hasBridge: true,
  },
  {
    id: 'hundru_wf',
    name: 'HUNDRU FALLS',
    hindiName: 'हुंडरू जलप्रपात · राँची',
    districtLabel: 'Ranchi Subarnarekha Canyon',
    x: 1460,
    z: 480,
    cliffW: 46,
    cliffH: 40,
    streams: 4,
    poolRadius: 23,
    poolHex: 0x186f78,
    canyonWings: true,
    ecoScale: 1.2,
    cabins: 3,
    hasFoodStall: true,
    hasSouvenirShop: true,
    hasParking: true,
    hasBridge: true,
  },
  {
    id: 'jonha_wf',
    name: 'JONHA FALLS',
    hindiName: 'जोन्हा जलप्रपात · राँची',
    districtLabel: 'Gautamdhara Heritage Falls',
    x: 1420,
    z: 680,
    cliffW: 36,
    cliffH: 28,
    streams: 3,
    poolRadius: 19,
    poolHex: 0x1d7a6c,
    canyonWings: false,
    ecoScale: 1.05,
    cabins: 2,
    hasFoodStall: true,
    hasSouvenirShop: true,
    hasParking: true,
    hasBridge: true,
  },
  {
    id: 'dassam_wf',
    name: 'DASSAM FALLS',
    hindiName: 'दशम जलप्रपात · राँची',
    districtLabel: 'Kanchi River Ten Streams',
    x: 1280,
    z: 920,
    cliffW: 50,
    cliffH: 32,
    streams: 5,
    poolRadius: 22,
    poolHex: 0x156a72,
    canyonWings: true,
    ecoScale: 1.15,
    cabins: 3,
    hasFoodStall: true,
    hasSouvenirShop: true,
    hasParking: true,
    hasBridge: true,
  },
];

export interface UltraWaterfallUpdateParams {
  elapsed: number;
  dt: number;
  focusX: number;
  focusZ: number;
  sunDir: THREE.Vector3;
  sunColor: THREE.Color;
  skyColor: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  dayFactor: number;
  isSunset: boolean;
  isNight: boolean;
  windStrength: number;
  quality: GraphicsQuality;
  isSoftwareGl: boolean;
  chunkViewDist: number;
}

export interface UltraWaterfallSystem {
  group: THREE.Group;
  sites: { id: string; name: string; x: number; z: number; group: THREE.Group }[];
  update: (params: UltraWaterfallUpdateParams) => void;
  dispose: () => void;
}

// ---------- Deterministic PRNG for repeatable procedural textures & geometry ----------
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    v += amp * valueNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return v;
}

// ---------- Shared Procedural PBR Texture Suite ----------
interface SharedWaterfallAssets {
  textures: THREE.Texture[];
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  windControllers: WindShaderController[];
  rockMat: THREE.MeshStandardMaterial;
  wetRockMat: THREE.MeshStandardMaterial;
  soilMat: THREE.MeshStandardMaterial;
  barkMat: THREE.MeshStandardMaterial;
  leafMat: THREE.MeshStandardMaterial;
  bushMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  thatchMat: THREE.MeshStandardMaterial;
  stonePathMat: THREE.MeshStandardMaterial;
  metalMat: THREE.MeshStandardMaterial;
  lanternMat: THREE.MeshStandardMaterial;
  windowGlowMat: THREE.MeshStandardMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  mistAlphaTex: THREE.CanvasTexture;
  waterFlowTex: THREE.CanvasTexture;
  sparkleTex: THREE.CanvasTexture;
  rayTex: THREE.CanvasTexture;
  contactShadowGeo: THREE.PlaneGeometry;
  branchGeo: THREE.CylinderGeometry;
  trunkGeo: THREE.CylinderGeometry;
  leafCardGeo: THREE.PlaneGeometry;
  bushCardGeo: THREE.PlaneGeometry;
}

function buildSharedAssets(maxAniso: number): SharedWaterfallAssets {
  const textures: THREE.Texture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const windControllers: WindShaderController[] = [];

  const trackTex = <T extends THREE.Texture>(t: T, isSrgb = true, repeat = 1): T => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (repeat !== 1) t.repeat.set(repeat, repeat);
    t.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = Math.min(8, maxAniso);
    t.needsUpdate = true;
    textures.push(t);
    return t;
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // 1. Stratified Granite Rock PBR Set (albedo + bump/displacement + roughness + AO)
  const rockSize = 256;
  const [rAlbC, rAlbCtx] = makeCanvas(rockSize, rockSize);
  const [rHgtC, rHgtCtx] = makeCanvas(rockSize, rockSize);
  const [rWAlbC, rWAlbCtx] = makeCanvas(rockSize, rockSize);
  const [rRoughC, rRoughCtx] = makeCanvas(rockSize, rockSize);
  const [rWetRoughC, rWetRoughCtx] = makeCanvas(rockSize, rockSize);
  const [rAoC, rAoCtx] = makeCanvas(rockSize, rockSize);

  const imgAlb = rAlbCtx.createImageData(rockSize, rockSize);
  const imgWAlb = rWAlbCtx.createImageData(rockSize, rockSize);
  const imgHgt = rHgtCtx.createImageData(rockSize, rockSize);
  const imgRough = rRoughCtx.createImageData(rockSize, rockSize);
  const imgWRough = rWetRoughCtx.createImageData(rockSize, rockSize);
  const imgAo = rAoCtx.createImageData(rockSize, rockSize);

  for (let y = 0; y < rockSize; y++) {
    for (let x = 0; x < rockSize; x++) {
      const idx = (y * rockSize + x) * 4;
      const u = x / rockSize;
      const v = y / rockSize;
      const strata = Math.sin(v * 26 + fbm(u * 4, v * 4, 3) * 4.5) * 0.5 + 0.5;
      const n = fbm(u * 8, v * 8, 4);
      const crack = Math.abs(fbm(u * 14 + 3.1, v * 6 - 1.7, 3) - 0.5) < 0.045 ? 0.45 : 1.0;
      const h = Math.max(0, Math.min(1, (n * 0.6 + strata * 0.4) * crack));
      const moss = Math.max(0, Math.min(1, (fbm(u * 7 + 9, v * 7 + 2, 3) - 0.52) * 3.1)) * (1 - Math.abs(v - 0.25) * 0.6);

      // Dry cliff stone (warm Jharkhand sandstone-granite + green moss crevices)
      const baseR = 68 + h * 68;
      const baseG = 62 + h * 60;
      const baseB = 56 + h * 52;
      const rr = Math.round(baseR * (1 - moss * 0.52) + 46 * moss * 0.52);
      const gg = Math.round(baseG * (1 - moss * 0.35) + 84 * moss * 0.55);
      const bb = Math.round(baseB * (1 - moss * 0.6) + 38 * moss * 0.4);
      imgAlb.data[idx] = rr * crack;
      imgAlb.data[idx + 1] = gg * crack;
      imgAlb.data[idx + 2] = bb * crack;
      imgAlb.data[idx + 3] = 255;

      // Wet dark mossy stone (splash zones & pool boulders)
      const damp = 0.52 + 0.14 * strata;
      imgWAlb.data[idx] = Math.round(rr * damp * crack);
      imgWAlb.data[idx + 1] = Math.round((gg * damp + moss * 22) * crack);
      imgWAlb.data[idx + 2] = Math.round(bb * damp * 1.08 * crack);
      imgWAlb.data[idx + 3] = 255;

      const hv = Math.round(h * 255);
      imgHgt.data[idx] = hv;
      imgHgt.data[idx + 1] = hv;
      imgHgt.data[idx + 2] = hv;
      imgHgt.data[idx + 3] = 255;

      const rgh = Math.round((0.74 + (1 - h) * 0.2) * 255);
      imgRough.data[idx] = rgh;
      imgRough.data[idx + 1] = rgh;
      imgRough.data[idx + 2] = rgh;
      imgRough.data[idx + 3] = 255;

      const wrgh = Math.round((0.18 + (1 - h) * 0.26) * 255);
      imgWRough.data[idx] = wrgh;
      imgWRough.data[idx + 1] = wrgh;
      imgWRough.data[idx + 2] = wrgh;
      imgWRough.data[idx + 3] = 255;

      const ao = Math.round((0.55 + h * 0.45) * crack * 255);
      imgAo.data[idx] = ao;
      imgAo.data[idx + 1] = ao;
      imgAo.data[idx + 2] = ao;
      imgAo.data[idx + 3] = 255;
    }
  }
  rAlbCtx.putImageData(imgAlb, 0, 0);
  rWAlbCtx.putImageData(imgWAlb, 0, 0);
  rHgtCtx.putImageData(imgHgt, 0, 0);
  rRoughCtx.putImageData(imgRough, 0, 0);
  rWetRoughCtx.putImageData(imgWRough, 0, 0);
  rAoCtx.putImageData(imgAo, 0, 0);

  const rockMap = trackTex(new THREE.CanvasTexture(rAlbC), true, 2);
  const wetRockMap = trackTex(new THREE.CanvasTexture(rWAlbC), true, 2);
  const rockDispMap = trackTex(new THREE.CanvasTexture(rHgtC), false, 2);
  const rockRoughMap = trackTex(new THREE.CanvasTexture(rRoughC), false, 2);
  const wetRockRoughMap = trackTex(new THREE.CanvasTexture(rWetRoughC), false, 2);
  const rockAoMap = trackTex(new THREE.CanvasTexture(rAoC), false, 2);

  // 2. Jharkhand Red-Brown Forest Soil + Grass Verge Texture
  const [soilC, soilCtx] = makeCanvas(128, 128);
  const soilImg = soilCtx.createImageData(128, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const idx = (y * 128 + x) * 4;
      const n = fbm(x / 20, y / 20, 3);
      const grassPatch = Math.max(0, (fbm(x / 18 + 5, y / 18 + 3, 3) - 0.44) * 2.2);
      soilImg.data[idx] = Math.round((86 + n * 48) * (1 - grassPatch * 0.55) + 54 * grassPatch * 0.55);
      soilImg.data[idx + 1] = Math.round((72 + n * 38) * (1 - grassPatch * 0.4) + 98 * grassPatch * 0.55);
      soilImg.data[idx + 2] = Math.round((46 + n * 24) * (1 - grassPatch * 0.5) + 38 * grassPatch * 0.4);
      soilImg.data[idx + 3] = 255;
    }
  }
  soilCtx.putImageData(soilImg, 0, 0);
  const soilMap = trackTex(new THREE.CanvasTexture(soilC), true, 5);

  // 3. Procedural Wood Plank & Bark Textures
  const [woodC, woodCtx] = makeCanvas(128, 128);
  const rand = mulberry32(4049);
  woodCtx.fillStyle = '#6f4b2f';
  woodCtx.fillRect(0, 0, 128, 128);
  for (let p = 0; p < 8; p++) {
    const py = p * 16;
    const tone = 82 + Math.floor(rand() * 34);
    woodCtx.fillStyle = `rgb(${tone + 26}, ${tone}, ${Math.max(20, tone - 28)})`;
    woodCtx.fillRect(0, py + 1, 128, 14);
    woodCtx.fillStyle = 'rgba(28,16,8,0.45)';
    woodCtx.fillRect(0, py, 128, 1.5);
    for (let g = 0; g < 6; g++) {
      woodCtx.fillStyle = `rgba(38,22,10,${0.08 + rand() * 0.14})`;
      woodCtx.fillRect(0, py + 2 + rand() * 11, 128, 1);
    }
  }
  const woodMap = trackTex(new THREE.CanvasTexture(woodC), true, 2);

  // 4. Bamboo Thatch Roof Texture
  const [thatchC, thatchCtx] = makeCanvas(128, 128);
  thatchCtx.fillStyle = '#8b6d3c';
  thatchCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) {
    const tx = rand() * 128;
    const ty = rand() * 128;
    const len = 14 + rand() * 20;
    thatchCtx.strokeStyle = i % 3 === 0 ? '#a88951' : i % 2 === 0 ? '#6e5227' : '#c0a062';
    thatchCtx.lineWidth = 1.4;
    thatchCtx.beginPath();
    thatchCtx.moveTo(tx, ty);
    thatchCtx.lineTo(tx + (rand() - 0.5) * 4, ty + len);
    thatchCtx.stroke();
  }
  const thatchMap = trackTex(new THREE.CanvasTexture(thatchC), true, 3);

  // 5. Stone Path Cobble Texture
  const [pathC, pathCtx] = makeCanvas(128, 128);
  pathCtx.fillStyle = '#5c5347';
  pathCtx.fillRect(0, 0, 128, 128);
  for (let row = 0; row < 4; row++) {
    const ox = (row % 2) * 16;
    for (let col = -1; col < 5; col++) {
      const shade = 112 + Math.floor(rand() * 44);
      pathCtx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 16})`;
      pathCtx.beginPath();
      pathCtx.roundRect(col * 32 + ox + 2, row * 32 + 2, 28, 28, 5);
      pathCtx.fill();
    }
  }
  const stonePathMap = trackTex(new THREE.CanvasTexture(pathC), true, 3);

  // 6. Bark Texture
  const [barkC, barkCtx] = makeCanvas(128, 128);
  barkCtx.fillStyle = '#4f3a29';
  barkCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 120; i++) {
    const bx = rand() * 128;
    barkCtx.fillStyle = i % 2 === 0 ? 'rgba(30,20,12,0.5)' : 'rgba(105,82,58,0.35)';
    barkCtx.fillRect(bx, 0, 1.5 + rand() * 3, 128);
  }
  const barkMap = trackTex(new THREE.CanvasTexture(barkC), true, 1.5);

  // 7. Alpha-Masked Leaf Cluster Card (for Fractal Trees & Bushes)
  const [leafC, leafCtx] = makeCanvas(128, 128);
  leafCtx.clearRect(0, 0, 128, 128);
  for (let i = 0; i < 38; i++) {
    const ang = rand() * Math.PI * 2;
    const rad = Math.pow(rand(), 0.7) * 44;
    const lx = 64 + Math.cos(ang) * rad;
    const ly = 64 + Math.sin(ang) * rad;
    const lw = 11 + rand() * 10;
    const lh = 6 + rand() * 5;
    const g = 108 + Math.floor(rand() * 72);
    const r = 42 + Math.floor(rand() * 36);
    const b = 26 + Math.floor(rand() * 22);
    leafCtx.save();
    leafCtx.translate(lx, ly);
    leafCtx.rotate(ang + (rand() - 0.5) * 0.9);
    leafCtx.fillStyle = `rgb(${r},${g},${b})`;
    leafCtx.beginPath();
    leafCtx.ellipse(0, 0, lw, lh, 0, 0, Math.PI * 2);
    leafCtx.fill();
    leafCtx.restore();
  }
  const leafAlphaTex = trackTex(new THREE.CanvasTexture(leafC), true, 1);
  leafAlphaTex.wrapS = THREE.ClampToEdgeWrapping;
  leafAlphaTex.wrapT = THREE.ClampToEdgeWrapping;

  // 8. Soft Radial Mist / Foam / Spray Alpha Sprite
  const [mistC, mistCtx] = makeCanvas(128, 128);
  const mg = mistCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  mg.addColorStop(0, 'rgba(245, 252, 255, 0.95)');
  mg.addColorStop(0.42, 'rgba(218, 240, 250, 0.55)');
  mg.addColorStop(0.75, 'rgba(186, 224, 242, 0.16)');
  mg.addColorStop(1, 'rgba(186, 224, 242, 0)');
  mistCtx.fillStyle = mg;
  mistCtx.fillRect(0, 0, 128, 128);
  const mistAlphaTex = trackTex(new THREE.CanvasTexture(mistC), true, 1);
  mistAlphaTex.wrapS = THREE.ClampToEdgeWrapping;
  mistAlphaTex.wrapT = THREE.ClampToEdgeWrapping;

  // 9. Sparkling Droplet Sprite
  const [spC, spCtx] = makeCanvas(64, 64);
  const sg = spCtx.createRadialGradient(32, 32, 2, 32, 32, 28);
  sg.addColorStop(0, 'rgba(255,255,255,1)');
  sg.addColorStop(0.35, 'rgba(210,242,255,0.85)');
  sg.addColorStop(1, 'rgba(210,242,255,0)');
  spCtx.fillStyle = sg;
  spCtx.fillRect(0, 0, 64, 64);
  const sparkleTex = trackTex(new THREE.CanvasTexture(spC), true, 1);
  sparkleTex.wrapS = THREE.ClampToEdgeWrapping;
  sparkleTex.wrapT = THREE.ClampToEdgeWrapping;

  // 10. Volumetric Sun Ray Soft Gradient Shaft
  const [rayC, rayCtx] = makeCanvas(64, 128);
  const rg = rayCtx.createLinearGradient(0, 0, 0, 128);
  rg.addColorStop(0, 'rgba(255, 242, 200, 0.0)');
  rg.addColorStop(0.18, 'rgba(255, 238, 186, 0.34)');
  rg.addColorStop(0.65, 'rgba(255, 234, 178, 0.16)');
  rg.addColorStop(1, 'rgba(255, 234, 178, 0.0)');
  rayCtx.fillStyle = rg;
  rayCtx.fillRect(0, 0, 64, 128);
  // Horizontal soft feather mask
  rayCtx.globalCompositeOperation = 'destination-in';
  const hg = rayCtx.createLinearGradient(0, 0, 64, 0);
  hg.addColorStop(0, 'rgba(0,0,0,0)');
  hg.addColorStop(0.5, 'rgba(0,0,0,1)');
  hg.addColorStop(1, 'rgba(0,0,0,0)');
  rayCtx.fillStyle = hg;
  rayCtx.fillRect(0, 0, 64, 128);
  const rayTex = trackTex(new THREE.CanvasTexture(rayC), true, 1);
  rayTex.wrapS = THREE.ClampToEdgeWrapping;
  rayTex.wrapT = THREE.ClampToEdgeWrapping;

  // 11. Water Flow Map (RG encodes radial outward + downstream flow vector)
  const [flowC, flowCtx] = makeCanvas(128, 128);
  const flowImg = flowCtx.createImageData(128, 128);
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const idx = (y * 128 + x) * 4;
      const nx = x / 128 - 0.5;
      const ny = y / 128 - 0.35;
      const len = Math.max(0.08, Math.hypot(nx, ny));
      const swirl = fbm(x / 16, y / 16, 3) - 0.5;
      const vx = (nx / len) * 0.48 + swirl * 0.35;
      const vy = (ny / len) * 0.35 + 0.38;
      flowImg.data[idx] = Math.round(Math.max(0, Math.min(255, (vx * 0.5 + 0.5) * 255)));
      flowImg.data[idx + 1] = Math.round(Math.max(0, Math.min(255, (vy * 0.5 + 0.5) * 255)));
      flowImg.data[idx + 2] = 128;
      flowImg.data[idx + 3] = 255;
    }
  }
  flowCtx.putImageData(flowImg, 0, 0);
  const waterFlowTex = trackTex(new THREE.CanvasTexture(flowC), false, 1);

  // 12. Soft Radial AO Contact Shadow Decal
  const [csC, csCtx] = makeCanvas(128, 128);
  const cg = csCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  cg.addColorStop(0, 'rgba(6, 10, 12, 0.58)');
  cg.addColorStop(0.55, 'rgba(6, 10, 12, 0.25)');
  cg.addColorStop(1, 'rgba(6, 10, 12, 0)');
  csCtx.fillStyle = cg;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = trackTex(new THREE.CanvasTexture(csC), true, 1);
  contactShadowTex.wrapS = THREE.ClampToEdgeWrapping;
  contactShadowTex.wrapT = THREE.ClampToEdgeWrapping;

  // Shared PBR Materials
  const rockMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: rockMap,
      bumpMap: rockDispMap,
      bumpScale: 0.42,
      roughnessMap: rockRoughMap,
      aoMap: rockAoMap,
      aoMapIntensity: 0.65,
      roughness: 0.88,
      metalness: 0.04,
    })
  );
  const wetRockMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: wetRockMap,
      bumpMap: rockDispMap,
      bumpScale: 0.36,
      roughnessMap: wetRockRoughMap,
      aoMap: rockAoMap,
      aoMapIntensity: 0.72,
      roughness: 0.28,
      metalness: 0.14,
      envMapIntensity: 1.35,
    })
  );
  const soilMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: soilMap,
      roughness: 0.96,
      metalness: 0,
    })
  );
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: barkMap,
      roughness: 0.94,
      metalness: 0,
    })
  );
  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: leafAlphaTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.78,
      metalness: 0,
    })
  );
  windControllers.push(applyFoliageWindShader(leafMat, 0.24));

  const bushMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: leafAlphaTex,
      color: 0xaed98e,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0,
    })
  );
  windControllers.push(applyFoliageWindShader(bushMat, 0.14));

  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: woodMap,
      bumpMap: woodMap,
      bumpScale: 0.08,
      roughness: 0.8,
      metalness: 0.04,
    })
  );
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: woodMap,
      color: 0x5c3e26,
      roughness: 0.84,
      metalness: 0.05,
    })
  );
  const thatchMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: thatchMap,
      bumpMap: thatchMap,
      bumpScale: 0.16,
      roughness: 0.94,
      metalness: 0,
    })
  );
  const stonePathMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: stonePathMap,
      bumpMap: stonePathMap,
      bumpScale: 0.08,
      roughness: 0.86,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const metalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.36,
      metalness: 0.78,
    })
  );
  const lanternMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff3d0,
      emissive: 0xffb347,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    })
  );
  const windowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      emissive: 0xffc970,
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.2,
    })
  );
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );

  const contactShadowGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
  contactShadowGeo.rotateX(-Math.PI / 2);

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.4, 4.2, 7));
  const branchGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.16, 2.5, 6));
  const leafCardGeo = trackGeo(new THREE.PlaneGeometry(3.4, 3.4));
  const bushCardGeo = trackGeo(new THREE.PlaneGeometry(1.9, 1.45));

  return {
    textures,
    geometries,
    materials,
    windControllers,
    rockMat,
    wetRockMat,
    soilMat,
    barkMat,
    leafMat,
    bushMat,
    woodMat,
    darkWoodMat,
    thatchMat,
    stonePathMat,
    metalMat,
    lanternMat,
    windowGlowMat,
    shadowMat,
    mistAlphaTex,
    waterFlowTex,
    sparkleTex,
    rayTex,
    contactShadowGeo,
    trunkGeo,
    branchGeo,
    leafCardGeo,
    bushCardGeo,
  };
}

// ---------- Displaced 3D Cliff & Boulder Geometry Helpers ----------
function createDisplacedCliffGeometry(
  width: number,
  height: number,
  depth: number,
  segX = 20,
  segY = 14,
  seed = 1
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth, segX, segY, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const edgeFactor = Math.max(0.15, 1 - Math.pow(Math.abs(x) / (width * 0.52), 2.4) * 0.5);
    const strata = Math.sin(y * 0.55 + fbm(x * 0.08 + seed, y * 0.08, 2) * 3.0) * 0.85;
    const n = (fbm(x * 0.11 + seed * 1.7, y * 0.12 + z * 0.1, 3) - 0.5) * 3.6;
    const ledge = Math.sin((y / height) * Math.PI * 3.0) * 0.9;
    // Bulge front rock face organically while tapering top crest
    if (z > depth * 0.35) {
      pos.setZ(i, z + (strata + n + ledge) * edgeFactor);
    } else if (z < -depth * 0.35) {
      pos.setZ(i, z - n * 0.65);
    }
    if (y > height * 0.44) {
      pos.setY(i, y + (fbm(x * 0.12 + seed, z * 0.12, 2) - 0.5) * 2.2);
    }
    pos.setX(i, x + (fbm(y * 0.1 + seed, z * 0.15, 2) - 0.5) * 1.2);
  }
  geo.computeVertexNormals();
  geo.setAttribute('uv2', geo.attributes.uv);
  return geo;
}

function createDisplacedBoulderGeo(radius: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = 0.72 + fbm(vx * 0.35 + seed, vy * 0.35 + vz * 0.35, 3) * 0.58;
    pos.setXYZ(i, vx * n * 1.15, vy * n * 0.78, vz * n);
  }
  geo.computeVertexNormals();
  geo.setAttribute('uv2', geo.attributes.uv);
  return geo;
}

// ---------- Flow-Map Animated Falling Curtain Shader ----------
function createWaterfallCurtainMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uSunColor: { value: new THREE.Color(0xfff1d6) },
      uSkyColor: { value: new THREE.Color(0x9dc0da) },
      uDayFactor: { value: 1.0 },
      uSunsetFactor: { value: 0.0 },
      uFogColor: { value: new THREE.Color(0x9dc0da) },
      uFogDensity: { value: 0.0022 },
      uSpeed: { value: 1.0 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uSpeed;
      varying vec2 vUv;
      varying float vFogDepth;
      void main() {
        vUv = uv;
        vec3 p = position;
        // Parabolic gravity curve forward at top + turbulence ripple down the sheet
        float dropT = 1.0 - uv.y;
        p.z += dropT * dropT * 2.1 + sin(uv.y * 16.0 + uTime * 7.0 * uSpeed + uv.x * 5.0) * 0.16 * dropT;
        p.x += sin(uv.y * 10.0 + uTime * 4.5) * 0.08 * dropT;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vFogDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform float uDayFactor;
      uniform float uSunsetFactor;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uSpeed;
      varying vec2 vUv;
      varying float vFogDepth;

      float h21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
          mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        float t = uTime * uSpeed;
        // Multi-scale vertical velocity streaks
        float s1 = noise(vec2(vUv.x * 11.0, vUv.y * 3.2 + t * 2.4));
        float s2 = noise(vec2(vUv.x * 24.0 + 3.1, vUv.y * 6.5 + t * 3.9));
        float s3 = noise(vec2(vUv.x * 6.0 - 1.7, vUv.y * 2.0 + t * 1.4));
        float streak = s1 * 0.5 + s2 * 0.35 + s3 * 0.15;

        // Alpha-masked feathered side & top/bottom edges
        float edgeX = smoothstep(0.0, 0.16, vUv.x) * (1.0 - smoothstep(0.84, 1.0, vUv.x));
        float edgeTop = 1.0 - smoothstep(0.92, 1.0, vUv.y);
        float bottomFoam = 1.0 - smoothstep(0.0, 0.28, vUv.y);
        float topCrest = smoothstep(0.76, 0.99, vUv.y);

        vec3 deepWater = mix(vec3(0.08, 0.24, 0.32), vec3(0.24, 0.62, 0.72), uDayFactor);
        vec3 foamWhite = mix(vec3(0.55, 0.64, 0.72), vec3(0.96, 0.99, 1.0), max(0.28, uDayFactor));
        // Golden sunset / sunrise shimmer across falling spray
        foamWhite = mix(foamWhite, uSunColor * 1.08, uSunsetFactor * 0.42);

        float foamMask = smoothstep(0.36, 0.78, streak + bottomFoam * 0.45 + topCrest * 0.38);
        vec3 col = mix(deepWater, foamWhite, foamMask);
        // Subtle atmospheric emissive lift at plunge crest
        col += vec3(0.08, 0.16, 0.20) * (bottomFoam * 0.6 + 0.15) * max(0.25, uDayFactor);

        float alpha = edgeX * edgeTop * clamp(0.42 + streak * 0.55 + bottomFoam * 0.35, 0.0, 0.93);
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

// ---------- Flow-Map Plunge Pool Surface Shader (blends over live Reflector!) ----------
function createPlungePoolShader(
  poolHex: number,
  flowTex: THREE.CanvasTexture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uFlowMap: { value: flowTex },
      uDeepColor: { value: new THREE.Color(poolHex).multiplyScalar(0.65) },
      uShallowColor: { value: new THREE.Color(poolHex).lerp(new THREE.Color(0x5eead4), 0.35) },
      uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.3).normalize() },
      uSunColor: { value: new THREE.Color(0xfff1d6) },
      uSkyColor: { value: new THREE.Color(0x9dc0da) },
      uFogColor: { value: new THREE.Color(0x9dc0da) },
      uFogDensity: { value: 0.0022 },
      uDayFactor: { value: 1.0 },
      uReflectAlpha: { value: 0.86 }, // lower when planar Reflector shines through underneath!
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vFogDepth;
      void main() {
        vUv = uv;
        vec3 p = position;
        float r = length(uv - vec2(0.5));
        float wave = sin(r * 28.0 - uTime * 3.8) * 0.09 * smoothstep(0.5, 0.04, r);
        p.z += wave;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vFogDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform sampler2D uFlowMap;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uDayFactor;
      uniform float uReflectAlpha;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      varying float vFogDepth;

      float h21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x),
          mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 centered = vUv - vec2(0.5);
        float dist = length(centered) * 2.0; // 0 center -> 1 shore

        // Dual-phase flow-map advection
        vec2 flow = (texture2D(uFlowMap, vUv).rg - 0.5) * 2.0;
        float ph0 = fract(uTime * 0.28);
        float ph1 = fract(uTime * 0.28 + 0.5);
        float blend = abs(ph0 * 2.0 - 1.0);
        float n0 = noise((vUv - flow * ph0 * 0.35) * 14.0);
        float n1 = noise((vUv - flow * ph1 * 0.35) * 14.0 + vec2(4.2, -3.1));
        float ripple = mix(n0, n1, blend);

        // Plunge impact foam zone near back of pool (vUv.y ~ 0.72)
        float plungeDist = length(vUv - vec2(0.5, 0.70));
        float plungeFoam = smoothstep(0.32, 0.04, plungeDist) * (0.65 + 0.4 * ripple);
        float ring = sin(plungeDist * 38.0 - uTime * 5.0) * 0.5 + 0.5;
        float ringFoam = smoothstep(0.75, 0.98, ring) * smoothstep(0.58, 0.14, plungeDist) * 0.55;
        float shoreFoam = smoothstep(0.82, 0.96, dist) * (0.45 + 0.45 * ripple);

        vec3 waterCol = mix(uShallowColor, uDeepColor, smoothstep(0.95, 0.2, dist));
        waterCol *= mix(0.28, 1.05, uDayFactor);

        // Fresnel + analytical sky/sunrise reflection (always looks lush even without Reflector)
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 fakeN = normalize(vec3((ripple - 0.5) * 0.28, 1.0, (n1 - 0.5) * 0.28));
        float fresnel = pow(1.0 - max(0.0, dot(viewDir, fakeN)), 3.2);
        vec3 halfV = normalize(uSunDir + viewDir);
        float spec = pow(max(0.0, dot(fakeN, halfV)), 72.0) * (1.2 + (1.0 - uDayFactor) * 0.4);

        vec3 col = mix(waterCol, uSkyColor * mix(0.35, 1.05, uDayFactor), fresnel * 0.58);
        col += uSunColor * spec * 1.15;

        float totalFoam = clamp(plungeFoam + ringFoam + shoreFoam * 0.65, 0.0, 1.0);
        vec3 foamTint = mix(vec3(0.75, 0.84, 0.90), mix(vec3(0.98, 1.0, 1.0), uSunColor * 1.05, 0.18), uDayFactor);
        col = mix(col, foamTint, totalFoam);

        float alpha = mix(uReflectAlpha, 0.96, totalFoam) * (1.0 - smoothstep(0.96, 1.0, dist));
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

// ---------- Pooled Multi-Type Particle Cloud (Falling Spray + Splash + Mist) ----------
interface PooledParticleCloud {
  points: THREE.Points;
  baseGeo: THREE.BufferGeometry;
  maxCount: number;
  positions: Float32Array;
  velocities: Float32Array;
  phases: Float32Array;
  kinds: Uint8Array; // 0 = droplet fall, 1 = splash arc, 2 = rising mist
  width: number;
  height: number;
  dropZ: number;
  update: (dt: number, activeRatio: number, isNight: boolean, sunsetFactor: number) => void;
}

function createPooledParticles(
  spec: UltraWaterfallSpec,
  shared: SharedWaterfallAssets
): PooledParticleCloud {
  const maxCount = 260;
  const positions = new Float32Array(maxCount * 3);
  const velocities = new Float32Array(maxCount * 3);
  const phases = new Float32Array(maxCount);
  const kinds = new Uint8Array(maxCount);
  const colors = new Float32Array(maxCount * 3);
  const rand = mulberry32(spec.x * 13 + spec.z * 7);

  const dropZ = -spec.poolRadius * 0.42;

  const respawn = (i: number, initial = false) => {
    const k = kinds[i];
    if (k === 0) {
      // Falling water spray droplets along the curtain
      positions[i * 3] = (rand() - 0.5) * spec.cliffW * 0.72;
      positions[i * 3 + 1] = initial ? rand() * spec.cliffH * 0.92 : spec.cliffH * (0.82 + rand() * 0.16);
      positions[i * 3 + 2] = dropZ - 1.2 + rand() * 2.4;
      velocities[i * 3] = (rand() - 0.5) * 1.1;
      velocities[i * 3 + 1] = -(7.5 + rand() * 8.5);
      velocities[i * 3 + 2] = 0.8 + rand() * 1.8;
    } else if (k === 1) {
      // Plunge splash bursts arcing outward
      positions[i * 3] = (rand() - 0.5) * spec.cliffW * 0.62;
      positions[i * 3 + 1] = initial ? rand() * 3.5 : 0.4 + rand() * 0.8;
      positions[i * 3 + 2] = dropZ + 1.5 + rand() * 4.5;
      velocities[i * 3] = (rand() - 0.5) * 5.2;
      velocities[i * 3 + 1] = 3.2 + rand() * 4.5;
      velocities[i * 3 + 2] = 2.0 + rand() * 5.5;
    } else {
      // Soft rising mist puffs
      positions[i * 3] = (rand() - 0.5) * spec.cliffW * 0.82;
      positions[i * 3 + 1] = initial ? 0.6 + rand() * 7.5 : 0.6 + rand() * 1.6;
      positions[i * 3 + 2] = dropZ + 0.5 + rand() * 8.5;
      velocities[i * 3] = (rand() - 0.5) * 0.9;
      velocities[i * 3 + 1] = 0.75 + rand() * 1.25;
      velocities[i * 3 + 2] = 0.55 + rand() * 1.1;
    }
    phases[i] = initial ? rand() : 0;
  };

  for (let i = 0; i < maxCount; i++) {
    kinds[i] = i < 95 ? 0 : i < 185 ? 1 : 2;
    respawn(i, true);
    if (kinds[i] === 2) {
      colors[i * 3] = 0.92;
      colors[i * 3 + 1] = 0.97;
      colors[i * 3 + 2] = 1.0;
    } else {
      colors[i * 3] = 0.85;
      colors[i * 3 + 1] = 0.96;
      colors[i * 3 + 2] = 1.0;
    }
  }

  const baseGeo = new THREE.BufferGeometry();
  baseGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  baseGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    map: shared.mistAlphaTex,
    size: 2.35,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  shared.materials.push(mat);

  const points = new THREE.Points(baseGeo, mat);
  points.frustumCulled = false;

  return {
    points,
    baseGeo,
    maxCount,
    positions,
    velocities,
    phases,
    kinds,
    width: spec.cliffW,
    height: spec.cliffH,
    dropZ,
    update: (dt, activeRatio, isNight, sunsetFactor) => {
      const count = Math.floor(maxCount * activeRatio);
      baseGeo.setDrawRange(0, count);
      mat.opacity = isNight ? 0.2 : 0.36 + sunsetFactor * 0.14;
      mat.color.setRGB(1.0, 1.0 - sunsetFactor * 0.08, 1.0 - sunsetFactor * 0.22);
      if (count <= 0) return;

      const stepDt = Math.min(0.05, dt);
      for (let i = 0; i < count; i++) {
        const k = kinds[i];
        const i3 = i * 3;
        positions[i3] += velocities[i3] * stepDt;
        positions[i3 + 1] += velocities[i3 + 1] * stepDt;
        positions[i3 + 2] += velocities[i3 + 2] * stepDt;
        if (k === 1) {
          velocities[i3 + 1] -= 9.8 * stepDt;
          if (positions[i3 + 1] < 0.2) respawn(i);
        } else if (k === 0) {
          if (positions[i3 + 1] < 0.3) respawn(i);
        } else {
          phases[i] += stepDt * 0.22;
          if (phases[i] > 1.0 || positions[i3 + 1] > 9.5) respawn(i);
        }
      }
      baseGeo.attributes.position.needsUpdate = true;
    },
  };
}

// ---------- Composite Eco-Tourism Builders ----------
function addContactAO(
  parent: THREE.Group,
  shared: SharedWaterfallAssets,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number
) {
  const ao = new THREE.Mesh(shared.contactShadowGeo, shared.shadowMat);
  ao.position.set(x, y + 0.04, z);
  ao.scale.set(w, 1, d);
  parent.add(ao);
}

function addWoodenCabin(
  parent: THREE.Group,
  shared: SharedWaterfallAssets,
  physics: PhysicsWorld,
  worldX: number,
  worldZ: number,
  lx: number,
  lz: number,
  yaw: number,
  id: string,
  scale = 1.0
) {
  const cg = new THREE.Group();
  cg.position.set(lx, 0, lz);
  cg.rotation.y = yaw;
  cg.scale.setScalar(scale);

  // Stone plinth + AO contact shadow
  addContactAO(cg, shared, 0, 0, 0, 7.8, 6.8);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.75, 5.2), shared.rockMat);
  plinth.position.y = 0.375;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  shared.geometries.push(plinth.geometry);
  cg.add(plinth);

  // Timber walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.1, 4.0), shared.woodMat);
  body.position.set(0, 2.3, -0.35);
  body.castShadow = true;
  body.receiveShadow = true;
  shared.geometries.push(body.geometry);
  cg.add(body);

  // Porch pillars & awning overhang
  for (const px of [-2.4, 0, 2.4]) {
    if (px === 0) continue;
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.0, 6), shared.darkWoodMat);
    p.position.set(px, 2.25, 2.2);
    p.castShadow = true;
    shared.geometries.push(p.geometry);
    cg.add(p);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.14, 0.14), shared.darkWoodMat);
  rail.position.set(0, 1.45, 2.2);
  shared.geometries.push(rail.geometry);
  cg.add(rail);

  // Pitched bamboo-thatch cottage roof (dual gable planes)
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 3.6), shared.thatchMat);
  roofL.position.set(0, 4.45, -1.25);
  roofL.rotation.x = -0.46;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 3.9), shared.thatchMat);
  roofR.position.set(0, 4.38, 1.45);
  roofR.rotation.x = 0.44;
  roofR.castShadow = true;
  shared.geometries.push(roofL.geometry, roofR.geometry);
  cg.add(roofL, roofR);

  // Door + glowing warm windows + hanging porch lantern
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.14), shared.darkWoodMat);
  door.position.set(0, 1.85, 1.66);
  shared.geometries.push(door.geometry);
  cg.add(door);

  for (const wx of [-1.75, 1.75]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.95, 0.12), shared.windowGlowMat);
    win.position.set(wx, 2.45, 1.66);
    shared.geometries.push(win.geometry);
    cg.add(win);
  }

  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), shared.lanternMat);
  lantern.position.set(0, 3.25, 2.18);
  shared.geometries.push(lantern.geometry);
  cg.add(lantern);

  parent.add(cg);
  physics.addBox(`uwf_cabin_${id}`, worldX + lx, worldZ + lz, 6.2 * scale, 5.2 * scale, 4.6 * scale);
}

function addFoodOrShopStall(
  parent: THREE.Group,
  shared: SharedWaterfallAssets,
  physics: PhysicsWorld,
  maxAniso: number,
  worldX: number,
  worldZ: number,
  lx: number,
  lz: number,
  yaw: number,
  title: string,
  subtitle: string,
  accentHex: string,
  id: string
) {
  const sg = new THREE.Group();
  sg.position.set(lx, 0, lz);
  sg.rotation.y = yaw;

  addContactAO(sg, shared, 0, 0, 0, 5.8, 3.8);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 1.9), shared.woodMat);
  counter.position.y = 0.575;
  counter.castShadow = true;
  counter.receiveShadow = true;
  shared.geometries.push(counter.geometry);
  sg.add(counter);

  for (const px of [-2.05, 2.05]) {
    for (const pz of [-0.85, 0.85]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.85, 6), shared.darkWoodMat);
      post.position.set(px, 1.42, pz);
      shared.geometries.push(post.geometry);
      sg.add(post);
    }
  }

  const awning = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.2, 2.9), shared.thatchMat);
  awning.position.set(0, 2.9, 0.15);
  awning.rotation.x = 0.16;
  awning.castShadow = true;
  shared.geometries.push(awning.geometry);
  sg.add(awning);

  const sTex = createSignboardTexture(title, subtitle, '#1e293b', '#f8fafc', accentHex, maxAniso);
  shared.textures.push(sTex);
  const signMat = new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.48 });
  shared.materials.push(signMat);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 0.14), signMat);
  sign.position.set(0, 3.35, 1.25);
  shared.geometries.push(sign.geometry);
  sg.add(sign);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), shared.lanternMat);
  bulb.position.set(0, 2.55, 0.95);
  shared.geometries.push(bulb.geometry);
  sg.add(bulb);

  parent.add(sg);
  physics.addBox(`uwf_stall_${id}`, worldX + lx, worldZ + lz, 4.6, 2.2, 3.1);
}

function addWoodenBench(parent: THREE.Group, shared: SharedWaterfallAssets, lx: number, lz: number, yaw = 0) {
  const bg = new THREE.Group();
  bg.position.set(lx, 0, lz);
  bg.rotation.y = yaw;
  addContactAO(bg, shared, 0, 0, 0, 2.8, 1.2);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.58), shared.woodMat);
  seat.position.y = 0.52;
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.42, 0.12), shared.woodMat);
  back.position.set(0, 0.85, -0.24);
  back.rotation.x = -0.14;
  shared.geometries.push(seat.geometry, back.geometry);
  bg.add(seat, back);
  for (const px of [-0.85, 0.85]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.52), shared.darkWoodMat);
    leg.position.set(px, 0.26, 0);
    shared.geometries.push(leg.geometry);
    bg.add(leg);
  }
  parent.add(bg);
}

function addArchedFootbridge(
  parent: THREE.Group,
  shared: SharedWaterfallAssets,
  width: number,
  lz: number
) {
  const bg = new THREE.Group();
  bg.position.set(0, 0.25, lz);
  const segments = 7;
  const segW = width / segments;
  for (let i = 0; i < segments; i++) {
    const t = (i + 0.5) / segments;
    const archY = Math.sin(t * Math.PI) * 1.65 + 0.45;
    const slope = Math.cos(t * Math.PI) * 0.22;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(segW + 0.12, 0.26, 2.9), shared.woodMat);
    plank.position.set((t - 0.5) * width, archY, 0);
    plank.rotation.z = slope;
    plank.castShadow = true;
    plank.receiveShadow = true;
    shared.geometries.push(plank.geometry);
    bg.add(plank);

    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.25, 0.16), shared.darkWoodMat);
      post.position.set((t - 0.5) * width, archY + 0.65, side * 1.32);
      shared.geometries.push(post.geometry);
      bg.add(post);
      if (i === 0 || i === segments - 1 || i === Math.floor(segments / 2)) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 6), shared.lanternMat);
        cap.position.set((t - 0.5) * width, archY + 1.32, side * 1.32);
        shared.geometries.push(cap.geometry);
        bg.add(cap);
      }
    }
  }
  for (const side of [-1, 1]) {
    const railPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      railPts.push(new THREE.Vector3((t - 0.5) * width, Math.sin(t * Math.PI) * 1.65 + 1.62, side * 1.32));
    }
    const curve = new THREE.CatmullRomCurve3(railPts);
    const railGeo = new THREE.TubeGeometry(curve, 16, 0.08, 6, false);
    shared.geometries.push(railGeo);
    const rail = new THREE.Mesh(railGeo, shared.darkWoodMat);
    bg.add(rail);
  }
  parent.add(bg);
}

// ---------- Main Reusable System Factory ----------
export function buildUltraWaterfallSystem(
  physics: PhysicsWorld,
  maxAniso: number
): UltraWaterfallSystem {
  const rootGroup = new THREE.Group();
  const shared = buildSharedAssets(maxAniso);

  interface WaterfallRuntime {
    spec: UltraWaterfallSpec;
    group: THREE.Group;
    curtainMats: THREE.ShaderMaterial[];
    poolMat: THREE.ShaderMaterial;
    reflector: Reflector;
    particles: PooledParticleCloud;
    godRayGroup: THREE.Group;
    glowHalo: THREE.Mesh;
    glowMat: THREE.MeshBasicMaterial;
    detailGroup: THREE.Group;
  }

  const runtimes: WaterfallRuntime[] = [];

  for (const spec of ALL_ULTRA_WATERFALL_SPECS) {
    const baseY = physics.groundHeightAt(spec.x, spec.z);
    const wg = new THREE.Group();
    wg.position.set(spec.x, baseY, spec.z);
    const rand = mulberry32(spec.x * 17 + spec.z * 31);
    const eco = spec.ecoScale ?? 1.0;

    // 1. Soil & mossy apron disc (ground blend under site, offset slightly to avoid Z-fighting)
    const apronGeo = new THREE.CircleGeometry(spec.poolRadius + 24 * eco, 32);
    apronGeo.rotateX(-Math.PI / 2);
    shared.geometries.push(apronGeo);
    const apron = new THREE.Mesh(apronGeo, shared.soilMat);
    apron.position.set(0, 0.05, 8);
    apron.receiveShadow = true;
    wg.add(apron);

    // 2. Displaced 3D Cliff Wall + Canyon Wings
    const cliffGeo = createDisplacedCliffGeometry(spec.cliffW + 10, spec.cliffH, 14, 22, 14, spec.x * 0.05);
    shared.geometries.push(cliffGeo);
    const cliff = new THREE.Mesh(cliffGeo, shared.rockMat);
    cliff.position.set(0, spec.cliffH * 0.48, -spec.poolRadius * 0.85 - 5);
    cliff.castShadow = true;
    cliff.receiveShadow = true;
    wg.add(cliff);
    physics.addBox(
      `uwf_cliff_${spec.id}`,
      spec.x,
      spec.z - spec.poolRadius * 0.85 - 5,
      spec.cliffW + 8,
      14,
      spec.cliffH
    );

    if (spec.canyonWings) {
      for (const side of [-1, 1]) {
        const wingGeo = createDisplacedCliffGeometry(14, spec.cliffH * 0.82, 26, 12, 10, side * 9 + spec.z * 0.03);
        shared.geometries.push(wingGeo);
        const wing = new THREE.Mesh(wingGeo, shared.wetRockMat);
        wing.position.set(side * (spec.cliffW * 0.5 + 4), spec.cliffH * 0.39, -3);
        wing.rotation.y = side * -0.4;
        wing.castShadow = true;
        wing.receiveShadow = true;
        wg.add(wing);
        physics.addBox(
          `uwf_wing_${spec.id}_${side > 0 ? 'r' : 'l'}`,
          spec.x + side * (spec.cliffW * 0.5 + 4),
          spec.z - 3,
          12,
          22,
          spec.cliffH * 0.82
        );
      }
    }

    // 3. Wet Mossy Boulders (displaced Icosahedrons + contact AO)
    const boulderGeoA = createDisplacedBoulderGeo(3.6, spec.x * 0.1 + 2);
    const boulderGeoB = createDisplacedBoulderGeo(4.8, spec.z * 0.1 + 5);
    shared.geometries.push(boulderGeoA, boulderGeoB);
    const boulderCount = 12;
    for (let b = 0; b < boulderCount; b++) {
      const sideX = -spec.cliffW * 0.52 + (b / (boulderCount - 1)) * spec.cliffW * 1.04;
      const bMesh = new THREE.Mesh(
        b % 2 === 0 ? boulderGeoA : boulderGeoB,
        b % 3 === 0 ? shared.rockMat : shared.wetRockMat
      );
      const isEdge = Math.abs(sideX) > spec.cliffW * 0.36;
      const by = isEdge ? 1.4 + rand() * 3.8 : 0.7 + rand() * 1.9;
      const bz = -spec.poolRadius * 0.55 + (b % 3) * 2.8;
      bMesh.position.set(sideX, by, bz);
      bMesh.rotation.set(rand() * 1.2, rand() * 3.1, rand() * 0.8);
      bMesh.scale.set(0.95 + rand() * 0.45, 0.75 + rand() * 0.4, 0.9 + rand() * 0.35);
      bMesh.castShadow = true;
      bMesh.receiveShadow = true;
      wg.add(bMesh);
      addContactAO(wg, shared, sideX, 0.08, bz, 6.5, 5.5);
    }

    // 4. Multi-Stream Flow-Map Falling Water Curtains
    const curtainMats: THREE.ShaderMaterial[] = [];
    for (let s = 0; s < spec.streams; s++) {
      const sx = ((s + 0.5) / spec.streams - 0.5) * spec.cliffW * 0.68;
      const sw = (spec.cliffW * 0.62) / spec.streams + 1.4;
      const sh = spec.cliffH * (0.9 + (s % 2) * 0.08);
      const sheetGeo = new THREE.PlaneGeometry(sw, sh, 10, 18);
      shared.geometries.push(sheetGeo);
      const cMat = createWaterfallCurtainMaterial();
      cMat.uniforms.uSpeed.value = 0.88 + (s % 3) * 0.14;
      shared.materials.push(cMat);
      curtainMats.push(cMat);
      const sheet = new THREE.Mesh(sheetGeo, cMat);
      sheet.position.set(sx, sh * 0.48, -spec.poolRadius * 0.44 - (s % 2) * 0.9);
      wg.add(sheet);
    }

    // 5. Planar Reflection Mirror (ONLY enabled on the single closest waterfall on HIGH/ULTRA!)
    const reflGeo = new THREE.CircleGeometry(spec.poolRadius - 0.25, 32);
    shared.geometries.push(reflGeo);
    const reflector = new Reflector(reflGeo, {
      clipBias: 0.004,
      textureWidth: 512,
      textureHeight: 512,
      color: 0xb7dbe6,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(0, 0.24, 1.5);
    reflector.visible = false; // managed dynamically by distance & quality tier
    wg.add(reflector);

    // 6. Flow-Map Plunge Pool Surface (sits 0.08m above Reflector for zero Z-fighting)
    const poolGeo = new THREE.CircleGeometry(spec.poolRadius, 36);
    shared.geometries.push(poolGeo);
    const poolMat = createPlungePoolShader(spec.poolHex, shared.waterFlowTex);
    shared.materials.push(poolMat);
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.32, 1.5);
    wg.add(pool);

    // Subtle Emissive Scatter Glow Halo at plunge base (bloom-like cinematic softness, 1 draw call)
    const glowGeo = new THREE.PlaneGeometry(spec.cliffW * 0.95, 11);
    shared.geometries.push(glowGeo);
    const glowMat = new THREE.MeshBasicMaterial({
      map: shared.mistAlphaTex,
      color: 0xd9f5ff,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    shared.materials.push(glowMat);
    const glowHalo = new THREE.Mesh(glowGeo, glowMat);
    glowHalo.position.set(0, 3.6, -spec.poolRadius * 0.28);
    wg.add(glowHalo);

    // 7. Pooled Particle System (falling spray + splash arcs + rising mist)
    const particles = createPooledParticles(spec, shared);
    wg.add(particles.points);

    // 8. Volumetric Lighting God-Ray Shafts slicing through waterfall mist
    const godRayGroup = new THREE.Group();
    godRayGroup.position.set(0, spec.cliffH * 0.44, -spec.poolRadius * 0.12);
    const rayGeo = new THREE.PlaneGeometry(spec.cliffW * 0.26, spec.cliffH * 1.15);
    shared.geometries.push(rayGeo);
    const rayMat = new THREE.MeshBasicMaterial({
      map: shared.rayTex,
      color: 0xffefc2,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    shared.materials.push(rayMat);
    for (let r = 0; r < 3; r++) {
      const shaft = new THREE.Mesh(rayGeo, rayMat);
      shaft.position.set((r - 1) * (spec.cliffW * 0.22), 1.5 - r * 0.4, r * 1.1);
      shaft.rotation.z = -0.34;
      godRayGroup.add(shaft);
    }
    wg.add(godRayGroup);

    // 9. Detail Group (LOD culled beyond 170m): Fractal Forest + Eco-Tourism Complex
    const detailGroup = new THREE.Group();
    wg.add(detailGroup);

    // Dense Instanced Fractal Trees (trunk + 2 primary branches + 4 alpha-masked leaf canopy cards)
    const treeCount = Math.round(28 * eco);
    const instTrunks = new THREE.InstancedMesh(shared.trunkGeo, shared.barkMat, treeCount);
    const instBranches = new THREE.InstancedMesh(shared.branchGeo, shared.barkMat, treeCount * 2);
    const instLeaves = new THREE.InstancedMesh(shared.leafCardGeo, shared.leafMat, treeCount * 4);
    instTrunks.castShadow = true;
    instTrunks.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const tintPalette = [
      new THREE.Color(0x528f3d),
      new THREE.Color(0x3f7531),
      new THREE.Color(0x639c44),
      new THREE.Color(0x35642a),
    ];

    for (let t = 0; t < treeCount; t++) {
      // Wrap trees around left, right, and rear cliff crest — leave south entrance/parking open!
      const ang = -Math.PI * 0.12 + (t / treeCount) * Math.PI * 1.24;
      const rad = spec.poolRadius + 11 + rand() * 20;
      const tx = Math.cos(ang) * rad * (rand() > 0.5 ? 1 : -1) * (0.95 + (t % 2) * 0.15);
      const tz = -spec.poolRadius * 0.3 + Math.sin(ang) * rad * 0.72;
      const onCliff = tz < -spec.poolRadius * 0.7;
      const ty = onCliff ? spec.cliffH - 1.5 : 0;
      const sc = 0.85 + rand() * 0.48;
      const yaw = rand() * Math.PI * 2;

      dummy.position.set(tx, ty + 2.0 * sc, tz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      instTrunks.setMatrixAt(t, dummy.matrix);

      for (let b = 0; b < 2; b++) {
        const ba = yaw + b * 2.5;
        dummy.position.set(tx + Math.cos(ba) * 0.55 * sc, ty + 3.6 * sc, tz + Math.sin(ba) * 0.55 * sc);
        dummy.rotation.set(0.42 * Math.sin(ba), ba, -0.45 * Math.cos(ba));
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        instBranches.setMatrixAt(t * 2 + b, dummy.matrix);
      }

      const cCol = tintPalette[t % tintPalette.length];
      for (let l = 0; l < 4; l++) {
        const la = yaw + l * 1.57;
        dummy.position.set(
          tx + Math.cos(la) * 0.9 * sc,
          ty + (4.8 + (l === 0 ? 0.9 : 0)) * sc,
          tz + Math.sin(la) * 0.9 * sc
        );
        dummy.rotation.set(l === 0 ? Math.PI * 0.36 : 0.25, la, 0.15 * (l % 2 === 0 ? 1 : -1));
        dummy.scale.setScalar(sc * (0.9 + (l % 2) * 0.2));
        dummy.updateMatrix();
        const idx = t * 4 + l;
        instLeaves.setMatrixAt(idx, dummy.matrix);
        instLeaves.setColorAt(idx, cCol);
      }
    }
    instTrunks.computeBoundingSphere();
    instBranches.computeBoundingSphere();
    instLeaves.computeBoundingSphere();
    if (instLeaves.instanceColor) instLeaves.instanceColor.needsUpdate = true;
    detailGroup.add(instTrunks, instBranches, instLeaves);

    // Alpha-masked bush/fern clusters around pool rim & pathways
    const bushCount = Math.round(24 * eco);
    const instBushes = new THREE.InstancedMesh(shared.bushCardGeo, shared.bushMat, bushCount * 2);
    for (let i = 0; i < bushCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bx = side * (spec.poolRadius * 0.65 + 2 + rand() * 14);
      const bz = -4 + rand() * (spec.poolRadius + 14);
      const bsc = 0.75 + rand() * 0.5;
      for (let c = 0; c < 2; c++) {
        dummy.position.set(bx, 0.6 * bsc, bz);
        dummy.rotation.set(0, rand() * Math.PI + c * 1.4, 0);
        dummy.scale.setScalar(bsc);
        dummy.updateMatrix();
        instBushes.setMatrixAt(i * 2 + c, dummy.matrix);
      }
    }
    instBushes.computeBoundingSphere();
    detailGroup.add(instBushes);

    // 10. Eco-Tourism Complex (south public bank, facing the waterfall)
    const deckZ = spec.poolRadius + 2.8;

    // Arched Wooden Footbridge across outflow edge
    if (spec.hasBridge !== false) {
      addArchedFootbridge(detailGroup, shared, Math.min(24, spec.poolRadius * 1.45), spec.poolRadius * 0.72);
    }

    // Safe Railed Viewing Platform & Selfie Point Frame
    const deckGeo = new THREE.BoxGeometry(15, 0.55, 5.2);
    shared.geometries.push(deckGeo);
    const deck = new THREE.Mesh(deckGeo, shared.woodMat);
    deck.position.set(0, 0.35, deckZ);
    deck.castShadow = true;
    deck.receiveShadow = true;
    detailGroup.add(deck);
    addContactAO(detailGroup, shared, 0, 0.05, deckZ, 16.5, 6.4);

    // Safety railings on platform
    const railGeo = new THREE.BoxGeometry(15, 0.14, 0.16);
    shared.geometries.push(railGeo);
    const frontRail = new THREE.Mesh(railGeo, shared.darkWoodMat);
    frontRail.position.set(0, 1.55, deckZ - 2.42);
    detailGroup.add(frontRail);
    for (let px = -7; px <= 7; px += 2.33) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.14), shared.darkWoodMat);
      post.position.set(px, 0.98, deckZ - 2.42);
      shared.geometries.push(post.geometry);
      detailGroup.add(post);
    }

    // Selfie Point Arch + Signboard
    const selfieX = 5.4;
    for (const sx of [-1.45, 1.45]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.1, 8), shared.metalMat);
      pillar.position.set(selfieX + sx, 1.85, deckZ + 0.6);
      shared.geometries.push(pillar.geometry);
      detailGroup.add(pillar);
    }
    const selfieTex = createSignboardTexture('SELFIE POINT', 'सेल्फी पॉइंट · फोटो व्यू', '#7c2d12', '#fef3c7', '#fbbf24', maxAniso);
    shared.textures.push(selfieTex);
    const selfieMat = new THREE.MeshStandardMaterial({ map: selfieTex, roughness: 0.42 });
    shared.materials.push(selfieMat);
    const selfieHeader = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 0.18), selfieMat);
    selfieHeader.position.set(selfieX, 3.55, deckZ + 0.6);
    shared.geometries.push(selfieHeader.geometry);
    detailGroup.add(selfieHeader);

    // Stone-paved walking path linking platform -> entrance gate -> parking
    const pathGeo = new THREE.PlaneGeometry(5.2, 22);
    pathGeo.rotateX(-Math.PI / 2);
    shared.geometries.push(pathGeo);
    const path = new THREE.Mesh(pathGeo, shared.stonePathMat);
    path.position.set(0, 0.08, deckZ + 12.2);
    path.receiveShadow = true;
    detailGroup.add(path);

    // Wooden Entrance Gate with Hindi + English Eco Park Signboard
    const gateZ = deckZ + 16.5;
    for (const gx of [-4.6, 4.6]) {
      const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.2, 0.75), shared.rockMat);
      gPost.position.set(gx, 2.6, gateZ);
      gPost.castShadow = true;
      shared.geometries.push(gPost.geometry);
      detailGroup.add(gPost);
      addContactAO(detailGroup, shared, gx, 0.05, gateZ, 2.1, 2.1);
      physics.addBox(`uwf_gate_${spec.id}_${gx}`, spec.x + gx, spec.z + gateZ, 1.0, 1.0, 5.2);
    }
    const gTex = createSignboardTexture(spec.name, `${spec.hindiName} · ${spec.districtLabel}`, '#064e3b', '#ecfdf5', '#34d399', maxAniso);
    shared.textures.push(gTex);
    const gSignMat = new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.45 });
    shared.materials.push(gSignMat);
    const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.9, 0.4), gSignMat);
    gateBeam.position.set(0, 5.3, gateZ);
    gateBeam.castShadow = true;
    shared.geometries.push(gateBeam.geometry);
    detailGroup.add(gateBeam);

    // Tourist Cabins / Wooden Huts / Bamboo Cottages
    const cabinCount = spec.cabins ?? 2;
    const cabinOffsets: [number, number, number][] = [
      [-13.5 * eco, deckZ + 7.5, 0.35],
      [13.5 * eco, deckZ + 7.5, -0.35],
      [-17.5 * eco, deckZ + 15.5, 0.65],
    ];
    for (let c = 0; c < Math.min(cabinCount, cabinOffsets.length); c++) {
      const [cx, cz, cyaw] = cabinOffsets[c];
      addWoodenCabin(detailGroup, shared, physics, spec.x, spec.z, cx, cz, cyaw, `${spec.id}_${c}`, eco * 0.92);
    }

    // Tea & Snacks Food Stall + Souvenir Shop
    if (spec.hasFoodStall !== false) {
      addFoodOrShopStall(
        detailGroup,
        shared,
        physics,
        maxAniso,
        spec.x,
        spec.z,
        -7.8,
        deckZ + 12.0,
        Math.PI * 0.32,
        'CHAI & SNACKS',
        'गरम चाय · नाश्ता',
        '#f59e0b',
        `${spec.id}_food`
      );
    }
    if (spec.hasSouvenirShop) {
      addFoodOrShopStall(
        detailGroup,
        shared,
        physics,
        maxAniso,
        spec.x,
        spec.z,
        7.8,
        deckZ + 12.0,
        -Math.PI * 0.32,
        'ECO SHOP',
        'स्थानीय कला · पानी',
        '#38bdf8',
        `${spec.id}_shop`
      );
    }

    // Wooden Seating Benches along the deck
    addWoodenBench(detailGroup, shared, -4.6, deckZ + 1.2, 0);
    addWoodenBench(detailGroup, shared, 0, deckZ + 1.2, 0);

    // Tourist Parking Gravel Pad (outside entrance gate)
    if (spec.hasParking !== false) {
      const parkZ = gateZ + 7.2;
      const parkGeo = new THREE.PlaneGeometry(18, 9.5);
      parkGeo.rotateX(-Math.PI / 2);
      shared.geometries.push(parkGeo);
      const parkMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1 });
      shared.materials.push(parkMat);
      const parkPad = new THREE.Mesh(parkGeo, parkMat);
      parkPad.position.set(0, 0.06, parkZ);
      parkPad.receiveShadow = true;
      detailGroup.add(parkPad);

      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
      shared.materials.push(stripeMat);
      for (const sx of [-6, -2, 2, 6]) {
        const lineGeo = new THREE.PlaneGeometry(0.18, 6.2);
        lineGeo.rotateX(-Math.PI / 2);
        shared.geometries.push(lineGeo);
        const line = new THREE.Mesh(lineGeo, stripeMat);
        line.position.set(sx, 0.09, parkZ);
        detailGroup.add(line);
      }
      const pTex = createSignboardTexture('P  PARKING', 'पार्किंग क्षेत्र', '#1e3a8a', '#f8fafc', '#60a5fa', maxAniso);
      shared.textures.push(pTex);
      const pMat = new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.45 });
      shared.materials.push(pMat);
      const pBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.2, 0.16), pMat);
      pBoard.position.set(-9.2, 2.2, parkZ - 3.6);
      const pPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), shared.metalMat);
      pPost.position.set(-9.2, 1.1, parkZ - 3.6);
      shared.geometries.push(pBoard.geometry, pPost.geometry);
      detailGroup.add(pBoard, pPost);
    }

    rootGroup.add(wg);
    runtimes.push({
      spec,
      group: wg,
      curtainMats,
      poolMat,
      reflector,
      particles,
      godRayGroup,
      glowHalo,
      glowMat,
      detailGroup,
    });
  }

  return {
    group: rootGroup,
    sites: runtimes.map((r) => ({ id: r.spec.id, name: r.spec.name, x: r.spec.x, z: r.spec.z, group: r.group })),
    update: (params) => {
      const {
        elapsed,
        dt,
        focusX,
        focusZ,
        sunDir,
        sunColor,
        skyColor,
        fogColor,
        fogDensity,
        dayFactor,
        isSunset,
        isNight,
        windStrength,
        quality,
        isSoftwareGl,
        chunkViewDist,
      } = params;

      const sunsetFactor = isSunset ? 1.0 : Math.max(0, 1 - Math.abs(dayFactor - 0.35) * 2.8);
      const enablePlanarReflect = !isSoftwareGl && (quality === 'HIGH' || quality === 'ULTRA');
      const particleRatio =
        quality === 'ULTRA' ? 1.0 : quality === 'HIGH' ? 0.78 : quality === 'MEDIUM' ? 0.48 : 0.24;
      const showVolumetrics = quality !== 'LOW' && !isNight;

      // Update wind sway across shared alpha-masked fractal tree foliage & bushes
      for (const wc of shared.windControllers) {
        wc.update(elapsed, windStrength);
      }

      // Warm dusk/night lanterns & cottage window glow
      shared.lanternMat.emissiveIntensity = isNight ? 2.8 : isSunset ? 1.65 : 0.25;
      shared.windowGlowMat.emissiveIntensity = isNight ? 1.45 : isSunset ? 0.75 : 0.08;

      // Pick the single closest waterfall within 140m for live planar Reflector pass
      let closestIdx = -1;
      let closestDist = 140;
      for (let i = 0; i < runtimes.length; i++) {
        const d = Math.hypot(focusX - runtimes[i].spec.x, focusZ - runtimes[i].spec.z);
        if (d < closestDist) {
          closestDist = d;
          closestIdx = i;
        }
      }

      for (let i = 0; i < runtimes.length; i++) {
        const r = runtimes[i];
        const dist = Math.hypot(focusX - r.spec.x, focusZ - r.spec.z);
        const visible = dist < chunkViewDist + 140;
        r.group.visible = visible;
        if (!visible) {
          r.reflector.visible = false;
          continue;
        }

        // LOD culling on detailed huts/fractal forest/particles
        const nearDetail = dist < (quality === 'LOW' ? 140 : quality === 'MEDIUM' ? 210 : 320);
        r.detailGroup.visible = nearDetail;

        const useLiveReflect = enablePlanarReflect && i === closestIdx;
        r.reflector.visible = useLiveReflect;
        r.poolMat.uniforms.uReflectAlpha.value = useLiveReflect ? 0.64 : 0.9;

        // Flow-map falling water curtains
        for (const cm of r.curtainMats) {
          cm.uniforms.uTime.value = elapsed;
          cm.uniforms.uSunColor.value.copy(sunColor);
          cm.uniforms.uSkyColor.value.copy(skyColor);
          cm.uniforms.uFogColor.value.copy(fogColor);
          cm.uniforms.uFogDensity.value = fogDensity;
          cm.uniforms.uDayFactor.value = dayFactor;
          cm.uniforms.uSunsetFactor.value = sunsetFactor;
        }

        // Flow-map plunge pool shader
        r.poolMat.uniforms.uTime.value = elapsed;
        r.poolMat.uniforms.uSunDir.value.copy(sunDir);
        r.poolMat.uniforms.uSunColor.value.copy(sunColor);
        r.poolMat.uniforms.uSkyColor.value.copy(skyColor);
        r.poolMat.uniforms.uFogColor.value.copy(fogColor);
        r.poolMat.uniforms.uFogDensity.value = fogDensity;
        r.poolMat.uniforms.uDayFactor.value = dayFactor;

        // Subtle emissive plunge mist glow
        r.glowMat.color.copy(isSunset ? sunColor : skyColor).lerp(new THREE.Color(0xeef9ff), 0.55);
        r.glowMat.opacity = isNight ? 0.08 : (quality === 'ULTRA' ? 0.34 : 0.24) * Math.max(0.35, dayFactor);

        // Volumetric sun shafts aligned to sun elevation & color
        r.godRayGroup.visible = showVolumetrics && nearDetail;
        if (r.godRayGroup.visible) {
          const rayScale = quality === 'ULTRA' ? 1.15 : quality === 'HIGH' ? 1.0 : 0.65;
          r.godRayGroup.rotation.y = Math.atan2(sunDir.x, sunDir.z) * 0.22;
          for (const ch of r.godRayGroup.children) {
            const m = (ch as THREE.Mesh).material as THREE.MeshBasicMaterial;
            m.color.copy(sunColor);
            m.opacity = (0.14 + sunsetFactor * 0.16) * rayScale;
          }
        }

        // Pooled falling droplets, splash bursts & mist
        r.particles.points.visible = dist < 175;
        if (r.particles.points.visible) {
          r.particles.update(dt, particleRatio, isNight, sunsetFactor);
        }
      }
    },
    dispose: () => {
      for (const r of runtimes) {
        r.particles.baseGeo.dispose();
        r.reflector.dispose();
      }
      for (const t of shared.textures) t.dispose();
      for (const g of shared.geometries) g.dispose();
      for (const m of shared.materials) m.dispose();
    },
  };
}
