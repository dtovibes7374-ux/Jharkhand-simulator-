import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import { JHARKHAND_DISTRICTS_24 } from '../city/Districts24';
import { ROAD_GRAPH_EDGES } from '../city/RoadGraph';
import type { RegionChunk } from './JharkhandWorldBuilder';

export interface Landmarks24Result {
  group: THREE.Group;
  chunks: RegionChunk[];
  asphaltMaterials: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

const NEW_HIGHWAY_NODE_IDS = new Set([
  'koderma_hub',
  'bokaro_hub',
  'dhanbad_hub',
  'jamtara_hub',
  'godda_hub',
  'pakur_hub',
  'sahibganj_hub',
  'lohardaga_hub',
  'gumla_hub',
  'simdega_hub',
  'khunti_hub',
  'seraikela_hub',
  'west_singhbhum_hub',
]);

export function buildJharkhandLandmarks24(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number
): Landmarks24Result {
  const group = new THREE.Group();
  const chunks: RegionChunk[] = [];
  const asphaltMaterials: THREE.MeshStandardMaterial[] = [];
  const disposables: { dispose: () => void }[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = (tex: THREE.CanvasTexture): THREE.CanvasTexture => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    disposables.push(tex);
    return tex;
  };

  const makeChunk = (id: string, cx: number, cz: number, radius = 560): THREE.Group => {
    const g = new THREE.Group();
    group.add(g);
    chunks.push({ id, cx, cz, radius, group: g });
    return g;
  };

  const makeCanvasTex = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    draw(ctx);
    const tex = new THREE.CanvasTexture(canvas);
    return trackTex(tex);
  };

  // Shared materials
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
  asphaltMaterials.push(roadMat);

