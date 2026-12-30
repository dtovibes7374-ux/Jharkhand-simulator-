import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import {
  buildInstancedRoadLamps,
  buildMountainTunnel,
  buildSplineHighway,
  type RoadLampPlacement,
} from './SplineHighwaySystem';
import {
  BAIDYANATH_DHAM_ZONE,
  DASSAM_FALLS_ZONE,
  DEORI_MANDIR_ZONE,
  DIMNA_LAKE_ZONE,
  HAZARIBAGH_HILL_ZONE,
  HAZARIBAGH_LAKE_ZONE,
  HUNDRU_FALLS_ZONE,
  JAGANNATH_TEMPLE_ZONE,
  JONHA_FALLS_ZONE,
  JUBILEE_PARK_ZONE,
  LODH_FALLS_ZONE,
  MASSANJORE_DAM_ZONE,
  NAKSHATRA_VAN_ZONE,
  PARASNATH_HILL_ZONE,
  PATRATU_DAM_ZONE,
  PATRATU_VALLEY_ZONE,
  ROCK_GARDEN_ZONE,
  TATA_ZOO_ZONE,
} from '../city/CityData';

export interface RegionChunk {
  id: string;
  cx: number;
  cz: number;
  radius: number;
  group: THREE.Group;
}

export interface JharkhandWorldResult {
  group: THREE.Group;
  chunks: RegionChunk[];
  waterfallSheets: THREE.MeshStandardMaterial[];
  mistGroups: THREE.Group[];
  templeFlags: THREE.Mesh[];
  asphaltMaterials: THREE.MeshStandardMaterial[];
  waterMaterials: THREE.MeshStandardMaterial[];
  lampGlowMaterials: THREE.MeshBasicMaterial[];
  dispose: () => void;
}

