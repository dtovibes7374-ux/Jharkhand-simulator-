import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

// Deterministic fast PRNG for crisp repeatable textures
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function noiseDots(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  count: number,
  colorA: string,
  colorB: string,
  maxSize = 2,
  seed = 1
) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
    const x = rng() * w;
    const y = rng() * h;
    const s = 1 + rng() * maxSize;
    ctx.fillRect(x, y, s, s);
  }
}

export interface ProceduralTexturePack {
  asphaltMap: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  sidewalkMap: THREE.CanvasTexture;
  plazaMap: THREE.CanvasTexture;
  grassMap: THREE.CanvasTexture;
  sandMap: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  terrainDisplacementMap: THREE.CanvasTexture;
  curbMap: THREE.CanvasTexture;
  roofTileMap: THREE.CanvasTexture;
  waterMap: THREE.CanvasTexture;
  barkMap: THREE.CanvasTexture;
  leafClusterMap: THREE.CanvasTexture;
  awningStripedMap: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  facades: {
    cream: THREE.CanvasTexture;
    terracotta: THREE.CanvasTexture;
    ochre: THREE.CanvasTexture;
    teal: THREE.CanvasTexture;
    white: THREE.CanvasTexture;
    khaki: THREE.CanvasTexture;
    glassOffice: THREE.CanvasTexture;
    heritageBrick: THREE.CanvasTexture;
    emissiveWindows: THREE.CanvasTexture;
  };
  dispose: () => void;
}

