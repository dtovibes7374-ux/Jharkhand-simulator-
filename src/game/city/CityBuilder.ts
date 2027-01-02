import * as THREE from 'three';
import {
  AUTO_SERVICE_ZONE,
  CAR_WASH_ZONE,
  CITY_BUILDINGS,
  EW_ROADS,
  NS_ROADS,
  PERSONAL_HOUSE_ZONE,
  PETROL_PUMP_ZONE,
  ROAD_WIDTH,
  SHOP_LOCATIONS,
  SHOWROOM_ZONE,
  SIDEWALK_WIDTH,
  TRAFFIC_LIGHT_INTERSECTIONS,
  type BuildingDef,
} from './CityData';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import { buildMedininagarLandmarks } from './MedininagarReconstruction';
import { buildDaltonganjCityCore } from './DaltonganjCityCore';
import { buildRedmaCity } from './RedmaCityBuilder';
import { buildSudnaCity } from './SudnaCityBuilder';
import { buildBaralotaCity } from './BaralotaCityBuilder';
import { buildChiyankiCity } from './ChiyankiCityBuilder';
import { buildJamuneRajwadihCity } from './JamuneRajwadihBuilder';
import { ROAD_GRAPH_EDGES } from './RoadGraph';
import { buildPromotionPosters } from '../world/PromotionPosters';

export interface TrafficLightNode {
  id: string;
  x: number;
  z: number;
  nsMatRed: THREE.MeshStandardMaterial;
  nsMatGreen: THREE.MeshStandardMaterial;
  ewMatRed: THREE.MeshStandardMaterial;
  ewMatGreen: THREE.MeshStandardMaterial;
}

export interface CityBuildResult {
  group: THREE.Group;
  trafficLights: TrafficLightNode[];
  streetLampBulbs: THREE.MeshStandardMaterial;
  windowEmissiveMats: THREE.MeshStandardMaterial[];
  asphaltMaterials: THREE.MeshStandardMaterial[];
  waterMaterial: THREE.MeshStandardMaterial;
  waterTexture: THREE.CanvasTexture;
  missionBeacon: THREE.Group;
  jobBeacon: THREE.Group;
  showroomTurntables: THREE.Object3D[];
  houseUpgradeMeshes: Record<string, THREE.Object3D>;
  updateHouseSign: (houseName: string, societyName: string) => void;
  washSprayGroup: THREE.Group;
  gpsLine: THREE.Line;
  gpsLineGeo: THREE.BufferGeometry;
  gpsChevrons: THREE.Mesh[];
  cloudsGroup: THREE.Group;
  lodSmallProps: THREE.Object3D[];
  dispose: () => void;
}

