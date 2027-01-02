import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import {
  CHIYANKI_HILL,
  CHIYANKI_HOUSES,
  CHIYANKI_ROADS,
  CHIYANKI_SHOPS,
  CHIYANKI_ZONES,
  type ChiyankiHouseDef,
  type ChiyankiShopDef,
} from './ChiyankiCityData';

export interface ChiyankiCityBuildResult {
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

/** Procedural red/yellow interlocking zigzag paver texture matching Chiyanki Hill Park walkways. */
function createParkPaverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c4b44';
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const y = row * 32;
      const x = col * 32 + (row % 2 === 0 ? 0 : 12);
      ctx.fillStyle = (row + col) % 3 === 0 ? '#d8c27a' : (row + col) % 2 === 0 ? '#9c4e41' : '#85584a';
      ctx.fillRect(x % 256, y + 2, 28, 27);
      ctx.strokeStyle = '#473a34';
      ctx.lineWidth = 2;
      ctx.strokeRect(x % 256, y + 2, 28, 27);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/** White & green painted civic mural facade inspired by Panchayat Sachivalaya - Chiyanki. */
function createPanchayatMuralTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 500, 180);

  // Decorative civic information panels (left & right of doorway)
  const panels = [
    { x: 20, w: 72, bg: '#38bdf8', label: 'भारत' },
    { x: 102, w: 86, bg: '#dcfce7', label: 'सूचना' },
    { x: 324, w: 82, bg: '#dbeafe', label: 'सेवा 100' },
    { x: 416, w: 76, bg: '#fef9c3', label: 'पंचायत' },
  ];
  for (const p of panels) {
    ctx.fillStyle = p.bg;
    ctx.fillRect(p.x, 32, p.w, 134);
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 4;
    ctx.strokeRect(p.x, 32, p.w, 134);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 18px "Noto Sans Devanagari", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.label, p.x + p.w * 0.5, 62);
    ctx.fillStyle = '#334155';
    for (let ly = 84; ly <= 148; ly += 14) {
      ctx.fillRect(p.x + 10, ly, p.w - 20, 4);
    }
  }
  ctx.fillStyle = '#14532d';
  ctx.fillRect(198, 22, 116, 36);
  ctx.fillStyle = '#fef08a';
  ctx.font = '700 20px "Noto Sans Devanagari", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('स्वागतम', 256, 46);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds UPDATE 06: Complete Chiyanki Village + Chiyanki Pahad + Hilltop Shiva Temple
 * + Chiyanki Hill Park + Panchayat Sachivalaya + HPCL Mahamaya Automobiles + KVK Palamu
 * + Pt. Jag Narayan Tripathi B.Ed College approach + NH-75 / Ranchi Road corridor.
 */