function buildFacadeTexture(
  baseColor: string,
  trimColor: string,
  shutterColor: string,
  floors: number,
  cols: number,
  maxAniso: number,
  seed: number,
  isHeritage = false
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  const rng = makeRng(seed);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle weathered plaster, brick joints or concrete streaks
  if (isHeritage) {
    for (let row = 0; row < 32; row++) {
      const off = row % 2 === 0 ? 0 : 16;
      for (let col = -1; col < 17; col++) {
        const shade = (rng() - 0.5) * 18;
        ctx.fillStyle = `rgba(${160 + shade}, ${72 + shade * 0.5}, ${54 + shade * 0.4}, 0.45)`;
        ctx.fillRect(col * 32 + off + 1, row * 16 + 1, 30, 14);
      }
    }
  }
  noiseDots(ctx, 512, 512, 3200, 'rgba(0,0,0,0.045)', 'rgba(255,255,255,0.045)', 3.2, seed + 7);

  // Vertical monsoon weathering streaks near top cornice and bottom splash zone
  for (let i = 0; i < 28; i++) {
    const sx = rng() * 512;
    const sw = 4 + rng() * 14;
    const sh = 30 + rng() * 140;
    const sg = ctx.createLinearGradient(sx, 0, sx, sh);
    sg.addColorStop(0, 'rgba(24,20,16,0.16)');
    sg.addColorStop(1, 'rgba(24,20,16,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx, 0, sw, sh);
  }
  const grime = ctx.createLinearGradient(0, 0, 0, 512);
  grime.addColorStop(0, 'rgba(20,16,12,0.16)');
  grime.addColorStop(0.14, 'rgba(0,0,0,0)');
  grime.addColorStop(0.84, 'rgba(0,0,0,0.04)');
  grime.addColorStop(1, 'rgba(24,18,14,0.28)');
  ctx.fillStyle = grime;
  ctx.fillRect(0, 0, 512, 512);

  const floorH = 512 / floors;
  const colW = 512 / cols;

  for (let f = 0; f < floors; f++) {
    const y0 = f * floorH;
    // Floor cornice / slab band with drop shadow
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, y0, 512, 9);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, y0 + 9, 512, 4);

    // Subtle vertical pilaster separating bays
    for (let col = 0; col <= cols; col++) {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(col * colW - 4, y0, 8, floorH);
      ctx.fillStyle = 'rgba(0,0,0,0.09)';
      ctx.fillRect(col * colW + 4, y0, 3, floorH);
    }

    const isGround = f === floors - 1;

    for (let col = 0; col < cols; col++) {
      const x0 = col * colW;
      if (isGround) {
        // Mix of open lit Indian shops, half-shuttered shops, and closed corrugated shutters
        const padX = colW * 0.1;
        const sw = colW - padX * 2;
        const sy = y0 + floorH * 0.15;
        const sh = floorH * 0.85;
        const openState = rng();

        if (isHeritage) {
          // Arched colonnade doorway
          ctx.fillStyle = '#1b1d22';
          ctx.beginPath();
          ctx.moveTo(x0 + padX, sy + sh);
          ctx.lineTo(x0 + padX, sy + sw * 0.48);
          ctx.arc(x0 + colW * 0.5, sy + sw * 0.48, sw * 0.5, Math.PI, 0, false);
          ctx.lineTo(x0 + padX + sw, sy + sh);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = trimColor;
          ctx.lineWidth = 6;
          ctx.stroke();
        } else if (openState < 0.52) {
          // Open bright shop interior with shelves & glass counter
          const ig = ctx.createLinearGradient(x0 + padX, sy, x0 + padX, sy + sh);
          ig.addColorStop(0, '#fff2cf');
          ig.addColorStop(0.28, '#8d7355');
          ig.addColorStop(0.7, '#4a3d31');
          ig.addColorStop(1, '#26201a');
          ctx.fillStyle = ig;
          ctx.fillRect(x0 + padX, sy, sw, sh);
          // Colorful merchandise shelves
          const shelfCols = ['#d97706', '#dc2626', '#2563eb', '#16a34a', '#eab308', '#e2e8f0'];
          for (let sr = 0; sr < 3; sr++) {
            const ryy = sy + 20 + sr * (sh * 0.2);
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.fillRect(x0 + padX + 4, ryy + 12, sw - 8, 4);
            for (let bx = 0; bx < 5; bx++) {
              ctx.fillStyle = shelfCols[(sr * 3 + bx + col) % shelfCols.length];
              ctx.fillRect(x0 + padX + 6 + bx * ((sw - 14) / 5), ryy, (sw - 24) / 5, 11);
            }
          }
          // Glass display counter at front
          ctx.fillStyle = 'rgba(200,235,250,0.28)';
          ctx.fillRect(x0 + padX, sy + sh * 0.68, sw, sh * 0.32);
          // Partially rolled-up shutter at top
          ctx.fillStyle = shutterColor;
          ctx.fillRect(x0 + padX, sy, sw, 18);
          ctx.strokeStyle = 'rgba(0,0,0,0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x0 + padX, sy + 6);
          ctx.lineTo(x0 + padX + sw, sy + 6);
          ctx.moveTo(x0 + padX, sy + 12);
          ctx.lineTo(x0 + padX + sw, sy + 12);
          ctx.stroke();
        } else {
          // Corrugated steel rolling shutter with lock bar
          ctx.fillStyle = shutterColor;
          ctx.fillRect(x0 + padX, sy, sw, sh);
          for (let r = sy + 6; r < sy + sh; r += 7) {
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(x0 + padX, r, sw, 2);
            ctx.fillStyle = 'rgba(255,255,255,0.08)';
            ctx.fillRect(x0 + padX, r + 2, sw, 1);
          }
          // Occasional painted poster/number on shutter
          ctx.fillStyle = 'rgba(255,244,214,0.65)';
          ctx.fillRect(x0 + padX + sw * 0.25, sy + sh * 0.35, sw * 0.5, 14);
        }

        // Outer concrete frame
        ctx.strokeStyle = trimColor;
        ctx.lineWidth = 5;
        ctx.strokeRect(x0 + padX, sy, sw, sh);
      } else {
        // Upper floor window with wooden shutters / grille / chhajja sunshade
        const ww = colW * 0.56;
        const wh = floorH * 0.48;
        const wx = x0 + (colW - ww) * 0.5;
        const wy = y0 + floorH * 0.26;
        // Shadow recess
        ctx.fillStyle = '#141c26';
        ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
        // Glass gradient reflecting sky
        const wg = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
        wg.addColorStop(0, '#5a7e99');
        wg.addColorStop(0.45, '#2b4054');
        wg.addColorStop(1, '#15202c');
        ctx.fillStyle = wg;
        ctx.fillRect(wx, wy, ww, wh);
        // Diagonal glass reflection glint
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.moveTo(wx + 4, wy + 4);
        ctx.lineTo(wx + ww * 0.42, wy + 4);
        ctx.lineTo(wx + 4, wy + wh * 0.55);
        ctx.closePath();
        ctx.fill();
        // Curtain hint inside some windows
        if ((f + col + seed) % 2 === 0) {
          ctx.fillStyle = 'rgba(240,218,185,0.22)';
          ctx.fillRect(wx + 2, wy + 2, ww * 0.28, wh - 4);
          ctx.fillRect(wx + ww - ww * 0.28 - 2, wy + 2, ww * 0.28, wh - 4);
        }
        // Mullions & iron security grille
        ctx.strokeStyle = '#9aa6b2';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath();
        ctx.moveTo(wx + ww * 0.5, wy);
        ctx.lineTo(wx + ww * 0.5, wy + wh);
        ctx.moveTo(wx, wy + wh * 0.5);
        ctx.lineTo(wx + ww, wy + wh * 0.5);
        // Security bars
        for (let b = 1; b < 4; b++) {
          ctx.moveTo(wx + (ww * b) / 4, wy);
          ctx.lineTo(wx + (ww * b) / 4, wy + wh);
        }
        ctx.stroke();
        // Projecting sill
        ctx.fillStyle = trimColor;
        ctx.fillRect(wx - 8, wy + wh + 2, ww + 16, 7);
        // Chhajja sunshade + underside shadow
        ctx.fillStyle = trimColor;
        ctx.fillRect(wx - 12, wy - 10, ww + 24, 7);
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(wx - 10, wy - 3, ww + 20, 4);
      }
    }
  }

  return finalizeTexture(c, 1, 1, maxAniso, true);
}