export function buildDaltonganjCity(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number
): CityBuildResult {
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
  const windowEmissiveMats: THREE.MeshStandardMaterial[] = [];
  const asphaltMaterials: THREE.MeshStandardMaterial[] = [];
  const trafficLights: TrafficLightNode[] = [];
  const showroomTurntables: THREE.Object3D[] = [];
  const houseUpgradeMeshes: Record<string, THREE.Object3D> = {};
  const lodSmallProps: THREE.Object3D[] = [];

  // 1. Extended Ground Terrain (covers full 24-district Jharkhand Open World)
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(4200, 3400));
  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.grassMap,
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(1120, -0.05, 210);
  terrain.receiveShadow = true;
  group.add(terrain);

  // Farmland patches in rural outskirts east of Redma (clear of residential zones)
  const farmGeo = trackGeo(new THREE.PlaneGeometry(24, 34));
  const farmColors = [0x6e7342, 0x8d824b, 0x5c6639, 0x9b8252];
  for (let i = 0; i < 6; i++) {
    const fMat = trackMat(
      new THREE.MeshStandardMaterial({ color: farmColors[i % farmColors.length], roughness: 0.98 })
    );
    const fm = new THREE.Mesh(farmGeo, fMat);
    fm.rotation.x = -Math.PI / 2;
    fm.position.set(342 + (i % 2) * 32, -0.01, -110 + Math.floor(i / 2) * 58);
    fm.receiveShadow = true;
    group.add(fm);
  }

  // Rolling Jharkhand horizon hills — TRUE heightfield meshes sharing exact geometry with physics.groundHeightAt()!
  // Zero mismatched cone/circle colliders and cleared completely off all highways & Palashpur Village.
  const horizonHillDefs: { id: string; x: number; z: number; outerR: number; flatR: number; peak: number }[] = [
    { id: 'hz_nw1', x: -620, z: -430, outerR: 115, flatR: 20, peak: 28 },
    { id: 'hz_n1', x: -140, z: -565, outerR: 120, flatR: 22, peak: 30 },
    { id: 'hz_n2', x: 80, z: -565, outerR: 118, flatR: 22, peak: 28 },
    { id: 'hz_n3', x: 245, z: -560, outerR: 110, flatR: 18, peak: 32 },
    { id: 'hz_n4', x: 680, z: -680, outerR: 115, flatR: 20, peak: 32 },
    { id: 'hz_e1', x: 1030, z: -245, outerR: 98, flatR: 16, peak: 26 },
    { id: 'hz_se1', x: 645, z: 565, outerR: 78, flatR: 14, peak: 24 },
    { id: 'hz_s1', x: 430, z: 525, outerR: 96, flatR: 16, peak: 24 },
    { id: 'hz_sw1', x: -260, z: 455, outerR: 102, flatR: 18, peak: 26 },
    { id: 'hz_w1', x: -690, z: 215, outerR: 95, flatR: 16, peak: 24 },
    { id: 'hz_w2', x: -695, z: -240, outerR: 92, flatR: 16, peak: 22 },
  ];
  const hillMatA = trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: 0x456338, roughness: 0.96, metalness: 0 }));
  const hillMatB = trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: 0x526e44, roughness: 0.96, metalness: 0 }));
  horizonHillDefs.forEach((hd, idx) => {
    physics.addHill(hd.id, hd.x, hd.z, hd.outerR, hd.flatR, hd.peak);
    const span = hd.outerR * 2.1;
    const hGeo = trackGeo(new THREE.PlaneGeometry(span, span, 20, 20));
    hGeo.rotateX(-Math.PI / 2);
    const pos = hGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const wx = hd.x + pos.getX(i);
      const wz = hd.z + pos.getZ(i);
      pos.setY(i, physics.groundHeightAt(wx, wz));
    }
    hGeo.computeVertexNormals();
    const hMesh = new THREE.Mesh(hGeo, idx % 2 === 0 ? hillMatA : hillMatB);
    hMesh.position.set(hd.x, -0.02, hd.z);
    hMesh.receiveShadow = true;
    group.add(hMesh);
  });

  // Soft sky cloud planes
  const cloudsGroup = new THREE.Group();
  const cloudMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const cloudGeo = trackGeo(new THREE.CircleGeometry(28, 10));
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const dist = 140 + (i % 3) * 85;
    const c = new THREE.Mesh(cloudGeo, cloudMat);
    c.rotation.x = Math.PI / 2;
    c.position.set(Math.cos(angle) * dist, 78 + (i % 4) * 9, Math.sin(angle) * dist);
    c.scale.set(1.6 + (i % 2) * 0.7, 0.75 + (i % 3) * 0.25, 1);
    cloudsGroup.add(c);
  }
  group.add(cloudsGroup);

  // 2. Koel River area (west edge, x < -152)
  const sandGeo = trackGeo(new THREE.PlaneGeometry(24, 520));
  const sandMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.sandMap, roughness: 0.95 }));
  const sandBank = new THREE.Mesh(sandGeo, sandMat);
  sandBank.rotation.x = -Math.PI / 2;
  sandBank.position.set(-158, 0.01, 0);
  sandBank.receiveShadow = true;
  group.add(sandBank);

  const waterGeo = trackGeo(new THREE.PlaneGeometry(90, 560));
  const waterMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.waterMap,
      color: 0x3b7a8c,
      roughness: 0.14,
      metalness: 0.35,
      envMapIntensity: 1.2,
    })
  );
  const river = new THREE.Mesh(waterGeo, waterMaterial);
  river.rotation.x = -Math.PI / 2;
  river.position.set(-206, 0.02, 0);
  group.add(river);

  // Ghat concrete steps
  const stepMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8f8a80, roughness: 0.9 }));
  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.35, 36)), stepMat);
    step.position.set(-149 - s * 1.8, 0.25 - s * 0.08, 36);
    step.receiveShadow = true;
    group.add(step);
  }

  // River bridge along z = 0
  const bridgeDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(62, 0.6, ROAD_WIDTH + 4)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x62676d, roughness: 0.88 }))
  );
  bridgeDeck.position.set(-168, 0.15, 0);
  bridgeDeck.receiveShadow = true;
  group.add(bridgeDeck);

  const railMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6, metalness: 0.3 }));
  for (const side of [-1, 1]) {
    const parapet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(62, 1.1, 0.45)), railMat);
    parapet.position.set(-168, 0.9, side * (ROAD_WIDTH * 0.5 + 1.4));
    parapet.castShadow = true;
    group.add(parapet);
  }

  // 3. Connected Road Network + Outer DTO Vibes Avenues
  const roadMatBase = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltMap,
      roughnessMap: textures.asphaltRoughness,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.03,
      roughness: 0.86,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  asphaltMaterials.push(roadMatBase);

  const sidewalkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sidewalkMap,
      roughness: 0.92,
      metalness: 0.02,
    })
  );

  const lineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 }));
  const yellowLineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.78 }));

  const roadExtent = 300;
  // North-South roads (original grid)
  for (const rx of NS_ROADS) {
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(ROAD_WIDTH, roadExtent)), roadMatBase);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(rx, 0.02, 0);
    mesh.receiveShadow = true;
    group.add(mesh);

    for (const side of [-1, 1]) {
      const sw = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(SIDEWALK_WIDTH, 0.14, roadExtent)),
        sidewalkMat
      );
      sw.position.set(rx + side * (ROAD_WIDTH * 0.5 + SIDEWALK_WIDTH * 0.5), 0.05, 0);
      sw.receiveShadow = true;
      group.add(sw);
    }

    for (let z = -140; z <= 140; z += 10) {
      if (EW_ROADS.some((ez) => Math.abs(z - ez) < 10)) continue;
      const dash = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.28, 4.4)), yellowLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(rx, 0.045, z);
      group.add(dash);
    }
  }

  // East-West roads (original grid)
  for (const rz of EW_ROADS) {
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(roadExtent, ROAD_WIDTH)), roadMatBase);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0.025, rz);
    mesh.receiveShadow = true;
    group.add(mesh);

    for (const side of [-1, 1]) {
      const sw = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(roadExtent, 0.14, SIDEWALK_WIDTH)),
        sidewalkMat
      );
      sw.position.set(0, 0.05, rz + side * (ROAD_WIDTH * 0.5 + SIDEWALK_WIDTH * 0.5));
      sw.receiveShadow = true;
      group.add(sw);
    }

    for (let x = -140; x <= 140; x += 10) {
      if (NS_ROADS.some((nx) => Math.abs(x - nx) < 10)) continue;
      const dash = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.4, 0.28)), yellowLineMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, 0.048, rz);
      group.add(dash);
    }
  }

  // Helper for outer avenue segments
  const addRoadSeg = (x1: number, z1: number, x2: number, z2: number, width = 12) => {
    const cx = (x1 + x2) * 0.5;
    const cz = (z1 + z2) * 0.5;
    const len = Math.hypot(x2 - x1, z2 - z1) + width * 0.5;
    const isNS = Math.abs(z2 - z1) >= Math.abs(x2 - x1);
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(isNS ? width : len, isNS ? len : width)),
      roadMatBase
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(cx, 0.026, cz);
    mesh.receiveShadow = true;
    group.add(mesh);

    const steps = Math.max(2, Math.floor(len / 12));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const dash = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(isNS ? 0.26 : 3.8, isNS ? 3.8 : 0.26)),
        yellowLineMat
      );
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x1 + (x2 - x1) * t, 0.049, z1 + (z2 - z1) * t);
      group.add(dash);
    }
  };

  // Outer DTO Vibes avenues matching RoadGraph.ts
  addRoadSeg(166, -138, 166, 164, 13); // East Avenue (Showroom / Car Wash / Auto Service)
  addRoadSeg(120, -120, 166, -120, 12);
  addRoadSeg(120, -70, 166, -70, 12);
  addRoadSeg(120, 0, 166, 0, 12);
  addRoadSeg(120, 70, 166, 70, 12);
  addRoadSeg(120, 120, 166, 120, 12);
  addRoadSeg(-112, 162, 166, 162, 12); // South Personal House Avenue
  addRoadSeg(-70, 120, -70, 162, 12);
  addRoadSeg(0, 120, 0, 162, 12);
  addRoadSeg(120, 120, 120, 162, 12);

  // Zebra crossings at major intersections
  const zebraGeo = trackGeo(new THREE.PlaneGeometry(0.9, 3.2));
  for (const inter of TRAFFIC_LIGHT_INTERSECTIONS) {
    for (let k = -4; k <= 4; k += 2) {
      for (const s of [-1, 1]) {
        const z1 = new THREE.Mesh(zebraGeo, lineMat);
        z1.rotation.x = -Math.PI / 2;
        z1.position.set(inter.x + k * 1.1, 0.052, inter.z + s * (ROAD_WIDTH * 0.5 + 1.8));
        group.add(z1);

        const z2 = new THREE.Mesh(zebraGeo, lineMat);
        z2.rotation.x = -Math.PI / 2;
        z2.rotation.z = Math.PI / 2;
        z2.position.set(inter.x + s * (ROAD_WIDTH * 0.5 + 1.8), 0.052, inter.z + k * 1.1);
        group.add(z2);
      }
    }
  }

  // Redma Chowk central roundabout monument
  const island = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.6, 4.0, 0.4, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xb8b2a6, roughness: 0.9 }))
  );
  island.position.set(0, 0.2, 0);
  island.receiveShadow = true;
  group.add(island);

  const monumentBase = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.1, 1.5, 2.2, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.78 }))
  );
  monumentBase.position.set(0, 1.4, 0);
  monumentBase.castShadow = true;
  group.add(monumentBase);

  const monumentRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.95, 0.16, 10, 24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.8 }))
  );
  monumentRing.position.set(0, 3.3, 0);
  monumentRing.castShadow = true;
  group.add(monumentRing);

  const redmaPost = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 3.2, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 }))
  );
  redmaPost.position.set(0, 1.6, 0);
  group.add(redmaPost);
  physics.addBox('redma_island', 0, 0, 5.2, 5.2, 4);

  addArchSign(
    group,
    0,
    -11,
    'MEDININAGAR · PALAMU',
    'मेदिनीनगर (डाल्टनगंज) में आपका स्वागत है',
    maxAnisotropy,
    disposables
  );

  // 4. Existing City Buildings
  const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c7b77, roughness: 0.94 }));
  const tankMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.1 }));
  const railDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.4 }));
  const tileRoofMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.roofTileMap, roughness: 0.88 }));
  const brickMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.brickMap, roughness: 0.92 }));

  const makeFacadeMat = (style: BuildingDef['style'], buildingId?: string) => {
    const tex =
      buildingId === 'rail_main'
        ? textures.facades.heritageBrick
        : style === 'cream'
          ? textures.facades.cream
          : style === 'terracotta'
            ? textures.facades.terracotta
            : style === 'ochre'
              ? textures.facades.ochre
              : style === 'teal'
                ? textures.facades.teal
                : style === 'white'
                  ? textures.facades.white
                  : style === 'khaki'
                    ? textures.facades.khaki
                    : textures.facades.glassOffice;
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        bumpMap: style === 'glassOffice' ? undefined : textures.concreteBump,
        bumpScale: 0.035,
        emissiveMap: style === 'glassOffice' ? undefined : textures.facades.emissiveWindows,
        emissive: new THREE.Color(0xffc97a),
        emissiveIntensity: 0,
        roughness: style === 'glassOffice' ? 0.28 : 0.84,
        metalness: style === 'glassOffice' ? 0.55 : 0.04,
      })
    );
    windowEmissiveMats.push(mat);
    return mat;
  };

  for (const b of CITY_BUILDINGS) {
    const bGroup = new THREE.Group();
    bGroup.position.set(b.x, 0, b.z);
    if (b.rotY) bGroup.rotation.y = b.rotY;

    if (b.style === 'village') {
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.w, b.h, b.d)), brickMat);
      body.position.y = b.h * 0.5;
      body.castShadow = true;
      body.receiveShadow = true;
      bGroup.add(body);

      const roof = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.78, 2.4, 4)),
        tileRoofMat
      );
      roof.position.y = b.h + 1.15;
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(b.w / Math.max(b.w, b.d), 1, b.d / Math.max(b.w, b.d));
      roof.castShadow = true;
      bGroup.add(roof);

      const door = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.4, 2.1, 0.2)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0x4b2e19, roughness: 0.85 }))
      );
      door.position.set(0, 1.05, b.d * 0.5 + 0.05);
      bGroup.add(door);
    } else {
      const fMat = makeFacadeMat(b.style, b.id);
      const mats = [fMat, fMat, roofMat, roofMat, fMat, fMat];
      const mainBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.w, b.h, b.d)), mats);
      mainBody.position.y = b.h * 0.5;
      mainBody.castShadow = true;
      mainBody.receiveShadow = true;
      bGroup.add(mainBody);

      // Raised concrete plinth foundation step
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.w + 0.35, 0.32, b.d + 0.35)), roofMat);
      plinth.position.y = 0.16;
      plinth.receiveShadow = true;
      bGroup.add(plinth);

      // Parapet wall + coping trim
      const pH = 0.9;
      const pT = 0.35;
      const pNorth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.w, pH, pT)), roofMat);
      pNorth.position.set(0, b.h + pH * 0.5, -b.d * 0.5 + pT * 0.5);
      const pSouth = pNorth.clone();
      pSouth.position.z = b.d * 0.5 - pT * 0.5;
      const pEast = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pT, pH, b.d)), roofMat);
      pEast.position.set(b.w * 0.5 - pT * 0.5, b.h + pH * 0.5, 0);
      const pWest = pEast.clone();
      pWest.position.x = -b.w * 0.5 + pT * 0.5;
      bGroup.add(pNorth, pSouth, pEast, pWest);

      const copingMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.85 }));
      const copeN = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.w + 0.16, 0.14, pT + 0.14)), copingMat);
      copeN.position.set(0, b.h + pH + 0.05, -b.d * 0.5 + pT * 0.5);
      const copeS = copeN.clone();
      copeS.position.z = b.d * 0.5 - pT * 0.5;
      bGroup.add(copeN, copeS);

      const mumty = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 2.4, 3.0)), roofMat);
      mumty.position.set(b.w * 0.25, b.h + 1.2, -b.d * 0.2);
      mumty.castShadow = true;
      bGroup.add(mumty);

      if (b.hasWaterTank) {
        const tankStand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.45, 1.5)), railDarkMat);
        tankStand.position.set(-b.w * 0.25, b.h + 0.22, b.d * 0.15);
        const tank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.9, 0.9, 1.5, 12)), tankMat);
        tank.position.set(-b.w * 0.25, b.h + 1.15, b.d * 0.15);
        tank.castShadow = true;
        bGroup.add(tankStand, tank);
      }

      // Outdoor AC compressor unit & dish antenna accent on larger buildings
      if (b.h >= 9 && b.style !== 'glassOffice') {
        const acBox = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.9, 0.62, 0.36)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 }))
        );
        acBox.position.set(b.w * 0.32, 6.2, b.d * 0.5 + 0.22);
        bGroup.add(acBox);
      }

      if (b.hasBalcony && b.h >= 10) {
        const balW = b.w * 0.72;
        for (const s of [-1, 1]) {
          const bal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(balW, 0.22, 1.1)), roofMat);
          bal.position.set(0, 4.4, s * (b.d * 0.5 + 0.5));
          const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(balW, 0.08, 0.12)), railDarkMat);
          topRail.position.set(0, 5.26, s * (b.d * 0.5 + 1.0));
          bGroup.add(bal, topRail);
          const count = Math.max(4, Math.floor(balW / 1.4));
          for (let bi = 0; bi <= count; bi++) {
            const bx = -balW * 0.5 + (bi / count) * balW;
            const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 5)), railDarkMat);
            post.position.set(bx, 4.86, s * (b.d * 0.5 + 1.0));
            bGroup.add(post);
          }
        }
      }

      if (b.awningColor) {
        const awningMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: b.awningColor,
            map: textures.awningStripedMap,
            roughness: 0.65,
            metalness: 0.08,
          })
        );
        const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(b.w * 0.9, 0.14, 2.2)), awningMat);
        awning.position.set(0, 3.3, b.d * 0.5 + 0.95);
        awning.rotation.x = 0.22;
        awning.castShadow = true;
        bGroup.add(awning);
      }

      if (b.signTitle) {
        const signTex = createSignboardTexture(
          b.signTitle,
          b.signSub || '',
          b.signBg || '#1e293b',
          b.signText || '#ffffff',
          b.signBorder || '#f59e0b',
          maxAnisotropy
        );
        disposables.push(signTex);
        const signW = Math.min(b.w * 0.88, 10.5);
        const signH = signW * 0.3;
        const signMesh = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(signW, signH, 0.22)),
          trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5 }))
        );
        const face = b.signFace || 'S';
        if (face === 'S') {
          signMesh.position.set(0, Math.min(4.8, b.h - 1.2), b.d * 0.5 + 0.18);
        } else if (face === 'N') {
          signMesh.position.set(0, Math.min(4.8, b.h - 1.2), -b.d * 0.5 - 0.18);
          signMesh.rotation.y = Math.PI;
        } else if (face === 'E') {
          signMesh.position.set(b.w * 0.5 + 0.18, Math.min(4.8, b.h - 1.2), 0);
          signMesh.rotation.y = Math.PI / 2;
        } else {
          signMesh.position.set(-b.w * 0.5 - 0.18, Math.min(4.8, b.h - 1.2), 0);
          signMesh.rotation.y = -Math.PI / 2;
        }
        bGroup.add(signMesh);
      }
    }

    if (b.id === 'hospital_main') {
      const redMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
      const crossH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.9, 0.26)), redMat);
      crossH.position.set(0, 11.2, -b.d * 0.5 - 0.18);
      const crossV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 3.2, 0.26)), redMat);
      crossV.position.set(0, 11.2, -b.d * 0.5 - 0.18);
      bGroup.add(crossH, crossV);
    }

    group.add(bGroup);
    physics.addBox(b.id, b.x, b.z, b.w, b.d, b.h);
  }

  // 5. Original Special Landmark Structures
  buildPetrolPump(group, PETROL_PUMP_ZONE.x, PETROL_PUMP_ZONE.z, disposables, physics, maxAnisotropy);
  buildRailwayDetails(group, disposables);
  buildBusStandShelter(group, 96, 88, disposables);
  buildFlagpole(group, 22, 85, 0x1e3a5f, disposables);
  buildFlagpole(group, 96, -84, 0xd97706, disposables);

  for (const shop of SHOP_LOCATIONS) {
    const stallGroup = new THREE.Group();
    stallGroup.position.set(shop.x, 0, shop.z + (shop.faceYaw === 0 ? -1.4 : 1.4));
    const counter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.2, 1.0, 1.0)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 }))
    );
    counter.position.y = 0.5;
    counter.castShadow = true;
    stallGroup.add(counter);

    const canopyColor = shop.id === 'tea' ? 0xd97706 : shop.id === 'grocery' ? 0x15803d : 0x1d4ed8;
    const canopy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.6, 0.12, 1.8)),
      trackMat(new THREE.MeshStandardMaterial({ color: canopyColor, roughness: 0.7 }))
    );
    canopy.position.y = 2.6;
    stallGroup.add(canopy);
    for (const px of [-1.5, 1.5]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6)), railDarkMat);
      p.position.set(px, 1.3, 0);
      stallGroup.add(p);
    }
    group.add(stallGroup);
  }

  // 6. NEW DTO VIBES STRUCTURES (Walkable 3D interiors directly in the city!)
  buildShowroom(group, SHOWROOM_ZONE.x, SHOWROOM_ZONE.z, disposables, physics, maxAnisotropy, showroomTurntables, windowEmissiveMats);
  const { updateHouseSign } = buildPersonalHouse(
    group,
    PERSONAL_HOUSE_ZONE.x,
    PERSONAL_HOUSE_ZONE.z,
    disposables,
    physics,
    maxAnisotropy,
    houseUpgradeMeshes
  );
  const washSprayGroup = buildCarWash(group, CAR_WASH_ZONE.x, CAR_WASH_ZONE.z, disposables, physics, maxAnisotropy);
  buildAutoService(group, AUTO_SERVICE_ZONE.x, AUTO_SERVICE_ZONE.z, disposables, physics, maxAnisotropy);

  // 7. Traffic Lights
  for (const inter of TRAFFIC_LIGHT_INTERSECTIONS) {
    const cornerX = inter.x + ROAD_WIDTH * 0.5 + 1.4;
    const cornerZ = inter.z + ROAD_WIDTH * 0.5 + 1.4;
    const poleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.55, metalness: 0.7 }));
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8)), poleMat);
    pole.position.set(cornerX, 2.6, cornerZ);
    pole.castShadow = true;
    group.add(pole);

    const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 1.3, 0.5)), poleMat);
    head.position.set(cornerX, 5.0, cornerZ);
    group.add(head);

    const nsMatRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 }));
    const nsMatGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.1 }));
    const ewMatRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.1 }));
    const ewMatGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.5 }));

    const bulbGeo = trackGeo(new THREE.SphereGeometry(0.14, 8, 8));
    const nsR = new THREE.Mesh(bulbGeo, nsMatRed);
    nsR.position.set(cornerX, 5.3, cornerZ + 0.28);
    const nsG = new THREE.Mesh(bulbGeo, nsMatGreen);
    nsG.position.set(cornerX, 4.7, cornerZ + 0.28);
    const ewR = new THREE.Mesh(bulbGeo, ewMatRed);
    ewR.position.set(cornerX - 0.28, 5.3, cornerZ);
    const ewG = new THREE.Mesh(bulbGeo, ewMatGreen);
    ewG.position.set(cornerX - 0.28, 4.7, cornerZ);
    group.add(nsR, nsG, ewR, ewG);

    trafficLights.push({ id: inter.id, x: inter.x, z: inter.z, nsMatRed, nsMatGreen, ewMatRed, ewMatGreen });
  }

  // 8. Streetlights, overhead wires & reconstructed Medininagar landmarks
  const streetLampBulbs = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff3d0, emissive: 0xffc66d, emissiveIntensity: 0.0 })
  );
  const medininagarLandmarks = buildMedininagarLandmarks(
    textures,
    physics,
    maxAnisotropy,
    streetLampBulbs
  );
  group.add(medininagarLandmarks.group);
  disposables.push(medininagarLandmarks);

  const daltonganjCore = buildDaltonganjCityCore(
    textures,
    physics,
    maxAnisotropy,
    streetLampBulbs
  );
  group.add(daltonganjCore.group);
  disposables.push(daltonganjCore);

  const redmaCity = buildRedmaCity(
    textures,
    physics,
    maxAnisotropy,
    streetLampBulbs
  );
  group.add(redmaCity.group);
  disposables.push(redmaCity);

  const sudnaCity = buildSudnaCity(
    textures,
    physics,
    maxAnisotropy,
    streetLampBulbs
  );
  group.add(sudnaCity.group);
  disposables.push(sudnaCity);

  const baralotaCity = buildBaralotaCity(
    textures,
    physics,
    maxAnisotropy,
    streetLampBulbs
  );
  group.add(baralotaCity.group);
  disposables.push(baralotaCity);

  const chiyankiCity = buildChiyankiCity(
    textures,
    physics,
    maxAnisotropy,
    streetLampBulbs
  );
  group.add(chiyankiCity.group);
  disposables.push(chiyankiCity);

  const jamuneRajwadihCity = buildJamuneRajwadihCity(
    textures,
    physics,
    maxAnisotropy,
    streetLampBulbs
  );
  group.add(jamuneRajwadihCity.group);
  disposables.push(jamuneRajwadihCity);

  buildPromotionPosters(group, physics, maxAnisotropy, disposables);

  const poleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.65 }));
  const lampPositions: [number, number, number][] = [];
  for (const rx of [-70, 0, 70]) {
    for (let z = -105; z <= 105; z += 35) {
      if (EW_ROADS.some((ez) => Math.abs(z - ez) < 12)) continue;
      lampPositions.push([rx + ROAD_WIDTH * 0.5 + 1.2, z, -1]);
      lampPositions.push([rx - ROAD_WIDTH * 0.5 - 1.2, z, 1]);
    }
  }
  // Outer East Avenue & House Avenue lights
  for (let z = -110; z <= 140; z += 32) lampPositions.push([158.5, z, 1]);
  for (let x = -90; x <= 140; x += 32) lampPositions.push([x, 155, -1]);
  // Evenly spaced lamps along all East-West city roads (avoiding NS intersections)
  for (const rz of EW_ROADS) {
    for (let x = -112; x <= 128; x += 28) {
      if (NS_ROADS.some((nx) => Math.abs(x - nx) < 12)) continue;
      lampPositions.push([x, rz + ROAD_WIDTH * 0.5 + 1.2, -1]);
    }
  }

  const lampPostGeo = trackGeo(new THREE.CylinderGeometry(0.07, 0.1, 6.2, 6));
  const lampArmGeo = trackGeo(new THREE.BoxGeometry(1.4, 0.08, 0.08));
  const lampBulbGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.14, 0.28));

  const instPosts = new THREE.InstancedMesh(lampPostGeo, poleMat, lampPositions.length);
  const instArms = new THREE.InstancedMesh(lampArmGeo, poleMat, lampPositions.length);
  const instBulbs = new THREE.InstancedMesh(lampBulbGeo, streetLampBulbs, lampPositions.length);
  const dummy = new THREE.Object3D();
  lampPositions.forEach(([lx, lz, dir], idx) => {
    dummy.position.set(lx, 3.1, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    instPosts.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(lx + dir * 0.65, 6.1, lz);
    dummy.updateMatrix();
    instArms.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(lx + dir * 1.2, 6.0, lz);
    dummy.updateMatrix();
    instBulbs.setMatrixAt(idx, dummy.matrix);
  });
  instPosts.computeBoundingSphere();
  instArms.computeBoundingSphere();
  instBulbs.computeBoundingSphere();
  group.add(instPosts, instArms, instBulbs);

  const wireMat = trackMat(new THREE.LineBasicMaterial({ color: 0x1e293b }));
  for (let z = -105; z < 105; z += 35) {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 8; s++) {
      const t = s / 8;
      pts.push(new THREE.Vector3(ROAD_WIDTH * 0.5 + 1.2, 5.7 - Math.sin(t * Math.PI) * 0.55, z + t * 35));
    }
    group.add(new THREE.Line(trackGeo(new THREE.BufferGeometry().setFromPoints(pts)), wireMat));
  }

  // 9. Rich Jharkhand Greenery (Self-validated against RoadGraph & CITY_BUILDINGS — zero road/building hits)
  const distToRoadEdge = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => {
    const dx = bx - ax;
    const dz = bz - az;
    const l2 = dx * dx + dz * dz;
    if (l2 < 1e-6) return Math.hypot(px - ax, pz - az);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
    return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
  };
  const isValidTreeSpot = (tx: number, tz: number, roadClearance = 8.4): boolean => {
    if (tx < -145 && tx > -224) return false; // Riverbank & bridge channel
    if (tx >= 196 && tx <= 300 && tz >= -220 && tz <= 168) return false; // Redma City zones
    if (tx >= -172 && tx <= 340 && tz >= -465 && tz <= -258) return false; // Sudna, Shantipuri, Market & Baralota zones
    if (tx >= 350 && tx <= 750 && tz >= -775 && tz <= -435) return false; // Baralota North/South, GLA College, Prof Colony, Hanuma Nagar, Pokhraha Khurd & Jonr
    if (tx >= 210 && tx <= 466 && tz >= 238 && tz <= 410) return false; // Chiyanki Village, NH-75, Hill Park & Chiyanki Pahad
    if (tx >= 530 && tx <= 780 && tz >= 236 && tz <= 420) return false; // Jamune & Rajwadih Village World (Update 07)
    if (Math.abs(tx - PETROL_PUMP_ZONE.x) < 16 && Math.abs(tz - PETROL_PUMP_ZONE.z) < 16) return false;
    for (const b of CITY_BUILDINGS) {
      if (Math.abs(tx - b.x) < b.w * 0.5 + 2.4 && Math.abs(tz - b.z) < b.d * 0.5 + 2.4) return false;
    }
    for (const e of ROAD_GRAPH_EDGES) {
      if (distToRoadEdge(tx, tz, e.a.x, e.a.z, e.b.x, e.b.z) < roadClearance) return false;
    }
    return true;
  };

  const treeSpots: [number, number][] = [];
  for (const rz of [-120, -70, 0, 70, 120]) {
    for (let x = -134; x <= 146; x += 26) {
      if (NS_ROADS.some((nx) => Math.abs(x - nx) < 14)) continue;
      const tz = rz + ROAD_WIDTH * 0.5 + 4.4;
      if (isValidTreeSpot(x, tz, 8.2)) treeSpots.push([x, tz]);
    }
  }
  for (let i = 0; i < 65; i++) {
    const angle = (i / 65) * Math.PI * 2;
    const dist = 205 + (i % 5) * 18;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    if (Math.abs(tz) < 14 && tx < -120) continue;
    if (isValidTreeSpot(tx, tz, 9.0)) treeSpots.push([tx, tz]);
  }
  // Avenue trees flanking personal house avenue (skips Betla Highway crossing at x=0)
  for (let x = -60; x <= 110; x += 28) {
    if (isValidTreeSpot(x, 174, 9.5)) treeSpots.push([x, 174]);
  }

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.34, 3.6, 8));
  const branchGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.13, 2.1, 6));
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.barkMap,
      roughness: 0.95,
      metalness: 0,
    })
  );
  const leafCardGeo = trackGeo(new THREE.PlaneGeometry(3.2, 3.2));
  const leafCardMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.leafClusterMap,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0,
    })
  );

  const leafCardsPerTree = 5;
  const instTrunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpots.length);
  const instBranches = new THREE.InstancedMesh(branchGeo, trunkMat, treeSpots.length * 2);
  const instLeaves = new THREE.InstancedMesh(leafCardGeo, leafCardMat, treeSpots.length * leafCardsPerTree);
  const treeColors = [
    new THREE.Color(0x4b6336),
    new THREE.Color(0x3f542d),
    new THREE.Color(0x596b3d),
    new THREE.Color(0x364a28),
  ];

  treeSpots.forEach(([tx, tz], i) => {
    const sc = 0.85 + ((i * 37) % 30) / 100;
    const baseYaw = (i * 1.1) % (Math.PI * 2);
    dummy.position.set(tx, 1.8 * sc, tz);
    dummy.rotation.set(0, baseYaw, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instTrunks.setMatrixAt(i, dummy.matrix);
    physics.addCircle(`city_tree_${i}`, tx, tz, 0.42 * sc, 4.2 * sc);

    // Two diverging structural branches per tree
    for (let b = 0; b < 2; b++) {
      const ba = baseYaw + b * 2.4;
      dummy.position.set(tx + Math.cos(ba) * 0.45 * sc, 3.45 * sc, tz + Math.sin(ba) * 0.45 * sc);
      dummy.rotation.set(0.45 * Math.sin(ba), ba, -0.45 * Math.cos(ba));
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      instBranches.setMatrixAt(i * 2 + b, dummy.matrix);
    }

    // Layered angled alpha-cutout leaf cards forming an airy natural crown
    const col = treeColors[i % treeColors.length];
    const offsets: [number, number, number, number, number, number, number][] = [
      [0, 4.7, 0, 0, baseYaw, 0, 1.15],
      [0.6, 4.2, 0.35, 0.25, baseYaw + 1.05, 0.18, 0.96],
      [-0.55, 4.25, -0.3, -0.22, baseYaw + 2.1, -0.16, 0.98],
      [0.15, 5.25, -0.2, Math.PI * 0.38, baseYaw + 0.6, 0.1, 0.92],
      [-0.35, 4.0, 0.55, -0.32, baseYaw + 2.8, 0.22, 0.86],
    ];
    offsets.forEach(([ox, oy, oz, rx, ry, rz, lsc], ci) => {
      dummy.position.set(tx + ox * sc, oy * sc, tz + oz * sc);
      dummy.rotation.set(rx, ry, rz);
      dummy.scale.set(sc * lsc, sc * lsc, 1);
      dummy.updateMatrix();
      const idx = i * leafCardsPerTree + ci;
      instLeaves.setMatrixAt(idx, dummy.matrix);
      instLeaves.setColorAt(idx, col);
    });
  });
  instTrunks.computeBoundingSphere();
  instBranches.computeBoundingSphere();
  instLeaves.computeBoundingSphere();
  if (instLeaves.instanceColor) instLeaves.instanceColor.needsUpdate = true;
  group.add(instTrunks, instBranches, instLeaves);

  // Decorative curved-frond palms around Showroom & Personal House
  const palmSpots: [number, number][] = [
    [SHOWROOM_ZONE.x - 16, SHOWROOM_ZONE.z - 12],
    [SHOWROOM_ZONE.x - 16, SHOWROOM_ZONE.z + 12],
    [SHOWROOM_ZONE.x + 15, SHOWROOM_ZONE.z - 12],
    [SHOWROOM_ZONE.x + 15, SHOWROOM_ZONE.z + 12],
    [PERSONAL_HOUSE_ZONE.x - 15, PERSONAL_HOUSE_ZONE.z - 16],
    [PERSONAL_HOUSE_ZONE.x + 15, PERSONAL_HOUSE_ZONE.z - 16],
    [PERSONAL_HOUSE_ZONE.x - 15, PERSONAL_HOUSE_ZONE.z + 10],
    [PERSONAL_HOUSE_ZONE.x + 15, PERSONAL_HOUSE_ZONE.z + 10],
    [152, 92],
    [152, 124],
    [154, -42],
  ];
  const palmTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.25, 6.2, 8));
  const palmSegGeo = trackGeo(new THREE.BoxGeometry(1.55, 0.08, 0.62));
  const palmLeafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3e5c30,
      map: textures.leafClusterMap,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
      roughness: 0.84,
    })
  );
  for (const [px, pz] of palmSpots) {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    const t = new THREE.Mesh(palmTrunkGeo, trunkMat);
    t.position.y = 3.1;
    pg.add(t);
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * Math.PI * 2;
      const fg = new THREE.Group();
      fg.position.set(0, 6.1, 0);
      fg.rotation.y = -a;
      const seg1 = new THREE.Mesh(palmSegGeo, palmLeafMat);
      seg1.position.set(0.7, 0.25, 0);
      seg1.rotation.z = 0.28;
      const seg2 = new THREE.Mesh(palmSegGeo, palmLeafMat);
      seg2.position.set(2.05, 0.02, 0);
      seg2.rotation.z = -0.34;
      seg2.scale.set(0.92, 1, 0.78);
      fg.add(seg1, seg2);
      pg.add(fg);
    }
    group.add(pg);
    lodSmallProps.push(pg);
  }

  // Flowering bushes & shrubs near chowk and residential roads
  const bushGeo = trackGeo(new THREE.DodecahedronGeometry(0.85, 0));
  const bushMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x465c34, roughness: 0.94 }));
  const flowerColors = [0xf43f5e, 0xfbbf24, 0xfb923c, 0xc084fc];
  const flowerGeo = trackGeo(new THREE.SphereGeometry(0.18, 6, 6));
  const bushSpots: [number, number][] = [
    [-8, 12], [8, 12], [-8, -12], [8, -12],
    [PERSONAL_HOUSE_ZONE.x - 9, PERSONAL_HOUSE_ZONE.z - 12],
    [PERSONAL_HOUSE_ZONE.x + 9, PERSONAL_HOUSE_ZONE.z - 12],
    [PERSONAL_HOUSE_ZONE.x - 10, PERSONAL_HOUSE_ZONE.z - 4],
    [SHOWROOM_ZONE.x - 13, SHOWROOM_ZONE.z - 7],
    [SHOWROOM_ZONE.x - 13, SHOWROOM_ZONE.z + 7],
    [CAR_WASH_ZONE.x - 10, CAR_WASH_ZONE.z - 8],
    [CAR_WASH_ZONE.x - 10, CAR_WASH_ZONE.z + 8],
  ];
  bushSpots.forEach(([bx, bz], i) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0.48, bz);
    bg.add(new THREE.Mesh(bushGeo, bushMat));
    const fm = trackMat(new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.6 }));
    for (let k = 0; k < 3; k++) {
      const fl = new THREE.Mesh(flowerGeo, fm);
      fl.position.set((k - 1) * 0.45, 0.55, (k % 2 === 0 ? 1 : -1) * 0.25);
      bg.add(fl);
    }
    group.add(bg);
    lodSmallProps.push(bg);
  });

  // 10. Mission Beacon Marker (Amber) + Active Job Beacon Marker (Cyan/Emerald)
  const missionBeacon = createBeacon(0xf59e0b, 0xfbbf24, trackGeo, trackMat);
  missionBeacon.visible = false;
  group.add(missionBeacon);

  const jobBeacon = createBeacon(0x10b981, 0x34d399, trackGeo, trackMat);
  jobBeacon.visible = false;
  group.add(jobBeacon);

  // 11. 3D GPS Blue Navigation Line & Floating Chevrons
  const gpsLineGeo = trackGeo(new THREE.BufferGeometry());
  gpsLineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(120 * 3), 3));
  gpsLineGeo.setDrawRange(0, 0);
  const gpsLineMat = trackMat(new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 }));
  const gpsLine = new THREE.Line(gpsLineGeo, gpsLineMat);
  gpsLine.frustumCulled = false;
  group.add(gpsLine);

  const chevGeo = trackGeo(new THREE.ConeGeometry(0.65, 1.35, 3));
  chevGeo.rotateX(Math.PI / 2);
  const chevMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82 })
  );
  const gpsChevrons: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const ch = new THREE.Mesh(chevGeo, chevMat);
    ch.visible = false;
    group.add(ch);
    gpsChevrons.push(ch);
  }

  return {
    group,
    trafficLights,
    streetLampBulbs,
    windowEmissiveMats,
    asphaltMaterials,
    waterMaterial,
    waterTexture: textures.waterMap,
    missionBeacon,
    jobBeacon,
    showroomTurntables,
    houseUpgradeMeshes,
    updateHouseSign,
    washSprayGroup,
    gpsLine,
    gpsLineGeo,
    gpsChevrons,
    cloudsGroup,
    lodSmallProps,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function createBeacon(
  beamHex: number,
  ringHex: number,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T
): THREE.Group {
  const g = new THREE.Group();
  const beam = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.1, 1.4, 24, 16, 1, true)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: beamHex,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );
  beam.position.y = 12;
  const ring = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.6, 0.2, 8, 28)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: ringHex,
        emissive: beamHex,
        emissiveIntensity: 1.8,
      })
    )
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.22;
  g.add(beam, ring);
  return g;
}

