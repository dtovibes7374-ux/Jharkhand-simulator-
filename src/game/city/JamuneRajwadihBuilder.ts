import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import {
  JR_HOUSES,
  JR_ROADS,
  JR_SHOPS,
  JR_ZONES,
  type JRHouseDef,
  type JRShopDef,
} from './JamuneRajwadihData';

export interface JamuneRajwadihBuildResult {
  group: THREE.Group;
  dispose: () => void;
}

function createCompactPlaque(
  houseNum: string,
  ownerHindi: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 80;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 80);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 72);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 24px "Barlow Condensed", sans-serif';
  ctx.fillText(houseNum, 128, 28);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 18px "Noto Sans Devanagari", sans-serif';
  ctx.fillText(ownerHindi, 128, 56);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds UPDATE 07: JAMUNE VILLAGE + RAJWADIH VILLAGE + Rajwadih–Chianki Ring Road Corridor.
 * Preserves all prior updates (01–06) and uses distinct village layouts, architecture,
 * vermilion Hanuman Mandir Rajwadih, crimson festive Panchmukhi Hanuman Mandir,
 * Parsuram Chowk, Panchayat offices, U.M.S Jamune, Shiv Mandir, markets, haystacks,
 * agricultural fields, tractor, NPCs, poles/wires, signboards & instanced trees.
 */