export function buildJharkhandWorld(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  sharedLampBulbMat?: THREE.MeshStandardMaterial
): JharkhandWorldResult {
  const group = new THREE.Group();
  const chunks: RegionChunk[] = [];
  const waterfallSheets: THREE.MeshStandardMaterial[] = [];
  const mistGroups: THREE.Group[] = [];
  const templeFlags: THREE.Mesh[] = [];
  const asphaltMaterials: THREE.MeshStandardMaterial[] = [];
  const waterMaterials: THREE.MeshStandardMaterial[] = [];
  const disposables: { dispose: () => void }[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const makeChunk = (id: string, cx: number, cz: number, radius = 480): THREE.Group => {
    const g = new THREE.Group();
    group.add(g);
    chunks.push({ id, cx, cz, radius, group: g });
    return g;
  };

  // Shared PBR materials
  const roadMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltMap,
      roughnessMap: textures.asphaltRoughness,
      roughness: 0.86,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  asphaltMaterials.push(roadMat);

  const dirtMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b6845, roughness: 0.96 }));
  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbcb8ae, roughness: 0.9 }));
  const darkRockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2d26, roughness: 0.96 }));
  const rockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x624b3a, roughness: 0.94 }));
  const sandstoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc99c72, roughness: 0.84 }));
  const whiteShikharaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.72 }));
  const ochreMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6be8a, roughness: 0.8 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.82 }));
  const redClothMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.58, side: THREE.DoubleSide }));
  const tealMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5a4, roughness: 0.62 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.9 }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.42, metalness: 0.72 }));
  const yellowLineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.75 }));
  const whiteLineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 }));

  const makeWaterMat = (colorHex: number) => {
    const tex = textures.waterMap.clone();
    tex.needsUpdate = true;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    disposables.push(tex);
    const m = trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        color: colorHex,
        roughness: 0.14,
        metalness: 0.38,
        transparent: true,
        opacity: 0.88,
      })
    );
    waterMaterials.push(m);
    return m;
  };

  // Terrain-conforming highway/mountain road builder with markings & optional curbs/guardrails
  const addTerrainRoad = (
    target: THREE.Group,
    pts: [number, number][],
    width = 14,
    opts?: { dirt?: boolean; curbs?: boolean; divider?: boolean; guardrails?: boolean }
  ) => {
    const mat = opts?.dirt ? dirtMat : roadMat;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i];
      const [x2, z2] = pts[i + 1];
      const dist = Math.hypot(x2 - x1, z2 - z1);
      const segs = Math.max(2, Math.ceil(dist / 12));
      for (let s = 0; s < segs; s++) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const ax = x1 + (x2 - x1) * t0;
        const az = z1 + (z2 - z1) * t0;
        const bx = x1 + (x2 - x1) * t1;
        const bz = z1 + (z2 - z1) * t1;
        const ay = physics.groundHeightAt(ax, az);
        const by = physics.groundHeightAt(bx, bz);
        const mx = (ax + bx) * 0.5;
        const mz = (az + bz) * 0.5;
        const my = (ay + by) * 0.5 + 0.16;
        const dx = bx - ax;
        const dz = bz - az;
        const dy = by - ay;
        const lenH = Math.hypot(dx, dz);
        const len3 = Math.hypot(lenH, dy) + 1.2;
        const yaw = Math.atan2(dx, dz);
        const pitch = -Math.atan2(dy, lenH);

        const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, 0.24, len3)), mat);
        slab.position.set(mx, my - 0.1, mz);
        slab.rotation.order = 'YXZ';
        slab.rotation.y = yaw;
        slab.rotation.x = pitch;
        slab.receiveShadow = true;
        target.add(slab);

        if (!opts?.dirt) {
          // Center yellow dashed marking
          const dash = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.32, Math.min(5.2, len3 * 0.52))), yellowLineMat);
          dash.position.set(mx, my + 0.045, mz);
          dash.rotation.order = 'YXZ';
          dash.rotation.y = yaw;
          dash.rotation.x = -Math.PI / 2 + pitch;
          target.add(dash);
        }

        if (opts?.curbs || opts?.guardrails) {
          for (const side of [-1, 1]) {
            const curbMat = s % 2 === 0 ? whiteLineMat : darkMetalMat;
            const ox = Math.cos(yaw) * side * (width * 0.5 + 0.35);
            const oz = -Math.sin(yaw) * side * (width * 0.5 + 0.35);
            const curb = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(0.55, opts?.guardrails ? 0.85 : 0.4, len3)),
              curbMat
            );
            curb.position.set(mx + ox, my + (opts?.guardrails ? 0.32 : 0.12), mz + oz);
            curb.rotation.order = 'YXZ';
            curb.rotation.y = yaw;
            curb.rotation.x = pitch;
            target.add(curb);
          }
        }
      }
    }
  };

  // Highway Direction Gantry Signboard
  const addHighwayGantry = (target: THREE.Group, x: number, z: number, title: string, sub: string, rotY = 0, bg = '#15803d', width = 16.5) => {
    const y = physics.groundHeightAt(x, z);
    const gg = new THREE.Group();
    gg.position.set(x, y, z);
    gg.rotation.y = rotY;
    for (const sx of [-width * 0.5, width * 0.5]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.32, 7.6, 8)), darkMetalMat);
      p.position.set(sx, 3.8, 0);
      gg.add(p);
    }
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width + 0.8, 0.4, 0.4)), darkMetalMat);
    beam.position.set(0, 7.4, 0);
    const tex = createSignboardTexture(title, sub, bg, '#fef3c7', '#f59e0b', maxAnisotropy);
    disposables.push(tex);
    const board = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(Math.min(width - 2.2, 13.5), 2.5, 0.28)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }))
    );
    board.position.set(0, 7.1, 0);
    gg.add(beam, board);
    target.add(gg);
  };

  // Continuous elevated terrain mesh generator with slope-aware vertex colors
  const addElevationMesh = (target: THREE.Group, cx: number, cz: number, sizeX: number, sizeZ: number, segX = 36, segZ = 36, highHex = 0x5c803b, lowHex = 0x456b31) => {
    const geo = trackGeo(new THREE.PlaneGeometry(sizeX, sizeZ, segX, segZ));
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const cols = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color(lowHex);
    const cHigh = new THREE.Color(highHex);
    const cRock = new THREE.Color(0x634d3d);
    const cTmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const wx = cx + pos.getX(i);
      const wz = cz + pos.getZ(i);
      const h = physics.groundHeightAt(wx, wz);
      pos.setY(i, h);
      const slope = Math.hypot(physics.groundHeightAt(wx + 3, wz) - h, physics.groundHeightAt(wx, wz + 3) - h) * 0.35;
      cTmp.copy(cLow).lerp(cHigh, Math.min(1, h / 32));
      if (slope > 0.22) cTmp.lerp(cRock, Math.min(0.88, (slope - 0.22) * 2.1));
      cols[i * 3] = cTmp.r;
      cols[i * 3 + 1] = cTmp.g;
      cols[i * 3 + 2] = cTmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(
      geo,
      trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, vertexColors: true, roughness: 0.96 }))
    );
    mesh.position.set(cx, -0.02, cz);
    mesh.receiveShadow = true;
    target.add(mesh);
  };

  // Concrete Highway River Bridge helper with real support piers/pillars descending into water!
  const addRiverBridge = (target: THREE.Group, x: number, z: number, length = 72, width = 16, rotY = 0, riverColor = 0x1e6070) => {
    const bg = new THREE.Group();
    bg.position.set(x, 0, z);
    bg.rotation.y = rotY;
    // Sparkling river strip underneath
    const river = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(length * 0.92, 140)), makeWaterMat(riverColor));
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -0.15, 0);
    bg.add(river);
    // Stone bank embankments flanking the river
    for (const sx of [-length * 0.48, length * 0.48]) {
      const bank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.5, 1.4, width + 16)), concreteMat);
      bank.position.set(sx, 0.1, 0);
      bank.receiveShadow = true;
      bg.add(bank);
    }
    // Reinforced concrete piers/pillars descending down into the water bed
    const pierGeo = trackGeo(new THREE.CylinderGeometry(1.05, 1.3, 4.4, 10));
    const pierCapGeo = trackGeo(new THREE.BoxGeometry(2.6, 0.7, width + 0.6));
    const pierXs = [-length * 0.3, 0, length * 0.3];
    for (const px of pierXs) {
      const cap = new THREE.Mesh(pierCapGeo, concreteMat);
      cap.position.set(px, 0.1, 0);
      bg.add(cap);
      for (const pz of [-width * 0.36, 0, width * 0.36]) {
        const pier = new THREE.Mesh(pierGeo, concreteMat);
        pier.position.set(px, -1.9, pz);
        pier.castShadow = true;
        bg.add(pier);
      }
    }
    // Elevated bridge deck + side parapets
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(length, 1.0, width)), roadMat);
    deck.position.set(0, 0.55, 0);
    deck.receiveShadow = true;
    bg.add(deck);
    for (const sz of [-width * 0.5 + 0.4, width * 0.5 - 0.4]) {
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(length, 1.35, 0.55)), concreteMat);
      rail.position.set(0, 1.45, sz);
      rail.castShadow = true;
      bg.add(rail);
    }
    target.add(bg);
    physics.addFloor(`bridge_deck_${x}_${z}`, x, z, rotY === 0 ? length : width, rotY === 0 ? width : length, 1.05, 4.0);
  };

  // Paved roundabout chowk connecting intersecting highways cleanly
  const addJunctionChowk = (target: THREE.Group, x: number, z: number, radius: number, name: string, hindi: string) => {
    const gy = physics.groundHeightAt(x, z);
    const cg = new THREE.Group();
    cg.position.set(x, gy, z);
    const apron = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius, radius + 1.5, 0.32, 28)), roadMat);
    apron.position.y = 0.06;
    apron.receiveShadow = true;
    cg.add(apron);
    const curb = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(radius * 0.34, 0.32, 8, 24)), concreteMat);
    curb.rotation.x = Math.PI / 2;
    curb.position.y = 0.25;
    cg.add(curb);
    const island = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius * 0.32, radius * 0.34, 0.45, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.92 }))
    );
    island.position.y = 0.24;
    cg.add(island);
    const sTex = createSignboardTexture(name, hindi, '#0f172a', '#fde047', '#f59e0b', maxAnisotropy);
    disposables.push(sTex);
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 4.6, 8)), concreteMat);
    pole.position.y = 2.3;
    const plaque = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 1.5, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.4 }))
    );
    plaque.position.y = 4.5;
    cg.add(pole, plaque);
    target.add(cg);
    physics.addCircle(`chowk_island_${x}_${z}`, x, z, radius * 0.33, 4.0);
  };

  // Stone-rimmed dry embankment lake builder so water never looks flat/flooded onto terrain
  const addEmbankedLake = (target: THREE.Group, x: number, z: number, radius: number, waterHex: number) => {
    const lake = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(radius, 36)), makeWaterMat(waterHex));
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(x, 0.14, z);
    target.add(lake);
    // Raised stone embankment curb & dry promenade ring
    const curb = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(radius + 0.6, 1.35, 8, 40)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.94 }))
    );
    curb.rotation.x = Math.PI / 2;
    curb.position.set(x, 0.32, z);
    curb.receiveShadow = true;
    target.add(curb);
  };

  // Real Hydroelectric Concrete Arch/Spillway Dam (replaces plain white box walls!)
  const buildHydroDam = (
    target: THREE.Group,
    id: string,
    x: number,
    z: number,
    span: number,
    height: number,
    title: string,
    hindiTitle: string
  ) => {
    const dg = new THREE.Group();
    dg.position.set(x, 0, z);
    const damBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b929b, roughness: 0.88, metalness: 0.08 }));
    const damDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.92, metalness: 0.15 }));
    const gateMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.55, metalness: 0.65 }));
    const spillCanvas = document.createElement('canvas');
    spillCanvas.width = 64;
    spillCanvas.height = 128;
    const sctx = spillCanvas.getContext('2d');
    if (sctx) {
      const grad = sctx.createLinearGradient(0, 0, 64, 0);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.5, '#e0f2fe');
      grad.addColorStop(1, '#38bdf8');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 64, 128);
      for (let s = 0; s < 18; s++) {
        sctx.fillStyle = s % 2 === 0 ? 'rgba(255,255,255,0.72)' : 'rgba(186,230,253,0.45)';
        sctx.fillRect((s * 11) % 60, (s * 29) % 100, 3 + (s % 4), 24 + (s % 20));
      }
    }
    const spillTex = new THREE.CanvasTexture(spillCanvas);
    spillTex.wrapS = THREE.RepeatWrapping;
    spillTex.wrapT = THREE.RepeatWrapping;
    spillTex.repeat.set(1, 2);
    disposables.push(spillTex);

    const spillWaterMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: spillTex,
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.28,
        transparent: true,
        opacity: 0.88,
        roughness: 0.16,
      })
    );
    waterfallSheets.push(spillWaterMat);
    const foamMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.55, depthWrite: false }));

    // Tapered sloped dam body + earthen embankment wings tucked cleanly into hills
    const mainWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(span, height, 11)), damBodyMat);
    mainWall.position.set(0, height * 0.48, 0);
    mainWall.castShadow = true;
    mainWall.receiveShadow = true;
    dg.add(mainWall);

    // Downstream sloped spillway apron + vertical buttress piers (top toward crest, bottom out toward plunge basin)
    const apron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(span * 0.72, height * 1.15, 7.5)), damDarkMat);
    apron.position.set(0, height * 0.42, 6.2);
    apron.rotation.x = -0.46;
    apron.receiveShadow = true;
    dg.add(apron);

    const numGates = 5;
    const gateSpan = (span * 0.64) / numGates;
    for (let i = 0; i <= numGates; i++) {
      const gx = -span * 0.32 + i * gateSpan;
      const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, height + 2.8, 13.5)), damDarkMat);
      pier.position.set(gx, height * 0.52, 2.2);
      pier.castShadow = true;
      dg.add(pier);

      if (i < numGates) {
        const cx = gx + gateSpan * 0.5;
        // Recessed sluice gate + winch housing on crest
        const gate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(gateSpan - 2.6, height * 0.42, 0.9)), gateMat);
        gate.position.set(cx, height * 0.72, 5.2);
        dg.add(gate);
        // Animated foaming spillway waterfall sheet pouring into plunge basin!
        const chute = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(gateSpan - 3.0, height * 1.24)), spillWaterMat);
        chute.position.set(cx, height * 0.42, 10.1);
        chute.rotation.x = -0.46;
        dg.add(chute);
        // Plunge mist puff at base
        const mist = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(gateSpan * 0.48, 8, 6)), foamMat);
        mist.scale.set(1.2, 0.42, 0.9);
        mist.position.set(cx, 0.9, 13.6);
        dg.add(mist);
      }
    }

    // Lower plunge river basin catching the falling spillway water
    const basin = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(span * 0.78, 34)), makeWaterMat(0x0c5b75));
    basin.rotation.x = -Math.PI / 2;
    basin.position.set(0, 0.16, 26);
    dg.add(basin);

    // Drivable crest roadway deck + side safety railings
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(span + 2, 0.8, 12.5)), roadMat);
    deck.position.set(0, height + 0.1, 0);
    deck.receiveShadow = true;
    dg.add(deck);
    for (const sz of [-6.0, 6.0]) {
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(span + 2, 1.15, 0.45)), concreteMat);
      rail.position.set(0, height + 0.9, sz);
      dg.add(rail);
    }

    // Twin-post highway gantry signboard above dam crest
    const dTex = createSignboardTexture(title, hindiTitle, '#0c4a6e', '#fef08a', '#38bdf8', maxAnisotropy);
    disposables.push(dTex);
    for (const sx of [-4.6, 4.6]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 4.8, 8)), gateMat);
      p.position.set(sx, height + 2.5, -5.6);
      dg.add(p);
    }
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.5, 2.3, 0.28)),
      trackMat(new THREE.MeshStandardMaterial({ map: dTex, roughness: 0.4 }))
    );
    signBoard.position.set(0, height + 4.4, -5.6);
    dg.add(signBoard);

    target.add(dg);
    // Solid collider on dam body below crest, leaving spillway water visible & walkable crest floor
    physics.addBox(`dam_${id}_body`, x, z, span, 11.2, height);
    physics.addFloor(`dam_${id}_crest`, x, z, span + 2, 12.5, height + 0.5, 2.0);
  };

  // Lodh, Hundru, Jonha, and Dassam Falls are built via the shared UltraWaterfallSystem
  // (prevents duplicate cliffs, plunge pools, colliders, and signboards).

  // Multi-Species Instanced Forest Ecosystem (Sal/Teak, Palash flame-of-forest, Banyan, Bamboo, Shrubs, Fallen Logs!)
  const salTrunks: THREE.Matrix4[] = [];
  const salCrowns: THREE.Matrix4[] = [];
  const palashCrowns: THREE.Matrix4[] = [];
  const banyanCrowns: THREE.Matrix4[] = [];
  const bambooMatrices: THREE.Matrix4[] = [];
  const logMatrices: THREE.Matrix4[] = [];
  const _d = new THREE.Object3D();

  const trekClearCorridors: { cx: number; zMin: number; zMax: number; halfW: number; sway: number }[] = [
    { cx: PARASNATH_HILL_ZONE.x, zMin: PARASNATH_HILL_ZONE.z + 18, zMax: PARASNATH_HILL_ZONE.z + 206, halfW: 9, sway: 12 },
    { cx: HAZARIBAGH_HILL_ZONE.x, zMin: HAZARIBAGH_HILL_ZONE.z + 18, zMax: HAZARIBAGH_HILL_ZONE.z + 144, halfW: 8, sway: 9 },
    { cx: JAGANNATH_TEMPLE_ZONE.x, zMin: JAGANNATH_TEMPLE_ZONE.z + 18, zMax: JAGANNATH_TEMPLE_ZONE.z + 72, halfW: 8, sway: 3 },
    { cx: 940, zMin: 292, zMax: 410, halfW: 8, sway: 8 },
  ];

  const isOnTrekPath = (x: number, z: number) =>
    trekClearCorridors.some((tr) => z >= tr.zMin && z <= tr.zMax && Math.abs(x - tr.cx) < tr.halfW + tr.sway);

  // Instanced trekking trail slabs + handrail posts (keeps draw calls low for 30+ FPS mobile!)
  const trekSlabMats: THREE.Matrix4[] = [];
  const trekPostMats: THREE.Matrix4[] = [];
  const buildMountainTrekPath = (
    target: THREE.Group,
    id: string,
    baseX: number,
    zStart: number,
    zEnd: number,
    width: number,
    swayAmp: number,
    title: string,
    hindiTitle: string
  ) => {
    const dir = zEnd > zStart ? 1 : -1;
    const len = Math.abs(zEnd - zStart);
    const stepSize = 3.6;
    const count = Math.max(4, Math.floor(len / stepSize));
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const m = new THREE.Matrix4();

    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const wz = zStart + dir * t * len;
      const wx = baseX + Math.sin(t * Math.PI * 2.0) * swayAmp * Math.sin(t * Math.PI);
      const wy = physics.groundHeightAt(wx, wz);

      // Compute yaw along trail
      const tNext = Math.min(1, t + 1 / count);
      const wz2 = zStart + dir * tNext * len;
      const wx2 = baseX + Math.sin(tNext * Math.PI * 2.0) * swayAmp * Math.sin(tNext * Math.PI);
      const yaw = Math.atan2(wx2 - wx, wz2 - wz);
      const dy = physics.groundHeightAt(wx2, wz2) - wy;
      const dHoriz = Math.max(0.5, Math.hypot(wx2 - wx, wz2 - wz));
      const pitch = -Math.atan2(dy, dHoriz) * 0.85;

      q.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
      p.set(wx, wy + 0.08, wz);
      s.set(width, 0.36, stepSize + 0.8);
      m.compose(p, q, s);
      trekSlabMats.push(m.clone());

      // Wooden safety railing posts every ~7m
      if (i % 2 === 0 && i > 0 && i < count) {
        const perpX = Math.cos(yaw);
        const perpZ = -Math.sin(yaw);
        for (const side of [-1, 1]) {
          const px = wx + perpX * side * (width * 0.52);
          const pz = wz + perpZ * side * (width * 0.52);
          const py = physics.groundHeightAt(px, pz);
          p.set(px, py + 0.65, pz);
          q.setFromEuler(new THREE.Euler(0, 0, 0));
          s.set(0.18, 1.35, 0.18);
          m.compose(p, q, s);
          trekPostMats.push(m.clone());
        }
      }
    }

    // Trailhead signboard at bottom of hill
    const startY = physics.groundHeightAt(baseX, zStart);
    const signTex = createSignboardTexture(title, hindiTitle, '#1e3a2f', '#fef08a', '#fbbf24', maxAnisotropy);
    disposables.push(signTex);
    const signPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 3.6, 6)), concreteMat);
    signPost.position.set(baseX + width * 0.68, startY + 1.8, zStart);
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.8, 1.35, 0.18)),
      trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }))
    );
    signBoard.position.set(baseX + width * 0.68, startY + 3.25, zStart);
    target.add(signPost, signBoard);
    physics.addCircle(`trek_sign_${id}`, baseX + width * 0.68, zStart, 0.35, 4.0);
  };

  let jhTreeColliderIdx = 0;
  const queueDiverseTree = (x: number, z: number, scale = 1.0, seed = 0) => {
    if (isOnTrekPath(x, z)) return;
    const y = physics.groundHeightAt(x, z);
    const kind = seed % 10;
    if (kind === 8) {
      // Bamboo culm cluster
      for (let b = 0; b < 3; b++) {
        _d.position.set(x + Math.cos(b * 2.1) * 0.6, y + 4.4 * scale, z + Math.sin(b * 2.1) * 0.6);
        _d.rotation.set(0.06 * (b - 1), b * 1.4, 0.05);
        _d.scale.set(0.45 * scale, 1.4 * scale, 0.45 * scale);
        _d.updateMatrix();
        bambooMatrices.push(_d.matrix.clone());
      }
      physics.addCircle(`jh_bamboo_${jhTreeColliderIdx++}`, x, z, 0.85 * scale, 6.0 * scale);
      return;
    }
    if (kind === 9) {
      // Fallen dry forest log (low enough to step over — no blocking collider)
      _d.position.set(x, y + 0.3, z);
      _d.rotation.set(0, seed * 0.9, Math.PI * 0.5);
      _d.scale.set(0.75 * scale, 0.9 * scale, 0.75 * scale);
      _d.updateMatrix();
      logMatrices.push(_d.matrix.clone());
      return;
    }

    _d.position.set(x, y + 3.4 * scale, z);
    _d.rotation.set(0, seed * 1.3, 0);
    _d.scale.set(scale * (kind === 7 ? 1.35 : 0.95), scale * (kind === 7 ? 0.9 : 1.1), scale * (kind === 7 ? 1.35 : 0.95));
    _d.updateMatrix();
    salTrunks.push(_d.matrix.clone());
    physics.addCircle(`jh_tree_${jhTreeColliderIdx++}`, x, z, 0.48 * scale * (kind === 7 ? 1.3 : 1.0), 7.0 * scale);

    const crownTarget = kind === 6 ? palashCrowns : kind === 7 ? banyanCrowns : salCrowns;
    for (let t = 0; t < 2; t++) {
      _d.position.set(x, y + (6.2 + t * 1.9) * scale, z);
      _d.rotation.set(t * 0.14, t * 1.1 + seed * 0.4, (t - 0.5) * 0.12);
      const cs = (kind === 7 ? 1.45 : 1.12 - t * 0.16) * scale;
      _d.scale.set(cs, cs * 0.85, cs);
      _d.updateMatrix();
      crownTarget.push(_d.matrix.clone());
    }
  };

  // =========================================================================
  // GLOBAL CONNECTED SPLINE HIGHWAYS, SERVICE ROADS, TUNNELS & INSTANCED LAMPS
  // =========================================================================
  const hwGroup = new THREE.Group();
  group.add(hwGroup);
  const highwayLamps: RoadLampPlacement[] = [];
  const serviceRoadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3a404a, roughness: 0.9, metalness: 0.04 }));
  const dividerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82 }));
  const whiteStripeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const splineOptsBase = {
    surfaceMat: roadMat,
    serviceMat: serviceRoadMat,
    dividerMat,
    curbMat: concreteMat,
    yellowStripeMat: yellowLineMat,
    whiteStripeMat,
    disposables,
    lampCollector: highwayLamps,
  };

  // 1) NH-39 Divided Spline Expressway (Chatra -> Ramgarh -> Ranchi) with Service Roads & Entry/Exit Ramps
  buildSplineHighway(hwGroup, physics, [
    [560, 0],
    [660, 0],
    [740, 0],
    [850, 26],
    [945, 72],
    [1060, 120],
  ], {
    ...splineOptsBase,
    width: 16,
    hasDivider: true,
    hasServiceRoads: true,
    serviceWidth: 5.2,
    serviceGap: 2.5,
    lampSpacing: 32,
  });
  addRiverBridge(hwGroup, 700, 0, 68, 16, 0, 0x186478); // Bridge across Damodar tributary
  addHighwayGantry(hwGroup, 740, 0, 'NH-39 · RAMGARH / RANCHI', 'राँची · पतरातू · हजारीबाग मार्ग', Math.PI * 0.5, '#15803d', 17.5);

  // 2) Latehar -> Lodh Falls Forest Track (contoured smoothly down the plateau slope — no cliff cut!)
  buildSplineHighway(hwGroup, physics, [
    [190, 470],
    [88, 520],
    [-12, 595],
    [-90, 668],
    [-140, 740],
  ], {
    ...splineOptsBase,
    surfaceMat: dirtMat,
    width: 10.5,
    hasDivider: false,
    hasServiceRoads: false,
    hasGuardrails: true,
    lampSpacing: 46,
  });

  // 3) NH-33 TUNNEL #1 — Hazaribagh Ridge Tunnel (drive-through bore with entry portals, LED lights & wall collision)
  buildMountainTunnel(hwGroup, physics, {
    id: 'hazaribagh_ridge',
    x1: 975,
    z1: -470,
    x2: 1185,
    z2: -470,
    width: 15.5,
    height: 7.4,
    floorY1: 1.8,
    floorY2: 1.8,
    title: 'HAZARIBAGH TUNNEL',
    subtitle: 'हजारीबाग सुरंग · 210m',
    maxAnisotropy,
    roadMat,
    concreteMat,
    disposables,
  });

  // 4) NH-33 TUNNEL #2 — Parasnath Foothill Tunnel (eliminates climbing over 52.8m Parasnath peak!)
  buildMountainTunnel(hwGroup, physics, {
    id: 'parasnath_pass',
    x1: 1475,
    z1: -640,
    x2: 1685,
    z2: -640,
    width: 15.5,
    height: 7.4,
    floorY1: 1.2,
    floorY2: 1.2,
    title: 'PARASNATH TUNNEL',
    subtitle: 'पार्श्वनाथ सुरंग · 210m',
    maxAnisotropy,
    roadMat,
    concreteMat,
    disposables,
  });

  // 5) NH-33 Spline Highway Segments connecting smoothly into both tunnel portals & skirting Massanjore Hills
  buildSplineHighway(hwGroup, physics, [
    [740, 0],
    [820, -145],
    [885, -315],
    [930, -430],
    [975, -470],
  ], {
    ...splineOptsBase,
    width: 15.5,
    hasDivider: true,
    hasServiceRoads: true,
    serviceWidth: 4.8,
    serviceGap: 2.2,
    lampSpacing: 34,
  });

  buildSplineHighway(hwGroup, physics, [
    [1185, -470],
    [1275, -545],
    [1385, -622],
    [1475, -640],
  ], {
    ...splineOptsBase,
    width: 15.5,
    hasDivider: true,
    hasGuardrails: true,
    lampSpacing: 34,
  });

  // Bypass Baba Baidyanath Dham white courtyard cleanly via south Temple Chowk (2080, -708)
  buildSplineHighway(hwGroup, physics, [
    [1685, -640],
    [1830, -680],
    [1980, -706],
    [2080, -708],
    [2190, -650],
    [2315, -455],
    [2430, -252],
  ], {
    ...splineOptsBase,
    width: 15.5,
    hasDivider: true,
    hasServiceRoads: false,
    hasGuardrails: true,
    lampSpacing: 36,
  });

  // Major highway junction roundabout chowks connecting corridors cleanly
  addJunctionChowk(hwGroup, 740, 0, 18, 'RAMGARH JUNCTION', 'रामगढ़ चौराहा · NH-39/33');
  addJunctionChowk(hwGroup, 920, -480, 15, 'HAZARIBAGH CHOWK', 'हजारीबाग चौक');
  addJunctionChowk(hwGroup, 1060, 620, 16, 'RANCHI JUNCTION', 'राँची जंक्शन चौक');
  addJunctionChowk(hwGroup, 1280, 620, 15, 'TAMAR CHOWK', 'तमाड़ चौक · NH-33');
  addJunctionChowk(hwGroup, 2080, -708, 14, 'BABA DHAM CHOWK', 'बाबा धाम प्रवेश चौक');

  addTerrainRoad(hwGroup, [[560, -165], [920, -445]], 11);
  addHighwayGantry(hwGroup, 900, -360, 'HAZARIBAGH · NH-33', 'हजारीबाग सुरंग एवं पहाड़ी मार्ग', 0.16, '#0f766e', 16.5);
  addHighwayGantry(hwGroup, 1950, -720, 'DEOGHAR · BABA DHAM', 'बाबा बैद्यनाथ धाम · देवघर', -0.45, '#b91c1c', 17.5);

  // 6) Ranchi -> Jamshedpur NH-33 Divided Spline Corridor
  buildSplineHighway(hwGroup, physics, [
    [950, 405],
    [1045, 515],
    [1060, 620],
    [1160, 620],
    [1280, 620],
    [1350, 495],
    [1460, 480],
  ], {
    ...splineOptsBase,
    width: 14.5,
    hasDivider: true,
    lampSpacing: 32,
  });
  addTerrainRoad(hwGroup, [[1280, 620], [1420, 680]], 11);
  buildSplineHighway(hwGroup, physics, [
    [1280, 620],
    [1280, 780],
    [1295, 915],
    [1410, 960],
    [1510, 995],
    [1640, 1080],
    [1745, 1175],
    [1840, 1155],
    [1880, 1020],
  ], {
    ...splineOptsBase,
    width: 14.5,
    hasDivider: true,
    hasServiceRoads: true,
    serviceWidth: 4.5,
    serviceGap: 2.0,
    lampSpacing: 36,
  });
  buildSplineHighway(hwGroup, physics, [
    [950, 405],
    [940, 620],
    [1060, 620],
  ], {
    ...splineOptsBase,
    width: 12,
    hasDivider: false,
    hasGuardrails: true,
    lampSpacing: 30,
  });
  addRiverBridge(hwGroup, 1340, 940, 64, 14, -0.25, 0x1c6575);
  addHighwayGantry(hwGroup, 1640, 1080, 'JAMSHEDPUR · NH-33', 'टाटा नगर · जुबली पार्क · डिम्ना झील', -0.58, '#1e3a8a', 17.5);

  // =========================================================================
  // 1. LATEHAR: LODH FALLS (Jharkhand's Highest Dramatic Waterfall!)
  // =========================================================================
  {
    const c = makeChunk('lodh', LODH_FALLS_ZONE.x, LODH_FALLS_ZONE.z, 540);
    addElevationMesh(c, LODH_FALLS_ZONE.x, LODH_FALLS_ZONE.z, 220, 220, 26, 26);
    // Lodh Falls rendered by UltraWaterfallSystem
    for (let i = 0; i < 40; i++) {
      const a = i * 2.3999;
      const r = 34 + Math.sqrt(i) * 12;
      queueDiverseTree(LODH_FALLS_ZONE.x + Math.cos(a) * r, LODH_FALLS_ZONE.z + Math.sin(a) * r, 0.95 + (i % 4) * 0.14, i + 10);
    }
  }

  // =========================================================================
  // 2. RAMGARH: PATRATU VALLEY HAIRPIN GHAT (Ref #7!) & PATRATU DAM
  // =========================================================================
  {
    const c = makeChunk('ramgarh', 990, 200, 620);
    addElevationMesh(c, PATRATU_VALLEY_ZONE.x, PATRATU_VALLEY_ZONE.z, 340, 320, 36, 36, 0x4f7f38, 0x3b632d);
    // Iconic Patratu Valley S-Curve & Hairpin Road with black/white curbs & guardrails (Ref #7!)
    addTerrainRoad(c, [
      [740, 0],
      [840, 150],
      [915, 205],
      [870, 260],
      [940, 260],
      [990, 325],
      [950, 405],
    ], 11.5, { curbs: true, guardrails: true });
    addTerrainRoad(c, [[1060, 120], [940, 260]], 11, { curbs: true });

    // Patratu Dam Reservoir (north behind dam, stone-rimmed) + Real Spillway Hydro Dam (no plain white box!)
    addEmbankedLake(c, PATRATU_DAM_ZONE.x + 6, PATRATU_DAM_ZONE.z - 62, 54, 0x0f5f78);
    buildHydroDam(c, 'patratu', PATRATU_DAM_ZONE.x, PATRATU_DAM_ZONE.z, 98, 12, 'PATRATU DAM & VALLEY', 'पतरातू डैम एवं घाटी · रामगढ़');

    for (let i = 0; i < 65; i++) {
      const a = i * 2.3999;
      const r = 46 + Math.sqrt(i) * 14;
      const tx = PATRATU_VALLEY_ZONE.x + Math.cos(a) * r;
      const tz = PATRATU_VALLEY_ZONE.z + Math.sin(a) * r;
      if (Math.hypot(tx - PATRATU_DAM_ZONE.x - 18, tz - PATRATU_DAM_ZONE.z + 22) < 82) continue;
      queueDiverseTree(tx, tz, 0.9 + (i % 5) * 0.14, i + 40);
    }
    buildMountainTrekPath(
      c,
      'patratu',
      940,
      405,
      298,
      6.6,
      7.5,
      'PATRATU RIDGE TREK',
      'पतरातू घाटी पैदल मार्ग'
    );
  }

  // =========================================================================
  // 3. RANCHI REGION: JAGANNATH TEMPLE, DEORI MANDIR, ROCK GARDEN, NAKSHATRA VAN & 3 WATERFALLS!
  // =========================================================================
  {
    const c = makeChunk('ranchi', 1200, 680, 740);
    addElevationMesh(c, 1080, 620, 680, 640, 38, 36, 0x5c7c3e, 0x456330);

    // A. JAGANNATH TEMPLE, RANCHI (Ref #3: Puri-style cream-ochre Shikhara on bastion hillock!)
    {
      const jx = JAGANNATH_TEMPLE_ZONE.x;
      const jz = JAGANNATH_TEMPLE_ZONE.z;
      const jy = physics.groundHeightAt(jx, jz);
      const jg = new THREE.Group();
      jg.position.set(jx, jy, jz);
      // Bastion-ringed courtyard platform
      const plat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 2.2, 34)), ochreMat);
      plat.position.y = 1.0;
      jg.add(plat);
      for (const bx of [-18, 18]) {
        for (const bz of [-17, 17]) {
          const bast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.2, 4.6, 5.2, 12)), ochreMat);
          bast.position.set(bx, 2.6, bz);
          jg.add(bast);
        }
      }
      // Tall ribbed Puri Rekha Deula Shikhara
      for (let t = 0; t < 8; t++) {
        const w = 13 - t * 1.15;
        const tier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 2.8, w)), ochreMat);
        tier.position.set(0, 3.6 + t * 2.55, -2);
        tier.castShadow = true;
        jg.add(tier);
      }
      const amalaka = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(2.6, 0.85, 8, 18)), ochreMat);
      amalaka.rotation.x = Math.PI / 2;
      amalaka.position.set(0, 24.5, -2);
      jg.add(amalaka);
      const kalash = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.1, 10, 10)), goldMat);
      kalash.position.set(0, 26.2, -2);
      jg.add(kalash);
      const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.8, 1.8)), redClothMat);
      flag.position.set(2.0, 28.5, -2);
      jg.add(flag);
      templeFlags.push(flag);
      // Flanking mini shrines
      for (const sx of [-9, 9]) {
        const mini = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.6, 8.5, 4)), whiteShikharaMat);
        mini.rotation.y = Math.PI * 0.25;
        mini.position.set(sx, 7.6, 8);
        jg.add(mini);
      }
      c.add(jg);
      physics.addBox('ranchi_jagannath', jx, jz - 2, 14, 14, 24);
      physics.addFloor('jagannath_courtyard', jx, jz, 36, 34, jy + 2.1, 2.4);
      buildMountainTrekPath(
        c,
        'jagannath',
        jx,
        jz + 70,
        jz + 20,
        6.8,
        2.5,
        'JAGANNATH HILL PATH',
        'जगन्नाथ पहाड़ी मार्ग · सीढ़ियाँ'
      );
    }

    // B. DEORI MANDIR, TAMAR (Ref #1: Vibrant coral-red, turquoise, gold & white scalloped dome!)
    {
      const dx = DEORI_MANDIR_ZONE.x;
      const dz = DEORI_MANDIR_ZONE.z;
      const dy = physics.groundHeightAt(dx, dz);
      const dg = new THREE.Group();
      dg.position.set(dx, dy, dz);
      const coralMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef5350, roughness: 0.65 }));
      const baseFrieze = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(11.5, 12.2, 6.2, 16)), tealMat);
      baseFrieze.position.y = 3.1;
      baseFrieze.castShadow = true;
      dg.add(baseFrieze);
      // Banded coral/gold/white dome tiers
      for (let t = 0; t < 7; t++) {
        const r = 10.6 - t * 1.15;
        const ring = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(r * 0.9, r, 1.9, 16)),
          t % 3 === 0 ? coralMat : t % 3 === 1 ? goldMat : tealMat
        );
        ring.position.y = 7.2 + t * 1.85;
        ring.castShadow = true;
        dg.add(ring);
      }
      const crown = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.8, 1.1, 8, 18)), tealMat);
      crown.rotation.x = Math.PI / 2;
      crown.position.y = 20.4;
      dg.add(crown);
      const kal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.4, 10, 10)), goldMat);
      kal.position.y = 22.8;
      dg.add(kal);
      // Guardian golden lion corner pedestals
      for (const a of [0, 1, 2, 3]) {
        const ang = (a * Math.PI) / 2 + Math.PI / 4;
        const lion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 2.2, 1.4)), goldMat);
        lion.position.set(Math.cos(ang) * 7.8, 17.8, Math.sin(ang) * 7.8);
        dg.add(lion);
      }
      const dSignTex = createSignboardTexture('DEORI MANDIR', 'देवड़ी मंदिर, तमाड़ · राँची', '#881337', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(dSignTex);
      const dSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 1.8, 0.24)), trackMat(new THREE.MeshStandardMaterial({ map: dSignTex, roughness: 0.4 })));
      dSign.position.set(0, 3.4, 13.5);
      dg.add(dSign);
      c.add(dg);
      physics.addBox('deori_mandir_main', dx, dz, 20, 20, 22);
    }

    // C. ROCK GARDEN (Ranchi)
    {
      const rx = ROCK_GARDEN_ZONE.x;
      const rz = ROCK_GARDEN_ZONE.z;
      const ry = physics.groundHeightAt(rx, rz);
      const rg = new THREE.Group();
      rg.position.set(rx, ry, rz);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(3.4 + (i % 3), 0)), rockMat);
        rock.position.set(Math.cos(a) * 14, 2.4 + (i % 2) * 1.6, Math.sin(a) * 14);
        rg.add(rock);
      }
      const arch = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(6.5, 1.1, 8, 16, Math.PI)), sandstoneMat);
      arch.position.set(0, 0.5, 0);
      rg.add(arch);
      c.add(rg);
    }

    // D. NAKSHATRA VAN (Ranchi — Star-shaped glowing fountain & ring garden, Ref #11!)
    {
      const nx = NAKSHATRA_VAN_ZONE.x;
      const nz = NAKSHATRA_VAN_ZONE.z;
      const ny = physics.groundHeightAt(nx, nz);
      const ng = new THREE.Group();
      ng.position.set(nx, ny, nz);
      const lawn = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(24, 32)), trackMat(new THREE.MeshStandardMaterial({ color: 0x3b8a3a, roughness: 0.92 })));
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.y = 0.08;
      ng.add(lawn);
      const basin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(8.5, 9.2, 1.2, 24)), makeWaterMat(0x0284c7));
      basin.position.y = 0.6;
      ng.add(basin);
      const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.4, 5.2, 8)), whiteShikharaMat);
      spire.position.y = 3.2;
      ng.add(spire);
      const starRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(8.8, 0.35, 8, 28)), goldMat);
      starRing.rotation.x = Math.PI / 2;
      starRing.position.y = 1.25;
      ng.add(starRing);
      c.add(ng);
    }

    // E. 3 UNIQUE RANCHI WATERFALLS (Hundru, Jonha, Dassam) rendered by UltraWaterfallSystem

    for (let i = 0; i < 85; i++) {
      const a = i * 2.3999;
      const r = 55 + Math.sqrt(i) * 26;
      const tx = 1220 + Math.cos(a) * r;
      const tz = 680 + Math.sin(a) * r;
      queueDiverseTree(tx, tz, 0.92 + (i % 5) * 0.14, i + 120);
    }
  }

  // =========================================================================
  // 4. HAZARIBAGH: LAKE & FOREST HILLS
  // =========================================================================
  {
    const c = makeChunk('hazaribagh', 990, -520, 580);
    addElevationMesh(c, HAZARIBAGH_HILL_ZONE.x, HAZARIBAGH_HILL_ZONE.z, 300, 280, 28, 28);
    addEmbankedLake(c, HAZARIBAGH_LAKE_ZONE.x, HAZARIBAGH_LAKE_ZONE.z, HAZARIBAGH_LAKE_ZONE.radius, 0x126e82);
    const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 0.7, 5.2)), concreteMat);
    pier.position.set(HAZARIBAGH_LAKE_ZONE.x, 0.72, HAZARIBAGH_LAKE_ZONE.z + HAZARIBAGH_LAKE_ZONE.radius - 6);
    c.add(pier);
    physics.addFloor('hz_lake_pier', HAZARIBAGH_LAKE_ZONE.x, HAZARIBAGH_LAKE_ZONE.z + HAZARIBAGH_LAKE_ZONE.radius - 6, 20, 5.2, 1.07, 1.2);
    for (let i = 0; i < 55; i++) {
      const a = i * 2.3999;
      const r = 34 + Math.sqrt(i) * 16;
      const tx = HAZARIBAGH_HILL_ZONE.x + Math.cos(a) * r;
      const tz = HAZARIBAGH_HILL_ZONE.z + Math.sin(a) * r;
      if (Math.hypot(tx - HAZARIBAGH_LAKE_ZONE.x, tz - HAZARIBAGH_LAKE_ZONE.z) < 70) continue;
      queueDiverseTree(tx, tz, 0.95 + (i % 4) * 0.15, i + 220);
    }
    buildMountainTrekPath(
      c,
      'canary',
      HAZARIBAGH_HILL_ZONE.x,
      HAZARIBAGH_HILL_ZONE.z + 140,
      HAZARIBAGH_HILL_ZONE.z + 22,
      6.4,
      8.0,
      'CANARY HILL TREK',
      'कैनरी हिल ट्रैकिंग पथ'
    );
  }

  // =========================================================================
  // 5. GIRIDIH: PARASNATH HILL / SHIKHARJI (54m Tallest Peak + Multi-Spire Temple! Ref #15!)
  // =========================================================================
  {
    const c = makeChunk('giridih', PARASNATH_HILL_ZONE.x, PARASNATH_HILL_ZONE.z, 660);
    addElevationMesh(c, PARASNATH_HILL_ZONE.x, PARASNATH_HILL_ZONE.z, 430, 420, 42, 42, 0x4f7835, 0x3b5e29);
    const px = PARASNATH_HILL_ZONE.x;
    const pz = PARASNATH_HILL_ZONE.z;
    const py = physics.groundHeightAt(px, pz);
    const pg = new THREE.Group();
    pg.position.set(px, py, pz);
    // Raised sandstone courtyard + multi-spire Nagara temple complex (Ref #15!)
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 3.0, 28)), sandstoneMat);
    plinth.position.y = 1.0;
    pg.add(plinth);
    const spireCoords: [number, number, number, number][] = [
      [0, -4, 18, 5.2],
      [-9, -4, 13, 3.8],
      [9, -4, 13, 3.8],
      [0, 6, 11, 3.4],
    ];
    for (const [sx, sz, sh, sr] of spireCoords) {
      const sp = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(sr, sh, 8)), whiteShikharaMat);
      sp.position.set(sx, sh * 0.5 + 2.5, sz);
      sp.castShadow = true;
      pg.add(sp);
      const kal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.65, 8, 8)), goldMat);
      kal.position.set(sx, sh + 3.0, sz);
      pg.add(kal);
    }
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.4, 1.5)), redClothMat);
    flag.position.set(1.7, 23.0, -4);
    pg.add(flag);
    templeFlags.push(flag);
    c.add(pg);
    physics.addBox('parasnath_temple', px, pz, 28, 22, 18);
    physics.addFloor('parasnath_plinth', px, pz, 36, 28, py + 2.5, 2.8);

    for (let i = 0; i < 65; i++) {
      const a = i * 2.3999;
      const r = 42 + Math.sqrt(i) * 18;
      queueDiverseTree(px + Math.cos(a) * r, pz + Math.sin(a) * r, 0.92 + (i % 4) * 0.14, i + 320);
    }
    buildMountainTrekPath(
      c,
      'parasnath',
      px,
      pz + 200,
      pz + 22,
      7.2,
      11.0,
      'PARASNATH TREK TRAIL',
      'पारसनाथ शिखरजी पदयात्रा मार्ग'
    );
  }

  // =========================================================================
  // 6. DEOGHAR: BABA BAIDYANATH DHAM (Ref #6: White Ribbed Shikharas + Red Sacred Ribbons!)
  // =========================================================================
  {
    const c = makeChunk('deoghar', BAIDYANATH_DHAM_ZONE.x, BAIDYANATH_DHAM_ZONE.z, 620);
    const bx = BAIDYANATH_DHAM_ZONE.x;
    const bz = BAIDYANATH_DHAM_ZONE.z;
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(72, 0.4, 66)), concreteMat);
    court.position.y = 0.2;
    bg.add(court);

    const buildWhiteShikhara = (lx: number, lz: number, height: number, baseR: number) => {
      const sg = new THREE.Group();
      sg.position.set(lx, 0.4, lz);
      const levels = 9;
      for (let i = 0; i < levels; i++) {
        const r = baseR * (1 - i * 0.088);
        const hStep = height / levels;
        const ring = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r * 0.88, r, hStep, 12)), whiteShikharaMat);
        ring.position.y = i * hStep + hStep * 0.5;
        ring.castShadow = true;
        sg.add(ring);
      }
      const kal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(baseR * 0.2, 10, 10)), goldMat);
      kal.position.y = height + baseR * 0.16;
      sg.add(kal);
      bg.add(sg);
    };

    // Main Baba Dham Shikhara + surrounding Parvati/subsidiary white spires (Ref #6!)
    buildWhiteShikhara(0, 0, 26, 7.6);
    buildWhiteShikhara(-18, -10, 19, 5.4);
    buildWhiteShikhara(19, -8, 17, 4.9);
    buildWhiteShikhara(14, 14, 14, 4.2);

    // Draped red sacred cloth ribbons connecting main Shikhara to Parvati temple (Ref #6 iconic detail!)
    const ribbonPairs: [[number, number, number], [number, number, number]][] = [
      [[0, 25, 0], [-18, 18.5, -10]],
      [[0, 25, 0], [19, 16.5, -8]],
      [[0, 24.5, 0], [14, 13.5, 14]],
    ];
    for (const [p1, p2] of ribbonPairs) {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(...p1),
        new THREE.Vector3((p1[0] + p2[0]) * 0.5, Math.min(p1[1], p2[1]) - 3.6, (p1[2] + p2[2]) * 0.5),
        new THREE.Vector3(...p2)
      );
      const ribbon = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 12, 0.28, 6, false)), redClothMat);
      bg.add(ribbon);
    }

    const dhamTex = createSignboardTexture('BABA BAIDYANATH DHAM', 'बाबा बैद्यनाथ धाम · देवघर', '#b91c1c', '#fef08a', '#f59e0b', maxAnisotropy);
    disposables.push(dhamTex);
    const dhamSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 2.5, 0.3)), trackMat(new THREE.MeshStandardMaterial({ map: dhamTex, roughness: 0.4 })));
    dhamSign.position.set(0, 7.6, 33);
    bg.add(dhamSign);
    // Bustling local market arcade booths along entrance street
    for (const mx of [-24, -14, 14, 24]) {
      const stall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.5, 4.2, 5.2)), ochreMat);
      stall.position.set(mx, 2.1, 38);
      bg.add(stall);
      physics.addBox(`deoghar_stall_${mx}`, bx + mx, bz + 38, 6.5, 5.2, 4.4);
    }
    c.add(bg);
    physics.addBox('baidyanath_main', bx, bz, 15, 15, 24);
    physics.addFloor('baidyanath_courtyard', bx, bz, 72, 66, 0.42, 1.6);
  }

  // =========================================================================
  // 7. DUMKA: MASSANJORE DAM (Mayurakshi River Arched Spillway Dam!)
  // =========================================================================
  {
    const c = makeChunk('dumka', MASSANJORE_DAM_ZONE.x, MASSANJORE_DAM_ZONE.z, 620);
    addElevationMesh(c, 2420, -340, 380, 320, 28, 28);
    const mx = MASSANJORE_DAM_ZONE.x;
    const mz = MASSANJORE_DAM_ZONE.z;
    // Massanjore Dam Reservoir (north behind dam, stone-rimmed) + Real Spillway Hydro Dam!
    addEmbankedLake(c, mx, mz - 76, 68, 0x0c5b75);
    buildHydroDam(c, 'massanjore', mx, mz + 10, 118, 16, 'MASSANJORE DAM', 'मसानजोर डैम · दुमका');
  }

  // =========================================================================
  // 8. JAMSHEDPUR: JUBILEE PARK, TATA STEEL ZOO & DIMNA LAKE
  // =========================================================================
  {
    const c = makeChunk('jamshedpur', 1820, 1120, 620);
    addElevationMesh(c, 1980, 940, 310, 290, 26, 26);

    // Jubilee Park illuminated musical fountain & gardens
    const jx = JUBILEE_PARK_ZONE.x;
    const jz = JUBILEE_PARK_ZONE.z;
    const lawn = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(46, 28)), trackMat(new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.94 })));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(jx, 0.08, jz);
    c.add(lawn);
    const fountain = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(11, 12, 1.4, 24)), makeWaterMat(0x0284c7));
    fountain.position.set(jx, 0.7, jz);
    c.add(fountain);
    const jPav = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.6, 3.2, 6.2, 8)), whiteShikharaMat);
    jPav.position.set(jx, 3.5, jz);
    c.add(jPav);

    // Tata Steel Zoological Park entrance arch & greenery
    addHighwayGantry(c, TATA_ZOO_ZONE.x, TATA_ZOO_ZONE.z + 24, 'TATA STEEL ZOO', 'टाटा स्टील चिड़ियाघर · जमशेदपुर', 0, '#14532d', 15.5);

    // Dimna Lake & Dalma Hills backdrop
    addEmbankedLake(c, DIMNA_LAKE_ZONE.x, DIMNA_LAKE_ZONE.z, 70, 0x0d617a);

    for (let i = 0; i < 56; i++) {
      const a = i * 2.3999;
      const r = 34 + Math.sqrt(i) * 18;
      const tx = 1820 + Math.cos(a) * r;
      const tz = 1120 + Math.sin(a) * r;
      if (Math.hypot(tx - DIMNA_LAKE_ZONE.x, tz - DIMNA_LAKE_ZONE.z) < 76) continue;
      queueDiverseTree(tx, tz, 0.92 + (i % 5) * 0.14, i + 450);
    }
  }

  // =========================================================================
  // FLUSH DIVERSE MULTI-SPECIES INSTANCED FORESTS (LOW DRAW CALLS FOR ANDROID!)
  // =========================================================================
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barkMap, color: 0x6b4f3a, roughness: 0.95 }));
  const leafSalMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.leafClusterMap, alphaTest: 0.44, side: THREE.DoubleSide, roughness: 0.88 }));
  const leafPalashMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.leafClusterMap, color: 0xff7043, alphaTest: 0.44, side: THREE.DoubleSide, roughness: 0.85 }));
  const leafBanyanMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.leafClusterMap, color: 0x2e6b30, alphaTest: 0.44, side: THREE.DoubleSide, roughness: 0.9 }));
  const bambooMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b9e42, roughness: 0.72 }));

  const flushInst = (geo: THREE.BufferGeometry, mat: THREE.Material, mats: THREE.Matrix4[], shadow = false) => {
    if (mats.length === 0) return;
    const inst = new THREE.InstancedMesh(trackGeo(geo), mat, mats.length);
    inst.castShadow = shadow;
    inst.receiveShadow = true;
    for (let i = 0; i < mats.length; i++) inst.setMatrixAt(i, mats[i]);
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
  };

  flushInst(new THREE.CylinderGeometry(0.28, 0.48, 6.8, 7), trunkMat, salTrunks, true);
  flushInst(new THREE.PlaneGeometry(7.2, 6.0), leafSalMat, salCrowns, true);
  flushInst(new THREE.PlaneGeometry(6.8, 5.6), leafPalashMat, palashCrowns, false);
  flushInst(new THREE.PlaneGeometry(8.8, 6.2), leafBanyanMat, banyanCrowns, true);
  flushInst(new THREE.CylinderGeometry(0.16, 0.24, 8.8, 6), bambooMat, bambooMatrices, false);
  flushInst(new THREE.CylinderGeometry(0.32, 0.36, 4.6, 6), trunkMat, logMatrices, false);

  // Instanced trekking trail stone slabs + timber handrail posts across all Jharkhand hills
  const trekSlabMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb5a38b, roughness: 0.92 }));
  const trekPostMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.94 }));
  flushInst(new THREE.BoxGeometry(1, 1, 1), trekSlabMat, trekSlabMats, false);
  flushInst(new THREE.BoxGeometry(1, 1, 1), trekPostMat, trekPostMats, false);

  // Single instanced batch of small evenly spaced street lamps across ALL Jharkhand spline highways
  const highwayLampBulbMat =
    sharedLampBulbMat ??
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffc66d, emissiveIntensity: 0.0 }));
  const highwayGlowMat = buildInstancedRoadLamps(hwGroup, highwayLamps, highwayLampBulbMat, disposables);

  return {
    group,
    chunks,
    waterfallSheets,
    mistGroups,
    templeFlags,
    asphaltMaterials,
    waterMaterials,
    lampGlowMaterials: [highwayGlowMat],
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