function buildShowroom(
  parent: THREE.Group,
  x: number,
  z: number,
  disposables: { dispose: () => void }[],
  physics: PhysicsWorld,
  maxAniso: number,
  turntables: THREE.Object3D[],
  windowEmissiveMats: THREE.MeshStandardMaterial[]
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.18 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.25 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.28,
    roughness: 0.08,
    metalness: 0.4,
    side: THREE.DoubleSide,
  });
  const stripMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.4,
  });
  windowEmissiveMats.push(stripMat);

  const floorGeo = new THREE.BoxGeometry(26, 0.2, 24);
  const roofGeo = new THREE.BoxGeometry(27.6, 0.7, 25.6);
  const signTex = createSignboardTexture('DTO VIBES MOTORS', 'PREMIUM CAR & TRUCK SHOWROOM', '#0f172a', '#fef08a', '#f59e0b', maxAniso);
  const signGeo = new THREE.BoxGeometry(16, 2.8, 0.35);
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, emissive: 0x332200, emissiveIntensity: 0.45, roughness: 0.35 });
  disposables.push(floorMat, wallMat, goldMat, glassMat, stripMat, floorGeo, roofGeo, signTex, signGeo, signMat);

  // Polished showroom floor & roof
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = 0.06;
  floor.receiveShadow = true;
  g.add(floor);

  const roof = new THREE.Mesh(roofGeo, wallMat);
  roof.position.y = 6.6;
  roof.castShadow = true;
  g.add(roof);

  // Gold roof fascia
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(27.8, 0.35, 25.8), goldMat);
  fascia.position.y = 6.2;
  g.add(fascia);
  disposables.push(fascia.geometry);

  // Back wall (East), North & South walls — WEST side wide open for walking inside!
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.2, 24), wallMat);
  backWall.position.set(12.7, 3.1, 0);
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(26, 6.2, 0.6), glassMat);
  northWall.position.set(0, 3.1, -11.7);
  const southWall = new THREE.Mesh(new THREE.BoxGeometry(26, 6.2, 0.6), glassMat);
  southWall.position.set(0, 3.1, 11.7);
  g.add(backWall, northWall, southWall);
  disposables.push(backWall.geometry, northWall.geometry, southWall.geometry);

  physics.addBox('showroom_back', x + 12.7, z, 0.8, 24, 6.2);
  physics.addBox('showroom_north', x, z - 11.7, 26, 0.8, 6.2);
  physics.addBox('showroom_south', x, z + 11.7, 26, 0.8, 6.2);

  // Glowing ceiling light strips
  for (const lz of [-7, 0, 7]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(19, 0.12, 0.55), stripMat);
    strip.position.set(0, 6.22, lz);
    g.add(strip);
    disposables.push(strip.geometry);
  }

  // Front fascia columns flanking open entrance (west side x = -12.8)
  for (const cz of [-11.5, -5.5, 5.5, 11.5]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 6.2, 10), goldMat);
    col.position.set(-12.6, 3.1, cz);
    g.add(col);
    disposables.push(col.geometry);
  }

  // Big DTO VIBES MOTORS sign facing East Avenue
  const sign = new THREE.Mesh(signGeo, signMat);
  sign.position.set(-13.9, 7.6, 0);
  sign.rotation.y = -Math.PI / 2;
  g.add(sign);

  // Massive Multi-Storey Upper Glass Mezzanine Floor (Mega Update 4.0)
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(27.2, 0.45, 25.2), wallMat);
  upperDeck.position.set(0, 6.7, 0);
  const upperNorth = new THREE.Mesh(new THREE.BoxGeometry(26, 5.4, 0.5), glassMat);
  upperNorth.position.set(0, 9.6, -11.7);
  const upperSouth = new THREE.Mesh(new THREE.BoxGeometry(26, 5.4, 0.5), glassMat);
  upperSouth.position.set(0, 9.6, 11.7);
  const upperWest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.4, 24), glassMat);
  upperWest.position.set(-12.6, 9.6, 0);
  const upperBack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.4, 24), wallMat);
  upperBack.position.set(12.7, 9.6, 0);
  const topRoof = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.75, 26.4), wallMat);
  topRoof.position.set(0, 12.6, 0);
  const topGold = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.4, 26.6), goldMat);
  topGold.position.set(0, 12.15, 0);
  const roofSign = new THREE.Mesh(new THREE.BoxGeometry(18, 3.2, 0.4), signMat);
  roofSign.position.set(-13.4, 14.4, 0);
  roofSign.rotation.y = -Math.PI / 2;
  g.add(upperDeck, upperNorth, upperSouth, upperWest, upperBack, topRoof, topGold, roofSign);
  disposables.push(
    upperDeck.geometry,
    upperNorth.geometry,
    upperSouth.geometry,
    upperWest.geometry,
    upperBack.geometry,
    topRoof.geometry,
    topGold.geometry,
    roofSign.geometry
  );

  // Illuminated showroom zone signage pillars (Luxury / SUV / Sports / Trucks)
  const zoneSignTex = createSignboardTexture('LUXURY · SUV · SPORTS · TRUCKS', 'TEST DRIVE · CUSTOMIZE · FINANCE', '#0f172a', '#38bdf8', '#f59e0b', maxAniso);
  disposables.push(zoneSignTex);
  const zoneBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.8, 12),
    new THREE.MeshStandardMaterial({ map: zoneSignTex, emissive: 0x0c4a6e, emissiveIntensity: 0.4 })
  );
  zoneBoard.position.set(11.9, 4.2, 0);
  g.add(zoneBoard);
  disposables.push(zoneBoard.geometry, zoneBoard.material as THREE.Material);

  // Reception desk inside
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 4.6), wallMat);
  desk.position.set(9.5, 0.65, 0);
  g.add(desk);
  disposables.push(desk.geometry);
  physics.addBox('showroom_desk', x + 9.5, z, 2.0, 4.6, 1.1);

  // 3 rotating display turntables with sculpted showcase cars
  const podMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.65 });
  const rimGlow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.5 });
  const carGeo = new THREE.BoxGeometry(2.0, 0.72, 4.1);
  const cabGeo = new THREE.BoxGeometry(1.75, 0.58, 2.0);
  const carColors = [0xdc2626, 0x2563eb, 0xf59e0b];
  disposables.push(podMat, rimGlow, carGeo, cabGeo);

  const spots: [number, number][] = [
    [-2.5, -6.5],
    [1.8, 0],
    [-2.5, 6.5],
  ];
  spots.forEach(([sx, sz], idx) => {
    const tt = new THREE.Group();
    tt.position.set(sx, 0.2, sz);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.24, 24), podMat);
    const glow = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.08, 8, 32), rimGlow);
    glow.rotation.x = Math.PI / 2;
    glow.position.y = 0.04;
    const pMat = new THREE.MeshStandardMaterial({ color: carColors[idx], roughness: 0.16, metalness: 0.78 });
    const body = new THREE.Mesh(carGeo, pMat);
    body.position.y = 0.68;
    const cab = new THREE.Mesh(cabGeo, glassMat);
    cab.position.set(0, 1.28, -0.15);
    disposables.push(pad.geometry, glow.geometry, pMat);
    tt.add(pad, glow, body, cab);
    g.add(tt);
    turntables.push(tt);
  });

  // Apron driveway + marked outdoor parking bays
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 28),
    new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.8 })
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(-15, 0.03, 0);
  apron.receiveShadow = true;
  g.add(apron);
  disposables.push(apron.geometry, apron.material as THREE.Material);

  const bayMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.65 });
  disposables.push(bayMat);
  for (let pz = -10; pz <= 10; pz += 5) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.16), bayMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(-18.5, 0.045, pz);
    g.add(stripe);
    disposables.push(stripe.geometry);
  }

  parent.add(g);
}