export function buildChiyankiCity(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  streetLampBulbs: THREE.MeshStandardMaterial
): ChiyankiCityBuildResult {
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

  // Register Chiyanki Pahad 1:1 into PhysicsWorld heightfield BEFORE placing any hill props/roads!
  physics.addHill(
    CHIYANKI_HILL.id,
    CHIYANKI_HILL.cx,
    CHIYANKI_HILL.cz,
    CHIYANKI_HILL.outerR,
    CHIYANKI_HILL.flatR,
    CHIYANKI_HILL.peak,
    CHIYANKI_HILL.sx,
    CHIYANKI_HILL.sz
  );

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
    new THREE.MeshStandardMaterial({
      color: 0xf1e8d6,
      bumpMap: textures.concreteBump,
      bumpScale: 0.028,
      roughness: 0.84,
    })
  );
  const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 }));
  const civicGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 }));
  const hpBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.34, metalness: 0.45 }));
  const hpRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.36, metalness: 0.35 }));
  const saffronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.68 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.82 }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.42, metalness: 0.72 }));
  const shutterMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.55 }));
  const windowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26384a, roughness: 0.2, metalness: 0.55 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 }));
  const tankMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }));
  const tinRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6c757d, roughness: 0.52, metalness: 0.44 }));
  const khaprailMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.roofTileMap, roughness: 0.9 }));
  const graniteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8d8377,
      bumpMap: textures.concreteBump,
      bumpScale: 0.08,
      roughness: 0.95,
    })
  );
  const redCurbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b2c2c, roughness: 0.84 }));
  const transformerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.6, metalness: 0.48 }));
  const wireMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const dashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const kmYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a11b, roughness: 0.78 }));
  const pondMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.waterMap,
      color: 0x3b6458,
      roughness: 0.14,
      metalness: 0.34,
    })
  );
  const redClothMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6, side: THREE.DoubleSide }));
  const parkLampGlowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 0.55 })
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
  // 2. FLAT ZONE GROUNDS & AGRICULTURAL PADDY FIELDS
  // =========================================================================
  for (const z of CHIYANKI_ZONES) {
    if (z.id === 'chiyanki_pahad') continue; // Rendered as true 3D heightfield mesh below
    const zw = z.bounds.maxX - z.bounds.minX;
    const zd = z.bounds.maxZ - z.bounds.minZ;
    const pad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(zw, zd, 10, 10)),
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
    pad.position.set(
      (z.bounds.minX + z.bounds.maxX) * 0.5,
      0.012,
      (z.bounds.minZ + z.bounds.maxZ) * 0.5
    );
    pad.receiveShadow = true;
    group.add(pad);
  }

  // Stepped agricultural fields (paddy green & dry harvest ochre with mud bunds)
  const paddyPlots: [number, number, number, number, number][] = [
    [276, 376, 22, 14, 0x5c7c3e],
    [276, 392, 22, 12, 0x877d48],
    [292, 376, 12, 14, 0x4f7036],
    [380, 304, 18, 10, 0x5e7d40],
    [398, 304, 14, 10, 0x8b7e4c],
  ];
  for (const [fx, fz, fw, fd, col] of paddyPlots) {
    const plot = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(fw, fd)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: col, roughness: 0.96 }))
    );
    plot.rotation.x = -Math.PI / 2;
    plot.position.set(fx, 0.025, fz);
    plot.receiveShadow = true;
    group.add(plot);
    // Low raised earthen bund framing each plot
    for (const sz of [-fd * 0.5, fd * 0.5]) {
      const bund = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fw, 0.22, 0.35)), graniteMat);
      bund.position.set(fx, 0.11, fz + sz);
      group.add(bund);
    }
  }

  // =========================================================================
  // 3. CHIYANKI PAHAD (1:1 HEIGHTFIELD MESH + GRANITE BOULDERS + CLIFF VIEWPOINT + SHIVA TEMPLE)
  // =========================================================================
  {
    const span = CHIYANKI_HILL.outerR * 2.25;
    const hGeo = trackGeo(new THREE.PlaneGeometry(span, span, 34, 34));
    hGeo.rotateX(-Math.PI / 2);
    const pos = hGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cLaterite = new THREE.Color(0x9b6440);
    const cScrub = new THREE.Color(0x52693c);
    const cGranite = new THREE.Color(0x8e867c);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const wx = CHIYANKI_HILL.cx + pos.getX(i);
      const wz = CHIYANKI_HILL.cz + pos.getZ(i);
      const wy = physics.groundHeightAt(wx, wz);
      pos.setY(i, wy);
      // Blend Chotanagpur laterite earth on mid-slopes, green scrub on lower flanks, granite rock on upper ridge/cliff
      const tH = Math.min(1, wy / CHIYANKI_HILL.peak);
      const rockNoise = Math.sin(wx * 0.19) * Math.cos(wz * 0.23) * 0.14;
      if (tH + rockNoise > 0.68) {
        tmp.copy(cGranite).lerp(cLaterite, Math.max(0, 1 - (tH - 0.68) * 3.0));
      } else if (tH + rockNoise > 0.25) {
        tmp.copy(cScrub).lerp(cLaterite, 0.52 + rockNoise);
      } else {
        tmp.copy(cScrub);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    hGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    hGeo.computeVertexNormals();

    const hillMesh = new THREE.Mesh(
      hGeo,
      trackMat(
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          map: textures.sandMap,
          bumpMap: textures.concreteBump,
          bumpScale: 0.18,
          roughness: 0.96,
          metalness: 0.02,
        })
      )
    );
    hillMesh.position.set(CHIYANKI_HILL.cx, -0.02, CHIYANKI_HILL.cz);
    hillMesh.receiveShadow = true;
    hillMesh.castShadow = true;
    group.add(hillMesh);

    // Instanced granite boulders across Chiyanki Pahad slopes & rocky cliff rim
    const boulderDefs: [number, number, number, number][] = [
      [376, 368, 3.8, 0.2], [382, 378, 4.4, 0.9], [372, 348, 3.2, 1.4],
      [386, 336, 3.6, 2.1], [392, 376, 4.6, 0.5], [402, 384, 4.0, 1.7],
      [424, 376, 3.9, 2.5], [434, 366, 3.4, 0.7], [438, 352, 3.5, 1.2],
      [398, 326, 3.0, 2.9], [428, 332, 2.9, 0.3], [364, 370, 2.8, 1.8],
      [372, 382, 2.6, 2.4], [384, 352, 3.1, 0.6], [420, 388, 3.3, 1.1],
      [436, 382, 3.2, 2.2],
    ];
    const bGeo = trackGeo(new THREE.DodecahedronGeometry(1.0, 1));
    const instBoulder = new THREE.InstancedMesh(bGeo, graniteMat, boulderDefs.length);
    instBoulder.castShadow = true;
    instBoulder.receiveShadow = true;
    const dummy = new THREE.Object3D();
    boulderDefs.forEach(([bx, bz, bs, rot], i) => {
      const by = physics.groundHeightAt(bx, bz);
      dummy.position.set(bx, by + bs * 0.22, bz);
      dummy.rotation.set(rot * 0.3, rot, rot * 0.15);
      dummy.scale.set(bs * 1.18, bs * 0.68, bs * 0.92);
      dummy.updateMatrix();
      instBoulder.setMatrixAt(i, dummy.matrix);
      const shade = 0.88 + (i % 4) * 0.06;
      instBoulder.setColorAt(i, new THREE.Color(shade, shade * 0.96, shade * 0.92));
    });
    instBoulder.computeBoundingSphere();
    if (instBoulder.instanceColor) instBoulder.instanceColor.needsUpdate = true;
    group.add(instBoulder);

    // Chiyanki Mountain Shiva Temple atop the rocky flat summit (410, 357)
    const tx = 410;
    const tz = 357;
    const ty = physics.groundHeightAt(tx, tz);
    const temple = new THREE.Group();
    temple.position.set(tx, ty, tz);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.6, 1.2, 10.6)), graniteMat);
    plinth.position.y = 0.6;
    plinth.receiveShadow = true;
    const sanctum = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 4.4, 5.6)), whiteMat);
    sanctum.position.set(0.8, 3.4, 0);
    sanctum.castShadow = true;
    sanctum.receiveShadow = true;
    const sBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.9, 0.7, 5.9)), saffronMat);
    sBand.position.set(0.8, 5.4, 0);
    // Tiered Nagara shikhara spire + golden kalash + waving red temple dhwaja
    const spire1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.4, 4.2, 4)), saffronMat);
    spire1.position.set(0.8, 7.6, 0);
    spire1.rotation.y = Math.PI / 4;
    spire1.castShadow = true;
    const spire2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.8, 2.2, 4)), whiteMat);
    spire2.position.set(0.8, 9.8, 0);
    spire2.rotation.y = Math.PI / 4;
    const kalash = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.45, 10, 8)), goldMat);
    kalash.position.set(0.8, 11.1, 0);
    const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 2.8, 6)), darkMetalMat);
    mast.position.set(0.8, 12.2, 0);
    const flag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.62, 0.05)), redClothMat);
    flag.position.set(1.42, 13.1, 0);

    // Pillared mandap porch facing west toward cliff viewpoint & steps
    const mandapRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.45, 5.4)), saffronMat);
    mandapRoof.position.set(-3.2, 4.2, 0);
    mandapRoof.castShadow = true;
    for (const [px, pz] of [[-4.8, -2.2], [-4.8, 2.2], [-2.0, -2.2], [-2.0, 2.2]] as [number, number][]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 3.0, 8)), whiteMat);
      col.position.set(px, 2.7, pz);
      col.castShadow = true;
      temple.add(col);
    }
    // Shivling & Nandi seated on granite platform
    const lingBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.7, 0.35, 10)), graniteMat);
    lingBase.position.set(-0.2, 1.38, 0);
    const ling = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 0.85, 10)), darkMetalMat);
    ling.position.set(-0.2, 1.85, 0);
    const nandi = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.68, 0.56)), whiteMat);
    nandi.position.set(-3.4, 1.54, 0);
    const bell = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.42, 8)), goldMat);
    bell.position.set(-3.4, 3.55, 0);
    // Stone steps facing the summit arrival road
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.3, 3.2)), graniteMat);
      step.position.set(-5.3 - s * 0.55, 1.05 - s * 0.28, 0);
      temple.add(step);
    }
    const templeBoard = makeSign(
      'चियांकी पहाड़ शिव मंदिर',
      'CHIYANKI SHIVA TEMPLE',
      '#7c2d12',
      '#fef08a',
      '#facc15',
      5.6,
      1.2
    );
    templeBoard.position.set(-3.2, 5.15, 0);
    templeBoard.rotation.y = -Math.PI / 2;

    temple.add(
      plinth, sanctum, sBand, spire1, spire2, kalash, mast, flag,
      mandapRoof, lingBase, ling, nandi, bell, templeBoard
    );
    group.add(temple);
    physics.addBox('chy_shiva_temple', tx, tz, 9.6, 9.6, 10.5);

    // Chianki Rocky Cliff Viewpoint (394, 362) — cantilevered flat boulders overlooking Daltonganj plain!
    const vx = 394;
    const vz = 362;
    const vy = physics.groundHeightAt(vx, vz);
    const cliff = new THREE.Group();
    cliff.position.set(vx, vy, vz);
    const slab1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 1.6, 8.4)), graniteMat);
    slab1.position.set(0, 0.1, 0);
    slab1.castShadow = true;
    slab1.receiveShadow = true;
    const slab2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 1.1, 5.0)), graniteMat);
    slab2.position.set(-2.2, 0.45, 1.4);
    slab2.rotation.y = 0.22;
    // Safety steel railing facing west cliff drop
    for (const rz of [-3.6, -1.2, 1.2, 3.6]) {
      const rp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6)), darkMetalMat);
      rp.position.set(-3.2, 1.45, rz);
      cliff.add(rp);
    }
    const rBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.08, 7.6)), darkMetalMat);
    rBar.position.set(-3.2, 1.98, 0);
    const vBoard = makeSign('चियांकी व्यू पॉइंट', 'ROCKY CLIFF VIEWPOINT', '#0c4a6e', '#fef08a', '#f8fafc', 4.4, 0.96);
    vBoard.position.set(1.8, 2.4, -3.2);
    vBoard.rotation.y = -Math.PI / 2;
    const vpL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 6)), darkMetalMat);
    vpL.position.set(1.8, 1.1, -4.4);
    const vpR = vpL.clone();
    vpR.position.z = -2.0;
    cliff.add(slab1, slab2, rBar, vBoard, vpL, vpR);
    group.add(cliff);
  }

  // =========================================================================
  // 4. CHIYANKI HILL PARK (Pond, Interlocking Paver Paths, Gazebo, Sapling Guards, LED Lamps)
  // =========================================================================
  {
    const park = new THREE.Group();
    const px = 337;
    const pz = 378;
    park.position.set(px, 0, pz);

    const paverTex = createParkPaverTexture(maxAnisotropy);
    disposables.push(paverTex);
    const paverMat = trackMat(new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.88 }));

    // Compound perimeter wall (open West entrance gate toward park parking & access road!)
    const wallN = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(50, 1.5, 0.4)), creamMat);
    wallN.position.set(0, 0.75, -18);
    const wallS = wallN.clone();
    wallS.position.z = 18;
    const wallE = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 1.5, 36)), creamMat);
    wallE.position.set(25, 0.75, 0);
    for (const wz of [-12, 12]) {
      const wf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 1.5, 12)), creamMat);
      wf.position.set(-25, 0.75, wz);
      park.add(wf);
    }
    // Park gate piers & parking apron outside gate
    for (const wz of [-5.2, 5.2]) {
      const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 3.6, 0.9)), redCurbMat);
      pier.position.set(-25, 1.8, wz);
      pier.castShadow = true;
      park.add(pier);
    }
    const parking = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(8.5, 14)), concreteMat);
    parking.rotation.x = -Math.PI / 2;
    parking.position.set(-29.5, 0.03, 0);
    parking.receiveShadow = true;
    park.add(wallN, wallS, wallE, parking);

    // Interlocking paver walking loop (strictly separate from motor roads!)
    const walkS = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(44, 2.8)), paverMat);
    walkS.rotation.x = -Math.PI / 2;
    walkS.position.set(0, 0.048, 12);
    const walkN = walkS.clone();
    walkN.position.z = -12;
    const walkW = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.8, 26.8)), paverMat);
    walkW.rotation.x = -Math.PI / 2;
    walkW.position.set(-20.6, 0.048, 0);
    const walkE = walkW.clone();
    walkE.position.x = 20.6;
    park.add(walkS, walkN, walkW, walkE);

    // Dark red concrete curbs flanking the walkways
    for (const cz of [-13.5, -10.5, 10.5, 13.5]) {
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(44, 0.16, 0.24)), redCurbMat);
      curb.position.set(0, 0.08, cz);
      park.add(curb);
    }

    // Natural small pond / water feature on NW side at foot of hill (matching reference photo!)
    const pond = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(6.8, 20)), pondMat);
    pond.rotation.x = -Math.PI / 2;
    pond.position.set(-10, 0.04, -5);
    park.add(pond);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.65, 0)), graniteMat);
      rock.position.set(-10 + Math.cos(a) * 6.9, 0.22, -5 + Math.sin(a) * 6.9);
      rock.scale.set(1.2, 0.55, 1.0);
      park.add(rock);
    }

    // Red-roofed open pagoda gazebo (matching park dusk & daytime photos!)
    const gz = new THREE.Group();
    gz.position.set(7, 0, 4);
    const gBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 3.4, 0.35, 6)), concreteMat);
    gBase.position.y = 0.18;
    const gRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.8, 1.8, 6)), hpRedMat);
    gRoof.position.y = 3.5;
    gRoof.castShadow = true;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const gp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 2.7, 6)), darkMetalMat);
      gp.position.set(Math.cos(a) * 2.5, 1.65, Math.sin(a) * 2.5);
      gz.add(gp);
    }
    gz.add(gBase, gRoof);
    park.add(gz);

    // Park benches & red-painted bamboo sapling guards + tall LED lamps
    for (const [bx, bz, ry] of [[-14, 14.5, 0], [0, 14.5, 0], [14, 14.5, 0], [16, -6, Math.PI / 2]] as [number, number, number][]) {
      const bench = new THREE.Group();
      bench.position.set(bx, 0, bz);
      bench.rotation.y = ry;
      const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.12, 0.55)), whiteMat);
      seat.position.y = 0.48;
      const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.48, 0.1)), redCurbMat);
      back.position.set(0, 0.78, -0.22);
      bench.add(seat, back);
      park.add(bench);
    }
    for (const [sx, sz] of [[2, -6], [8, -6], [14, -6], [2, 2], [-16, 6]] as [number, number][]) {
      const guard = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.48, 1.35, 6, 1, true)), redCurbMat);
      guard.position.set(sx, 0.68, sz);
      park.add(guard);
    }
    for (const [lx, lz] of [[-20, -14], [0, -14], [20, -14], [-20, 14], [20, 14]] as [number, number][]) {
      const lp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.09, 5.2, 6)), darkMetalMat);
      lp.position.set(lx, 2.6, lz);
      const lb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 8, 6)), parkLampGlowMat);
      lb.position.set(lx, 5.3, lz);
      park.add(lp, lb);
    }

    group.add(park);
    physics.addBox('chy_park_gazebo', 344, 382, 6.4, 6.4, 4.0);
  }

  // =========================================================================
  // 5. VERIFIED CIVIC, EDUCATIONAL & COMMERCIAL LANDMARKS
  // =========================================================================
  // A. Panchayat Sachivalaya - Chiyanki (344, 338, facing West with Chiyanki Pahad behind!)
  {
    const muralTex = createPanchayatMuralTexture(maxAnisotropy);
    disposables.push(muralTex);
    const pg = new THREE.Group();
    pg.position.set(344, 0, 338);
    pg.rotation.y = -Math.PI / 2;

    const lower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14, 3.8, 9.6)), whiteMat);
    lower.position.y = 2.0;
    lower.castShadow = true;
    lower.receiveShadow = true;
    const upper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6, 3.4, 7.6)), whiteMat);
    upper.position.set(1.6, 5.5, -0.5);
    upper.castShadow = true;
    const greenBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.2, 0.35, 9.8)), civicGreenMat);
    greenBand.position.y = 3.9;
    const muralPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(13.6, 3.5)),
      trackMat(new THREE.MeshStandardMaterial({ map: muralTex, roughness: 0.65 }))
    );
    muralPlane.position.set(0, 2.0, 4.86);
    const porch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.35, 3.0)), concreteMat);
    porch.position.set(0, 0.18, 6.2);
    const pBoard = makeSign(
      'पंचायत सचिवालय - चियांकी',
      'GRAM PANCHAYAT CHIYANKI · PALAMU',
      '#f8fafc',
      '#14532d',
      '#15803d',
      6.4,
      1.28
    );
    pBoard.position.set(0, 4.55, 5.05);
    pg.add(lower, upper, greenBand, muralPlane, porch, pBoard);
    for (const wx of [-1.2, 1.6, 4.4]) {
      const uw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 1.0, 0.14)), windowMat);
      uw.position.set(wx, 5.6, 3.36);
      pg.add(uw);
    }
    group.add(pg);
    physics.addBox('chy_panchayat_bhawan', 344, 338, 14, 9.6, 7.4);
  }

  // B. HPCL Mahamaya Automobiles (356, 260, blue/white/red cantilevered canopy facing South onto NH-75!)
  {
    const hp = new THREE.Group();
    hp.position.set(356, 0, 260);

    const apron = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(28, 22)), concreteMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, 0.036, 1.5);
    apron.receiveShadow = true;

    const canopyTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 1.1, 13.5)), hpBlueMat);
    canopyTop.position.set(0, 5.65, 0);
    canopyTop.castShadow = true;
    const canopyTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22.4, 0.35, 13.9)), whiteMat);
    canopyTrim.position.set(0, 5.1, 0);
    const canopyStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22.5, 0.25, 0.2)), hpRedMat);
    canopyStripe.position.set(0, 5.6, 6.85);
    hp.add(apron, canopyTop, canopyTrim, canopyStripe);

    for (const px of [-6.8, 0, 6.8]) {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 5.0, 0.9)), whiteMat);
      col.position.set(px, 2.5, 1.6);
      col.castShadow = true;
      const colB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.94, 5.0, 0.94)), whiteMat);
      colB.position.set(px, 2.5, -3.2);
      const colAccent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98, 2.0, 0.98)), px === 0 ? hpBlueMat : hpRedMat);
      colAccent.position.set(px, 1.2, 1.6);
      // Fuel dispenser island + pumps
      const island = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.22, 5.8)), concreteMat);
      island.position.set(px, 0.11, -0.8);
      const pump = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 1.65, 0.65)), whiteMat);
      pump.position.set(px, 1.0, -0.2);
      hp.add(col, colB, colAccent, island, pump);
    }

    // Small office booth behind canopy + HPCL Mahamaya signboard
    const office = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 3.6, 4.4)), whiteMat);
    office.position.set(0, 1.8, -8.5);
    office.castShadow = true;
    const hpSign = makeSign(
      'HPCL महामाया ऑटोमोबाइल्स',
      'MAHAMAYA AUTOMOBILES · PETROL / DIESEL',
      '#1e3a8a',
      '#ffffff',
      '#ef4444',
      11.8,
      1.5
    );
    hpSign.position.set(0, 6.25, 6.95);
    hp.add(office, hpSign);

    group.add(hp);
    physics.addBox('chy_hpcl_canopy', 356, 260, 22, 14, 6.2);
  }

  // C. Krishi Vigyan Kendra, Palamu (426, 295, facing North onto NH-75!)
  {
    const kvk = new THREE.Group();
    kvk.position.set(426, 0, 295);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18, 6.8, 11)), creamMat);
    body.position.y = 3.4;
    body.castShadow = true;
    body.receiveShadow = true;
    const roofBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18.5, 0.6, 11.5)), civicGreenMat);
    roofBand.position.y = 6.95;
    const kSign = makeSign(
      'कृषि विज्ञान केंद्र, पलामू',
      'KRISHI VIGYAN KENDRA · CHIYANKI',
      '#14532d',
      '#fef08a',
      '#ffffff',
      9.2,
      1.45
    );
    kSign.position.set(0, 5.2, -5.65);
    kSign.rotation.y = Math.PI;
    kvk.add(body, roofBand, kSign);
    group.add(kvk);
    physics.addBox('chy_kvk_palamu', 426, 295, 18, 11, 7.0);
  }

  // D. Pt. Jag Narayan Tripathi B.Ed College, Bahimagara Approach (224, 356)
  {
    const bed = new THREE.Group();
    bed.position.set(224, 0, 356);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 7.6, 12)), creamMat);
    body.position.y = 3.8;
    body.castShadow = true;
    body.receiveShadow = true;
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.4, 0.7, 12.4)), hpRedMat);
    band.position.y = 7.4;
    const bSign = makeSign(
      'पं. जग नारायण त्रिपाठी बी.एड. कॉलेज',
      'B.ED COLLEGE · BAHIMAGARA RD',
      '#7f1d1d',
      '#fef08a',
      '#ffffff',
      8.8,
      1.4
    );
    bSign.position.set(8.2, 5.4, 0);
    bSign.rotation.y = Math.PI / 2;
    bed.add(body, band, bSign);
    group.add(bed);
    physics.addBox('chy_bed_college', 224, 356, 16, 12, 7.8);
  }

  // E. Chiyanki Village Primary School (268, 352)
  {
    const sch = new THREE.Group();
    sch.position.set(268, 0, 352);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15, 5.2, 8.6)), creamMat);
    body.position.y = 2.6;
    body.castShadow = true;
    body.receiveShadow = true;
    const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15.4, 0.5, 9.0)), hpBlueMat);
    band.position.y = 5.3;
    const sBoard = makeSign('प्राथमिक विद्यालय चियांकी', 'CHIYANKI VILLAGE SCHOOL', '#1e3a8a', '#fef08a', '#ffffff', 7.2, 1.3);
    sBoard.position.set(0, 3.85, -4.45);
    sBoard.rotation.y = Math.PI;
    sch.add(body, band, sBoard);
    group.add(sch);
    physics.addBox('chy_primary_school', 268, 352, 15, 8.6, 5.6);
  }

  // =========================================================================
  // 6. ROAD NETWORK (Terrain-Conforming Hill Climb + Poles, Transformers, Wires, Curbs)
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
    kind: 'highway' | 'arterial' | 'village' | 'hill' | 'park',
    hasPower: boolean
  ) => {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    if (len < 1) return;
    const ang = Math.atan2(dx, dz);

    // Subdivide hill roads into short segments so asphalt hugs exact heightfield smoothly!
    const segs = kind === 'hill' ? Math.max(8, Math.ceil(len / 3.5)) : 1;
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const x0 = ax + dx * t0;
      const z0 = az + dz * t0;
      const x1 = ax + dx * t1;
      const z1 = az + dz * t1;
      const y0 = physics.groundHeightAt(x0, z0);
      const y1 = physics.groundHeightAt(x1, z1);
      const sLen = Math.hypot(x1 - x0, z1 - z0);
      const sRise = y1 - y0;
      const slopeLen = Math.hypot(sLen, sRise);
      const pitch = -Math.atan2(sRise, sLen);

      const rg = new THREE.Group();
      rg.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5 + (kind === 'highway' ? 0.05 : 0.06), (z0 + z1) * 0.5);
      rg.rotation.order = 'YXZ';
      rg.rotation.y = ang;
      rg.rotation.x = pitch;

      const deck = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(width, slopeLen + (segs > 1 ? 0.65 : 2.0))),
        asphaltMat
      );
      deck.rotation.x = -Math.PI / 2;
      deck.receiveShadow = true;
      rg.add(deck);

      if (kind !== 'hill') {
        for (const side of [-1, 1]) {
          const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.14, sLen)), curbMat);
          curb.position.set(side * (width * 0.5 + 0.18), 0.07, 0);
          rg.add(curb);
          if (kind === 'highway' || kind === 'arterial') {
            const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.08, sLen)), sidewalkMat);
            foot.position.set(side * (width * 0.5 + 0.92), 0.04, 0);
            rg.add(foot);
          }
        }
        const dashes = Math.max(2, Math.floor(sLen / 8));
        for (let i = 1; i < dashes; i++) {
          const dt = i / dashes - 0.5;
          const d = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.18, 2.6)), dashMat);
          d.rotation.x = -Math.PI / 2;
          d.position.set(0, 0.025, dt * sLen);
          rg.add(d);
        }
      }
      group.add(rg);
    }

    if (hasPower) {
      const nx = -dz / len;
      const nz = dx / len;
      const offset = width * 0.5 + (kind === 'highway' ? 1.7 : 1.0);
      const count = Math.max(2, Math.floor(len / 28) + 1);
      const polePts: THREE.Vector3[] = [];
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const px = ax + dx * t + nx * offset;
        const pz = az + dz * t + nz * offset;
        const py = physics.groundHeightAt(px, pz);
        const pole = new THREE.Mesh(poleGeo, concreteMat);
        pole.position.set(px, py + 3.4, pz);
        pole.castShadow = true;
        const arm = new THREE.Mesh(armGeo, darkMetalMat);
        arm.position.set(px - nx * 0.45, py + 6.45, pz - nz * 0.45);
        arm.rotation.y = ang + Math.PI / 2;
        const bulb = new THREE.Mesh(lampBulbGeo, streetLampBulbs);
        bulb.position.set(px - nx * 0.85, py + 6.35, pz - nz * 0.85);
        group.add(pole, arm, bulb);
        polePts.push(new THREE.Vector3(px, py + 6.4, pz));

        if (i === 0 && width >= 5.8 && len >= 36) {
          const xf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 1.15, 0.7)), transformerMat);
          xf.position.set(px + nx * 0.4, py + 3.85, pz + nz * 0.4);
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
            new THREE.Vector3((p1.x + p2.x) * 0.5 + nx * sOff, Math.min(p1.y, p2.y) - 0.7, (p1.z + p2.z) * 0.5 + nz * sOff),
            new THREE.Vector3(p2.x + nx * sOff, p2.y, p2.z + nz * sOff),
          ]);
          const wire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 8, 0.024, 4, false)), wireMat);
          group.add(wire);
        }
      }
    }
  };

  for (const r of CHIYANKI_ROADS) {
    addRoadSegment(r.ax, r.az, r.bx, r.bz, r.width, r.kind, r.hasPowerLines);
  }

  // =========================================================================
  // 7. ALL 44 UNIQUE CHIYANKI VILLAGE HOUSES (CHY-001..044) & 8 SHOPS
  // =========================================================================
  const doorGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.9, 0.14));
  const winGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.76, 0.12));
  const tankGeo = trackGeo(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 8));
  const plaqueGeo = trackGeo(new THREE.BoxGeometry(1.65, 0.42, 0.12));

  const addHouse = (h: ChiyankiHouseDef) => {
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
        trackGeo(new THREE.BoxGeometry(h.w + 0.5, 0.16, h.d + 0.9)),
        h.x % 2 === 0 ? khaprailMat : tinRoofMat
      );
      slope.position.set(0, h.h + 0.58, 0.08);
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
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.35, 0.32, h.d + 0.65)), rMat);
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
      const yard = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(h.w * 0.86, 1.1)), concreteMat);
      yard.rotation.x = -Math.PI / 2;
      yard.position.set(0, 0.03, h.d * 0.5 + 0.52);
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
  for (const h of CHIYANKI_HOUSES) addHouse(h);

  const addShop = (s: ChiyankiShopDef) => {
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
    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(s.w * 0.92, 0.08, 2.1)), getTarpMat(s.tarpColor));
    awning.position.set(0, 2.95, faceZ + 1.0);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    const board = makeSign(s.nameHindi, s.nameEnglish, s.signBg, s.signFg, '#facc15', Math.min(s.w - 0.5, 8.8), 1.38);
    board.position.set(0, s.h - 0.65, faceZ + 0.14);
    sg.add(body, shutter, awning, board);
    group.add(sg);
    physics.addBox(s.id, s.x, s.z, s.w, s.d, s.h);
  };
  for (const s of CHIYANKI_SHOPS) addShop(s);

  // =========================================================================
  // 8. VILLAGE NPCs, FARMERS, PARK VISITORS, AUTOS, BIKES & TRACTOR
  // =========================================================================
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9c6c4e, roughness: 0.8 }));
  const pantMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 }));
  const shirtCols = [0x2563eb, 0xf8fafc, 0xd97706, 0x0d9488, 0xb91c1c, 0x15803d];
  const npcSpots: [number, number][] = [
    // Villagers & farmers along fields / Panchayat porch
    [274, 376], [288, 378], [336, 338], [332, 344],
    // Shopkeepers / commuters along NH-75 & HPCL
    [356, 268], [386, 270], [364, 286], [250, 288],
    // Students near B.Ed College & Primary School
    [234, 352], [238, 360], [268, 344],
    // Park visitors & hill temple pilgrims
    [326, 386], [344, 380], [352, 374], [394, 362], [406, 357],
  ];
  npcSpots.forEach(([nx, nz], i) => {
    const ny = physics.groundHeightAt(nx, nz);
    const ng = new THREE.Group();
    ng.position.set(nx, ny, nz);
    ng.rotation.y = (i * 1.17) % (Math.PI * 2);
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

  // Agricultural Tractor & Trolley beside Chiyanki paddy fields
  const tractor = new THREE.Group();
  tractor.position.set(290, 0, 366);
  tractor.rotation.y = Math.PI / 2;
  const trBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.0, 2.8)), hpRedMat);
  trBody.position.y = 0.9;
  trBody.castShadow = true;
  const trRearW = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.68, 0.36, 10)), darkMetalMat);
  trRearW.rotation.z = Math.PI / 2;
  trRearW.position.set(-0.88, 0.68, -0.6);
  const trRearR = trRearW.clone();
  trRearR.position.x = 0.88;
  const trolley = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.8, 3.2)), hpBlueMat);
  trolley.position.set(0, 0.88, -3.5);
  tractor.add(trBody, trRearW, trRearR, trolley);
  group.add(tractor);

  // Parked vehicles (White MPV at NH-75 shop, cars at HPCL & Park, green/yellow autos)
  const addParkedCar = (x: number, z: number, ry: number, color: number) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0, z);
    cg.rotation.y = ry;
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.75, 0.78, 3.85)),
      trackMat(new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.44 }))
    );
    body.position.y = 0.62;
    body.castShadow = true;
    const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.64, 2.1)), windowMat);
    cabin.position.set(0, 1.25, -0.1);
    cg.add(body, cabin);
    group.add(cg);
  };
  addParkedCar(350, 267, Math.PI / 2, 0xf1f5f9);
  addParkedCar(399, 270, 0, 0xf8fafc);
  addParkedCar(308, 376, Math.PI / 2, 0x1e3a8a);

  for (const [ax, az] of [[310, 286], [344, 285]] as [number, number][]) {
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
  // 9. ALL 4 MANDATORY BILINGUAL SIGNBOARDS + LANDMARK BOARDS & KM STONES
  // =========================================================================
  const signboards: [number, number, number, string, string, string][] = [
    [292, 269, 0, 'चियांकी / CHIYANKI', 'मेदिनीनगर · पलामू · NH-75', '#065f46'],
    [364, 326, -Math.PI / 2, 'चियांकी पहाड़ / CHIYANKI PAHAD', 'शिव मंदिर · व्यू पॉइंट ↑', '#7c2d12'],
    [312, 372, -Math.PI / 2, 'चियांकी पार्क / CHIYANKI PARK', 'तालाब · उद्यान · पैदल पथ', '#14532d'],
    [332, 324, -Math.PI / 2, 'ग्राम पंचायत चियांकी / GRAM PANCHAYAT CHIYANKI', 'पंचायत सचिवालय · सत्यारी टोला', '#1e3a8a'],
  ];
  for (const [sx, sz, ry, title, sub, bg] of signboards) {
    const sy = physics.groundHeightAt(sx, sz);
    const sg = new THREE.Group();
    sg.position.set(sx, sy, sz);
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

  // NH-75 yellow/white kilometre stones
  const kmBaseGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.72, 0.22));
  const kmCapGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.28, 0.22));
  for (const [kx, kz] of [[276, 285.5], [328, 285.5], [386, 285.5], [434, 285.5]] as [number, number][]) {
    const kg = new THREE.Group();
    kg.position.set(kx, 0, kz);
    const base = new THREE.Mesh(kmBaseGeo, whiteMat);
    base.position.y = 0.36;
    const cap = new THREE.Mesh(kmCapGeo, kmYellowMat);
    cap.position.y = 0.86;
    kg.add(base, cap);
    group.add(kg);
  }

  // =========================================================================
  // 10. INSTANCED MUTED JHARKHAND TREES (Seated flush on groundHeightAt, clear of roads/buildings)
  // =========================================================================
  const treeCoords: [number, number][] = [
    // Chiyanki Pahad forested flanks & ridge scrub
    [368, 344], [368, 378], [382, 346], [382, 386], [396, 338], [396, 388],
    [414, 388], [428, 380], [436, 360], [436, 336], [432, 322], [390, 324],
    [378, 328], [404, 346], [422, 356], [444, 348],
    // Chiyanki Hill Park trees (outside paver paths & pond)
    [354, 368], [354, 386], [336, 366], [320, 386], [344, 366],
    // Village perimeter, Panchayat & NH-75 shade trees
    [258, 342], [286, 348], [338, 350], [244, 304], [338, 296],
    [238, 332], [228, 336], [318, 242], [284, 242], [264, 242],
    [442, 296], [412, 306], [372, 306], [322, 404], [266, 396],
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
    const ty = physics.groundHeightAt(tx, tz);
    const sc = 0.85 + (i % 4) * 0.1;
    const yaw = (i * 1.43) % (Math.PI * 2);
    dummy.position.set(tx, ty + 1.9 * sc, tz);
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
      dummy.position.set(tx + ox * sc, ty + oy * sc, tz + oz * sc);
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