export function buildJamuneRajwadihCity(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  streetLampBulbs: THREE.MeshStandardMaterial
): JamuneRajwadihBuildResult {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // =========================================================================
  // 1. SHARED PBR MATERIALS
  // =========================================================================
  const asphaltMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltMap,
      roughnessMap: textures.asphaltRoughness,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.032,
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const concreteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      bumpMap: textures.concreteBump,
      bumpScale: 0.035,
      roughness: 0.9,
    })
  );
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.curbMap, roughness: 0.82 }));
  const sidewalkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.sidewalkMap, roughness: 0.92 }));
  const brickMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.brickMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.04,
      roughness: 0.9,
    })
  );
  const creamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1e8d6, bumpMap: textures.concreteBump, bumpScale: 0.028, roughness: 0.84 })
  );
  const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.74 }));
  const vermilionMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9481f, roughness: 0.72 })); // Hanuman Mandir Rajwadih
  const crimsonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b1c1c, roughness: 0.72 })); // Panchmukhi Mandir
  const civicGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 }));
  const blueTrimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.7 }));
  const saffronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.68 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.82 }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.42, metalness: 0.72 }));
  const shutterMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.55 }));
  const windowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26384a, roughness: 0.2, metalness: 0.55 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 }));
  const hayMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb79958, roughness: 0.96 }));
  const tankMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }));
  const tinRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6c757d, roughness: 0.52, metalness: 0.44 }));
  const khaprailMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.roofTileMap, roughness: 0.9 }));
  const transformerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.6, metalness: 0.48 }));
  const wireMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const dashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const pondMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.waterMap, color: 0x3b6458, roughness: 0.14, metalness: 0.34 })
  );
  const festiveBulbMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.85 })
  );

  const wallMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const getWallMat = (color: number) => {
    let m = wallMatCache.get(color);
    if (!m) {
      m = trackMat(new THREE.MeshStandardMaterial({ color, bumpMap: textures.concreteBump, bumpScale: 0.032, roughness: 0.86 }));
      wallMatCache.set(color, m);
    }
    return m;
  };
  const roofMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const getRoofMat = (color: number) => {
    let m = roofMatCache.get(color);
    if (!m) {
      m = trackMat(new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
      roofMatCache.set(color, m);
    }
    return m;
  };
  const tarpMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const getTarpMat = (color: number) => {
    let m = tarpMatCache.get(color);
    if (!m) {
      m = trackMat(new THREE.MeshStandardMaterial({ color, roughness: 0.82, side: THREE.DoubleSide }));
      tarpMatCache.set(color, m);
    }
    return m;
  };

  const makeSign = (
    title: string,
    sub: string,
    bg: string,
    fg: string,
    border: string,
    w: number,
    h: number
  ): THREE.Mesh => {
    const tex = createSignboardTexture(title, sub, bg, fg, border, maxAnisotropy);
    disposables.push(tex);
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, h, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.44 }))
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // =========================================================================
  // 2. SEPARATE VILLAGE GROUND PADS, PADDY FIELDS & JAMUNE TALAB POND
  // =========================================================================
  for (const z of JR_ZONES) {
    const zw = z.bounds.maxX - z.bounds.minX;
    const zd = z.bounds.maxZ - z.bounds.minZ;
    const pad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(zw, zd, 12, 12)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: textures.grassMap,
          color: z.padColor,
          displacementMap: textures.terrainDisplacementMap,
          displacementScale: 0.06,
          displacementBias: -0.04,
          roughness: 0.96,
        })
      )
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set((z.bounds.minX + z.bounds.maxX) * 0.5, 0.012, (z.bounds.minZ + z.bounds.maxZ) * 0.5);
    pad.receiveShadow = true;
    group.add(pad);
  }

  // Agricultural paddy plots flanking south end of both villages (separated cleanly!)
  for (const [fx, fz, fw, fd, col] of [
    [562, 402, 26, 14, 0x5c7c3e],
    [624, 406, 22, 12, 0x8a7d48],
    [744, 404, 24, 12, 0x57753a],
  ] as [number, number, number, number, number][]) {
    const plot = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(fw, fd)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: col, roughness: 0.96 }))
    );
    plot.rotation.x = -Math.PI / 2;
    plot.position.set(fx, 0.025, fz);
    plot.receiveShadow = true;
    group.add(plot);
  }

  // Natural organic curved-shoreline village talab (pond) in southern Jamune (722, 396)
  {
    const px = 722;
    const pz = 396;
    const makePondShape = (rx: number, rz: number) => {
      const s = new THREE.Shape();
      const n = 24;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const wob = 1.0 + 0.14 * Math.sin(a * 2 + 0.9) + 0.08 * Math.cos(a * 3 - 0.5);
        const x = Math.cos(a) * rx * wob;
        const y = Math.sin(a) * rz * wob;
        if (i === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      }
      s.closePath();
      return s;
    };
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    const bermGeo = trackGeo(new THREE.ExtrudeGeometry(makePondShape(9.8, 7.6), { depth: 0.24, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.7, bevelSegments: 2 }));
    bermGeo.rotateX(-Math.PI / 2);
    const berm = new THREE.Mesh(bermGeo, trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: 0x4b7734, roughness: 0.96 })));
    berm.position.y = -0.1;
    berm.receiveShadow = true;
    const rimGeo = trackGeo(new THREE.ShapeGeometry(makePondShape(8.7, 6.6), 22));
    rimGeo.rotateX(-Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, trackMat(new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })));
    rim.position.y = 0.18;
    const waterGeo = trackGeo(new THREE.ShapeGeometry(makePondShape(7.7, 5.8), 24));
    waterGeo.rotateX(-Math.PI / 2);
    const pond = new THREE.Mesh(waterGeo, pondMat);
    pond.position.y = 0.24;
    const ghatMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 }));
    for (let i = 0; i < 3; i++) {
      const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.18, 0.72)), ghatMat);
      step.position.set(0, 0.34 - i * 0.08, -6.2 + i * 0.55);
      pg.add(step);
    }
    const reedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c30, roughness: 0.94 }));
    const reedGeo = trackGeo(new THREE.ConeGeometry(0.32, 1.0, 5));
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      if (Math.sin(a) > 0.65) continue; // keep north ghat clear
      const wob = 1.0 + 0.14 * Math.sin(a * 2 + 0.9) + 0.08 * Math.cos(a * 3 - 0.5);
      const r = new THREE.Mesh(reedGeo, reedMat);
      r.position.set(Math.cos(a) * 8.1 * wob, 0.5, -Math.sin(a) * 6.2 * wob);
      pg.add(r);
    }
    pg.add(berm, rim, pond);
    group.add(pg);
  }

  // Authentic rural haystacks (पुआल) & firewood stacks beside village lanes (ref photo #2!)
  for (const [hx, hz] of [[558, 354], [634, 342], [682, 344], [758, 344]] as [number, number][]) {
    const stack = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.15, 1.5, 8)), hayMat);
    stack.position.set(hx, 0.75, hz);
    stack.castShadow = true;
    group.add(stack);
  }

  // =========================================================================
  // 3. ROAD NETWORK (Rajwadih–Chianki Ring Road + Distinct Village Grids + Power Lines)
  // =========================================================================
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.13, 6.8, 6));
  const armGeo = trackGeo(new THREE.BoxGeometry(1.3, 0.09, 0.09));
  const lampBulbGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.14, 0.24));

  const addRoadSegment = (
    ax: number,
    az: number,
    bx: number,
    bz: number,
    width: number,
    kind: 'ring' | 'arterial' | 'village' | 'lane',
    hasPower: boolean
  ) => {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 1) return;
    const ang = Math.atan2(dx, dz);

    const rg = new THREE.Group();
    rg.position.set((ax + bx) * 0.5, 0, (az + bz) * 0.5);
    rg.rotation.y = ang;

    const deck = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width, len + 2.0)), asphaltMat);
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = kind === 'ring' ? 0.05 : 0.036;
    deck.receiveShadow = true;
    rg.add(deck);

    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.14, len)), curbMat);
      curb.position.set(side * (width * 0.5 + 0.18), 0.07, 0);
      rg.add(curb);
      if (kind === 'ring' || kind === 'arterial') {
        const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.08, len)), sidewalkMat);
        foot.position.set(side * (width * 0.5 + 0.9), 0.04, 0);
        rg.add(foot);
      }
    }

    const dashes = Math.max(2, Math.floor(len / 8));
    for (let i = 1; i < dashes; i++) {
      const t = i / dashes - 0.5;
      const d = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.18, 2.5)), dashMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(0, kind === 'ring' ? 0.072 : 0.058, t * len);
      rg.add(d);
    }
    group.add(rg);

    if (hasPower) {
      const nx = -dz / len;
      const nz = dx / len;
      const offset = width * 0.5 + (kind === 'ring' ? 1.65 : 0.95);
      const count = Math.max(2, Math.floor(len / 30) + 1);
      const polePts: THREE.Vector3[] = [];
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const px = ax + dx * t + nx * offset;
        const pz = az + dz * t + nz * offset;
        const pole = new THREE.Mesh(poleGeo, concreteMat);
        pole.position.set(px, 3.4, pz);
        pole.castShadow = true;
        const arm = new THREE.Mesh(armGeo, darkMetalMat);
        arm.position.set(px - nx * 0.45, 6.45, pz - nz * 0.45);
        arm.rotation.y = ang + Math.PI / 2;
        const bulb = new THREE.Mesh(lampBulbGeo, streetLampBulbs);
        bulb.position.set(px - nx * 0.85, 6.35, pz - nz * 0.85);
        group.add(pole, arm, bulb);
        polePts.push(new THREE.Vector3(px, 6.4, pz));

        if (i === 0 && width >= 5.8 && len >= 40) {
          const xf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 1.15, 0.7)), transformerMat);
          xf.position.set(px + nx * 0.4, 3.85, pz + nz * 0.4);
          xf.castShadow = true;
          group.add(xf);
        }
      }
      for (let i = 0; i < polePts.length - 1; i++) {
        const p1 = polePts[i];
        const p2 = polePts[i + 1];
        for (const sOff of [-0.34, 0.34]) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(p1.x + nx * sOff, p1.y, p1.z + nz * sOff),
            new THREE.Vector3((p1.x + p2.x) * 0.5 + nx * sOff, 5.7, (p1.z + p2.z) * 0.5 + nz * sOff),
            new THREE.Vector3(p2.x + nx * sOff, p2.y, p2.z + nz * sOff),
          ]);
          const wire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 8, 0.024, 4, false)), wireMat);
          group.add(wire);
        }
      }
    }
  };
  for (const r of JR_ROADS) {
    addRoadSegment(r.ax, r.az, r.bx, r.bz, r.width, r.kind, r.hasPowerLines);
  }

  // =========================================================================
  // 4. ALL 84 UNIQUE VILLAGE HOUSES (RAJ-001..042 & JAM-001..042) & 16 SHOPS
  // =========================================================================
  const doorGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.9, 0.14));
  const winGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.76, 0.12));
  const tankGeo = trackGeo(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 8));
  const plaqueGeo = trackGeo(new THREE.BoxGeometry(1.65, 0.42, 0.12));

  const addHouse = (h: JRHouseDef) => {
    const hg = new THREE.Group();
    hg.position.set(h.x, 0, h.z);
    hg.rotation.y = h.rotY;

    const wMat = getWallMat(h.wallColor);
    const tMat = getWallMat(h.trimColor);
    const rMat = getRoofMat(h.roofColor);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.24, 0.26, h.d + 0.24)), concreteMat);
    plinth.position.y = 0.13;
    plinth.receiveShadow = true;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w, h.h, h.d)), wMat);
    body.position.y = h.h * 0.5 + 0.24;
    body.castShadow = true;
    body.receiveShadow = true;
    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.14, 0.32, h.d + 0.14)), tMat);
    trim.position.y = h.h + 0.08;
    hg.add(plinth, body, trim);

    if (h.roofType === 'khaprail_tin') {
      const slope = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(h.w + 0.5, 0.16, h.d + 0.85)),
        h.x % 2 === 0 ? khaprailMat : tinRoofMat
      );
      slope.position.set(0, h.h + 0.56, 0.08);
      slope.rotation.x = 0.18;
      slope.castShadow = true;
      hg.add(slope);
    } else if (h.roofType === 'pitched_tile') {
      const maxDim = Math.max(h.w, h.d);
      const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(maxDim * 0.72, 1.45, 4)), khaprailMat);
      cone.rotation.y = Math.PI / 4;
      cone.scale.set(h.w / maxDim, 1, h.d / maxDim);
      cone.position.y = h.h + 0.95;
      cone.castShadow = true;
      hg.add(cone);
    } else if (h.roofType === 'courtyard_brick') {
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.2, 0.45, h.d + 0.2)), brickMat);
      cap.position.y = h.h + 0.46;
      hg.add(cap);
    } else {
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.34, 0.32, h.d + 0.65)), rMat);
      cap.position.set(0, h.h + 0.38, 0.16);
      cap.castShadow = true;
      hg.add(cap);
    }

    const door = new THREE.Mesh(doorGeo, woodMat);
    door.position.set(0, 1.18, h.d * 0.5 + 0.04);
    const winL = new THREE.Mesh(winGeo, windowMat);
    winL.position.set(-h.w * 0.3, 1.9, h.d * 0.5 + 0.04);
    const winR = winL.clone();
    winR.position.x = h.w * 0.3;
    hg.add(door, winL, winR);

    if (h.h >= 5.8) {
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.set(-h.w * 0.2, h.h + 0.95, -h.d * 0.2);
      hg.add(tank);
    }
    if (h.hasBoundaryWall) {
      const wl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.34, 0.85, 0.16)), wMat);
      wl.position.set(-h.w * 0.33, 0.42, h.d * 0.5 + 0.62);
      const wr = wl.clone();
      wr.position.x = h.w * 0.33;
      const gate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.28, 0.74, 0.08)), darkMetalMat);
      gate.position.set(0, 0.4, h.d * 0.5 + 0.62);
      hg.add(wl, wr, gate);
    }
    if (h.hasCourtyard) {
      const yard = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(h.w * 0.86, 1.0)), concreteMat);
      yard.rotation.x = -Math.PI / 2;
      yard.position.set(0, 0.03, h.d * 0.5 + 0.48);
      hg.add(yard);
    }

    const plaqueTex = createCompactPlaque(h.houseNumber, h.ownerHindi, maxAnisotropy);
    disposables.push(plaqueTex);
    const plaque = new THREE.Mesh(
      plaqueGeo,
      trackMat(new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.46 }))
    );
    plaque.position.set(0, 2.75, h.d * 0.5 + 0.14);
    hg.add(plaque);

    group.add(hg);
    physics.addBox(h.id, h.x, h.z, h.w, h.d, h.h);
  };
  for (const h of JR_HOUSES) addHouse(h);

  const addShop = (s: JRShopDef) => {
    const sg = new THREE.Group();
    sg.position.set(s.x, 0, s.z);
    if (s.facing === 'N') sg.rotation.y = Math.PI;
    else if (s.facing === 'E') sg.rotation.y = Math.PI / 2;
    else if (s.facing === 'W') sg.rotation.y = -Math.PI / 2;

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w, s.h, s.d)), getWallMat(s.wallColor));
    body.position.y = s.h * 0.5 + 0.2;
    body.castShadow = true;
    body.receiveShadow = true;
    const faceZ = s.d * 0.5;
    const shutter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w * 0.72, 0.72, 0.16)), shutterMat);
    shutter.position.set(0, 2.4, faceZ + 0.06);
    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w * 0.92, 0.08, 2.0)), getTarpMat(s.tarpColor));
    awning.position.set(0, 2.95, faceZ + 0.96);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    const board = makeSign(s.nameHindi, s.nameEnglish, s.signBg, s.signFg, '#facc15', Math.min(s.w - 0.5, 8.6), 1.35);
    board.position.set(0, s.h - 0.65, faceZ + 0.14);
    sg.add(body, shutter, awning, board);
    group.add(sg);
    physics.addBox(s.id, s.x, s.z, s.w, s.d, s.h);
  };
  for (const s of JR_SHOPS) addShop(s);

  // =========================================================================
  // 5. ALL VERIFIED RAJWADIH & JAMUNE LANDMARKS (Panchayats, School, Temples & Chowk)
  // =========================================================================
  // Helper for compact temple architecture
  const addTemple = (
    id: string,
    x: number,
    z: number,
    w: number,
    d: number,
    wallMat: THREE.MeshStandardMaterial,
    spireMat: THREE.MeshStandardMaterial,
    title: string,
    sub: string,
    withFestiveLights: boolean
  ) => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.8, 0.6, d + 0.8)), concreteMat);
    plinth.position.y = 0.3;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 4.2, d)), wallMat);
    body.position.y = 2.7;
    body.castShadow = true;
    body.receiveShadow = true;
    // Collapsible red steel entrance gate frame (matching Rajwadih ref photo #1!)
    const gate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 3.0, 0.22)), crimsonMat);
    gate.position.set(0, 2.0, d * 0.5 + 0.08);
    const innerDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 2.4, 0.12)), civicGreenMat);
    innerDoor.position.set(0, 1.8, d * 0.5 + 0.18);
    const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(Math.min(w, d) * 0.48, 3.8, 4)), spireMat);
    spire.position.y = 6.7;
    spire.rotation.y = Math.PI / 4;
    spire.castShadow = true;
    const kalash = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 8, 6)), goldMat);
    kalash.position.y = 8.75;
    const sign = makeSign(title, sub, '#7c2d12', '#fef08a', '#facc15', Math.min(w - 0.6, 6.8), 1.15);
    sign.position.set(0, 4.15, d * 0.5 + 0.16);
    tg.add(plinth, body, gate, innerDoor, spire, kalash, sign);

    if (withFestiveLights) {
      for (let i = -3; i <= 3; i++) {
        const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 6, 6)), festiveBulbMat);
        bulb.position.set(i * 0.9, 4.7, d * 0.5 + 0.24);
        tg.add(bulb);
      }
      for (let s = 0; s < 4; s++) {
        const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 6, 6)), festiveBulbMat);
        bulb.position.set(0, 5.4 + s * 0.78, 1.9 - s * 0.42);
        tg.add(bulb);
      }
    }
    group.add(tg);
    physics.addBox(id, x, z, w, d, 8.8);
  };

  // Rajwadih landmarks
  // 1. Panchayat Bhawan, Rajwadih (576, 349)
  {
    const pg = new THREE.Group();
    pg.position.set(576, 0, 349);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.5, 6.6, 8.8)), creamMat);
    body.position.y = 3.3;
    body.castShadow = true;
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.8, 0.5, 9.1)), civicGreenMat);
    band.position.y = 6.75;
    const sign = makeSign('राजवाडीह पंचायत भवन', 'RAJWADIH PANCHAYAT BHAWAN', '#14532d', '#fef08a', '#ffffff', 7.4, 1.3);
    sign.position.set(0, 4.9, 4.55);
    pg.add(body, band, sign);
    group.add(pg);
    physics.addBox('raj_panchayat', 576, 349, 13.5, 8.8, 7.0);
  }
  // 2. Hanuman Mandir, Rajwadih (622, 304) — iconic vermilion-orange facade (est. 11-02-2003)!
  addTemple(
    'raj_hanuman_mandir',
    622,
    304,
    8.4,
    7.2,
    vermilionMat,
    saffronMat,
    'हनुमान मंदिर राजवाडीह',
    'स्थापित 11-02-2003',
    false
  );
  // 3. Panchmukhi Hanuman Mandir (568, 378) — crimson shrine with warm festive string lights!
  addTemple(
    'raj_panchmukhi_mandir',
    568,
    378,
    7.8,
    7.2,
    crimsonMat,
    vermilionMat,
    'पंचमुखी हनुमान मंदिर',
    'PANCHMUKHI HANUMAN MANDIR',
    true
  );
  // 4. Parsuram Chowk decorative junction monument (side island slightly clear of driving lane!)
  {
    const pk = new THREE.Group();
    pk.position.set(594.5, 0, 270.5);
    const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.8, 2.1, 0.85, 8)), concreteMat);
    base.position.y = 0.42;
    const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.58, 2.6, 8)), vermilionMat);
    pillar.position.y = 2.0;
    const crown = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.58, 0.9, 8)), goldMat);
    crown.position.y = 3.6;
    pk.add(base, pillar, crown);
    group.add(pk);
  }

  // Jamune landmarks
  // 1. Panchayat Bhawan Cum Pragyakendra, Jamune (732, 349)
  {
    const pg = new THREE.Group();
    pg.position.set(732, 0, 349);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.0, 6.8, 9.0)), whiteMat);
    body.position.y = 3.4;
    body.castShadow = true;
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.3, 0.55, 9.3)), blueTrimMat);
    band.position.y = 6.95;
    const sign = makeSign('जामुने पंचायत सह प्रज्ञा केंद्र', 'PANCHAYAT & PRAGYAKENDRA, JAMUNE', '#1e3a8a', '#fef08a', '#ffffff', 7.8, 1.35);
    sign.position.set(0, 5.0, 4.65);
    pg.add(body, band, sign);
    group.add(pg);
    physics.addBox('jam_panchayat', 732, 349, 14.0, 9.0, 7.2);
  }
  // 2. U.M.S Jamune (Upgraded Middle School, 692, 360)
  {
    const sg = new THREE.Group();
    sg.position.set(692, 0, 360);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.0, 6.0, 8.0)), creamMat);
    body.position.y = 3.0;
    body.castShadow = true;
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.3, 0.5, 8.3)), saffronMat);
    band.position.y = 6.15;
    const sign = makeSign('उत्क्रमित मध्य विद्यालय जामुने', 'U.M.S JAMUNE SCHOOL', '#0c4a6e', '#fef08a', '#ffffff', 7.8, 1.3);
    sign.position.set(0, 4.5, 4.15);
    sg.add(body, band, sign);
    group.add(sg);
    physics.addBox('jam_ums_school', 692, 360, 16.0, 8.0, 6.4);
  }
  // 3. Shiv Mandir, Jamune (746, 302)
  addTemple(
    'jam_shiv_mandir',
    746,
    302,
    8.2,
    7.6,
    whiteMat,
    saffronMat,
    'शिव मंदिर, जामुने',
    'SHIV MANDIR JAMUNE',
    false
  );
  // 4. Hanuman Mandir, Jamune (684, 302)
  addTemple(
    'jam_hanuman_mandir',
    684,
    302,
    7.6,
    6.8,
    vermilionMat,
    saffronMat,
    'हनुमान मंदिर, जामुने',
    'HANUMAN MANDIR JAMUNE',
    false
  );

  // =========================================================================
  // 6. NPCs, FARMERS, TRACTORS, AUTOS & PARKED VEHICLES
  // =========================================================================
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9c6c4e, roughness: 0.8 }));
  const pantMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
  const shirtCols = [0x2563eb, 0xf8fafc, 0xd97706, 0x0d9488, 0xb91c1c, 0x15803d];
  const npcSpots: [number, number][] = [
    // Rajwadih villagers, Parsuram Chowk shoppers, temple visitors & farmers
    [560, 284], [588, 284], [618, 284], [576, 344], [622, 310], [568, 384], [560, 400],
    // Jamune villagers, U.M.S students, Panchayat staff & market crowd
    [680, 284], [708, 284], [734, 284], [688, 376], [732, 344], [746, 308], [742, 402],
  ];
  npcSpots.forEach(([nx, nz], i) => {
    const ng = new THREE.Group();
    ng.position.set(nx, 0, nz);
    ng.rotation.y = (i * 1.31) % (Math.PI * 2);
    const legL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.78, 0.18)), pantMat);
    legL.position.set(-0.11, 0.39, 0);
    const legR = legL.clone();
    legR.position.x = 0.11;
    const torso = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.62, 0.24)),
      trackMat(new THREE.MeshStandardMaterial({ color: shirtCols[i % shirtCols.length], roughness: 0.8 }))
    );
    torso.position.y = 1.08;
    torso.castShadow = true;
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 8, 6)), skinMat);
    head.position.y = 1.56;
    ng.add(legL, legR, torso, head);
    group.add(ng);
  });

  // Two agricultural tractors near Rajwadih & Jamune paddy fields + green/yellow autos
  for (const [tx, tz] of [[574, 402], [750, 404]] as [number, number][]) {
    const tr = new THREE.Group();
    tr.position.set(tx, 0, tz);
    tr.rotation.y = Math.PI / 2;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.0, 2.8)), vermilionMat);
    body.position.y = 0.9;
    const wL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 0.36, 10)), darkMetalMat);
    wL.rotation.z = Math.PI / 2;
    wL.position.set(-0.88, 0.68, -0.6);
    const wR = wL.clone();
    wR.position.x = 0.88;
    tr.add(body, wL, wR);
    group.add(tr);
  }
  for (const [ax, az] of [[594, 285], [712, 285]] as [number, number][]) {
    const auto = new THREE.Group();
    auto.position.set(ax, 0, az);
    auto.rotation.y = Math.PI / 2;
    const aBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.85, 2.3)), getTarpMat(0x166534));
    aBase.position.y = 0.62;
    const aTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.72, 1.85)), getTarpMat(0xfacc15));
    aTop.position.y = 1.38;
    auto.add(aBase, aTop);
    group.add(auto);
  }

  // =========================================================================
  // 7. ALL 5 MANDATORY GROUNDED BILINGUAL SIGNBOARDS (Clear of Road Carriageways!)
  // =========================================================================
  const signboards: [number, number, number, string, string, string][] = [
    [536, 269, -Math.PI / 2, 'राजवाडीह ग्राम / RAJWADIH VILLAGE', 'रिंग रोड · 42 घर (RAJ-001..042)', '#14532d'],
    [662, 269, -Math.PI / 2, 'जामुने ग्राम / JAMUNE VILLAGE', 'रिंग रोड · 42 घर (JAM-001..042)', '#1e3a8a'],
    [586, 329, 0, 'राजवाडीह पंचायत भवन / RAJWADIH PANCHAYAT', 'ग्राम पंचायत सचिवालय', '#14532d'],
    [742, 329, 0, 'जामुने पंचायत भवन / JAMUNE PANCHAYAT', 'पंचायत भवन सह प्रज्ञा केंद्र', '#1e3a8a'],
    [614, 270, -Math.PI / 2, 'परशुराम चौक / PARSHURAM CHOWK', 'राजवाडीह–चियांकी रिंग रोड', '#7c2d12'],
  ];
  for (const [sx, sz, ry, title, sub, bg] of signboards) {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    sg.rotation.y = ry;
    const pL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 4.4, 6)), darkMetalMat);
    pL.position.set(-2.5, 2.2, 0);
    pL.castShadow = true;
    const pR = pL.clone();
    pR.position.x = 2.5;
    const board = makeSign(title, sub, bg, '#f8fafc', '#ffffff', 6.8, 1.55);
    board.position.y = 4.35;
    sg.add(pL, pR, board);
    group.add(sg);
  }

  // =========================================================================
  // 8. INSTANCED MUTED JHARKHAND TREES (Clear of Roads, Houses & Landmarks)
  // =========================================================================
  const treeCoords: [number, number][] = [
    // Rajwadih shade & perimeter groves
    [536, 304], [536, 344], [536, 384], [568, 304], [634, 304], [652, 314],
    [652, 352], [552, 398], [636, 404], [582, 384], [556, 242], [632, 242],
    // Jamune shade & perimeter groves
    [662, 306], [662, 350], [674, 404], [712, 408], [736, 396], [774, 304],
    [774, 348], [774, 388], [696, 242], [748, 242], [728, 304], [698, 384],
  ];
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.3, 3.8, 8));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barkMap, roughness: 0.95 }));
  const leafGeo = trackGeo(new THREE.PlaneGeometry(3.3, 3.3));
  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.leafClusterMap,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      roughness: 0.86,
    })
  );
  const treeColors = [
    new THREE.Color(0x4b6336),
    new THREE.Color(0x3f542d),
    new THREE.Color(0x596b3d),
    new THREE.Color(0x364a28),
  ];

  const instTrunk = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  instTrunk.castShadow = true;
  instTrunk.receiveShadow = true;
  const instLeaf = new THREE.InstancedMesh(leafGeo, leafMat, treeCoords.length * 4);
  instLeaf.receiveShadow = true;

  const dummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz], i) => {
    const sc = 0.86 + (i % 4) * 0.1;
    const yaw = (i * 1.37) % (Math.PI * 2);
    dummy.position.set(tx, 1.9 * sc, tz);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instTrunk.setMatrixAt(i, dummy.matrix);

    const col = treeColors[i % treeColors.length];
    const cards: [number, number, number, number, number, number][] = [
      [0, 4.5, 0, 0, yaw, 1.15],
      [0.45, 4.1, 0.3, 0.25, yaw + 1.1, 0.98],
      [-0.45, 4.2, -0.25, -0.22, yaw + 2.2, 0.98],
      [0.1, 4.95, -0.1, Math.PI * 0.36, yaw + 0.6, 0.92],
    ];
    cards.forEach(([ox, oy, oz, rx, ry, ls], ci) => {
      dummy.position.set(tx + ox * sc, oy * sc, tz + oz * sc);
      dummy.rotation.set(rx, ry, 0);
      dummy.scale.set(sc * ls, sc * ls, 1);
      dummy.updateMatrix();
      const idx = i * 4 + ci;
      instLeaf.setMatrixAt(idx, dummy.matrix);
      instLeaf.setColorAt(idx, col);
    });
  });

  instTrunk.computeBoundingSphere();
  instLeaf.computeBoundingSphere();
  if (instLeaf.instanceColor) instLeaf.instanceColor.needsUpdate = true;
  group.add(instTrunk, instLeaf);

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