function buildPersonalHouse(
  parent: THREE.Group,
  x: number,
  z: number,
  disposables: { dispose: () => void }[],
  physics: PhysicsWorld,
  maxAniso: number,
  upgradeMeshes: Record<string, THREE.Object3D>
): { updateHouseSign: (houseName: string, societyName: string) => void } {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const wallCream = new THREE.MeshStandardMaterial({ color: 0xf5efe2, roughness: 0.85 });
  const wallAccent = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.78 });
  const wallCompound = new THREE.MeshStandardMaterial({ color: 0xe2d8c5, roughness: 0.9 });
  const floorTile = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.35, metalness: 0.05 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.94 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.72 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.88 });
  const bedMat = new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.88 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.8 });
  disposables.push(wallCream, wallAccent, wallCompound, floorTile, lawnMat, woodMat, sofaMat, bedMat, metalMat, goldMat);

  // Compound lawn plot
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(30, 0.14, 28), lawnMat);
  lawn.position.set(0, 0.04, 0);
  lawn.receiveShadow = true;
  g.add(lawn);
  disposables.push(lawn.geometry);

  // Driveway apron from gate (north side z = -14) to house parking
  const drive = new THREE.Mesh(new THREE.BoxGeometry(8, 0.18, 22), floorTile);
  drive.position.set(8, 0.05, -7);
  drive.receiveShadow = true;
  g.add(drive);
  disposables.push(drive.geometry);

  // Compound boundary walls (open gate at north center-east z = -14)
  const wN1 = new THREE.Mesh(new THREE.BoxGeometry(11, 1.8, 0.45), wallCompound);
  wN1.position.set(-9.5, 0.9, -13.8);
  const wN2 = new THREE.Mesh(new THREE.BoxGeometry(7, 1.8, 0.45), wallCompound);
  wN2.position.set(11.5, 0.9, -13.8);
  const wS = new THREE.Mesh(new THREE.BoxGeometry(30, 1.8, 0.45), wallCompound);
  wS.position.set(0, 0.9, 13.8);
  const wW = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.8, 28), wallCompound);
  wW.position.set(-14.8, 0.9, 0);
  const wE = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.8, 28), wallCompound);
  wE.position.set(14.8, 0.9, 0);
  g.add(wN1, wN2, wS, wW, wE);
  disposables.push(wN1.geometry, wN2.geometry, wS.geometry, wW.geometry, wE.geometry);

  physics.addBox('house_wS', x, z + 13.8, 30, 0.6, 1.8);
  physics.addBox('house_wW', x - 14.8, z, 0.6, 28, 1.8);
  physics.addBox('house_wE', x + 14.8, z, 0.6, 28, 1.8);
  physics.addBox('house_wN1', x - 9.5, z - 13.8, 11, 0.6, 1.8);
  physics.addBox('house_wN2', x + 11.5, z - 13.8, 7, 0.6, 1.8);

  // Dynamic Gate Arch & Nameplate Signboard (Updates live with each Player Profile!)
  const pillarGeo = new THREE.BoxGeometry(0.85, 3.6, 0.85);
  const pLeft = new THREE.Mesh(pillarGeo, wallAccent);
  pLeft.position.set(-3.4, 1.8, -13.8);
  const pRight = new THREE.Mesh(pillarGeo, wallAccent);
  pRight.position.set(3.4, 1.8, -13.8);
  g.add(pLeft, pRight);
  disposables.push(pillarGeo);

  let currentSignTex = createSignboardTexture(
    'ABHISHA GAMING HOUSE',
    'PALAMU RESIDENCY',
    '#0f172a',
    '#fef3c7',
    '#f59e0b',
    maxAniso
  );
  const signMat = new THREE.MeshStandardMaterial({ map: currentSignTex, roughness: 0.35, emissive: 0x221800, emissiveIntensity: 0.35 });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.85, 0.28), signMat);
  signBoard.position.set(0, 4.15, -13.8);
  g.add(signBoard);
  disposables.push(signBoard.geometry, signMat);

  const updateHouseSign = (houseName: string, societyName: string) => {
    const oldTex = currentSignTex;
    currentSignTex = createSignboardTexture(
      houseName.toUpperCase(),
      societyName.toUpperCase(),
      '#0f172a',
      '#fef3c7',
      '#f59e0b',
      maxAniso
    );
    signMat.map = currentSignTex;
    signMat.needsUpdate = true;
    oldTex.dispose();
  };

  // Main Walkable Villa Structure (Ground Floor Open Front Door facing North)
  const houseFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 13), floorTile);
  houseFloor.position.set(-3, 0.14, 3);
  houseFloor.receiveShadow = true;
  g.add(houseFloor);
  disposables.push(houseFloor.geometry);

  // Outer villa walls (open doorway gap on north wall at x = -3)
  const hBack = new THREE.Mesh(new THREE.BoxGeometry(16, 4.0, 0.45), wallCream);
  hBack.position.set(-3, 2.0, 9.3);
  const hWest = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.0, 13), wallCream);
  hWest.position.set(-10.8, 2.0, 3);
  const hEast = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.0, 13), wallCream);
  hEast.position.set(4.8, 2.0, 3);
  const hFrontL = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.0, 0.45), wallCream);
  hFrontL.position.set(-8.0, 2.0, -3.3);
  const hFrontR = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.0, 0.45), wallCream);
  hFrontR.position.set(2.0, 2.0, -3.3);
  g.add(hBack, hWest, hEast, hFrontL, hFrontR);
  disposables.push(hBack.geometry, hWest.geometry, hEast.geometry, hFrontL.geometry, hFrontR.geometry);

  physics.addBox('house_back', x - 3, z + 9.3, 16, 0.6, 4.0);
  physics.addBox('house_west', x - 10.8, z + 3, 0.6, 13, 4.0);
  physics.addBox('house_east', x + 4.8, z + 3, 0.6, 13, 4.0);
  physics.addBox('house_fL', x - 8.0, z - 3.3, 5.6, 0.6, 4.0);
  physics.addBox('house_fR', x + 2.0, z - 3.3, 5.6, 0.6, 4.0);

  // Upper floor & balcony overhang
  const upperSlab = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.42, 14.5), wallCream);
  upperSlab.position.set(-3, 4.2, 2.6);
  const upperBox = new THREE.Mesh(new THREE.BoxGeometry(14.5, 3.6, 10), wallAccent);
  upperBox.position.set(-3, 6.2, 4.2);
  upperBox.castShadow = true;
  const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(17, 0.95, 0.14), metalMat);
  balconyRail.position.set(-3, 4.85, -4.4);
  g.add(upperSlab, upperBox, balconyRail);
  disposables.push(upperSlab.geometry, upperBox.geometry, balconyRail.geometry);

  // Interior furniture: Living room sofa + TV + table
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.82, 1.3), sofaMat);
  sofa.position.set(-6.5, 0.55, 1.5);
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 1.0), woodMat);
  coffeeTable.position.set(-6.5, 0.36, 3.5);
  const tvUnit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 0.25), metalMat);
  tvUnit.position.set(-6.5, 1.5, 8.8);
  // Bedroom bed + wardrobe
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.62, 3.2), bedMat);
  bed.position.set(1.6, 0.46, 6.6);
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 0.8), woodMat);
  wardrobe.position.set(3.4, 1.35, 0.2);
  // Kitchen counter
  const kitchen = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.05, 1.0), wallCompound);
  kitchen.position.set(-1.5, 0.66, 8.2);
  g.add(sofa, coffeeTable, tvUnit, bed, wardrobe, kitchen);
  disposables.push(sofa.geometry, coffeeTable.geometry, tvUnit.geometry, bed.geometry, wardrobe.geometry, kitchen.geometry);

  // Toggleable Upgrade Props (shown when unlocked via Home Modal)
  const carport = new THREE.Group();
  const cpRoof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 8.8), metalMat);
  cpRoof.position.set(8.5, 3.6, -2);
  carport.add(cpRoof);
  for (const px of [5.3, 11.7]) {
    for (const pz of [-6, 2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.6, 8), goldMat);
      col.position.set(px, 1.8, pz);
      carport.add(col);
      disposables.push(col.geometry);
    }
  }
  disposables.push(cpRoof.geometry);
  carport.visible = false;
  g.add(carport);
  upgradeMeshes.carport = carport;

  const fountain = new THREE.Group();
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.6, 16), floorTile);
  basin.position.set(-9, 0.35, -8);
  const waterDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.3 })
  );
  waterDisc.position.set(-9, 0.66, -8);
  fountain.add(basin, waterDisc);
  disposables.push(basin.geometry, waterDisc.geometry, waterDisc.material as THREE.Material);
  fountain.visible = false;
  g.add(fountain);
  upgradeMeshes.garden_fountain = fountain;

  const solar = new THREE.Group();
  const panelMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.2, metalness: 0.8 });
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 2.2), panelMat);
    p.position.set(-7 + i * 4, 8.2, 4.2);
    p.rotation.x = 0.28;
    solar.add(p);
    disposables.push(p.geometry);
  }
  disposables.push(panelMat);
  solar.visible = false;
  g.add(solar);
  upgradeMeshes.solar_roof = solar;

  const pool = new THREE.Group();
  const poolFrame = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.28, 5.2), floorTile);
  poolFrame.position.set(9, 0.14, 7.5);
  const poolWater = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 4.3),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.12, metalness: 0.3 })
  );
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.set(9, 0.3, 7.5);
  pool.add(poolFrame, poolWater);
  disposables.push(poolFrame.geometry, poolWater.geometry, poolWater.material as THREE.Material);
  pool.visible = false;
  g.add(pool);
  upgradeMeshes.pool = pool;

  const secLights = new THREE.Group();
  const lampOrbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 2.0 });
  for (const [lx, lz] of [[-13, -12], [13, -12], [-13, 12], [13, 12]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.8, 6), metalMat);
    post.position.set(lx, 1.4, lz);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), lampOrbMat);
    orb.position.set(lx, 2.9, lz);
    secLights.add(post, orb);
    disposables.push(post.geometry, orb.geometry);
  }
  disposables.push(lampOrbMat);
  secLights.visible = false;
  g.add(secLights);
  upgradeMeshes.security_lights = secLights;

  parent.add(g);
  return { updateHouseSign };
}