function buildEmissiveWindowMask(floors: number, cols: number, maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 512);
  const floorH = 512 / floors;
  const colW = 512 / cols;

  for (let f = 0; f < floors; f++) {
    const y0 = f * floorH;
    const isGround = f === floors - 1;
    for (let col = 0; col < cols; col++) {
      const x0 = col * colW;
      if (isGround) {
        if ((col + f) % 2 === 0) {
          const padX = colW * 0.1;
          const sw = colW - padX * 2;
          const sy = y0 + floorH * 0.24;
          const sh = floorH * 0.72;
          ctx.fillStyle = '#ffe2a8';
          ctx.fillRect(x0 + padX + 4, sy, sw - 8, sh);
        }
        continue;
      }
      if ((f * 7 + col * 13) % 3 === 0) continue;
      const ww = colW * 0.56;
      const wh = floorH * 0.48;
      const wx = x0 + (colW - ww) * 0.5;
      const wy = y0 + floorH * 0.26;
      ctx.fillStyle = (f + col) % 2 === 0 ? '#ffd79a' : '#ffe8c2';
      ctx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
    }
  }
  return finalizeTexture(c, 1, 1, maxAniso, true);
}

function buildGlassOfficeTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#d3dbe2';
  ctx.fillRect(0, 0, 512, 512);
  const rows = 4;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const gx = col * cw + 5;
      const gy = r * rh + 9;
      const gw = cw - 10;
      const gh = rh - 20;
      const grad = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
      grad.addColorStop(0, '#6290ab');
      grad.addColorStop(0.5, '#2b4a63');
      grad.addColorStop(1, '#192b3b');
      ctx.fillStyle = grad;
      ctx.fillRect(gx, gy, gw, gh);
      // Specular diagonal ribbon
      ctx.fillStyle = 'rgba(220,242,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(gx, gy + gh * 0.7);
      ctx.lineTo(gx + gw * 0.65, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.lineTo(gx + gw * 0.25, gy + gh);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#607382';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx, gy, gw, gh);
    }
    ctx.fillStyle = '#9aa5ad';
    ctx.fillRect(0, r * rh, 512, 9);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, r * rh + 9, 512, 3);
  }
  return finalizeTexture(c, 1, 1, maxAniso, true);
}