  const dashLineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 }));
  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc2beb5, roughness: 0.88 }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.5, metalness: 0.6 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.65 }));
  const terracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa44a32, roughness: 0.84 }));
  const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xefe5ce, roughness: 0.86 }));
  const sandstoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd0a878, roughness: 0.88 }));
  const ochreTempleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe3a83a, roughness: 0.8 }));
  const coalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.96, metalness: 0.08 }));
  const glassDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x172536, roughness: 0.14, metalness: 0.72, envMapIntensity: 1.3 })
  );
  const glassBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7ab8de,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.58,
    })
  );

  // ==================== 1. CONNECTING TERRAIN-CONFORMING HIGHWAY LINKS FOR ALL 14 NEW DISTRICTS ====================
  const hwGroup = makeChunk('hw_24_links', 1300, 180, 2600);
  const waterZones = [
    { x: 822, z: -605, r: 56 },  // Hazaribagh Lake
    { x: 1066, z: 58, r: 58 },   // Patratu Dam Reservoir
    { x: 2420, z: -416, r: 72 }, // Massanjore Dam Reservoir
    { x: 1880, z: 1020, r: 74 }, // Dimna Lake
  ];
  const isOverWater = (x: number, z: number) =>
    waterZones.some((fz) => Math.hypot(x - fz.x, z - fz.z) < fz.r);

  const hwEdgeGeo = trackGeo(new THREE.BoxGeometry(11, 0.28, 1));
  const hwMarkGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.31, 1));
  const bridgeDeckGeo = trackGeo(new THREE.BoxGeometry(11.6, 0.9, 1));
  const bridgeRailGeo = trackGeo(new THREE.BoxGeometry(0.55, 1.05, 1));
  const bridgePierGeo = trackGeo(new THREE.BoxGeometry(1.4, 1, 1.4));
  for (const edge of ROAD_GRAPH_EDGES) {
    if (!NEW_HIGHWAY_NODE_IDS.has(edge.a.id) && !NEW_HIGHWAY_NODE_IDS.has(edge.b.id)) continue;
    const dx = edge.b.x - edge.a.x;
    const dz = edge.b.z - edge.a.z;
    const totalLen = Math.hypot(dx, dz);
    if (totalLen < 2) continue;

    // Subdivide road into ~26m terrain-following segments so roads NEVER cut through hills or end underground!
    const segs = Math.max(1, Math.min(24, Math.ceil(totalLen / 26)));
    const yaw = Math.atan2(dx, dz);
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const x0 = edge.a.x + dx * t0;
      const z0 = edge.a.z + dz * t0;
      const x1 = edge.a.x + dx * t1;
      const z1 = edge.a.z + dz * t1;
      const mx = (x0 + x1) * 0.5;
      const mz = (z0 + z1) * 0.5;
      const overWater = isOverWater(mx, mz);

      const y0 = overWater ? Math.max(2.6, physics.groundHeightAt(x0, z0)) : physics.groundHeightAt(x0, z0);
      const y1 = overWater ? Math.max(2.6, physics.groundHeightAt(x1, z1)) : physics.groundHeightAt(x1, z1);
      const my = overWater ? Math.max(2.65, (y0 + y1) * 0.5) : Math.max(0.06, (y0 + y1) * 0.5 + 0.06);
      const segLen = Math.hypot(x1 - x0, z1 - z0);
      const dy = y1 - y0;
      const slopeLen = Math.hypot(segLen, dy);
      const pitch = -Math.atan2(dy, Math.max(0.5, segLen));

      const road = new THREE.Mesh(hwEdgeGeo, roadMat);
      road.scale.set(1, 1, slopeLen + 0.6);
      road.position.set(mx, my, mz);
      road.rotation.order = 'YXZ';
      road.rotation.y = yaw;
      road.rotation.x = pitch;
      road.receiveShadow = true;
      hwGroup.add(road);

      const center = new THREE.Mesh(hwMarkGeo, dashLineMat);
      center.scale.set(1, 1, Math.max(0.5, slopeLen * 0.92));
      center.position.set(mx, my + 0.03, mz);
      center.rotation.order = 'YXZ';
      center.rotation.y = yaw;
      center.rotation.x = pitch;
      hwGroup.add(center);

      if (overWater) {
        const deck = new THREE.Mesh(bridgeDeckGeo, concreteMat);
        deck.scale.set(1, 1, slopeLen + 0.8);
        deck.position.set(mx, my - 0.52, mz);
        deck.rotation.order = 'YXZ';
        deck.rotation.y = yaw;
        deck.rotation.x = pitch;
        deck.receiveShadow = true;
        hwGroup.add(deck);
        for (const side of [-5.5, 5.5]) {
          const rx = mx + Math.cos(yaw) * side;
          const rz = mz - Math.sin(yaw) * side;
          const rail = new THREE.Mesh(bridgeRailGeo, concreteMat);
          rail.scale.set(1, 1, slopeLen + 0.6);
          rail.position.set(rx, my + 0.45, rz);
          rail.rotation.order = 'YXZ';
          rail.rotation.y = yaw;
          rail.rotation.x = pitch;
          hwGroup.add(rail);
        }
        const pierH = Math.max(2.0, my + 1.8);
        const pier = new THREE.Mesh(bridgePierGeo, concreteMat);
        pier.scale.set(1, pierH, 1);
        pier.position.set(mx, my - 0.52 - pierH * 0.5, mz);
        hwGroup.add(pier);
        physics.addFloor(`hw24_bridge_${edge.a.id}_${edge.b.id}_${s}`, mx, mz, 12.2, Math.max(12, segLen + 2), my + 0.14, 1.5);
      }
    }
  }

  // ==================== 2. RANCHI RAILWAY STATION (1030, 668) ====================
  {
    const rsy = physics.groundHeightAt(1030, 668);
    const g = makeChunk('ranchi_station_24', 1030, 668, 520);
    const base = new THREE.Group();
    base.position.set(1030, rsy, 668);
    g.add(base);

    // Forecourt platform
    const forecourt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(66, 0.3, 26)), concreteMat);
    forecourt.position.set(0, 0.1, 0);
    forecourt.receiveShadow = true;
    base.add(forecourt);
    physics.addFloor('ranchi_station_forecourt', 1030, 668, 66, 26, rsy + 0.28, 1.4);

    // Main terracotta station building
    const mainHall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(48, 11.5, 13)), terracottaMat);
    mainHall.position.set(0, 5.9, -4);
    mainHall.castShadow = true;
    mainHall.receiveShadow = true;
    base.add(mainHall);
    physics.addBox('station_ranchi_24', 1030, 664, 48, 13, rsy + 12);

    // Cream horizontal trim & cornice
    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(50, 0.9, 14.2)), creamMat);
    trim.position.set(0, 11.6, -4);
    base.add(trim);

    // Yellow triangular pediments across facade
    const pedGeo = trackGeo(new THREE.ConeGeometry(4.2, 2.6, 3));
    const pedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.72 }));
    for (const px of [-15, 0, 15]) {
      const ped = new THREE.Mesh(pedGeo, pedMat);
      ped.position.set(px, 13.0, 2.5);
      ped.rotation.y = Math.PI;
      ped.scale.set(1.3, 1, 0.45);
      base.add(ped);
    }

    // Colonnade portico pillars with golden "जोहर" accent plaques
    const joharTex = makeCanvasTex(128, 256, (ctx) => {
      ctx.fillStyle = '#9b3d26';
      ctx.fillRect(0, 0, 128, 256);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 112, 240);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('जो', 64, 88);
      ctx.fillText('ह', 64, 134);
      ctx.fillText('र', 64, 180);
    });
    const joharMat = trackMat(new THREE.MeshStandardMaterial({ map: joharTex, roughness: 0.7 }));

    for (let i = -3; i <= 3; i++) {
      const px = i * 7.2;
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 7.6, 1.1)), creamMat);
      col.position.set(px, 3.9, 5.2);
      col.castShadow = true;
      base.add(col);
      if (i !== 0 && Math.abs(i) <= 2) {
        const plaque = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.95, 2.4)), joharMat);
        plaque.position.set(px, 4.4, 5.77);
        base.add(plaque);
      }
    }
    const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(50, 0.85, 6.4)), creamMat);
    canopy.position.set(0, 7.9, 4.6);
    canopy.castShadow = true;
    base.add(canopy);

    // Rooftop Red-on-White "रांची RANCHI" signboard
    const ranchiSignTex = trackTex(
      createSignboardTexture('रांची  RANCHI', 'SOUTH EASTERN RAILWAY · जोहार', '#f8fafc', '#b91c1c', '#b91c1c')
    );
    const roofSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(18, 3.6, 0.65)),
      trackMat(new THREE.MeshStandardMaterial({ map: ranchiSignTex, roughness: 0.35, emissive: 0x3a0f0f, emissiveIntensity: 0.25 }))
    );
    roofSign.position.set(0, 14.3, 1.5);
    base.add(roofSign);

    // "आगमन / ARRIVAL" portico sign
    const arrivalTex = trackTex(createSignboardTexture('आगमन / ARRIVAL', 'RANCHI JUNCTION', '#7f1d1d', '#fef08a', '#f59e0b'));
    const arrivalBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11, 1.8, 0.35)),
      trackMat(new THREE.MeshStandardMaterial({ map: arrivalTex, roughness: 0.4 }))
    );
    arrivalBoard.position.set(0, 7.9, 7.85);
    base.add(arrivalBoard);

    // Twin broad-gauge railway tracks behind station
    const railMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.45, metalness: 0.78 }));
    const ballastMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.96 }));
    for (const tz of [-16, -21]) {
      const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(92, 0.14, 3.6)), ballastMat);
      bed.position.set(0, 0.05, tz);
      base.add(bed);
      for (const rz of [-0.85, 0.85]) {
        const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(92, 0.18, 0.14)), railMat);
        rail.position.set(0, 0.2, tz + rz);
        base.add(rail);
      }
    }

    // Parked Indian Express Train (loco + 3 coaches)
    const locoMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4, metalness: 0.35 }));
    const locoStripeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }));
    const coachMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.2 }));
    const loco = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 3.8, 2.8)), locoMat);
    loco.position.set(-22, 2.1, -16);
    loco.castShadow = true;
    base.add(loco);
    const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.1, 0.55, 2.86)), locoStripeMat);
    stripe.position.set(-22, 1.8, -16);
    base.add(stripe);
    for (let c = 0; c < 3; c++) {
      const coach = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.5, 3.6, 2.75)), coachMat);
      coach.position.set(-8 + c * 14.5, 2.0, -16);
      coach.castShadow = true;
      base.add(coach);
      const winBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.2, 0.9, 2.82)), glassDarkMat);
      winBand.position.set(-8 + c * 14.5, 2.4, -16);
      base.add(winBand);
    }
  }

  // ==================== 3. NUCLEUS MALL RANCHI (1110, 578) ====================
  {
    const g = makeChunk('nucleus_mall_24', 1110, 578, 520);
    const mall = new THREE.Group();
    mall.position.set(1110, 0, 578);
    g.add(mall);

    // Parking apron
    const plaza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 0.14, 38)), roadMat);
    plaza.position.set(0, 0.04, 6);
    plaza.receiveShadow = true;
    mall.add(plaza);

    // Charcoal glass main volume
    const mainBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(40, 20, 22)), glassDarkMat);
    mainBox.position.set(-2, 10, -4);
    mainBox.castShadow = true;
    mainBox.receiveShadow = true;
    mall.add(mainBox);
    physics.addBox('nucleus_main_24', 1108, 574, 40, 22, 20);

    // Orange accent wing + LED screen
    const orangeWing = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11, 20.4, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.48 }))
    );
    orangeWing.position.set(19.5, 10.2, -3);
    orangeWing.castShadow = true;
    mall.add(orangeWing);
    physics.addBox('nucleus_wing_24', 1129.5, 575, 11, 18, 20.4);

    const ledTex = makeCanvasTex(256, 160, (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 256, 160);
      grad.addColorStop(0, '#1d4ed8');
      grad.addColorStop(1, '#9333ea');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 160);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RANCHI CITY HUB', 128, 66);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('SHOP · DINE · CINEMAS', 128, 108);
    });
    const ledScreen = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(8.5, 5.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: ledTex, emissive: 0x3b82f6, emissiveMap: ledTex, emissiveIntensity: 0.55 }))
    );
    ledScreen.position.set(19.5, 12.2, 6.1);
    mall.add(ledScreen);

    // Glowing purple oval "nucleus" logo on facade
    const nucTex = makeCanvasTex(256, 128, (ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 256, 128);
      ctx.beginPath();
      ctx.ellipse(128, 64, 112, 50, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7e22ce';
      ctx.fill();
      ctx.strokeStyle = '#e9d5ff';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 54px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('nucleus', 128, 66);
    });
    const nucLogo = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(14, 7)),
      trackMat(new THREE.MeshStandardMaterial({ map: nucTex, emissive: 0x9333ea, emissiveMap: nucTex, emissiveIntensity: 0.72 }))
    );
    nucLogo.position.set(-4, 15.2, 7.15);
    mall.add(nucLogo);

    // Vertical Shoppers Stop / PVR lightbox pillar
    const brandTex = makeCanvasTex(128, 512, (ctx) => {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, 128, 512);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHOPPERS', 64, 80);
      ctx.fillText('STOP', 64, 108);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(14, 145, 100, 4);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('PVR', 64, 210);
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('CINEMAS', 64, 240);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('MAX', 64, 320);
      ctx.fillStyle = '#e879f9';
      ctx.fillText('FOOD', 64, 400);
      ctx.fillText('COURT', 64, 428);
    });
    const pillar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.8, 17, 1.4)),
      trackMat(new THREE.MeshStandardMaterial({ map: brandTex, emissive: 0x334155, emissiveMap: brandTex, emissiveIntensity: 0.45 }))
    );
    pillar.position.set(-22, 8.5, 9.5);
    mall.add(pillar);
    physics.addBox('nucleus_pillar_24', 1088, 587.5, 3.8, 1.4, 17);

    // Illuminated entrance canopy
    const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.8, 5)), creamMat);
    canopy.position.set(-4, 4.6, 8.8);
    mall.add(canopy);
  }

  // ==================== 4. DALMA WILDLIFE SANCTUARY GATE (1820, 1082) ====================
  {
    const g = makeChunk('dalma_gate_24', 1820, 1082, 540);
    const gate = new THREE.Group();
    gate.position.set(1820, 0, 1082);
    gate.rotation.y = Math.PI * 0.25;
    g.add(gate);

    for (const side of [-1, 1]) {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 10.5, 3.2)), sandstoneMat);
      col.position.set(side * 8.2, 5.25, 0);
      col.castShadow = true;
      gate.add(col);
      // Corner carved statue pedestals (bear / leopard / peacock inspired silhouettes)
      const statBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 1.2, 2.6)), sandstoneMat);
      statBase.position.set(side * 8.2, 11.1, 0);
      gate.add(statBase);
      const statBody = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.95, 10, 10)),
        trackMat(new THREE.MeshStandardMaterial({ color: side < 0 ? 0x3b2f2a : 0xca8a04, roughness: 0.72 }))
      );
      statBody.scale.set(0.85, 1.15, 1.2);
      statBody.position.set(side * 8.2, 12.6, 0);
      gate.add(statBody);
    }

    // Lintel arch beam
    const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(21, 3.4, 3.6)), sandstoneMat);
    lintel.position.set(0, 10.4, 0);
    lintel.castShadow = true;
    gate.add(lintel);

    const dalmaTex = trackTex(
      createSignboardTexture('DALMA WILDLIFE SANCTUARY', 'दलमा वन्यजीव अभ्यारण्य · पूर्वी सिंहभूम', '#6b4c2d', '#ffffff', '#e7cfa8')
    );
    const signF = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(17.5, 2.5)),
      trackMat(new THREE.MeshStandardMaterial({ map: dalmaTex, roughness: 0.55 }))
    );
    signF.position.set(0, 10.4, 1.84);
    gate.add(signF);
    const signB = signF.clone();
    signB.position.z = -1.84;
    signB.rotation.y = Math.PI;
    gate.add(signB);

    // Sculpted elephant family crest atop the arch
    const eleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.75 }));
    for (const [ex, ey, sc] of [
      [-1.8, 13.4, 0.9],
      [0.2, 13.9, 1.2],
      [2.1, 13.1, 0.7],
    ]) {
      const eg = new THREE.Group();
      eg.position.set(ex, ey, 0);
      eg.scale.setScalar(sc);
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 1.15, 1.1)), eleMat);
      const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.58, 10, 8)), eleMat);
      head.position.set(0.95, 0.25, 0);
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.1, 0.85, 8)), eleMat);
      trunk.position.set(1.42, -0.1, 0);
      trunk.rotation.z = -0.35;
      eg.add(body, head, trunk);
      gate.add(eg);
    }
  }

  // ==================== 5. DHANBAD / BERMO COAL MINE (1680, -80) ====================
  {
    const g = makeChunk('dhanbad_coal_24', 1680, -80, 620);
    const mine = new THREE.Group();
    mine.position.set(1680, 0, -80);
    g.add(mine);

    // Dark coal quarry bed & terraced overburden steps
    const pitBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(92, 0.25, 68)), coalMat);
    pitBase.position.set(0, 0.04, -36);
    pitBase.receiveShadow = true;
    mine.add(pitBase);
    for (let s = 0; s < 3; s++) {
      const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(84 - s * 10, 2.2, 16 - s * 2)), coalMat);
      bench.position.set(0, 1.1 + s * 2.1, -64 + s * 7);
      bench.castShadow = true;
      mine.add(bench);
    }

    // Twin coal freight rail line & blue/black hopper wagons
    const wagonBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65, metalness: 0.25 }));
    for (const tz of [-16, -24]) {
      const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(82, 0.2, 3.2)), steelMat);
      bed.position.set(0, 0.12, tz);
      mine.add(bed);
    }
    for (let w = 0; w < 6; w++) {
      const wx = -28 + w * 11;
      const wagon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.2, 2.8, 2.9)), w % 2 === 0 ? wagonBlueMat : darkMetalMat);
      wagon.position.set(wx, 1.7, -16);
      wagon.castShadow = true;
      mine.add(wagon);
      const heap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.2, 0.9, 2.4)), coalMat);
      heap.position.set(wx, 3.3, -16);
      mine.add(heap);
    }

    // Blue overhead water tank tower (inspired by basti reference image)
    const tankBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.62 }));
    for (const [lx, lz] of [
      [-34, 24],
      [-28, 24],
      [-34, 30],
      [-28, 30],
    ]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.5, 16, 8)), concreteMat);
      leg.position.set(lx, 8, lz);
      mine.add(leg);
    }
    const tank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.6, 4.6, 4.8, 16)), tankBlueMat);
    tank.position.set(-31, 17.5, 27);
    tank.castShadow = true;
    mine.add(tank);

    // Mining banner sign
    const coalSignTex = trackTex(createSignboardTexture('धनबाद कोयला खदान · खनिज', 'DHANBAD COAL CAPITAL', '#18181b', '#f59e0b', '#f59e0b'));
    const coalSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16, 3.2, 0.45)),
      trackMat(new THREE.MeshStandardMaterial({ map: coalSignTex, roughness: 0.45 }))
    );
    coalSign.position.set(0, 5.4, 8);
    mine.add(coalSign);
    for (const px of [-6.5, 6.5]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.25, 0.25, 5.5, 8)), darkMetalMat);
      post.position.set(px, 2.75, 8);
      mine.add(post);
    }
  }

  // ==================== 6. BOKARO STEEL AVENUE & BOUGAINVILLEA (1390, 100) ====================
  {
    const g = makeChunk('bokaro_steel_24', 1390, 100, 580);
    const bk = new THREE.Group();
    bk.position.set(1390, 0, 100);
    g.add(bk);

    // Twin industrial hyperbolic-style cooling towers backdrop
    const towerGeo = trackGeo(new THREE.CylinderGeometry(7.2, 11.5, 38, 16, 1, true));
    const towerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb4b8be, roughness: 0.88, side: THREE.DoubleSide }));
    for (const tx of [-28, -4]) {
      const t = new THREE.Mesh(towerGeo, towerMat);
      t.position.set(tx, 19, -56);
      t.castShadow = true;
      bk.add(t);
    }

    // Bougainvillea (magenta) & Gulmohar (yellow/gold) avenue trees via InstancedMesh
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.46, 4.4, 6));
    const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.94 }));
    const crownGeo = trackGeo(new THREE.DodecahedronGeometry(3.2, 0));
    const pinkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.82 }));
    const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82 }));
    const greenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f6b2c, roughness: 0.88 }));

    const treePos: [number, number, number][] = [];
    for (let i = -3; i <= 3; i++) {
      treePos.push([i * 15, 0, -14]);
      treePos.push([i * 15, 0, 14]);
    }
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePos.length);
    const pinkInst = new THREE.InstancedMesh(crownGeo, pinkMat, 5);
    const goldInst = new THREE.InstancedMesh(crownGeo, goldMat, 5);
    const greenInst = new THREE.InstancedMesh(crownGeo, greenMat, 4);
    const dummy = new THREE.Object3D();
    let pi = 0;
    let gi = 0;
    let gri = 0;
    treePos.forEach(([x, y, z], idx) => {
      dummy.position.set(x, y + 2.2, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, y + 5.6, z);
      dummy.scale.set(1.15, 0.85, 1.15);
      dummy.updateMatrix();
      if (idx % 3 === 0 && pi < 5) pinkInst.setMatrixAt(pi++, dummy.matrix);
      else if (idx % 3 === 1 && gi < 5) goldInst.setMatrixAt(gi++, dummy.matrix);
      else if (gri < 4) greenInst.setMatrixAt(gri++, dummy.matrix);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    pinkInst.instanceMatrix.needsUpdate = true;
    goldInst.instanceMatrix.needsUpdate = true;
    greenInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    pinkInst.computeBoundingSphere();
    goldInst.computeBoundingSphere();
    greenInst.computeBoundingSphere();
    bk.add(trunkInst, pinkInst, goldInst, greenInst);
  }

  // ==================== 7. SILLI GREEN ARCH & NETARHAT BLUE DISTANCE GANTRY ====================
  {
    const g = makeChunk('highway_gantries_24', 720, 510, 1200);
    // Netarhat Blue Distance Gantry (190, 392)
    const netGantry = new THREE.Group();
    netGantry.position.set(190, 0, 392);
    g.add(netGantry);
    for (const px of [-8.8, 8.8]) {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 9.2, 8)), steelMat);
      pole.position.set(px, 4.6, 0);
      netGantry.add(pole);
    }
    const netBoardTex = makeCanvasTex(1024, 320, (ctx) => {
      ctx.fillStyle = '#075985';
      ctx.fillRect(0, 0, 1024, 320);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.strokeRect(12, 12, 1000, 296);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('झारखण्ड का गौरव नेतरहाट में आपका स्वागत है।', 512, 74);
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('← जोन्हा फॉल्स   6.5 KM', 56, 150);
      ctx.fillText('↑ नेतरहाट स्कूल   75 KM', 56, 204);
      ctx.fillText('↑ सनसेट पॉइंट   76 KM', 56, 258);
      ctx.textAlign = 'right';
      ctx.fillText('नेतरहाट   75 KM →', 968, 150);
      ctx.fillText('लोहरदगा   98 KM →', 968, 204);
      ctx.fillText('राँची   154 KM →', 968, 258);
    });
    const netSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(18.6, 5.2, 0.45)),
      trackMat(new THREE.MeshStandardMaterial({ map: netBoardTex, roughness: 0.38 }))
    );
    netSign.position.set(0, 8.6, 0);
    netGantry.add(netSign);

    // Silli Green PWD Welcome Arch (1228, 620)
    const silliArch = new THREE.Group();
    silliArch.position.set(1228, 0, 620);
    silliArch.rotation.y = Math.PI / 2;
    g.add(silliArch);
    const pwdGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.52 }));
    for (const px of [-8.2, 8.2]) {
      const pole = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 8.8, 0.9)), pwdGreen);
      pole.position.set(px, 4.4, 0);
      silliArch.add(pole);
    }
    const silliTex = trackTex(createSignboardTexture('सिल्ली नगरी में आपका स्वागत है', 'SILLI · RANCHI HIGHWAY', '#15803d', '#ffffff', '#facc15'));
    const silliBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(17.4, 2.8, 0.55)),
      trackMat(new THREE.MeshStandardMaterial({ map: silliTex, roughness: 0.4 }))
    );
    silliBoard.position.set(0, 8.2, 0);
    silliArch.add(silliBoard);
  }

  // ==================== 8. AUTOMOBILE SHOWROOMS (Mahindra, Tata Motors, Maruti Suzuki) ====================
  {
    const g = makeChunk('auto_showrooms_24', 152, 186, 460);
    const brands = [
      { x: 102, title: 'MAHINDRA', sub: 'SCORPIO S11 · THAR 4x4', bg: '#7f1d1d', accent: '#f8fafc', carColor: 0x111827 },
      { x: 136, title: 'TATA MOTORS', sub: 'SAFARI · HARRIER · NEXON', bg: '#1e3a8a', accent: '#60a5fa', carColor: 0xe5e7eb },
      { x: 170, title: 'MARUTI SUZUKI', sub: 'ARENA & NEXA SHOWROOM', bg: '#0f172a', accent: '#38bdf8', carColor: 0x1d4ed8 },
    ];
    const baseLot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(102, 0.14, 30)), concreteMat);
    baseLot.position.set(136, 0.04, 186);
    baseLot.receiveShadow = true;
    g.add(baseLot);

    for (const b of brands) {
      const sh = new THREE.Group();
      sh.position.set(b.x, 0, 190);
      g.add(sh);

      // Glass-front hall
      const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 9.2, 11)), creamMat);
      back.position.set(0, 4.6, -3);
      back.castShadow = true;
      sh.add(back);
      physics.addBox(`showroom_${b.title.toLowerCase().replace(/\s+/g, '_')}_24`, b.x, 187, 24, 11, 9.2);

      const glassFront = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(22.4, 6.2)), glassBlueMat);
      glassFront.position.set(0, 3.2, 2.65);
      sh.add(glassFront);

      // Warm interior glow
      const glow = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(21, 5.2)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.35 }))
      );
      glow.position.set(0, 3.0, 2.5);
      sh.add(glow);

      // Fascia signboard
      const tex = trackTex(createSignboardTexture(b.title, b.sub, b.bg, '#ffffff', b.accent));
      const fascia = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(24.6, 2.5, 0.65)),
        trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.36, emissive: 0x1e293b, emissiveIntensity: 0.3 }))
      );
      fascia.position.set(0, 8.2, 2.9);
      sh.add(fascia);

      // Display SUV silhouette inside parking forecourt
      const carMat = trackMat(new THREE.MeshStandardMaterial({ color: b.carColor, roughness: 0.25, metalness: 0.68 }));
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 1.35, 1.95)), carMat);
      body.position.set(0, 0.95, 7.2);
      body.castShadow = true;
      const cab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.85, 1.75)), carMat);
      cab.position.set(-0.2, 1.95, 7.2);
      sh.add(body, cab);
    }
  }

  // ==================== 9. RURAL PADDY TERRACES & ROADSIDE TEMPLE ====================
  const buildPaddyAndTemple = (id: string, cx: number, cz: number) => {
    const py = physics.groundHeightAt(cx, cz);
    const g = makeChunk(id, cx, cz, 520);
    const pt = new THREE.Group();
    pt.position.set(cx, py, cz);
    g.add(pt);
    const greens = [0x65a30d, 0x4d7c0f, 0x84cc16, 0x3f6212];
    for (let i = 0; i < 4; i++) {
      const terrace = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(44 - i * 4, 0.32, 14)),
        trackMat(new THREE.MeshStandardMaterial({ color: greens[i], roughness: 0.92 }))
      );
      terrace.position.set(-22, 0.14 + i * 0.28, -20 + i * 11.5);
      terrace.receiveShadow = true;
      pt.add(terrace);
    }
    // Corner golden-ochre roadside temple
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10, 1.2, 10)), creamMat);
    plinth.position.set(16, 0.6, -4);
    pt.add(plinth);
    physics.addFloor(`temple_plinth_${id}`, cx + 16, cz - 4, 10, 10, py + 1.2, 1.4);
    const sanctum = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 5.2, 6.2)), ochreTempleMat);
    sanctum.position.set(16, 3.8, -4);
    sanctum.castShadow = true;
    pt.add(sanctum);
    physics.addBox(`temple_${id}`, cx + 16, cz - 4, 6.4, 6.4, py + 6.5);
    const shikhara = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.9, 6.8, 4)), ochreTempleMat);
    shikhara.position.set(16, 9.6, -4);
    shikhara.rotation.y = Math.PI / 4;
    shikhara.castShadow = true;
    pt.add(shikhara);
    const flagPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 3, 6)), steelMat);
    flagPole.position.set(16, 13.8, -4);
    const flag = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.4, 0.85, 0.08)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.7 }))
    );
    flag.position.set(16.7, 14.8, -4);
    pt.add(flagPole, flag);
  };
  buildPaddyAndTemple('paddy_gumla_24', 462, 854);
  buildPaddyAndTemple('paddy_ranchi_24', 1246, 696);

  // ==================== 10. ALL 24 DISTRICT ENTRANCE SIGNS & RESIDENTIAL COMPOUNDS ====================
  const housePalette = [0xfef3c7, 0xe0f2fe, 0xfce7f3, 0xdcfce7, 0xede9fe, 0xffedd5];
  const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88 }));

  for (const dist of JHARKHAND_DISTRICTS_24) {
    // Skip duplicate central arch inside Palamu/Chatra core intersections
    const isCore = dist.id === 'palamu' || dist.id === 'chatra';
    const g = makeChunk(`district_24_${dist.id}`, dist.x, dist.z, 480);

    if (!isCore) {
      // District entrance highway welcome sign (grounded accurately & kept clear of temples/lakes)
      const signX = dist.spawnX + 12;
      const signZ = dist.spawnZ - 12;
      const signY = physics.groundHeightAt(signX, signZ);
      const signGroup = new THREE.Group();
      signGroup.position.set(signX, signY, signZ);
      g.add(signGroup);
      for (const px of [-4.5, 4.5]) {
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.25, 6.2, 8)), steelMat);
        post.position.set(px, 3.1, 0);
        signGroup.add(post);
      }
      const distTex = trackTex(
        createSignboardTexture(dist.name.toUpperCase(), `${dist.hindiName} · ${dist.division}`, dist.signBg, '#ffffff', dist.signAccent)
      );
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(10.6, 2.6, 0.38)),
        trackMat(new THREE.MeshStandardMaterial({ map: distTex, roughness: 0.42 }))
      );
      board.position.set(0, 5.8, 0);
      signGroup.add(board);

      // Unique residential houses + shop cluster per district (grounded & pushed clear of lakes/temples!)
      const skipHouseCluster = dist.id === 'deoghar'; // Deoghar has its own bustling Dham arcade stalls
      if (!skipHouseCluster) {
        const baseZOff = dist.id === 'dumka' ? 114 : dist.id === 'hazaribagh' ? 38 : 30;
        for (let h = 0; h < 3; h++) {
          const hx = dist.x - 22 + h * 18;
          const hz = dist.z + baseZOff + (h % 2) * 8;
          const inTemple =
            Math.hypot(hx - 2080, hz + 760) < 44 || Math.hypot(hx - 940, hz - 620) < 28;
          if (isOverWater(hx, hz) || inTemple) continue;
          if (Math.hypot(hx - dist.spawnX, hz - dist.spawnZ) < 16) continue;
          const hy = physics.groundHeightAt(hx, hz);
          const wallMat = trackMat(
            new THREE.MeshStandardMaterial({
              color: housePalette[(dist.name.length + h) % housePalette.length],
              roughness: 0.86,
            })
          );
          const w = 8 + (h % 2) * 3;
          const d = 7;
          const ht = 4.2 + (h === 1 ? 2.8 : 0);
          const house = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, ht, d)), wallMat);
          house.position.set(hx, hy + ht * 0.5, hz);
          house.castShadow = true;
          house.receiveShadow = true;
          g.add(house);
          const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.8, 0.45, d + 0.8)), roofMat);
          roof.position.set(hx, hy + ht + 0.2, hz);
          g.add(roof);
          physics.addBox(`dist_house_${dist.id}_${h}`, hx, hz, w, d, hy + ht);
        }
      }
    }
  }

  return {
    group,
    chunks,
    asphaltMaterials,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