function buildCarWash(
  parent: THREE.Group,
  x: number,
  z: number,
  disposables: { dispose: () => void }[],
  physics: PhysicsWorld,
  maxAniso: number
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const wetFloor = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.18, metalness: 0.35 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.35, metalness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
  const signTex = createSignboardTexture('CAR WASH & DETAILING', 'WATER SPRAY · FOAM · POLISH', '#083344', '#67e8f9', '#06b6d4', maxAniso);
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });
  disposables.push(wetFloor, cyanMat, whiteMat, signTex, signMat);

  const pad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.16, 12), wetFloor);
  pad.position.y = 0.05;
  pad.receiveShadow = true;
  g.add(pad);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.65, 11), whiteMat);
  canopy.position.y = 5.2;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.3, 11.2), cyanMat);
  trim.position.y = 5.5;
  const sign = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.0, 0.28), signMat);
  sign.position.set(-8.1, 6.2, 0);
  sign.rotation.y = -Math.PI / 2;
  g.add(canopy, trim, sign);
  disposables.push(pad.geometry, canopy.geometry, trim.geometry, sign.geometry);

  for (const cx of [-7, 7]) {
    for (const cz of [-4.6, 4.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.2, 8), cyanMat);
      col.position.set(cx, 2.6, cz);
      g.add(col);
      disposables.push(col.geometry);
    }
  }
  physics.addBox('cw_back', x + 7.6, z, 0.8, 11, 5);

  // Animated spray & foam burst group (toggled visible while washing)
  const washSprayGroup = new THREE.Group();
  const dropGeo = new THREE.SphereGeometry(0.16, 6, 6);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.78 });
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  disposables.push(dropGeo, dropMat, foamMat);
  for (let i = 0; i < 42; i++) {
    const m = new THREE.Mesh(dropGeo, i % 3 === 0 ? foamMat : dropMat);
    m.position.set((Math.random() - 0.5) * 6, 0.6 + Math.random() * 3.8, (Math.random() - 0.5) * 4.5);
    washSprayGroup.add(m);
  }
  washSprayGroup.visible = false;
  g.add(washSprayGroup);

  parent.add(g);
  return washSprayGroup;
}

