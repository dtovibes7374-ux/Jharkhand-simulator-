import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import { buildInstancedRoadLamps, type RoadLampPlacement } from '../world/SplineHighwaySystem';
import {
  DUMER_SUMER_PIN,
  ITKHORI_TEMPLE_ZONE,
  KOLHUA_HILL_ZONE,
  KUNDA_PALACE_PIN,
  MALUDAH_WATERFALL_ZONE,
  TAMASIN_WATERFALL_ZONE,
} from './CityData';

export interface ChatraBuildResult {
  group: THREE.Group;
  waterfallSheets: THREE.MeshStandardMaterial[];
  mistGroups: THREE.Group[];
  templeFlag: THREE.Mesh;
  lampGlowMaterials: THREE.MeshBasicMaterial[];
  dispose: () => void;
}

export function buildChatraDistrict(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  sharedLampBulbMat?: THREE.MeshStandardMaterial
): ChatraBuildResult {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const waterfallSheets: THREE.MeshStandardMaterial[] = [];
  const mistGroups: THREE.Group[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const roadMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltMap,
      roughnessMap: textures.asphaltRoughness,
      roughness: 0.86,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const dirtTrailMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b6f4e, roughness: 0.96 }));
  const dividerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 }));
  const yellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.78 }));
  const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c7b77, roughness: 0.94 }));
  const rockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c5b55, roughness: 0.95 }));
  const darkRockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3e423d, roughness: 0.96 }));
  const templeStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe9cfa6, roughness: 0.8 }));
  const templeSaffronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.52 }));
  const templeRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.58 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.82 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.88 }));

  const addRoad = (x1: number, z1: number, x2: number, z2: number, w = 13, useDirt = false) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz) + w * 0.45;
    const angle = Math.atan2(dx, dz);
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(w, len)),
      useDirt ? dirtTrailMat : roadMat
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -angle;
    mesh.position.set((x1 + x2) * 0.5, 0.032, (z1 + z2) * 0.5);
    mesh.receiveShadow = true;
    group.add(mesh);

    if (!useDirt) {
      const steps = Math.max(2, Math.floor(len / 14));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const dash = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.32, 4.8)), yellowMat);
        dash.rotation.x = -Math.PI / 2;
        dash.rotation.z = -angle;
        dash.position.set(x1 + dx * t, 0.055, z1 + dz * t);
        group.add(dash);
      }
    }
  };

  // 1. CONNECTED PALAMU ↔ CHATRA NH HIGHWAY (from east_0 (166, 0) to Chatra Town (440, 0))
  addRoad(166, 0, 440, 0, 16);
  // Concrete median divider along highway
  for (let hx = 188; hx <= 408; hx += 18) {
    const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 0.36, 0.65)), dividerMat);
    curb.position.set(hx, 0.18, 0);
    group.add(curb);
  }
  // Welcome Highway Arch entering Chatra District
  const addArch = (x: number, z: number, title: string, sub: string, rotY = Math.PI / 2, bg = '#14532d') => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const pMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 }));
    for (const sx of [-9, 9]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.32, 7.6, 8)), pMat);
      p.position.set(sx, 3.8, 0);
      g.add(p);
    }
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18.6, 0.45, 0.45)), pMat);
    beam.position.set(0, 7.5, 0);
    const tex = createSignboardTexture(title, sub, bg, '#fef08a', '#f59e0b', maxAnisotropy);
    disposables.push(tex);
    const board = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(13.5, 2.5, 0.3)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }))
    );
    board.position.set(0, 7.2, 0);
    g.add(beam, board);
    group.add(g);
  };

  addArch(268, 0, 'WELCOME TO CHATRA DISTRICT', 'चतरा जिला · इटखोरी · कोलुआ · तमासिन · मालूदाह', Math.PI / 2, '#14532d');
  addArch(205, 0, 'PALAMU – CHATRA HIGHWAY', 'NH CORRIDOR · 3.2 KM TO CHATRA', Math.PI / 2, '#0c4a6e');

  // Kilometer stones along highway
  const kmMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 }));
  const kmTopMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }));
  for (let kx = 210; kx <= 400; kx += 48) {
    const stone = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.6, 1.0, 0.4)), kmMat);
    stone.position.set(kx, 0.5, 10.2);
    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.64, 0.32, 0.44)), kmTopMat);
    cap.position.set(kx, 1.05, 10.2);
    group.add(stone, cap);
  }

  // Highway roadside village cottages
  const brickMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.brickMap, roughness: 0.92 }));
  const tileMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.roofTileMap, roughness: 0.88 }));
  for (const [vx, vz] of [[248, -22], [262, -26], [308, 22], [322, 26], [358, -22]]) {
    const house = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8, 3.6, 6.4)), brickMat);
    house.position.set(vx, 1.8, vz);
    house.castShadow = true;
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(6.2, 2.2, 4)), tileMat);
    roof.position.set(vx, 4.7, vz);
    roof.rotation.y = Math.PI / 4;
    group.add(house, roof);
    physics.addBox(`hw_vil_${vx}_${vz}`, vx, vz, 8, 6.4, 3.6);
  }

  // 2. CHATRA TOWN ROAD GRID
  const cxList = [440, 500, 560];
  const czList = [-65, 0, 65];
  for (const x of cxList) addRoad(x, -65, x, 65, 13);
  for (const z of czList) addRoad(440, z, 560, z, 13);

  // Branch roads to all 4 Chatra tourist spots + expansion pin
  addRoad(560, -65, ITKHORI_TEMPLE_ZONE.x, ITKHORI_TEMPLE_ZONE.z + 18, 11);
  addRoad(390, 0, KOLHUA_HILL_ZONE.x, -92, 10);
  addRoad(560, -60, TAMASIN_WATERFALL_ZONE.x - 16, TAMASIN_WATERFALL_ZONE.z, 10, true);
  addRoad(560, 65, 595, 92, 10);
  addRoad(595, 92, MALUDAH_WATERFALL_ZONE.x - 14, MALUDAH_WATERFALL_ZONE.z - 4, 8.5, true);
  addRoad(325, 0, KUNDA_PALACE_PIN.x, KUNDA_PALACE_PIN.z - 12, 8.5, true);

  // Chatra Town Centre Buildings (distinct multi-storey Indian town look)
  const chatraBuildings: {
    id: string; x: number; z: number; w: number; d: number; h: number;
    style: 'cream' | 'terracotta' | 'ochre' | 'teal' | 'white' | 'khaki';
    title?: string; sub?: string; bg?: string; face?: 'N' | 'S' | 'E' | 'W';
  }[] = [
    { id: 'ch_b1', x: 468, z: -38, w: 20, d: 14, h: 12, style: 'cream', title: 'CHATRA GUEST HOUSE', sub: 'होटल व गेस्ट हाउस', bg: '#115e59', face: 'S' },
    { id: 'ch_b2', x: 528, z: -38, w: 22, d: 14, h: 13.5, style: 'white', title: 'CHATRA HOSPITAL', sub: 'सदर अस्पताल चतरा', bg: '#991b1b', face: 'S' },
    { id: 'ch_b3', x: 468, z: 32, w: 22, d: 14, h: 11, style: 'terracotta', title: 'CHATRA MARKET', sub: 'चतरा मुख्य बाजार', bg: '#1e3a8a', face: 'N' },
    { id: 'ch_b4', x: 530, z: 32, w: 20, d: 14, h: 10.5, style: 'khaki', title: 'POLICE STATION', sub: 'चतरा थाना', bg: '#1e293b', face: 'N' },
    { id: 'ch_b5', x: 472, z: 88, w: 22, d: 12, h: 13, style: 'ochre' },
    { id: 'ch_b6', x: 535, z: 82, w: 22, d: 10, h: 7.5, style: 'teal', title: 'CHATRA BUS STAND', sub: 'चतरा बस स्टैंड', bg: '#0c4a6e', face: 'N' },
    { id: 'ch_b7', x: 470, z: -90, w: 18, d: 12, h: 12, style: 'cream' },
    { id: 'ch_b8', x: 528, z: -90, w: 18, d: 12, h: 11, style: 'terracotta' },
  ];

  for (const b of chatraBuildings) {
    const tex = textures.facades[b.style];
    const fMat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(b.w, b.h, b.d)),
      [fMat, fMat, roofMat, roofMat, fMat, fMat]
    );
    mesh.position.set(b.x, b.h * 0.5, b.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    if (b.title) {
      const sTex = createSignboardTexture(b.title, b.sub || '', b.bg || '#1e293b', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(sTex);
      const sMesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(Math.min(b.w * 0.85, 11), 2.3, 0.25)),
        trackMat(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.45 }))
      );
      sMesh.position.set(b.x, Math.min(5.2, b.h - 1.5), b.z + (b.face === 'N' ? -b.d * 0.5 - 0.18 : b.d * 0.5 + 0.18));
      if (b.face === 'N') sMesh.rotation.y = Math.PI;
      group.add(sMesh);
    }
    physics.addBox(b.id, b.x, b.z, b.w, b.d, b.h);
  }

  // Chatra Central Chowk Clock/Roundabout
  const cIsland = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.4, 3.8, 0.45, 18)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88 }))
  );
  cIsland.position.set(500, 0.22, 0);
  const cPillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.9, 1.3, 3.8, 8)), templeStoneMat);
  cPillar.position.set(500, 2.2, 0);
  const cTop = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.85)), goldMat);
  cTop.position.set(500, 4.7, 0);
  group.add(cIsland, cPillar, cTop);
  physics.addBox('chatra_island', 500, 0, 5.2, 5.2, 4.5);

  // 3. A. MAA BHADRAKALI TEMPLE, ITKHORI (560, -165)
  const buildTemple = (tx: number, tz: number, ty: number, title: string, hindi: string, scale = 1) => {
    const tg = new THREE.Group();
    tg.position.set(tx, ty, tz);
    tg.scale.setScalar(scale);

    // Courtyard paved plinth
    const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 0.35, 32)), templeStoneMat);
    court.position.y = 0.15;
    court.receiveShadow = true;
    tg.add(court);

    // Torana Entrance Gate
    for (const sx of [-4.5, 4.5]) {
      const gp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 6.2, 1.1)), templeSaffronMat);
      gp.position.set(sx, 3.1, 13.5);
      tg.add(gp);
    }
    const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.4, 1.4, 1.5)), templeRedMat);
    lintel.position.set(0, 6.6, 13.5);
    const gateTex = createSignboardTexture(title, hindi, '#7c2d12', '#fef08a', '#fbbf24', maxAnisotropy);
    disposables.push(gateTex);
    const gateSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.6, 2.0, 0.25)),
      trackMat(new THREE.MeshStandardMaterial({ map: gateTex, roughness: 0.4 }))
    );
    gateSign.position.set(0, 6.6, 14.35);
    tg.add(lintel, gateSign);

    // Main Mandapa & Garbhagriha
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14, 1.1, 14)), templeStoneMat);
    base.position.set(0, 0.85, -3);
    const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 5.5, 11)), templeStoneMat);
    hall.position.set(0, 4.0, -3);
    hall.castShadow = true;
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 3.8, 0.4)), woodMat);
    door.position.set(0, 3.1, 2.55);
    tg.add(base, hall, door);

    // Tiered Shikhara Spire
    const tiers = [
      { w: 9.2, h: 2.2, y: 7.7 },
      { w: 7.0, h: 2.4, y: 9.8 },
      { w: 4.8, h: 2.5, y: 12.1 },
      { w: 2.6, h: 2.4, y: 14.4 },
    ];
    for (const tr of tiers) {
      const tMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(tr.w, tr.h, tr.w)), templeSaffronMat);
      tMesh.position.set(0, tr.y, -3);
      tMesh.castShadow = true;
      tg.add(tMesh);
    }
    const kalash = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.1, 2.6, 12)), goldMat);
    kalash.position.set(0, 16.8, -3);
    tg.add(kalash);

    // Sacred Saffron Flag
    const fPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 6)), goldMat);
    fPole.position.set(0, 18.8, -3);
    const flag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 1.1, 0.08)), templeRedMat);
    flag.position.set(1.2, 20.2, -3);
    tg.add(fPole, flag);

    // Perimeter low balustrade
    for (const [bx, bz, bw, bd] of [[0, -15.5, 36, 0.7], [-17.6, 0, 0.7, 32], [17.6, 0, 0.7, 32]]) {
      const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bw, 1.3, bd)), templeStoneMat);
      wall.position.set(bx, 0.65, bz);
      tg.add(wall);
    }

    group.add(tg);
    physics.addBox(`temple_${tx}_${tz}`, tx, tz - 3 * scale, 11 * scale, 11 * scale, 12);
    return flag;
  };

  const templeFlag = buildTemple(
    ITKHORI_TEMPLE_ZONE.x,
    ITKHORI_TEMPLE_ZONE.z,
    0,
    'MAA BHADRAKALI TEMPLE',
    'माँ भद्रकाली मंदिर · इटखोरी',
    1.0
  );
  // Sacred pond beside Itkhori temple
  const itPond = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(14, 24)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.waterMap, color: 0x0e7490, roughness: 0.14, metalness: 0.35 }))
  );
  itPond.rotation.x = -Math.PI / 2;
  itPond.position.set(ITKHORI_TEMPLE_ZONE.x - 32, 0.06, ITKHORI_TEMPLE_ZONE.z);
  group.add(itPond);

  // 4. B. MAA KAULESHWARI TEMPLE, KOLHUA HILL (390, -175) — real climbable hill geometry!
  const hillGeo = trackGeo(new THREE.PlaneGeometry(164, 164, 34, 34));
  hillGeo.rotateX(-Math.PI / 2);
  const posAttr = hillGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const lx = posAttr.getX(i);
    const lz = posAttr.getZ(i);
    const h = physics.groundHeightAt(KOLHUA_HILL_ZONE.x + lx, KOLHUA_HILL_ZONE.z + lz);
    posAttr.setY(i, h);
  }
  hillGeo.computeVertexNormals();
  const hillMesh = new THREE.Mesh(
    hillGeo,
    trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: 0x4b6e35, roughness: 0.96 }))
  );
  hillMesh.position.set(KOLHUA_HILL_ZONE.x, -0.02, KOLHUA_HILL_ZONE.z);
  hillMesh.receiveShadow = true;
  group.add(hillMesh);

  // Stepped stone path rising up the south slope of Kolhua Hill
  for (let zOff = 74; zOff >= 18; zOff -= 4) {
    const wx = KOLHUA_HILL_ZONE.x;
    const wz = KOLHUA_HILL_ZONE.z + zOff;
    const wy = physics.groundHeightAt(wx, wz);
    const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.2, 0.4, 4.4)), dirtTrailMat);
    slab.position.set(wx, wy + 0.06, wz);
    slab.receiveShadow = true;
    group.add(slab);
  }

  buildTemple(
    KOLHUA_HILL_ZONE.x,
    KOLHUA_HILL_ZONE.z,
    18,
    'MAA KAULESHWARI TEMPLE',
    'माँ कौलेश्वरी मंदिर · कोलुआ पहाड़',
    0.82
  );

  // 5. C & D. TAMASIN & MALUDAH WATERFALLS are built via the shared UltraWaterfallSystem
  //    (prevents duplicate cliffs, plunge pools, colliders, and signboards).

  // 6. Future Expansion Signboards (Dumer Sumer & Kunda Palace Ruins)
  const addExpansionPin = (px: number, pz: number, title: string, sub: string) => {
    const tex = createSignboardTexture(title, sub, '#1e293b', '#f8fafc', '#94a3b8', maxAnisotropy);
    disposables.push(tex);
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 4.2, 8)), rockMat);
    post.position.set(px, 2.1, pz);
    const board = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.2, 2.1, 0.25)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }))
    );
    board.position.set(px, 4.2, pz);
    group.add(post, board);
  };
  addExpansionPin(DUMER_SUMER_PIN.x, DUMER_SUMER_PIN.z, 'DUMER SUMER WATERFALL', 'FUTURE EXPANSION ZONE');
  addExpansionPin(KUNDA_PALACE_PIN.x, KUNDA_PALACE_PIN.z, 'KUNDA PALACE RUINS', 'FUTURE EXPANSION ZONE');

  // 7. Dense Instanced Chatra Sal Forest & Highway Trees
  const forestSpots: [number, number][] = [];
  for (let i = 0; i < 160; i++) {
    const rx = 210 + ((i * 73) % 520);
    const rz = -235 + ((i * 131) % 470);
    if (Math.abs(rz) < 20 && rx < 440) continue; // keep highway clear
    if (rx > 345 && rx < 695 && rz > -160 && rz < 185) continue; // keep expanded Chatra town, colony, stadium, parks & station clear
    if (Math.hypot(rx - ITKHORI_TEMPLE_ZONE.x, rz - ITKHORI_TEMPLE_ZONE.z) < 38) continue;
    if (Math.hypot(rx - KOLHUA_HILL_ZONE.x, rz - KOLHUA_HILL_ZONE.z) < 34) continue;
    if (Math.hypot(rx - TAMASIN_WATERFALL_ZONE.x, rz - TAMASIN_WATERFALL_ZONE.z) < 30) continue;
    if (Math.hypot(rx - MALUDAH_WATERFALL_ZONE.x, rz - MALUDAH_WATERFALL_ZONE.z) < 30) continue;
    if (Math.hypot(rx - KUNDA_PALACE_PIN.x, rz - KUNDA_PALACE_PIN.z) < 26) continue;
    if (Math.hypot(rx - 480, rz - -295) < 26) continue; // keep Kanhachatti & Lakshmanpur Dam clear
    if (Math.hypot(rx - 320, rz - -245) < 26) continue; // keep Hunterganj clear
    if (Math.hypot(rx - 290, rz - -120) < 24) continue; // keep Pratappur clear
    if (Math.hypot(rx - 500, rz - 225) < 24) continue; // keep Tandwa clear
    if (Math.hypot(rx - 440, rz - 225) < 24) continue; // keep Lawalong clear
    forestSpots.push([rx, rz]);
  }
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.38, 4.4, 7));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x563f2b, roughness: 0.96 }));
  const canopyGeo = trackGeo(new THREE.DodecahedronGeometry(2.8, 1));
  const canopyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
  const instT = new THREE.InstancedMesh(trunkGeo, trunkMat, forestSpots.length);
  const instC = new THREE.InstancedMesh(canopyGeo, canopyMat, forestSpots.length);
  const dummy = new THREE.Object3D();
  const greens = [new THREE.Color(0x2d5a27), new THREE.Color(0x3f6f31), new THREE.Color(0x224a20), new THREE.Color(0x4f7c38)];
  forestSpots.forEach(([fx, fz], i) => {
    const fy = physics.groundHeightAt(fx, fz);
    const sc = 0.85 + ((i * 29) % 45) / 100;
    dummy.position.set(fx, fy + 2.2 * sc, fz);
    dummy.scale.set(sc, sc, sc);
    dummy.rotation.set(0, (i * 1.4) % (Math.PI * 2), 0);
    dummy.updateMatrix();
    instT.setMatrixAt(i, dummy.matrix);
    physics.addCircle(`chatra_tree_${i}`, fx, fz, 0.46 * sc, 4.8 * sc);
    dummy.position.set(fx, fy + 5.2 * sc, fz);
    dummy.scale.set(sc * 1.2, sc * 0.9, sc * 1.15);
    dummy.updateMatrix();
    instC.setMatrixAt(i, dummy.matrix);
    instC.setColorAt(i, greens[i % greens.length]);
  });
  instT.computeBoundingSphere();
  instC.computeBoundingSphere();
  group.add(instT, instC);

  // Evenly spaced InstancedMesh street lamps along Palamu–Chatra NH & Chatra Town roads
  const chatraLamps: RoadLampPlacement[] = [];
  for (let x = 186; x <= 426; x += 28) {
    chatraLamps.push({ x, y: physics.groundHeightAt(x, 9.2), z: 9.2, yaw: Math.PI });
    chatraLamps.push({ x, y: physics.groundHeightAt(x, -9.2), z: -9.2, yaw: 0 });
  }
  for (const x of cxList) {
    for (let z = -56; z <= 56; z += 28) {
      if (Math.abs(z) < 10) continue;
      chatraLamps.push({ x: x + 7.6, y: physics.groundHeightAt(x + 7.6, z), z, yaw: -Math.PI * 0.5 });
    }
  }
  for (const z of czList) {
    for (let x = 456; x <= 548; x += 28) {
      if (Math.abs(x - 500) < 10) continue;
      chatraLamps.push({ x, y: physics.groundHeightAt(x, z + 7.6), z: z + 7.6, yaw: Math.PI });
    }
  }
  const lampBulbMat =
    sharedLampBulbMat ??
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffc66d, emissiveIntensity: 0.0 }));
  const lampGlowMat = buildInstancedRoadLamps(group, chatraLamps, lampBulbMat, disposables);

  return {
    group,
    waterfallSheets,
    mistGroups,
    templeFlag,
    lampGlowMaterials: [lampGlowMat],
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
