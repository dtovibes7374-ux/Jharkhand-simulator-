import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import {
  BARALOTA_HOUSES,
  BARALOTA_ROADS,
  BARALOTA_SHOPS,
  BARALOTA_ZONES,
  type BaralotaHouseDef,
  type BaralotaShopDef,
} from './BaralotaCityData';

export interface BaralotaCityBuildResult {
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
 * Builds UPDATE 05: Baralota North + Baralota South + G.L.A. College (Baralota Campus)
 * + College Gate Market (incl. The Chapter Library) + Professor Colony + Hanuma Nagar
 * + Gursuti River Bridge + Pokhraha Khurd + Jonr.
 */
export function buildBaralotaCity(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  streetLampBulbs: THREE.MeshStandardMaterial
): BaralotaCityBuildResult {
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
  const lanePaveMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sidewalkMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.035,
      color: 0xc5baa8,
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
  const brickMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.brickMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.04,
      roughness: 0.9,
    })
  );
  const creamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0e5c8,
      bumpMap: textures.concreteBump,
      bumpScale: 0.03,
      roughness: 0.85,
    })
  );
  const maroonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6f1f1f, roughness: 0.78 }));
  const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.76 }));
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
  const tinRoofMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6c757d, roughness: 0.52, metalness: 0.42 })
  );
  const khaprailMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.roofTileMap, roughness: 0.9 })
  );
  const transformerMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.62, metalness: 0.45 })
  );
  const wireMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const dashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const kmYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a11b, roughness: 0.78 }));
  const chalkMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
  const riverMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.waterMap,
      color: 0x356d7c,
      roughness: 0.16,
      metalness: 0.32,
    })
  );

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
        new THREE.MeshStandardMaterial({ color, roughness: 0.82, side: THREE.DoubleSide })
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
      trackGeo(new THREE.BoxGeometry(w, h, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.44 }))
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  // =========================================================================
  // 2. DISPLACEMENT-MAPPED ZONE GROUNDS & GURSUTI RIVER
  // =========================================================================
  for (const z of BARALOTA_ZONES) {
    const zw = z.bounds.maxX - z.bounds.minX;
    const zd = z.bounds.maxZ - z.bounds.minZ;
    const pad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(zw, zd, 12, 12)),
      trackMat(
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
      )
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(
      (z.bounds.minX + z.bounds.maxX) * 0.5,
      0.012,
      (z.bounds.minZ + z.bounds.maxZ) * 0.5
    );
    pad.receiveShadow = true;
    group.add(pad);
  }

  // Gursuti River seasonal stream (x = 668, flows N->S beneath SH-10 concrete bridge!)
  {
    const sandBank = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(24, 240)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.sandMap, roughness: 0.95 }))
    );
    sandBank.rotation.x = -Math.PI / 2;
    sandBank.position.set(668, 0.014, -540);
    sandBank.receiveShadow = true;
    group.add(sandBank);

    const stream = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(14, 240)), riverMat);
    stream.rotation.x = -Math.PI / 2;
    stream.position.set(668, 0.024, -540);
    group.add(stream);

    // Sturdy SH-10 bridge deck & white steel guardrails across Gursuti River
    const bridgeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28, 0.55, 10.6)), concreteMat);
    bridgeDeck.position.set(668, 0.08, -468);
    bridgeDeck.receiveShadow = true;
    group.add(bridgeDeck);
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28, 1.05, 0.4)), whiteMat);
      rail.position.set(668, 0.72, -468 + side * 5.1);
      rail.castShadow = true;
      group.add(rail);
    }
  }

  // =========================================================================
  // 3. ROAD NETWORK (Curbs, Footpaths, Yellow Dashes, Poles, Transformers & Wires)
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
    kind: 'highway' | 'arterial' | 'residential' | 'market' | 'lane',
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
      trackGeo(new THREE.PlaneGeometry(width, len + 2.2)),
      kind === 'market' ? lanePaveMat : asphaltMat
    );
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = kind === 'highway' ? 0.05 : 0.034;
    deck.receiveShadow = true;
    rg.add(deck);

    // Side drainage curbs & concrete footpaths on highway/arterial/market corridors
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.14, len)), curbMat);
      curb.position.set(side * (width * 0.5 + 0.18), 0.07, 0);
      curb.receiveShadow = true;
      rg.add(curb);
      if (kind === 'highway' || kind === 'arterial' || kind === 'market') {
        const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.2, 0.08, len)), sidewalkMat);
        foot.position.set(side * (width * 0.5 + 0.96), 0.04, 0);
        foot.receiveShadow = true;
        rg.add(foot);
      }
    }

    if (kind !== 'market') {
      const dashes = Math.max(2, Math.floor(len / 8));
      for (let i = 1; i < dashes; i++) {
        const t = i / dashes - 0.5;
        const d = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.18, 2.6)), dashMat);
        d.rotation.x = -Math.PI / 2;
        d.position.set(0, kind === 'highway' ? 0.074 : 0.058, t * len);
        rg.add(d);
      }
    }
    group.add(rg);

    if (hasPower) {
      const nx = -dz / len;
      const nz = dx / len;
      const offset = width * 0.5 + (kind === 'highway' || kind === 'arterial' ? 1.65 : 0.95);
      const count = Math.max(2, Math.floor(len / 30) + 1);
      const polePts: THREE.Vector3[] = [];
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const px = ax + dx * t + nx * offset;
        const pz = az + dz * t + nz * offset;
        // Skip utility poles on Gursuti River channel water
        if (px > 657 && px < 679 && pz < -420 && pz > -660) continue;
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

        if (i === 0 && width >= 6.0 && len >= 42) {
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

  for (const r of BARALOTA_ROADS) {
    addRoadSegment(r.ax, r.az, r.bx, r.bz, r.width, r.kind, r.hasPowerLines);
  }

  // =========================================================================
  // 4. ALL 112 UNIQUE RESIDENTIAL HOUSES (BN-001..040, BS-001..040, PC, HN, PK, JN)
  // =========================================================================
  const doorGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.9, 0.14));
  const winGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.76, 0.12));
  const tankGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.82, 8));
  const plaqueGeo = trackGeo(new THREE.BoxGeometry(1.65, 0.42, 0.12));

  const addHouse = (h: BaralotaHouseDef) => {
    const hg = new THREE.Group();
    hg.position.set(h.x, 0, h.z);
    hg.rotation.y = h.rotY;

    const wMat = getWallMat(h.wallColor);
    const tMat = getWallMat(h.trimColor);
    const rMat = getRoofMat(h.roofColor);

    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(h.w + 0.24, 0.26, h.d + 0.24)),
      concreteMat
    );
    plinth.position.y = 0.13;
    plinth.receiveShadow = true;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w, h.h, h.d)), wMat);
    body.position.y = h.h * 0.5 + 0.24;
    body.castShadow = true;
    body.receiveShadow = true;
    hg.add(plinth, body);

    const trim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(h.w + 0.14, 0.34, h.d + 0.14)),
      tMat
    );
    trim.position.y = h.h + 0.08;
    hg.add(trim);

    if (h.roofType === 'khaprail_tin') {
      const slope = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(h.w + 0.5, 0.16, h.d + 0.9)),
        h.x % 2 === 0 ? khaprailMat : tinRoofMat
      );
      slope.position.set(0, h.h + 0.58, 0.08);
      slope.rotation.x = 0.18;
      slope.castShadow = true;
      hg.add(slope);
    } else if (h.roofType === 'pitched_tile') {
      const maxDim = Math.max(h.w, h.d);
      const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(maxDim * 0.72, 1.5, 4)), khaprailMat);
      cone.rotation.y = Math.PI / 4;
      cone.scale.set(h.w / maxDim, 1, h.d / maxDim);
      cone.position.y = h.h + 0.98;
      cone.castShadow = true;
      hg.add(cone);
    } else if (h.roofType === 'modern_duplex') {
      const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.35, 0.28, h.d + 0.55)), tMat);
      slab.position.set(0, h.h + 0.36, 0.18);
      const mumty = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(h.w * 0.38, 1.55, h.d * 0.44)),
        wMat
      );
      mumty.position.set(h.w * 0.22, h.h + 1.12, -h.d * 0.15);
      mumty.castShadow = true;
      hg.add(slab, mumty);
    } else if (h.roofType === 'veranda_slab') {
      const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.4, 0.26, h.d + 0.9)), rMat);
      slab.position.set(0, h.h + 0.34, 0.25);
      slab.castShadow = true;
      hg.add(slab);
    } else {
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.24, 0.52, h.d + 0.24)), rMat);
      cap.position.y = h.h + 0.48;
      cap.castShadow = true;
      hg.add(cap);
    }

    const door = new THREE.Mesh(doorGeo, woodMat);
    door.position.set(0, 1.18, h.d * 0.5 + 0.04);
    const winL = new THREE.Mesh(winGeo, windowMat);
    winL.position.set(-h.w * 0.3, 1.92, h.d * 0.5 + 0.04);
    const winR = winL.clone();
    winR.position.x = h.w * 0.3;
    hg.add(door, winL, winR);

    if (h.h >= 6.0) {
      const balSlab = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(h.w * 0.72, 0.18, 0.85)),
        concreteMat
      );
      balSlab.position.set(0, 3.65, h.d * 0.5 + 0.38);
      const balRail = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(h.w * 0.72, 0.65, 0.1)),
        tMat
      );
      balRail.position.set(0, 4.05, h.d * 0.5 + 0.76);
      const uwL = winL.clone();
      uwL.position.y = 4.7;
      const uwR = winR.clone();
      uwR.position.y = 4.7;
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.set(-h.w * 0.2, h.h + 0.98, -h.d * 0.2);
      tank.castShadow = true;
      hg.add(balSlab, balRail, uwL, uwR, tank);
    }

    // Dark metal car-port shed on Professor Colony bungalows & selected North houses
    if (h.hasCarport) {
      const shed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.12, 3.6)), darkMetalMat);
      shed.position.set(h.w * 0.32, 2.6, h.d * 0.5 + 2.0);
      shed.castShadow = true;
      const postL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.6, 0.14)), darkMetalMat);
      postL.position.set(h.w * 0.32 - 1.5, 1.3, h.d * 0.5 + 3.6);
      const postR = postL.clone();
      postR.position.x = h.w * 0.32 + 1.5;
      hg.add(shed, postL, postR);
    }

    if (h.hasBoundaryWall) {
      const wallL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.34, 0.88, 0.16)), wMat);
      wallL.position.set(-h.w * 0.33, 0.44, h.d * 0.5 + 0.66);
      const wallR = wallL.clone();
      wallR.position.x = h.w * 0.33;
      const gate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.3, 0.78, 0.08)), darkMetalMat);
      gate.position.set(0, 0.42, h.d * 0.5 + 0.66);
      hg.add(wallL, wallR, gate);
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

  for (const h of BARALOTA_HOUSES) addHouse(h);

  // =========================================================================
  // 5. G.L.A. COLLEGE (GANESH LAL AGRAWAL COLLEGE) BARALOTA CAMPUS + FOOTBALL GROUND
  // =========================================================================
  {
    const campus = new THREE.Group();
    campus.position.set(512, 0, -588); // spans x: 472..552, z: -650..-526

    // Campus courtyard turf (displacement-mapped ground)
    const lawn = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(80, 124, 14, 14)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: textures.grassMap,
          color: 0x5c7544,
          displacementMap: textures.terrainDisplacementMap,
          displacementScale: 0.1,
          displacementBias: -0.05,
          roughness: 0.96,
        })
      )
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = 0.018;
    lawn.receiveShadow = true;
    campus.add(lawn);

    // Paved driveway from Main Gate straight up to Main Academic Building portico
    const drive = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(9.0, 56)), lanePaveMat);
    drive.rotation.x = -Math.PI / 2;
    drive.position.set(0, 0.036, 34);
    drive.receiveShadow = true;
    campus.add(drive);

    // Campus compound wall (leaves wide open Main Gate at local z=+62, x:-8..+8!)
    for (const wx of [-24, 24]) {
      const fWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(32, 2.2, 0.48)), creamMat);
      fWall.position.set(wx, 1.1, 62);
      fWall.castShadow = true;
      fWall.receiveShadow = true;
      campus.add(fWall);
    }
    const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(80, 2.2, 0.48)), creamMat);
    backWall.position.set(0, 1.1, -62);
    backWall.castShadow = true;
    campus.add(backWall);
    for (const sx of [-40, 40]) {
      const sWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 2.2, 124)), creamMat);
      sWall.position.set(sx, 1.1, 0);
      sWall.castShadow = true;
      campus.add(sWall);
    }

    // Grand Arched Main Gate Piers & Signboard facing south toward College Gate Market & SH-10
    for (const px of [-7.5, 7.5]) {
      const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 5.4, 1.5)), creamMat);
      pier.position.set(px, 2.7, 62);
      pier.castShadow = true;
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 0.4, 2.0)), maroonMat);
      cap.position.set(px, 5.6, 62);
      campus.add(pier, cap);
    }
    const gateBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.6, 0.9, 1.2)), maroonMat);
    gateBeam.position.set(0, 5.85, 62);
    gateBeam.castShadow = true;
    const gateBoard = makeSign(
      'गणेश लाल अग्रवाल महाविद्यालय',
      'G.L.A. COLLEGE · BARALOTA, PALAMU',
      '#f8fafc',
      '#1e3a8a',
      '#0284c7',
      13.6,
      1.95
    );
    gateBoard.position.set(0, 6.25, 62.68);
    campus.add(gateBeam, gateBoard);

    // Main Academic Building (2-storey cream/maroon heritage block + veranda columns + portico)
    const mainBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(44, 10.2, 15)), creamMat);
    mainBody.position.set(0, 5.2, -12);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    const bandMid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(44.4, 0.95, 0.4)), maroonMat);
    bandMid.position.set(0, 4.4, -4.35);
    const bandTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(44.4, 0.95, 0.4)), maroonMat);
    bandTop.position.set(0, 8.6, -4.35);
    const roofCornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(45.2, 0.6, 15.8)), creamMat);
    roofCornice.position.set(0, 10.55, -12);
    const portico = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, 0.5, 5.5)), creamMat);
    portico.position.set(0, 4.7, -2.2);
    portico.castShadow = true;
    const mainSign = makeSign(
      'G.L.A. COLLEGE BARALOTA',
      'प्रशासनिक व शैक्षणिक भवन · मेदिनीनगर',
      '#0c4a6e',
      '#fef08a',
      '#f8fafc',
      12.4,
      1.65
    );
    mainSign.position.set(0, 6.0, -4.2);
    campus.add(mainBody, bandMid, bandTop, roofCornice, portico, mainSign);

    for (let cx = -18; cx <= 18; cx += 6) {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 9.8, 0.55)), creamMat);
      col.position.set(cx, 5.0, -4.15);
      col.castShadow = true;
      campus.add(col);
    }

    // West & East Classroom / Science Annex Wings
    for (const sx of [-28, 28]) {
      const wing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.5, 7.6, 24)), creamMat);
      wing.position.set(sx, 3.9, 16);
      wing.castShadow = true;
      wing.receiveShadow = true;
      const wBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.9, 0.75, 24.4)), maroonMat);
      wBand.position.set(sx, 7.4, 16);
      campus.add(wing, wBand);
    }

    // Campus Flag Mast (Indian tricolour accent)
    const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 8.8, 8)), whiteMat);
    mast.position.set(-10, 4.4, 16);
    mast.castShadow = true;
    const flagS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.36, 0.05)), getTarpMat(0xf97316));
    flagS.position.set(-9.1, 8.4, 16);
    const flagW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.36, 0.05)), whiteMat);
    flagW.position.set(-9.1, 8.04, 16);
    const flagG = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.36, 0.05)), getTarpMat(0x15803d));
    flagG.position.set(-9.1, 7.68, 16);
    campus.add(mast, flagS, flagW, flagG);

    group.add(campus);
    physics.addBox('gla_baralota_main', 512, -600, 44, 15, 10.5);
    physics.addBox('gla_baralota_wing_w', 484, -572, 11.5, 24, 7.8);
    physics.addBox('gla_baralota_wing_e', 540, -572, 11.5, 24, 7.8);
    // Side walls (open gate gap remains driveable!)
    physics.addBox('gla_baralota_wall_fl', 488, -526, 32, 0.6, 2.2);
    physics.addBox('gla_baralota_wall_fr', 536, -526, 32, 0.6, 2.2);
  }

  // G.L.A. College Sports / Football Ground (x: 572..638, z: -644..-576)
  {
    const field = new THREE.Group();
    field.position.set(605, 0, -610);
    const turf = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(66, 68, 16, 16)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: textures.sandMap,
          color: 0xb7ab86,
          displacementMap: textures.terrainDisplacementMap,
          displacementScale: 0.14,
          displacementBias: -0.04,
          roughness: 0.96,
        })
      )
    );
    turf.rotation.x = -Math.PI / 2;
    turf.position.y = 0.025;
    turf.receiveShadow = true;
    field.add(turf);

    // Subtle green grass patch ring inside dusty maidan + chalk field markings
    const innerLine = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(54, 0.25)), chalkMat);
    innerLine.rotation.x = -Math.PI / 2;
    innerLine.position.set(0, 0.08, -28);
    const bottomLine = innerLine.clone();
    bottomLine.position.z = 28;
    const midLine = innerLine.clone();
    midLine.position.z = 0;
    const sideL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.25, 56)), chalkMat);
    sideL.rotation.x = -Math.PI / 2;
    sideL.position.set(-27, 0.08, 0);
    const sideR = sideL.clone();
    sideR.position.x = 27;
    field.add(innerLine, bottomLine, midLine, sideL, sideR);

    // Football goalposts (north & south ends)
    for (const gz of [-28, 28]) {
      for (const gx of [-3.6, 3.6]) {
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 2.5, 6)), whiteMat);
        post.position.set(gx, 1.25, gz);
        post.castShadow = true;
        field.add(post);
      }
      const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.35, 0.12, 0.12)), whiteMat);
      bar.position.set(0, 2.5, gz);
      field.add(bar);
    }

    const groundBoard = makeSign(
      'जी.एल.ए. कॉलेज खेल मैदान',
      'G.L.A. SPORTS & FOOTBALL GROUND',
      '#14532d',
      '#fef08a',
      '#ffffff',
      7.4,
      1.45
    );
    groundBoard.position.set(-26, 3.6, 33);
    const gpL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 3.6, 6)), darkMetalMat);
    gpL.position.set(-28.4, 1.8, 33);
    const gpR = gpL.clone();
    gpR.position.x = -23.6;
    field.add(groundBoard, gpL, gpR);

    group.add(field);
  }

  // Baralota North Primary School & Community Park (north end inside Baralota North!)
  {
    const sch = new THREE.Group();
    sch.position.set(512, 0, -748);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 6.2, 10)), creamMat);
    body.position.y = 3.1;
    body.castShadow = true;
    body.receiveShadow = true;
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24.6, 0.45, 10.6)), maroonMat);
    roof.position.y = 6.35;
    const sign = makeSign('प्राथमिक विद्यालय बारालोटा', 'BARALOTA NORTH SCHOOL', '#1e3a8a', '#fef08a', '#ffffff', 7.8, 1.4);
    sign.position.set(0, 4.6, 5.15);
    sch.add(body, roof, sign);
    group.add(sch);
    physics.addBox('bn_primary_school', 512, -748, 24, 10, 6.5);

    const park = new THREE.Group();
    park.position.set(412, 0, -748);
    const lawn = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(42, 16, 10, 10)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: textures.grassMap,
          color: 0x567342,
          displacementMap: textures.terrainDisplacementMap,
          displacementScale: 0.12,
          displacementBias: -0.04,
          roughness: 0.95,
        })
      )
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = 0.04;
    lawn.receiveShadow = true;
    const border = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(42, 0.25, 0.3)), brickMat);
    border.position.set(0, 0.12, 8);
    park.add(lawn, border);
    group.add(park);
  }

  // =========================================================================
  // 6. COLLEGE GATE MARKET (incl. The Chapter Library), PANKI ROAD & NORTH SHOPS
  // =========================================================================
  const shelfCols = [0xd97706, 0x2563eb, 0x16a34a, 0xdc2626, 0xeab308];
  const addShop = (s: BaralotaShopDef) => {
    const sg = new THREE.Group();
    sg.position.set(s.x, 0, s.z);
    if (s.facing === 'N') sg.rotation.y = Math.PI;
    else if (s.facing === 'E') sg.rotation.y = Math.PI / 2;
    else if (s.facing === 'W') sg.rotation.y = -Math.PI / 2;

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w, s.h, s.d)), getWallMat(s.wallColor));
    body.position.y = s.h * 0.5 + 0.2;
    body.castShadow = true;
    body.receiveShadow = true;
    const parapet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w + 0.3, 0.45, s.d + 0.3)), concreteMat);
    parapet.position.y = s.h + 0.36;
    const faceZ = s.d * 0.5;
    const shutter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w * 0.72, 0.72, 0.16)), shutterMat);
    shutter.position.set(0, 2.45, faceZ + 0.06);
    const recess = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.w * 0.7, 2.45, 0.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 }))
    );
    recess.position.set(0, 1.48, faceZ - 0.04);
    const awning = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(s.w * 0.92, 0.08, 2.0)),
      getTarpMat(s.tarpColor)
    );
    awning.position.set(0, 3.02, faceZ + 0.98);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    const board = makeSign(
      s.nameHindi,
      s.nameEnglish,
      s.signBg,
      s.signFg,
      '#facc15',
      Math.min(s.w - 0.6, 9.4),
      1.42
    );
    board.position.set(0, s.h - 0.68, faceZ + 0.14);
    sg.add(body, parapet, recess, shutter, awning, board);

    for (let k = 0; k < 4; k++) {
      const box = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.85, 0.4, 0.18)),
        trackMat(new THREE.MeshStandardMaterial({ color: shelfCols[(k + Math.round(s.x)) % shelfCols.length] }))
      );
      box.position.set(-2.0 + k * 1.35, 1.65, faceZ + 0.05);
      sg.add(box);
    }

    group.add(sg);
    physics.addBox(s.id, s.x, s.z, s.w, s.d, s.h);
  };

  for (const s of BARALOTA_SHOPS) addShop(s);

  // =========================================================================
  // 7. STUDENT LIFE NPCs, PARKED VEHICLES, BIKES & TRAFFIC SILHOUETTES
  // =========================================================================
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9c6c4e, roughness: 0.8 }));
  const pantMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
  const shirtCols = [0x2563eb, 0xf8fafc, 0xd97706, 0x0d9488, 0xb91c1c, 0x4f46e5];
  const npcSpots: [number, number, boolean][] = [
    // College students walking inside campus & near gate (off driving strip!)
    [496, -542, true], [526, -548, true], [504, -568, true], [520, -562, true],
    [486, -514, true], [522, -514, true], [536, -514, true],
    // Football / Sports Ground student players scattered on maidan
    [592, -604, false], [608, -616, false], [618, -598, false], [598, -622, false],
    [605, -586, false], [622, -618, false],
    // Shopkeepers / pedestrians on College Gate Market & Panki Rd footpaths
    [474, -482, false], [516, -496, false], [406, -460, false],
  ];
  npcSpots.forEach(([nx, nz, hasBag], i) => {
    const ng = new THREE.Group();
    ng.position.set(nx, 0, nz);
    ng.rotation.y = (i * 1.1) % (Math.PI * 2);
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
    if (hasBag) {
      const bag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.42, 0.16)), darkMetalMat);
      bag.position.set(0, 1.08, -0.2);
      ng.add(bag);
    }
    group.add(ng);
  });

  // Parked cars (Professor Colony carports + College parking), yellow/green autos & motorcycles
  const addParkedCar = (x: number, z: number, ry: number, color: number) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0, z);
    cg.rotation.y = ry;
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.75, 0.75, 3.8)),
      trackMat(new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.45 }))
    );
    body.position.y = 0.62;
    body.castShadow = true;
    const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.62, 2.0)), windowMat);
    cabin.position.set(0, 1.24, -0.15);
    cg.add(body, cabin);
    for (const [wx, wz] of [[-0.86, 1.15], [0.86, 1.15], [-0.86, -1.15], [0.86, -1.15]]) {
      const wh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 8)), darkMetalMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.32, wz);
      cg.add(wh);
    }
    group.add(cg);
  };
  addParkedCar(382, -601, Math.PI, 0xf1f5f9);
  addParkedCar(418, -601, Math.PI, 0xe2e8f0);
  addParkedCar(494, -534, 0, 0x1e3a8a);
  addParkedCar(528, -534, 0, 0xb91c1c);

  // Parked commuter bikes & auto-rickshaw near GLA Gate Market
  for (let i = 0; i < 6; i++) {
    const bx = 478 + i * 10;
    const bg = new THREE.Group();
    bg.position.set(bx, 0, -512.5);
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.65, 1.5)), darkMetalMat);
    frame.position.y = 0.58;
    frame.castShadow = true;
    bg.add(frame);
    group.add(bg);
  }
  const auto = new THREE.Group();
  auto.position.set(473, 0, -474);
  auto.rotation.y = Math.PI / 2;
  const aBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.85, 2.3)), getTarpMat(0x166534));
  aBase.position.y = 0.62;
  const aTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.72, 1.85)), getTarpMat(0xfacc15));
  aTop.position.y = 1.38;
  auto.add(aBase, aTop);
  group.add(auto);

  // =========================================================================
  // 8. ALL MANDATORY GROUNDED BILINGUAL SIGNBOARDS & KM STONES
  // =========================================================================
  const signboards: [number, number, number, string, string, string][] = [
    [476, -660, 0, 'बारालोटा उत्तर / BARALOTA NORTH', '40 घर · स्कूल · पार्क (BN-001..040)', '#1e3a8a'],
    [378, -477, 0, 'बारालोटा दक्षिण / BARALOTA SOUTH', '40 घर · स्थानीय बाजार (BS-001..040)', '#1e3a8a'],
    [458, -606, -Math.PI / 2, 'प्रोफेसर कॉलोनी / PROFESSOR COLONY', 'शिक्षक आवासीय क्षेत्र', '#1e3a8a'],
    [553, -476, 0, 'हनुमा नगर / HANUMA NAGAR', 'आवासीय कॉलोनी · खेल मैदान', '#1e3a8a'],
    [682, -476, -Math.PI / 2, 'पोखरहा खुर्द / POKHRAHA KHURD', 'SH-10 · गुर्शुती नदी पार', '#065f46'],
    [686, -546, -Math.PI / 2, 'जोंर / JONR', 'ग्रामीण मार्ग · बारालोटा', '#065f46'],
    [352, -451, -Math.PI / 2, 'पांकी रोड / PANKI ROAD (SH-10)', '← सुदना · रेड़मा  → GLA कॉलेज · पोखरहा', '#065f46'],
    [516, -497, Math.PI, 'द चैप्टर लाइब्रेरी / THE CHAPTER LIBRARY', 'कॉलेज गेट मार्केट · बारालोटा', '#0c4a6e'],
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

  // Indian yellow/white roadside kilometre stones along SH-10 / Panki Road
  const kmBaseGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.72, 0.22));
  const kmCapGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.28, 0.22));
  for (const [kx, kz] of [[402, -461.5], [534, -461.5], [612, -461.5], [716, -461.5]] as [number, number][]) {
    const kg = new THREE.Group();
    kg.position.set(kx, 0, kz);
    const base = new THREE.Mesh(kmBaseGeo, whiteMat);
    base.position.y = 0.36;
    base.castShadow = true;
    const cap = new THREE.Mesh(kmCapGeo, kmYellowMat);
    cap.position.y = 0.86;
    kg.add(base, cap);
    group.add(kg);
  }

  // =========================================================================
  // 9. INSTANCED MUTED JHARKHAND TREES (Verified clear of roads, ground & buildings)
  // =========================================================================
  const treeCoords: [number, number][] = [
    // Campus courtyard & perimeter shade trees
    [478, -546], [546, -546], [492, -618], [532, -618], [512, -638],
    // Football ground natural green tree border (matching attached photo!)
    [570, -582], [570, -610], [570, -638], [638, -582], [638, -610], [638, -638],
    [592, -648], [620, -648],
    // Professor Colony leafy avenue border
    [374, -604], [408, -604], [442, -604], [388, -616], [424, -616],
    // Baralota North park & perimeter
    [398, -748], [424, -748], [486, -748], [536, -748], [358, -686], [358, -736], [566, -692], [566, -738],
    // Baralota South perimeter greenery
    [358, -492], [358, -528], [358, -552], [454, -554],
    // Hanuma Nagar, Gursuti Bank, Pokhraha Khurd & Jonr
    [598, -554], [622, -554], [652, -504], [652, -544], [684, -502], [724, -502], [712, -578], [744, -540],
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
    const yaw = (i * 1.31) % (Math.PI * 2);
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