function buildAutoService(
  parent: THREE.Group,
  x: number,
  z: number,
  disposables: { dispose: () => void }[],
  physics: PhysicsWorld,
  maxAniso: number
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.82 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, metalness: 0.3 });
  const signTex = createSignboardTexture('DTO VIBES AUTO SERVICE', 'ENGINE · TYRE · OIL · REPAIR', '#431407', '#ffedd5', '#f97316', maxAniso);
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });
  disposables.push(floorMat, wallMat, orangeMat, signTex, signMat);

  const pad = new THREE.Mesh(new THREE.BoxGeometry(20, 0.16, 16), floorMat);
  pad.position.y = 0.05;
  pad.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(20, 0.6, 16), wallMat);
  roof.position.y = 5.6;
  const backW = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.6, 16), wallMat);
  backW.position.set(9.7, 2.8, 0);
  const sideN = new THREE.Mesh(new THREE.BoxGeometry(20, 5.6, 0.6), wallMat);
  sideN.position.set(0, 2.8, -7.7);
  const sideS = new THREE.Mesh(new THREE.BoxGeometry(20, 5.6, 0.6), wallMat);
  sideS.position.set(0, 2.8, 7.7);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 16.4), orangeMat);
  fascia.position.set(-10.1, 5.4, 0);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.2, 0.28), signMat);
  sign.position.set(-10.2, 6.8, 0);
  sign.rotation.y = -Math.PI / 2;
  g.add(pad, roof, backW, sideN, sideS, fascia, sign);
  disposables.push(pad.geometry, roof.geometry, backW.geometry, sideN.geometry, sideS.geometry, fascia.geometry, sign.geometry);

  physics.addBox('svc_back', x + 9.7, z, 0.8, 16, 5.6);
  physics.addBox('svc_sideN', x, z - 7.7, 20, 0.8, 5.6);
  physics.addBox('svc_sideS', x, z + 7.7, 20, 0.8, 5.6);

  // Oil drums & stacked tyres props inside bay
  const drumGeo = new THREE.CylinderGeometry(0.45, 0.45, 1.15, 10);
  for (let i = 0; i < 3; i++) {
    const drum = new THREE.Mesh(drumGeo, i % 2 === 0 ? orangeMat : wallMat);
    drum.position.set(6.5, 0.65, -5.2 + i * 1.3);
    g.add(drum);
  }
  disposables.push(drumGeo);

  parent.add(g);
}