function buildLeafClusterTexture(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  const rng = makeRng(909);

  // Draw crisp layered neem/peepal individual leaves radiating from twigs
  for (let i = 0; i < 68; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = Math.sqrt(rng()) * 94;
    const lx = 128 + Math.cos(angle) * dist;
    const ly = 128 + Math.sin(angle) * dist;
    const rot = angle + (rng() - 0.5) * 1.4;
    const rw = 22 + rng() * 16;
    const rh = 10 + rng() * 8;
    const g = 102 + Math.floor(rng() * 58);
    const r = Math.floor(g * (0.56 + rng() * 0.16));
    const b = Math.floor(g * (0.32 + rng() * 0.1));

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.beginPath();
    ctx.moveTo(-rw * 0.5, 0);
    ctx.quadraticCurveTo(0, -rh, rw * 0.55, 0);
    ctx.quadraticCurveTo(0, rh, -rw * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    // Subtle leaf midrib
    ctx.strokeStyle = `rgba(${Math.min(255, r + 32)},${Math.min(255, g + 30)},${b + 10},0.45)`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-rw * 0.45, 0);
    ctx.lineTo(rw * 0.45, 0);
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTexturePack {
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // Asphalt with realistic aggregate, subtle patching & tire polish
  const [ac, actx] = makeCanvas(512, 512);
  actx.fillStyle = '#30343a';
  actx.fillRect(0, 0, 512, 512);
  noiseDots(actx, 512, 512, 12000, '#22262b', '#41474f', 2.4, 11);
  noiseDots(actx, 512, 512, 2600, '#181b1f', '#525860', 1.5, 19);
  actx.fillStyle = 'rgba(0,0,0,0.18)';
  actx.fillRect(102, 0, 76, 512);
  actx.fillRect(334, 0, 76, 512);
  // Subtle Indian road dust near edges
  const dustL = actx.createLinearGradient(0, 0, 72, 0);
  dustL.addColorStop(0, 'rgba(130,108,76,0.28)');
  dustL.addColorStop(1, 'rgba(130,108,76,0)');
  actx.fillStyle = dustL;
  actx.fillRect(0, 0, 72, 512);
  const dustR = actx.createLinearGradient(440, 0, 512, 0);
  dustR.addColorStop(0, 'rgba(130,108,76,0)');
  dustR.addColorStop(1, 'rgba(130,108,76,0.28)');
  actx.fillStyle = dustR;
  actx.fillRect(440, 0, 72, 512);
  const asphaltMap = track(finalizeTexture(ac, 1, 1, maxAnisotropy, true));

  // Asphalt roughness (puddles & worn tracks)
  const [rc, rctx] = makeCanvas(256, 256);
  const rngR = makeRng(31);
  rctx.fillStyle = '#cfcfcf';
  rctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 20; i++) {
    const px = rngR() * 256;
    const py = rngR() * 256;
    const pr = 14 + rngR() * 34;
    const pg = rctx.createRadialGradient(px, py, 2, px, py, pr);
    pg.addColorStop(0, 'rgba(55,55,55,0.78)');
    pg.addColorStop(1, 'rgba(205,205,205,0)');
    rctx.fillStyle = pg;
    rctx.beginPath();
    rctx.arc(px, py, pr, 0, Math.PI * 2);
    rctx.fill();
  }
  const asphaltRoughness = track(finalizeTexture(rc, 2, 2, maxAnisotropy, false));

  // Asphalt micro-bump
  const [abc, abctx] = makeCanvas(256, 256);
  abctx.fillStyle = '#808080';
  abctx.fillRect(0, 0, 256, 256);
  noiseDots(abctx, 256, 256, 8000, '#5a5a5a', '#a8a8a8', 1.8, 37);
  const asphaltBump = track(finalizeTexture(abc, 3, 3, maxAnisotropy, false));

  // Concrete plaster bump (shared by buildings)
  const [cbc, cbctx] = makeCanvas(256, 256);
  cbctx.fillStyle = '#808080';
  cbctx.fillRect(0, 0, 256, 256);
  noiseDots(cbctx, 256, 256, 4800, '#626262', '#9e9e9e', 2.6, 41);
  const concreteBump = track(finalizeTexture(cbc, 2, 2, maxAnisotropy, false));

  // Lightweight seamless terrain & park displacement map (128x128 linear grayscale, Android-safe)
  const [tdc, tdctx] = makeCanvas(128, 128);
  const rngTd = makeRng(47);
  tdctx.fillStyle = '#7f7f7f';
  tdctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 42; i++) {
    const cx = rngTd() * 128;
    const cy = rngTd() * 128;
    const rad = 14 + rngTd() * 28;
    const bright = i % 2 === 0;
    const gr = tdctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    gr.addColorStop(0, bright ? 'rgba(205,205,205,0.42)' : 'rgba(55,55,55,0.40)');
    gr.addColorStop(1, 'rgba(127,127,127,0)');
    tdctx.fillStyle = gr;
    // Wrap drawing for seamless tiling
    for (const ox of [-128, 0, 128]) {
      for (const oy of [-128, 0, 128]) {
        if (cx + ox + rad < 0 || cx + ox - rad > 128 || cy + oy + rad < 0 || cy + oy - rad > 128) continue;
        tdctx.beginPath();
        tdctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
        tdctx.fill();
      }
    }
  }
  noiseDots(tdctx, 128, 128, 900, '#666666', '#9a9a9a', 1.5, 49);
  const terrainDisplacementMap = track(finalizeTexture(tdc, 3, 3, maxAnisotropy, false));

  // Sidewalk interlocking concrete pavers
  const [sc, sctx] = makeCanvas(256, 256);
  sctx.fillStyle = '#a3a29a';
  sctx.fillRect(0, 0, 256, 256);
  noiseDots(sctx, 256, 256, 2400, '#85847e', '#b8b7ae', 2, 53);
  for (let row = 0; row < 8; row++) {
    const off = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 9; col++) {
      sctx.fillStyle = (row + col) % 3 === 0 ? '#928e86' : (row + col) % 3 === 1 ? '#b2afa7' : '#a17a6b';
      sctx.fillRect(col * 32 + off + 1, row * 32 + 1, 30, 30);
    }
  }
  const sidewalkMap = track(finalizeTexture(sc, 4, 4, maxAnisotropy, true));

  // Heritage Square granite cobblestone plaza
  const [pc, pctx] = makeCanvas(256, 256);
  pctx.fillStyle = '#736c63';
  pctx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 8; col++) {
      const alt = (r + col) % 2 === 0;
      pctx.fillStyle = alt ? '#c9baa3' : '#a88c6e';
      pctx.fillRect(col * 32 + 2, r * 32 + 2, 28, 28);
      pctx.strokeStyle = 'rgba(0,0,0,0.22)';
      pctx.strokeRect(col * 32 + 2, r * 32 + 2, 28, 28);
    }
  }
  noiseDots(pctx, 256, 256, 1500, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)', 2, 61);
  const plazaMap = track(finalizeTexture(pc, 4, 4, maxAnisotropy, true));

  // Indian yellow-black painted road curb/divider
  const [curbC, curbCtx] = makeCanvas(256, 64);
  for (let i = 0; i < 8; i++) {
    curbCtx.fillStyle = i % 2 === 0 ? '#eab308' : '#1f2937';
    curbCtx.fillRect(i * 32, 0, 32, 64);
  }
  noiseDots(curbCtx, 256, 64, 500, 'rgba(0,0,0,0.12)', 'rgba(255,255,255,0.08)', 2, 71);
  const curbMap = track(finalizeTexture(curbC, 8, 1, maxAnisotropy, true));

  // Grass / Jharkhand dry-olive plateau soil (tiled finely for crisp ground detail)
  const [gc, gctx] = makeCanvas(512, 512);
  const rngG = makeRng(83);
  gctx.fillStyle = '#5a6340';
  gctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 84; i++) {
    const x = rngG() * 512;
    const y = rngG() * 512;
    const r = 18 + rngG() * 52;
    const gg = gctx.createRadialGradient(x, y, 4, x, y, r);
    gg.addColorStop(0, i % 2 === 0 ? 'rgba(130,104,68,0.38)' : 'rgba(66,80,44,0.36)');
    gg.addColorStop(1, 'rgba(90,99,64,0)');
    gctx.fillStyle = gg;
    gctx.beginPath();
    gctx.arc(x, y, r, 0, Math.PI * 2);
    gctx.fill();
  }
  noiseDots(gctx, 512, 512, 7200, '#444c2e', '#7c7b52', 2.4, 89);
  const grassMap = track(finalizeTexture(gc, 140, 114, maxAnisotropy, true));

  // Riverbank sand
  const [sndc, sndctx] = makeCanvas(256, 256);
  sndctx.fillStyle = '#c4ab7e';
  sndctx.fillRect(0, 0, 256, 256);
  noiseDots(sndctx, 256, 256, 3600, '#a68b5e', '#dcc59b', 2, 97);
  const sandMap = track(finalizeTexture(sndc, 4, 16, maxAnisotropy, true));

  // Red Indian brick
  const [bc, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#8b8378';
  bctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 9; col++) {
      const shade = 128 + ((row * 17 + col * 31) % 34) - 17;
      bctx.fillStyle = `rgb(${shade + 24}, ${Math.floor(shade * 0.52)}, ${Math.floor(shade * 0.36)})`;
      bctx.fillRect(col * 32 + offset + 2, row * 16 + 2, 28, 12);
    }
  }
  const brickMap = track(finalizeTexture(bc, 2, 2, maxAnisotropy, true));

  // Tree bark
  const [bkc, bkctx] = makeCanvas(128, 256);
  bkctx.fillStyle = '#533f2d';
  bkctx.fillRect(0, 0, 128, 256);
  const rngB = makeRng(103);
  for (let i = 0; i < 65; i++) {
    bkctx.fillStyle = i % 2 === 0 ? '#3e2e20' : '#69523d';
    bkctx.fillRect(rngB() * 128, rngB() * 256, 3 + rngB() * 5, 22 + rngB() * 48);
  }
  const barkMap = track(finalizeTexture(bkc, 1, 2, maxAnisotropy, true));

  // Striped Indian shop awning
  const [awc, awctx] = makeCanvas(256, 128);
  for (let i = 0; i < 8; i++) {
    awctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#d4d4d8';
    awctx.fillRect(i * 32, 0, 32, 128);
  }
  awctx.fillStyle = 'rgba(0,0,0,0.08)';
  awctx.fillRect(0, 108, 256, 20);
  const awningStripedMap = track(finalizeTexture(awc, 2, 1, maxAnisotropy, true));

  // Clay roof tile (village cottages & station portico)
  const [rtc, rtctx] = makeCanvas(256, 256);
  rtctx.fillStyle = '#873d24';
  rtctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    for (let x = 0; x < 256; x += 24) {
      rtctx.fillStyle = (x + y) % 48 === 0 ? '#9e4c2e' : '#76331d';
      rtctx.fillRect(x + 1, y + 1, 22, 22);
    }
  }
  const roofTileMap = track(finalizeTexture(rtc, 3, 2, maxAnisotropy, true));

  // River water ripples
  const [wc, wctx] = makeCanvas(256, 256);
  const rngW = makeRng(109);
  wctx.fillStyle = '#2d6175';
  wctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 52; i++) {
    wctx.strokeStyle = i % 2 === 0 ? 'rgba(155,215,230,0.26)' : 'rgba(18,48,60,0.28)';
    wctx.lineWidth = 2;
    const x = rngW() * 256;
    const y = rngW() * 256;
    wctx.beginPath();
    wctx.moveTo(x, y);
    wctx.quadraticCurveTo(x + 20, y + 6, x + 46, y);
    wctx.stroke();
  }
  const waterMap = track(finalizeTexture(wc, 4, 24, maxAnisotropy, true));

  // Contact shadow soft radial
  const [csc, csctx] = makeCanvas(128, 128);
  const csg = csctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  csg.addColorStop(0, 'rgba(0,0,0,0.6)');
  csg.addColorStop(0.6, 'rgba(0,0,0,0.26)');
  csg.addColorStop(1, 'rgba(0,0,0,0)');
  csctx.fillStyle = csg;
  csctx.fillRect(0, 0, 128, 128);
  const contactShadow = track(new THREE.CanvasTexture(csc));
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  const leafClusterMap = track(buildLeafClusterTexture(maxAnisotropy));

  const facades = {
    cream: track(buildFacadeTexture('#ded2be', '#b8ab93', '#526270', 3, 4, maxAnisotropy, 101)),
    terracotta: track(buildFacadeTexture('#c27a5b', '#e2d4c2', '#3c4c58', 3, 3, maxAnisotropy, 202)),
    ochre: track(buildFacadeTexture('#d2a559', '#ece0c7', '#495a63', 3, 4, maxAnisotropy, 303)),
    teal: track(buildFacadeTexture('#6e979b', '#dde4e2', '#39464d', 3, 4, maxAnisotropy, 404)),
    white: track(buildFacadeTexture('#dfe3e2', '#9aa9ad', '#3d4c54', 3, 4, maxAnisotropy, 505)),
    khaki: track(buildFacadeTexture('#baa67e', '#8e7b58', '#4d4637', 2, 4, maxAnisotropy, 606)),
    glassOffice: track(buildGlassOfficeTexture(maxAnisotropy)),
    heritageBrick: track(buildFacadeTexture('#9b4a3a', '#ede2cc', '#4b3b30', 2, 5, maxAnisotropy, 707, true)),
    emissiveWindows: track(buildEmissiveWindowMask(3, 4, maxAnisotropy)),
  };

  return {
    asphaltMap,
    asphaltRoughness,
    asphaltBump,
    sidewalkMap,
    plazaMap,
    grassMap,
    sandMap,
    brickMap,
    concreteBump,
    terrainDisplacementMap,
    curbMap,
    roofTileMap,
    waterMap,
    barkMap,
    leafClusterMap,
    awningStripedMap,
    contactShadow,
    facades,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}

export function createSignboardTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  textColor: string,
  borderColor: string,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 160);

  // Subtle top glossy light sheen on signboard
  const sheen = ctx.createLinearGradient(0, 0, 0, 160);
  sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;

  const fontSize = title.length > 20 ? 34 : title.length > 16 ? 40 : title.length > 12 ? 48 : 54;
  ctx.font = `800 ${fontSize}px "Barlow Condensed", "Noto Sans Devanagari", sans-serif`;
  ctx.fillText(title, 256, subtitle ? 64 : 82);

  if (subtitle) {
    ctx.font = '600 26px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = borderColor;
    ctx.fillText(subtitle, 256, 116);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}
