import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import {
  SUDNA_HOUSES,
  SUDNA_ROADS,
  SUDNA_SHOPS,
  SUDNA_ZONES,
  type SudnaHouseDef,
  type SudnaShopDef,
} from './SudnaCityData';

export interface SudnaCityBuildResult {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Lightweight 256x80 plaque texture for the 120 residential houses (4x less VRAM on Android).
 * Main 7 bilingual highway boards & shop boards still use full 512x160 createSignboardTexture.
 */
function createCompactPlaqueTexture(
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
 * Builds UPDATE 03: Complete Sudna Development (Medininagar, Palamu, Jharkhand)
 * - 3 separate bounded residential localities: Sudna East, Sudna West, Shantipuri
 * - 120 unique numbered Indian houses (SDE-001..040, SDW-001..040, SP-001..040)
 * - 2 modern low-rise apartment blocks & 2 convenience kiosks in Sudna East
 * - Sudna Main Market (12 fictional-brand shops SDM-001..012, canopies, shelves, shutters, bikes)
 * - Aghori Ashram Road connecting corridor & Baralota NE gateway
 * - Displacement-mapped colony grounds & park lawns (Android-safe 128x128 linear map)
 * - Full PCFSoftShadowMap castShadow / receiveShadow coverage across buildings, trees, poles & boards
 * - All 7 mandatory bilingual Hindi/English road signboards grounded on twin steel posts
 */
export function buildSudnaCity(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  streetLampBulbs: THREE.MeshStandardMaterial
): SudnaCityBuildResult {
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
  // 1. SHARED PBR MATERIALS (bumpMap, displacementMap, shadow-ready)
  // =========================================================================
  const asphaltMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltMap,
      roughnessMap: textures.asphaltRoughness,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.03,
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const marketPaveMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sidewalkMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.035,
      color: 0xc2b8a8,
      roughness: 0.92,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.curbMap, roughness: 0.82 }));
  const sidewalkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.sidewalkMap, roughness: 0.92 }));
  const concreteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      bumpMap: textures.concreteBump,
      bumpScale: 0.035,
      roughness: 0.9,
    })
  );
  const brickWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.brickMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.04,
      roughness: 0.9,
    })
  );
  const darkMetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.44, metalness: 0.72 })
  );
  const shutterMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.52 })
  );
  const windowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x26384a, roughness: 0.2, metalness: 0.55 })
  );
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 }));
  const tankMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }));
  const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.76 }));
  const kmYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a11b, roughness: 0.78 }));
  const transformerMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.62, metalness: 0.45 })
  );
  const wireMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const dashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const binGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 }));
  const binBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 }));

  const wallMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const getWallMat = (color: number) => {
    let m = wallMatCache.get(color);
    if (!m) {
      m = trackMat(
        new THREE.MeshStandardMaterial({
          color,
          bumpMap: textures.concreteBump,
          bumpScale: 0.032,
          roughness: 0.86,
        })
      );
      wallMatCache.set(color, m);
    }
    return m;
  };

  const roofMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const getRoofMat = (color: number) => {
    let m = roofMatCache.get(color);
    if (!m) {
      m = trackMat(new THREE.MeshStandardMaterial({ color, roughness: 0.84 }));
      roofMatCache.set(color, m);
    }
    return m;
  };

  const tarpMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const getTarpMat = (color: number) => {
    let m = tarpMatCache.get(color);
    if (!m) {
      m = trackMat(
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.82,
          side: THREE.DoubleSide,
        })
      );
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
      trackGeo(new THREE.BoxGeometry(w, h, 0.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.44 }))
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // =========================================================================
  // 2. DISPLACEMENT-MAPPED ZONE GROUNDS & COMMUNITY PARKS (Android-safe relief)
  // =========================================================================
  for (const z of SUDNA_ZONES) {
    const zw = z.bounds.maxX - z.bounds.minX;
    const zd = z.bounds.maxZ - z.bounds.minZ;
    const padGeo = trackGeo(new THREE.PlaneGeometry(zw, zd, 14, 14));
    const padMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.grassMap,
        color: z.padColor,
        displacementMap: textures.terrainDisplacementMap,
        displacementScale: 0.08,
        displacementBias: -0.05,
        bumpMap: textures.concreteBump,
        bumpScale: 0.025,
        roughness: 0.96,
      })
    );
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set((z.bounds.minX + z.bounds.maxX) * 0.5, 0.012, (z.bounds.minZ + z.bounds.maxZ) * 0.5);
    pad.receiveShadow = true;
    group.add(pad);
  }

  // Sudna Main Market stone-paver base apron
  {
    const mktPad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(128, 46)),
      marketPaveMat
    );
    mktPad.rotation.x = -Math.PI / 2;
    mktPad.position.set(142, 0.016, -408);
    mktPad.receiveShadow = true;
    group.add(mktPad);
  }

  // Community Park Helper (displacement-mapped green turf, brick rim, benches & shade pergola)
  const addPark = (cx: number, cz: number, w: number, d: number, hasGazebo: boolean) => {
    const pg = new THREE.Group();
    pg.position.set(cx, 0, cz);

    const lawnGeo = trackGeo(new THREE.PlaneGeometry(w, d, 12, 12));
    const lawnMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.grassMap,
        color: 0x5d7a47,
        displacementMap: textures.terrainDisplacementMap,
        displacementScale: 0.14,
        displacementBias: -0.04,
        roughness: 0.95,
      })
    );
    const lawn = new THREE.Mesh(lawnGeo, lawnMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = 0.045;
    lawn.receiveShadow = true;
    pg.add(lawn);

    // Low brick perimeter curb around park
    for (const sideZ of [-d * 0.5, d * 0.5]) {
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.34, 0.28)), brickWallMat);
      curb.position.set(0, 0.17, sideZ);
      curb.castShadow = true;
      curb.receiveShadow = true;
      pg.add(curb);
    }
    for (const sideX of [-w * 0.5, w * 0.5]) {
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.34, d)), brickWallMat);
      curb.position.set(sideX, 0.17, 0);
      curb.castShadow = true;
      curb.receiveShadow = true;
      pg.add(curb);
    }

    // Wooden park benches
    const benchPositions = hasGazebo
      ? [[-w * 0.28, -d * 0.22], [w * 0.28, -d * 0.22], [-w * 0.28, d * 0.22], [w * 0.28, d * 0.22]]
      : [[0, -d * 0.28], [0, d * 0.28]];
    for (const [bx, bz] of benchPositions) {
      const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.12, 0.55)), woodMat);
      seat.position.set(bx, 0.48, bz);
      seat.castShadow = true;
      const legL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.44, 0.5)), darkMetalMat);
      legL.position.set(bx - 0.85, 0.22, bz);
      const legR = legL.clone();
      legR.position.x = bx + 0.85;
      pg.add(seat, legL, legR);
    }

    if (hasGazebo) {
      const walkway = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.2, 4.2, 0.08, 16)), sidewalkMat);
      walkway.position.y = 0.06;
      walkway.receiveShadow = true;
      const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.6, 1.8, 8)), getRoofMat(0x8b3a2b));
      roof.position.y = 4.05;
      roof.castShadow = true;
      pg.add(walkway, roof);
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 3.2, 6)), whiteMat);
        post.position.set(Math.cos(ang) * 2.8, 1.6, Math.sin(ang) * 2.8);
        post.castShadow = true;
        pg.add(post);
      }
    }

    group.add(pg);
  };

  addPark(265, -371, 52, 16, true); // Sudna East central community park & pavilion
  addPark(-121, -422, 46, 12, false); // Shantipuri community green park
  addPark(51, -404, 8, 12, false); // Sudna West south corner pocket park
  addPark(51, -431, 8, 12, false); // Sudna West north corner pocket park

  // =========================================================================
  // 3. ROAD NETWORK (Drainage Curbs, Footpaths, Yellow Dashes, Poles, Transformers & Wires)
  // =========================================================================
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.13, 6.9, 6));
  const armGeo = trackGeo(new THREE.BoxGeometry(1.3, 0.09, 0.09));
  const lampBulbGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.14, 0.24));

  const addRoadSegment = (
    ax: number,
    az: number,
    bx: number,
    bz: number,
    width: number,
    kind: 'arterial' | 'residential' | 'market' | 'lane',
    hasPower: boolean
  ) => {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 1) return;
    const ang = Math.atan2(dx, dz);
    const cx = (ax + bx) * 0.5;
    const cz = (az + bz) * 0.5;

    const rg = new THREE.Group();
    rg.position.set(cx, 0, cz);
    rg.rotation.y = ang;

    const deck = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(width, len + 2.0)),
      kind === 'market' ? marketPaveMat : asphaltMat
    );
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = 0.032;
    deck.receiveShadow = true;
    rg.add(deck);

    // Side drainage curbs & narrow concrete footpaths on arterials
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.14, len)), curbMat);
      curb.position.set(side * (width * 0.5 + 0.16), 0.07, 0);
      curb.receiveShadow = true;
      rg.add(curb);

      if (kind === 'arterial' || kind === 'market') {
        const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.08, len)), sidewalkMat);
        foot.position.set(side * (width * 0.5 + 0.88), 0.04, 0);
        foot.receiveShadow = true;
        rg.add(foot);
      }
    }

    // Center dashed lane markings
    if (kind !== 'market') {
      const dashes = Math.max(2, Math.floor(len / 7.5));
      for (let i = 1; i < dashes; i++) {
        const t = i / dashes - 0.5;
        const d = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.16, 2.4)), dashMat);
        d.rotation.x = -Math.PI / 2;
        d.position.set(0, 0.056, t * len);
        rg.add(d);
      }
    }

    group.add(rg);

    if (hasPower) {
      const nx = -dz / len;
      const nz = dx / len;
      const offset = width * 0.5 + (kind === 'arterial' || kind === 'market' ? 1.55 : 0.9);
      const count = Math.max(2, Math.floor(len / 28) + 1);
      const polePts: THREE.Vector3[] = [];

      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const px = ax + dx * t + nx * offset;
        const pz = az + dz * t + nz * offset;
        const pole = new THREE.Mesh(poleGeo, concreteMat);
        pole.position.set(px, 3.45, pz);
        pole.castShadow = true;
        const arm = new THREE.Mesh(armGeo, darkMetalMat);
        arm.position.set(px - nx * 0.45, 6.55, pz - nz * 0.45);
        arm.rotation.y = ang + Math.PI / 2;
        const bulb = new THREE.Mesh(lampBulbGeo, streetLampBulbs);
        bulb.position.set(px - nx * 0.85, 6.44, pz - nz * 0.85);
        group.add(pole, arm, bulb);
        polePts.push(new THREE.Vector3(px, 6.5, pz));

        if (i === 0 && width >= 5.6 && len >= 38) {
          const xf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 1.15, 0.72)), transformerMat);
          xf.position.set(px + nx * 0.42, 3.85, pz + nz * 0.42);
          xf.castShadow = true;
          group.add(xf);
        }
      }

      for (let i = 0; i < polePts.length - 1; i++) {
        const p1 = polePts[i];
        const p2 = polePts[i + 1];
        for (const sOff of [-0.36, 0.36]) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(p1.x + nx * sOff, p1.y, p1.z + nz * sOff),
            new THREE.Vector3((p1.x + p2.x) * 0.5 + nx * sOff, 5.75, (p1.z + p2.z) * 0.5 + nz * sOff),
            new THREE.Vector3(p2.x + nx * sOff, p2.y, p2.z + nz * sOff),
          ]);
          const wire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 8, 0.026, 4, false)), wireMat);
          group.add(wire);
        }
      }
    }
  };

  for (const r of SUDNA_ROADS) {
    addRoadSegment(r.ax, r.az, r.bx, r.bz, r.width, r.kind, r.hasPowerLines);
  }

  // =========================================================================
  // 4. 120 UNIQUE RESIDENTIAL HOUSES (Sudna East + Sudna West + Shantipuri)
  // =========================================================================
  const doorGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.9, 0.14));
  const winGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.76, 0.12));
  const tankGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.82, 8));
  const plaqueGeo = trackGeo(new THREE.BoxGeometry(1.65, 0.42, 0.12));

  const addHouse = (h: SudnaHouseDef) => {
    const hg = new THREE.Group();
    hg.position.set(h.x, 0, h.z);
    hg.rotation.y = h.rotY;

    const wMat = getWallMat(h.wallColor);
    const tMat = getWallMat(h.trimColor);
    const rMat = getRoofMat(h.roofColor);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.25, 0.26, h.d + 0.25)), concreteMat);
    plinth.position.y = 0.13;
    plinth.receiveShadow = true;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w, h.h, h.d)), wMat);
    body.position.y = h.h * 0.5 + 0.24;
    body.castShadow = true;
    body.receiveShadow = true;
    hg.add(plinth, body);

    // Distinct Indian colony color trim band near roofline
    const trimBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.14, 0.34, h.d + 0.14)), tMat);
    trimBand.position.y = h.h + 0.08;
    hg.add(trimBand);

    // 5 varied Indian roof silhouettes
    if (h.roofType === 'flat_parapet') {
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.24, 0.52, h.d + 0.24)), rMat);
      cap.position.y = h.h + 0.48;
      cap.castShadow = true;
      hg.add(cap);
    } else if (h.roofType === 'modern_duplex') {
      const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.35, 0.28, h.d + 0.55)), tMat);
      slab.position.set(0, h.h + 0.36, 0.18);
      const stairBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.38, 1.55, h.d * 0.44)), wMat);
      stairBox.position.set(h.w * 0.22, h.h + 1.12, -h.d * 0.15);
      stairBox.castShadow = true;
      hg.add(slab, stairBox);
    } else if (h.roofType === 'pitched_tile') {
      const maxDim = Math.max(h.w, h.d);
      const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(maxDim * 0.72, 1.5, 4)), rMat);
      cone.rotation.y = Math.PI / 4;
      cone.scale.set(h.w / maxDim, 1, h.d / maxDim);
      cone.position.y = h.h + 0.98;
      cone.castShadow = true;
      hg.add(cone);
    } else if (h.roofType === 'stepped_terrace') {
      const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.58, 1.35, h.d * 0.58)), wMat);
      step.position.set(-h.w * 0.14, h.h + 0.9, -h.d * 0.08);
      step.castShadow = true;
      const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.64, 0.24, h.d * 0.64)), rMat);
      top.position.set(-h.w * 0.14, h.h + 1.62, -h.d * 0.08);
      hg.add(step, top);
    } else {
      const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.4, 0.26, h.d + 0.9)), rMat);
      slab.position.set(0, h.h + 0.34, 0.25);
      slab.castShadow = true;
      hg.add(slab);
    }

    // Front door & windows
    const door = new THREE.Mesh(doorGeo, woodMat);
    door.position.set(0, 1.18, h.d * 0.5 + 0.04);
    const winL = new THREE.Mesh(winGeo, windowMat);
    winL.position.set(-h.w * 0.3, 1.92, h.d * 0.5 + 0.04);
    const winR = winL.clone();
    winR.position.x = h.w * 0.3;
    hg.add(door, winL, winR);

    // Upper floor windows, projecting balcony & rooftop water tank
    if (h.hasBalcony && h.h >= 4.8) {
      const balSlab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.72, 0.18, 0.85)), concreteMat);
      balSlab.position.set(0, 3.65, h.d * 0.5 + 0.38);
      const balRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.72, 0.65, 0.1)), tMat);
      balRail.position.set(0, 4.05, h.d * 0.5 + 0.76);
      hg.add(balSlab, balRail);
    }
    if (h.h >= 6.0) {
      const uwL = winL.clone();
      uwL.position.y = 4.7;
      const uwR = winR.clone();
      uwR.position.y = 4.7;
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.set(-h.w * 0.2, h.h + 0.98, -h.d * 0.2);
      tank.castShadow = true;
      hg.add(uwL, uwR, tank);
    }

    // Front boundary wall & barred iron sliding gate
    if (h.hasBoundaryWall) {
      const wallL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.34, 0.88, 0.16)), wMat);
      wallL.position.set(-h.w * 0.33, 0.44, h.d * 0.5 + 0.66);
      wallL.castShadow = true;
      const wallR = wallL.clone();
      wallR.position.x = h.w * 0.33;
      const capL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.36, 0.12, 0.22)), tMat);
      capL.position.set(-h.w * 0.33, 0.9, h.d * 0.5 + 0.66);
      const capR = capL.clone();
      capR.position.x = h.w * 0.33;
      hg.add(wallL, wallR, capL, capR);

      if (h.hasGate) {
        const gate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.3, 0.76, 0.08)), darkMetalMat);
        gate.position.set(0, 0.42, h.d * 0.5 + 0.66);
        hg.add(gate);
      }
    }

    // Compact Android-friendly house number + Hindi owner plaque
    const plaqueTex = createCompactPlaqueTexture(h.houseNumber, h.ownerHindi, maxAnisotropy);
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

  for (const h of SUDNA_HOUSES) addHouse(h);

  // =========================================================================
  // 5. SUDNA EAST APARTMENTS (2 modern 4-storey flats) & 2 CONVENIENCE KIOSKS
  // =========================================================================
  const addApartment = (id: string, x: number, z: number, accentColor: number, label: string) => {
    const ag = new THREE.Group();
    ag.position.set(x, 0, z);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19, 12.2, 10.5)), whiteMat);
    body.position.y = 6.2;
    body.castShadow = true;
    body.receiveShadow = true;
    const accent = getWallMat(accentColor);
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.5, 0.5, 11)), concreteMat);
    base.position.y = 0.25;
    base.receiveShadow = true;
    ag.add(base, body);

    for (let fl = 1; fl <= 3; fl++) {
      const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.3, 0.4, 11.4)), accent);
      band.position.y = fl * 3.1;
      ag.add(band);
      for (const wx of [-6.5, -2.2, 2.2, 6.5]) {
        const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 1.35, 0.14)), windowMat);
        win.position.set(wx, fl * 3.1 - 1.3, 5.3);
        const winB = win.clone();
        winB.position.z = -5.3;
        ag.add(win, winB);
      }
    }
    const roofParapet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.4, 0.75, 10.9)), accent);
    roofParapet.position.y = 12.6;
    const mumty = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 2.2, 3.6)), whiteMat);
    mumty.position.set(0, 13.4, -1.5);
    mumty.castShadow = true;
    const sign = makeSign(label, 'SUDNA EAST · APARTMENT', '#0f172a', '#fef08a', '#f59e0b', 6.4, 1.2);
    sign.position.set(0, 3.6, 5.65);
    ag.add(roofParapet, mumty, sign);

    for (const tx of [-5, -3.4, 3.4, 5]) {
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.set(tx, 13.2, 2.2);
      ag.add(tank);
    }

    group.add(ag);
    physics.addBox(id, x, z, 19, 10.5, 12.5);
  };

  addApartment('sde_apt_1', 250, -412, 0x8b2e2e, 'कोयल रेजीडेंसी');
  addApartment('sde_apt_2', 280, -412, 0x2b6cb0, 'सुदना हाइट्स');

  // 2 Small Convenience Shops inside Sudna East north lane
  const addCornerKiosk = (id: string, x: number, z: number, hi: string, en: string, bg: string, color: number) => {
    const kg = new THREE.Group();
    kg.position.set(x, 0, z);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 4.2, 5.4)), getWallMat(color));
    body.position.y = 2.1;
    body.castShadow = true;
    body.receiveShadow = true;
    const shutter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 2.2, 0.14)), shutterMat);
    shutter.position.set(0, 1.15, -2.76);
    const board = makeSign(hi, en, bg, '#f8fafc', '#facc15', 5.6, 1.1);
    board.position.set(0, 3.35, -2.82);
    board.rotation.y = Math.PI;
    kg.add(body, shutter, board);
    group.add(kg);
    physics.addBox(id, x, z, 6.8, 5.4, 4.2);
  };
  addCornerKiosk('sde_kiosk_1', 240, -424, 'माँ लक्ष्मी डेयरी', 'MILK & DAILY NEEDS', '#14532d', 0xebdcb8);
  addCornerKiosk('sde_kiosk_2', 290, -424, 'सुदना मेडिकल कॉर्नर', 'PHARMACY · FIRST AID', '#065f46', 0xdfe6ea);

  // =========================================================================
  // 6. SUDNA MAIN MARKET (12 Fictional-Brand Shops + Overhead Canopies + Bikes)
  // =========================================================================
  const shelfColors = [0xd97706, 0x2563eb, 0x16a34a, 0xdc2626, 0xeab308];
  const addShop = (s: SudnaShopDef) => {
    const sg = new THREE.Group();
    sg.position.set(s.x, 0, s.z);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w + 0.4, 0.28, s.d + 0.4)), concreteMat);
    plinth.position.y = 0.14;
    plinth.receiveShadow = true;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w, s.h, s.d)), getWallMat(s.wallColor));
    body.position.y = s.h * 0.5 + 0.24;
    body.castShadow = true;
    body.receiveShadow = true;
    const parapet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w + 0.3, 0.48, s.d + 0.3)), concreteMat);
    parapet.position.y = s.h + 0.42;
    sg.add(plinth, body, parapet);

    // Front opening with warm lit interior recess, colorful shelves & half-rolled steel shutter
    const faceZ = s.d * 0.5;
    const recess = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.w * 0.72, 2.55, 0.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 }))
    );
    recess.position.set(0, 1.52, faceZ - 0.04);
    const shutterTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w * 0.74, 0.7, 0.16)), shutterMat);
    shutterTop.position.set(0, 2.48, faceZ + 0.06);
    const counter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.w * 0.62, 0.85, 0.55)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x87a9bc, roughness: 0.18, metalness: 0.45 }))
    );
    counter.position.set(0, 0.65, faceZ + 0.38);
    sg.add(recess, shutterTop, counter);

    // Merchandise shelf boxes visible inside shop bay
    for (let k = 0; k < 4; k++) {
      const box = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.9, 0.42, 0.18)),
        trackMat(new THREE.MeshStandardMaterial({ color: shelfColors[(k + s.x) % shelfColors.length], roughness: 0.7 }))
      );
      box.position.set(-2.2 + k * 1.45, 1.68, faceZ + 0.05);
      sg.add(box);
    }

    // Sloped Indian shop tarp canopy awning
    const awning = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.w * 0.92, 0.08, 2.1)),
      getTarpMat(s.tarpColor)
    );
    awning.position.set(0, 3.05, faceZ + 1.02);
    awning.rotation.x = 0.24;
    awning.castShadow = true;
    sg.add(awning);

    // Crisp bilingual shop signboard
    const board = makeSign(s.nameHindi, `${s.id} · ${s.nameEnglish}`, s.signBg, s.signFg, '#facc15', Math.min(s.w - 0.8, 9.2), 1.4);
    board.position.set(0, s.h - 0.72, faceZ + 0.14);
    sg.add(board);

    group.add(sg);
    physics.addBox(s.id, s.x, s.z, s.w, s.d, s.h);
  };

  for (const s of SUDNA_SHOPS) addShop(s);

  // Overhead draped fabric tarps spanning the narrow market lane (z = -413)
  const laneTarpColors = [0x9f2d2d, 0x26547c, 0xa86f2c, 0x3b6e4c];
  for (let i = 0; i < 4; i++) {
    const tx = 102 + i * 28;
    const drape = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(8.5, 10.5)),
      getTarpMat(laneTarpColors[i % laneTarpColors.length])
    );
    drape.rotation.x = Math.PI / 2;
    drape.position.set(tx, 4.75, -413);
    drape.castShadow = true;
    group.add(drape);
  }

  // Parked commuter motorcycles/scooters along Sudna Market apron (visual props outside driving strip)
  const bikeBodyGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.68, 1.55));
  const bikeWheelGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 8));
  const bikeColors = [0x1f2937, 0x7f1d1d, 0x1e3a8a, 0x374151];
  for (let i = 0; i < 8; i++) {
    const bx = 96 + i * 14;
    const bz = -395.5;
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    bg.rotation.y = 0.25 - (i % 3) * 0.2;
    const frame = new THREE.Mesh(
      bikeBodyGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: bikeColors[i % bikeColors.length], roughness: 0.4, metalness: 0.55 }))
    );
    frame.position.y = 0.62;
    frame.castShadow = true;
    const w1 = new THREE.Mesh(bikeWheelGeo, darkMetalMat);
    w1.rotation.z = Math.PI / 2;
    w1.position.set(0, 0.28, 0.55);
    const w2 = w1.clone();
    w2.position.z = -0.55;
    bg.add(frame, w1, w2);
    group.add(bg);
  }

  // =========================================================================
  // 7. BARALOTA NE GATEWAY, BUS STOPS, SPEED BREAKERS, DUSTBINS & KM STONES
  // =========================================================================
  const addBusStop = (bx: number, bz: number, ry: number) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    bg.rotation.y = ry;
    const roof = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.0, 0.16, 2.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.52 }))
    );
    roof.position.y = 2.85;
    roof.castShadow = true;
    const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.5, 0.45, 0.62)), woodMat);
    bench.position.set(0, 0.36, -0.45);
    for (const px of [-2.2, 2.2]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.85, 6)), darkMetalMat);
      p.position.set(px, 1.42, -0.82);
      p.castShadow = true;
      bg.add(p);
    }
    bg.add(roof, bench);
    group.add(bg);
  };

  addBusStop(142, -384.2, Math.PI); // Sudna Market bus stop
  addBusStop(216, -268, -Math.PI / 2); // Sudna East entry stop
  addBusStop(322, -442.5, 0); // Baralota Chowk bus shelter

  // Baralota small roadside tea/general shop clear of SH-10 & Chatra roads
  addCornerKiosk('baralota_kiosk', 336, -468, 'बारालोटा चाय व जनरल', 'BARALOTA CHAI & STORE', '#78350f', 0xe6d6bc);

  // Speed breakers near market, parks & school crossings
  const sbGeo = trackGeo(new THREE.BoxGeometry(5.6, 0.14, 0.8));
  for (const [sx, sz, ry] of [
    [76, -390, Math.PI / 2],
    [206, -390, Math.PI / 2],
    [228, -280, 0],
    [-82, -342, 0],
  ] as [number, number, number][]) {
    const sb = new THREE.Mesh(sbGeo, curbMat);
    sb.position.set(sx, 0.08, sz);
    sb.rotation.y = ry;
    sb.receiveShadow = true;
    group.add(sb);
  }

  // Twin public dustbins (green + blue) along parks & market
  const binGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.2, 0.68, 8));
  for (const [dx, dz] of [
    [110, -395.8],
    [164, -395.8],
    [244, -365],
    [-106, -417],
    [47, -411],
  ] as [number, number][]) {
    const b1 = new THREE.Mesh(binGeo, binGreenMat);
    b1.position.set(dx - 0.3, 0.34, dz);
    b1.castShadow = true;
    const b2 = new THREE.Mesh(binGeo, binBlueMat);
    b2.position.set(dx + 0.3, 0.34, dz);
    b2.castShadow = true;
    group.add(b1, b2);
  }

  // Indian yellow/white roadside kilometre stones outside driving lanes
  const kmBaseGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.72, 0.22));
  const kmCapGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.28, 0.22));
  for (const [kx, kz, ry] of [
    [14, -384.8, 0],
    [214, -384.8, 0],
    [309, -434, Math.PI / 4],
    [222, -320, Math.PI / 2],
  ] as [number, number, number][]) {
    const kg = new THREE.Group();
    kg.position.set(kx, 0, kz);
    kg.rotation.y = ry;
    const base = new THREE.Mesh(kmBaseGeo, whiteMat);
    base.position.y = 0.36;
    base.castShadow = true;
    const cap = new THREE.Mesh(kmCapGeo, kmYellowMat);
    cap.position.y = 0.86;
    kg.add(base, cap);
    group.add(kg);
  }

  // =========================================================================
  // 8. ALL 7 MANDATORY BILINGUAL SIGNBOARDS (Exact Hindi + English spelling!)
  // =========================================================================
  const highwaySigns: [number, number, number, string, string, string][] = [
    [238, -262, 0, 'सुदना पूर्व / SUDNA EAST', '40 घर · पार्क · अपार्टमेंट (SDE-001..040)', '#1e3a8a'],
    [-2, -383.5, Math.PI, 'सुदना पश्चिम / SUDNA WEST', '40 घर · कॉलोनी लेन (SDW-001..040)', '#1e3a8a'],
    [-75, -359, -Math.PI / 2, 'शांतिपुरी / SHANTIPURI', '40 घर · पार्क (SP-001..040)', '#1e3a8a'],
    [86, -383.5, Math.PI, 'सुदना मार्केट / SUDNA MARKET', 'किराना · मेडिकल · वस्त्र · रेस्टोरेंट (SDM-001..012)', '#065f46'],
    [198, -383.5, Math.PI, 'अघोरी आश्रम रोड / AGHORI ASHRAM ROAD', '← शांतिपुरी · सुदना पश्चिम  → बारालोटा', '#065f46'],
    [220, -258, Math.PI, 'मेदिनीनगर / MEDININAGAR', '← रेड़मा टाउन नं. टू · छःमुहान चौक', '#065f46'],
    [322, -457, -Math.PI / 4, 'बारालोटा / BARALOTA', 'SH-10 उत्तर-पूर्व मार्ग →', '#065f46'],
  ];

  for (const [sx, sz, ry, title, sub, bg] of highwaySigns) {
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
  // 9. INSTANCED MUTED JHARKHAND TREES (Self-verified clear of roads & buildings)
  // =========================================================================
  const treeCoords: [number, number][] = [
    // Sudna East park & perimeter
    [244, -371], [254, -365], [276, -365], [286, -371],
    [234, -399], [295, -399], [220, -355], [220, -415],
    [309, -310], [309, -360], [309, -415],
    // Sudna West corner parks & perimeter
    [51, -399], [51, -435], [-67, -408], [-67, -430],
    [-28, -451], [10, -451], [44, -451],
    // Shantipuri park & perimeter
    [-136, -422], [-106, -422], [-167, -346], [-167, -376],
    [-167, -418], [-74, -408], [-74, -428],
    // Baralota & Aghori Ashram Road approach shade trees
    [315, -458], [342, -440], [142, -434], [182, -434],
  ];

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.3, 3.8, 8));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barkMap, roughness: 0.95 }));
  const leafGeo = trackGeo(new THREE.PlaneGeometry(3.2, 3.2));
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
    const sc = 0.85 + (i % 4) * 0.09;
    const yaw = (i * 1.43) % (Math.PI * 2);
    dummy.position.set(tx, 1.9 * sc, tz);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instTrunk.setMatrixAt(i, dummy.matrix);

    const col = treeColors[i % treeColors.length];
    const cards: [number, number, number, number, number, number][] = [
      [0, 4.5, 0, 0, yaw, 1.1],
      [0.45, 4.1, 0.3, 0.25, yaw + 1.1, 0.95],
      [-0.45, 4.2, -0.25, -0.22, yaw + 2.2, 0.96],
      [0.1, 4.95, -0.1, Math.PI * 0.36, yaw + 0.6, 0.9],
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