function addArchSign(
  parent: THREE.Group,
  x: number,
  z: number,
  title: string,
  subtitle: string,
  maxAniso: number,
  disposables: { dispose: () => void }[]
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pGeo = new THREE.CylinderGeometry(0.18, 0.22, 6.8, 8);
  const pMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 });
  const signTex = createSignboardTexture(title, subtitle, '#0c4a6e', '#fef3c7', '#f59e0b', maxAniso);
  const bGeo = new THREE.BoxGeometry(10.5, 2.2, 0.3);
  const bMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });
  disposables.push(pGeo, pMat, signTex, bGeo, bMat);

  for (const sx of [-7.8, 7.8]) {
    const post = new THREE.Mesh(pGeo, pMat);
    post.position.set(sx, 3.4, 0);
    post.castShadow = true;
    g.add(post);
  }
  const board = new THREE.Mesh(bGeo, bMat);
  board.position.set(0, 6.2, 0);
  g.add(board);

  const beamGeo = new THREE.BoxGeometry(16, 0.28, 0.28);
  disposables.push(beamGeo);
  const beam = new THREE.Mesh(beamGeo, pMat);
  beam.position.set(0, 6.6, 0);
  g.add(beam);

  parent.add(g);
}

function buildPetrolPump(
  parent: THREE.Group,
  x: number,
  z: number,
  disposables: { dispose: () => void }[],
  physics: PhysicsWorld,
  maxAniso: number
) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const concrete = new THREE.MeshStandardMaterial({ color: 0x8f949a, roughness: 0.92 });
  const orange = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.2 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 });
  const red = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });

  const padGeo = new THREE.BoxGeometry(20, 0.16, 14);
  const canopyGeo = new THREE.BoxGeometry(19, 1.1, 12);
  const fasciaGeo = new THREE.BoxGeometry(19.2, 0.45, 12.2);
  const colGeo = new THREE.CylinderGeometry(0.28, 0.3, 5.2, 10);
  const pumpGeo = new THREE.BoxGeometry(1.1, 2.0, 0.7);
  const signTex = createSignboardTexture('PETROL PUMP', 'DIESEL · PETROL · AIR', '#1e293b', '#fef08a', '#ef4444', maxAniso);
  const signGeo = new THREE.BoxGeometry(8, 1.8, 0.24);
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 });

  disposables.push(concrete, orange, white, red, padGeo, canopyGeo, fasciaGeo, colGeo, pumpGeo, signTex, signGeo, signMat);

  const pad = new THREE.Mesh(padGeo, concrete);
  pad.position.y = 0.06;
  pad.receiveShadow = true;
  g.add(pad);

  const canopy = new THREE.Mesh(canopyGeo, white);
  canopy.position.y = 5.4;
  canopy.castShadow = true;
  g.add(canopy);

  const fascia = new THREE.Mesh(fasciaGeo, orange);
  fascia.position.y = 5.85;
  g.add(fascia);

  const sign = new THREE.Mesh(signGeo, signMat);
  sign.position.set(0, 5.85, 6.22);
  g.add(sign);

  for (const cx of [-7, 7]) {
    for (const cz of [-3.5, 3.5]) {
      const col = new THREE.Mesh(colGeo, red);
      col.position.set(cx, 2.6, cz);
      col.castShadow = true;
      g.add(col);
    }
  }

  for (const ix of [-3.2, 3.2]) {
    const island = new THREE.Mesh(pumpGeo, red);
    island.position.set(ix, 1.0, 0);
    island.castShadow = true;
    g.add(island);
    physics.addBox(`pump_${ix}`, x + ix, z, 1.2, 0.8, 2.0);
  }

  parent.add(g);
}

function buildRailwayDetails(parent: THREE.Group, disposables: { dispose: () => void }[]) {
  const g = new THREE.Group();
  const railMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.35 });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x4b3b2e, roughness: 0.96 });
  const coachMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45, metalness: 0.25 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });

  const railGeo = new THREE.BoxGeometry(88, 0.14, 0.16);
  const sleeperGeo = new THREE.BoxGeometry(0.35, 0.1, 2.8);
  const coachGeo = new THREE.BoxGeometry(22, 3.6, 3.1);
  const stripeGeo = new THREE.BoxGeometry(22.1, 0.35, 3.16);

  disposables.push(railMat, sleeperMat, coachMat, stripeMat, railGeo, sleeperGeo, coachGeo, stripeGeo);

  for (const rz of [-108, -110.2]) {
    const r = new THREE.Mesh(railGeo, railMat);
    r.position.set(-96, 0.14, rz);
    g.add(r);
  }
  for (let x = -136; x <= -56; x += 2.2) {
    const s = new THREE.Mesh(sleeperGeo, sleeperMat);
    s.position.set(x, 0.06, -109.1);
    g.add(s);
  }

  for (const cx of [-108, -84]) {
    const coach = new THREE.Mesh(coachGeo, coachMat);
    coach.position.set(cx, 2.1, -109.1);
    coach.castShadow = true;
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.set(cx, 2.0, -109.1);
    g.add(coach, stripe);
  }

  parent.add(g);
}

function buildBusStandShelter(parent: THREE.Group, x: number, z: number, disposables: { dispose: () => void }[]) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.55, metalness: 0.25 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.45 });
  const roofGeo = new THREE.BoxGeometry(20, 0.24, 6.5);
  const poleGeo = new THREE.CylinderGeometry(0.12, 0.12, 4.0, 8);
  disposables.push(roofMat, poleMat, roofGeo, poleGeo);

  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 4.0;
  roof.castShadow = true;
  g.add(roof);
  for (const px of [-8, 0, 8]) {
    for (const pz of [-2.4, 2.4]) {
      const p = new THREE.Mesh(poleGeo, poleMat);
      p.position.set(px, 2.0, pz);
      g.add(p);
    }
  }
  parent.add(g);
}

function buildFlagpole(
  parent: THREE.Group,
  x: number,
  z: number,
  flagColor: number,
  disposables: { dispose: () => void }[]
) {
  const pGeo = new THREE.CylinderGeometry(0.06, 0.08, 7.5, 8);
  const pMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.8, roughness: 0.3 });
  const fGeo = new THREE.BoxGeometry(1.8, 1.0, 0.05);
  const fMat = new THREE.MeshStandardMaterial({ color: flagColor, roughness: 0.85 });
  disposables.push(pGeo, pMat, fGeo, fMat);

  const pole = new THREE.Mesh(pGeo, pMat);
  pole.position.set(x, 3.75, z);
  const flag = new THREE.Mesh(fGeo, fMat);
  flag.position.set(x + 0.9, 6.9, z);
  parent.add(pole, flag);
}
