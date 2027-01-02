import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import { REDMA_HOUSES, REDMA_ROADS, REDMA_ZONES, type RedmaHouseDef } from './RedmaCityData';

export interface RedmaCityBuildResult {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Builds UPDATE 02: Complete Redma City Development
 * - Upgraded Redma Chowk (0, 0) umbrella-pillar island, directional blades, solar streetlamp & SH-10/NH-75 gantry
 * - Three separate bounded residential zones (Redma North, Redma South, Redma Town No. Two)
 * - 120 unique numbered residential houses (RED-N-001..040, RED-S-001..040, RED-T-001..040)
 * - V-Mart Redma Chowk, Kali Mandir Redma, Shri Ram Janki Mandir & G.L.A. College Medininagar
 * - Commercial market strip, bus stops, speed breakers, concrete poles, transformers & sagging TubeGeometry wires
 * - Large readable bilingual Hindi/English road signboards
 */
export function buildRedmaCity(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  streetLampBulbs: THREE.MeshStandardMaterial
): RedmaCityBuildResult {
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

  // Shared PBR Materials
  const asphaltMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltMap,
      roughnessMap: textures.asphaltRoughness,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.025,
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.curbMap, roughness: 0.82 }));
  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ca3af, bumpMap: textures.concreteBump, bumpScale: 0.03, roughness: 0.9 }));
  const creamWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4e8c1, bumpMap: textures.concreteBump, bumpScale: 0.03, roughness: 0.84 }));
  const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }));
  const silverPanelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.36, metalness: 0.42 }));
  const crimsonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.44, metalness: 0.08 }));
  const maroonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b1d1d, roughness: 0.78 }));
  const saffronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.45, metalness: 0.72 }));
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.28, metalness: 0.88 }));
  const glassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.14, metalness: 0.78 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 }));
  const wireMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const dashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const grassMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: 0x5c6e44, roughness: 0.96 }));
  const transformerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.62, metalness: 0.45 }));

  const wallMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const getWallMat = (color: number) => {
    let m = wallMatCache.get(color);
    if (!m) {
      m = trackMat(new THREE.MeshStandardMaterial({ color, bumpMap: textures.concreteBump, bumpScale: 0.03, roughness: 0.86 }));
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
    return new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, h, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }))
    );
  };

  // =========================================================================
  // 1. REDMA CHOWK (0, 0) — Umbrella Pillar, Directional Blades & Solar Lamp
  // =========================================================================
  {
    const rc = new THREE.Group();
    rc.position.set(0, 0, 0);

    // Tall central umbrella-canopy drum & elevated dark ring above existing Redma pedestal
    const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 6.2, 12)), darkMetalMat);
    mast.position.y = 5.4;
    const darkRing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.75, 1.75, 0.26, 18)), darkMetalMat);
    darkRing.position.y = 5.2;
    const canopyTop = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.85, 0.9, 12)), whiteMat);
    canopyTop.position.y = 8.45;
    const canopyRim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.78, 2.78, 0.3, 12)), crimsonMat);
    canopyRim.position.y = 7.95;
    rc.add(mast, darkRing, canopyTop, canopyRim);

    // 4 Green directional road-name blade signs pointing along outgoing SH-10 / NH-75 / Kachahari corridors
    const blades: [string, string, number][] = [
      ['कचहरी रोड', 'CHHAHMUHAN', 0],
      ['पांकी रोड', 'SH-10 EAST', Math.PI / 2],
      ['राँची मार्ग', 'NH-75 SOUTH', Math.PI],
      ['अस्पताल रोड', 'WEST', -Math.PI / 2],
    ];
    for (const [hi, en, ang] of blades) {
      const b = makeSign(hi, en, '#065f46', '#f8fafc', '#ffffff', 2.6, 0.58);
      b.position.set(Math.sin(ang) * 1.45, 6.65, -Math.cos(ang) * 1.45);
      b.rotation.y = ang + Math.PI / 2;
      rc.add(b);
    }

    // Solar-panel streetlight on NE sidewalk corner of Redma Chowk
    const sPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 6.4, 8)), darkMetalMat);
    sPole.position.set(10.2, 3.2, -10.2);
    const sArm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.08, 0.08)), darkMetalMat);
    sArm.position.set(9.4, 6.2, -10.2);
    const sPanel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.2, 0.06, 0.78)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.2, metalness: 0.65 }))
    );
    sPanel.position.set(10.2, 6.65, -10.2);
    sPanel.rotation.x = 0.35;
    rc.add(sPole, sArm, sPanel);

    group.add(rc);
  }

  // =========================================================================
  // 2. REDMA ROAD SYSTEM (3 Zones + Connectors + Drainage Curbs + Poles + Wires)
  // =========================================================================
  const addRoadSegment = (
    ax: number,
    az: number,
    bx: number,
    bz: number,
    width: number,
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

    const deck = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width, len + 2.2)), asphaltMat);
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = 0.032;
    deck.receiveShadow = true;
    rg.add(deck);

    // Side drainage curbs
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.14, len)), curbMat);
      curb.position.set(side * (width * 0.5 + 0.18), 0.06, 0);
      curb.receiveShadow = true;
      rg.add(curb);
    }

    // Center dashed lane markings
    const dashes = Math.max(2, Math.floor(len / 7));
    for (let i = 1; i < dashes; i++) {
      const t = i / dashes - 0.5;
      const d = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.18, 2.6)), dashMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(0, 0.056, t * len);
      rg.add(d);
    }

    group.add(rg);

    if (hasPower) {
      // Concrete electric poles & sagging overhead TubeGeometry wires along one edge
      const nx = -dz / len;
      const nz = dx / len;
      const offset = width * 0.5 + 0.9;
      const count = Math.max(2, Math.floor(len / 28) + 1);
      const polePts: THREE.Vector3[] = [];
      const poleGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.12, 6.8, 6));
      const armGeo = trackGeo(new THREE.BoxGeometry(1.3, 0.09, 0.09));
      const lampBulbGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.14, 0.24));

      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const px = ax + dx * t + nx * offset;
        const pz = az + dz * t + nz * offset;
        const pole = new THREE.Mesh(poleGeo, concreteMat);
        pole.position.set(px, 3.4, pz);
        const arm = new THREE.Mesh(armGeo, darkMetalMat);
        arm.position.set(px, 6.5, pz);
        arm.rotation.y = ang + Math.PI / 2;
        const bulb = new THREE.Mesh(lampBulbGeo, streetLampBulbs);
        bulb.position.set(px - nx * 0.45, 6.38, pz - nz * 0.45);
        group.add(pole, arm, bulb);
        polePts.push(new THREE.Vector3(px, 6.45, pz));

        // Pole-mounted grey distribution transformer every third road segment start
        if (i === 0 && width >= 5.2) {
          const xf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 1.15, 0.72)), transformerMat);
          xf.position.set(px + nx * 0.35, 3.85, pz + nz * 0.35);
          group.add(xf);
        }
      }

      for (let i = 0; i < polePts.length - 1; i++) {
        const p1 = polePts[i];
        const p2 = polePts[i + 1];
        for (const sOff of [-0.38, 0.38]) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(p1.x + nx * sOff, p1.y, p1.z + nz * sOff),
            new THREE.Vector3((p1.x + p2.x) * 0.5 + nx * sOff, 5.75, (p1.z + p2.z) * 0.5 + nz * sOff),
            new THREE.Vector3(p2.x + nx * sOff, p2.y, p2.z + nz * sOff),
          ]);
          const wire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 8, 0.028, 4, false)), wireMat);
          group.add(wire);
        }
      }
    }
  };

  // All internal roads defined in RedmaCityData.ts
  for (const r of REDMA_ROADS) {
    addRoadSegment(r.ax, r.az, r.bx, r.bz, r.width, r.hasPowerLines);
  }

  // East vertical connecting spines + SH-10 / NH-75 corridor spur (frontage drives clear landmark plinths)
  addRoadSegment(235, 0, 235, -30, 6.4, true); // SH-10 -> Redma North entry
  addRoadSegment(284, -30, 284, -96, 4.8, true); // Redma North east ring
  addRoadSegment(235, -4.5, 295, -4.5, 5.4, true); // V-Mart & Shri Ram Janki frontage service road
  addRoadSegment(295, -4.5, 295, 0, 5.4, false); // East SH-10 tie-in
  addRoadSegment(204, 8.5, 222, 8.5, 5.2, false); // Kali Mandir front plaza approach
  addRoadSegment(222, 8.5, 234, 8.5, 5.2, false);
  addRoadSegment(234, 8.5, 234, 30, 5.0, false);
  addRoadSegment(282, 30, 282, 128, 5.0, true); // Redma South east ring
  addRoadSegment(282, -132, 282, -208, 4.8, true); // Town No. Two east ring
  addRoadSegment(166, -124, 204, -132, 5.6, true); // Auto Service -> Town No. Two
  addRoadSegment(166, -168, 204, -160, 5.6, true); // Redma-Koyelpur Bazaar -> Town No. Two
  addRoadSegment(282, -132, 284, -96, 4.8, true); // Town No. Two -> Redma North link

  // Zone ground boundary pads (visual clarity separating North / South / Town No. Two)
  const zonePadColors: Record<string, number> = {
    redma_north: 0xd6d3c4,
    redma_south: 0xd2d7c8,
    redma_town_two: 0xcfd6db,
  };
  for (const z of REDMA_ZONES) {
    const zw = z.bounds.maxX - z.bounds.minX;
    const zd = z.bounds.maxZ - z.bounds.minZ;
    const pad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(zw, zd)),
      trackMat(new THREE.MeshStandardMaterial({ color: zonePadColors[z.id] ?? 0xd4d4d4, roughness: 0.96 }))
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set((z.bounds.minX + z.bounds.maxX) * 0.5, 0.01, (z.bounds.minZ + z.bounds.maxZ) * 0.5);
    pad.receiveShadow = true;
    group.add(pad);
  }

  // =========================================================================
  // 3. 120 UNIQUE RESIDENTIAL HOUSES (40 North + 40 South + 40 Town No. Two)
  // =========================================================================
  const doorGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.85, 0.14));
  const winGeo = trackGeo(new THREE.BoxGeometry(0.9, 0.75, 0.12));
  const tankGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.8, 8));
  const tankMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }));
  const windowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x263547, roughness: 0.25, metalness: 0.4 }));

  const addHouse = (h: RedmaHouseDef) => {
    const hg = new THREE.Group();
    hg.position.set(h.x, 0, h.z);
    hg.rotation.y = h.rotY;

    const wMat = getWallMat(h.wallColor);
    const rMat = getRoofMat(h.roofColor);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.25, 0.26, h.d + 0.25)), concreteMat);
    plinth.position.y = 0.13;
    plinth.receiveShadow = true;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w, h.h, h.d)), wMat);
    body.position.y = h.h * 0.5 + 0.22;
    body.castShadow = true;
    body.receiveShadow = true;
    hg.add(plinth, body);

    // 4 distinct Indian roof designs
    if (h.roofType === 'flat_parapet') {
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.24, 0.55, h.d + 0.24)), rMat);
      cap.position.y = h.h + 0.45;
      hg.add(cap);
    } else if (h.roofType === 'pitched_tile') {
      const cone = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(Math.max(h.w, h.d) * 0.72, 1.55, 4)),
        rMat
      );
      cone.rotation.y = Math.PI / 4;
      cone.scale.set(h.w / Math.max(h.w, h.d), 1, h.d / Math.max(h.w, h.d));
      cone.position.y = h.h + 0.95;
      cone.castShadow = true;
      hg.add(cone);
    } else if (h.roofType === 'stepped_terrace') {
      const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.56, 1.4, h.d * 0.56)), wMat);
      step.position.set(-h.w * 0.12, h.h + 0.92, -h.d * 0.1);
      const top = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.62, 0.28, h.d * 0.62)), rMat);
      top.position.set(-h.w * 0.12, h.h + 1.65, -h.d * 0.1);
      hg.add(step, top);
    } else {
      const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 0.4, 0.26, h.d + 0.95)), rMat);
      slab.position.set(0, h.h + 0.34, 0.26);
      hg.add(slab);
    }

    // Front door & windows
    const door = new THREE.Mesh(doorGeo, woodMat);
    door.position.set(0, 1.15, h.d * 0.5 + 0.04);
    const winL = new THREE.Mesh(winGeo, windowMat);
    winL.position.set(-h.w * 0.3, 1.9, h.d * 0.5 + 0.04);
    const winR = winL.clone();
    winR.position.x = h.w * 0.3;
    hg.add(door, winL, winR);

    if (h.h >= 6.0) {
      const uwL = winL.clone();
      uwL.position.y = 4.6;
      const uwR = winR.clone();
      uwR.position.y = 4.6;
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.set(h.w * 0.22, h.h + 0.95, -h.d * 0.2);
      hg.add(uwL, uwR, tank);
    }

    // Boundary low wall on front setback
    if (h.hasBoundaryWall) {
      const wallL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w * 0.36, 0.72, 0.16)), concreteMat);
      wallL.position.set(-h.w * 0.32, 0.36, h.d * 0.5 + 0.65);
      const wallR = wallL.clone();
      wallR.position.x = h.w * 0.32;
      hg.add(wallL, wallR);
    }

    // Compact house number plaque (keeps textures lightweight on Android!)
    const plaque = makeSign(h.houseNumber, h.ownerHindi, '#1e293b', '#fef08a', '#f59e0b', 1.75, 0.44);
    plaque.position.set(0, 2.75, h.d * 0.5 + 0.12);
    hg.add(plaque);

    group.add(hg);
    physics.addBox(h.id, h.x, h.z, h.w, h.d, h.h);
  };

  for (const h of REDMA_HOUSES) addHouse(h);

  // =========================================================================
  // 4. SIGNATURE REDMA LANDMARKS (V-Mart, Shri Ram Janki, Kali Mandir, G.L.A. College)
  // =========================================================================

  // A. V-MART REDMA CHOWK (260, -14) — Silver aluminum panels, crimson band & granite stairs
  {
    const vm = new THREE.Group();
    vm.position.set(260, 0, -14);

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20, 10.5, 11)), silverPanelMat);
    body.position.y = 5.45;
    body.castShadow = true;
    body.receiveShadow = true;
    const redBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20.4, 2.2, 0.5)), crimsonMat);
    redBand.position.set(0, 4.6, 5.6);
    const centerSq = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 4.0, 0.65)), crimsonMat);
    centerSq.position.set(0, 7.6, 5.65);
    const vLogo = makeSign('V MART', 'FASHION · HOME MART · REDMA', '#dc2626', '#ffffff', '#ffffff', 4.8, 3.6);
    vLogo.position.set(0, 7.6, 5.95);
    const vGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.5, 3.0, 0.25)), glassMat);
    vGlass.position.set(0, 2.2, 5.48);

    // Wide stepped granite entry stairs
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.5, 0.22, 1.1 + s * 0.65)), concreteMat);
      step.position.set(0, 0.11 + (2 - s) * 0.2, 6.2 + s * 0.48);
      vm.add(step);
    }
    const rail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 6)), darkMetalMat);
    rail.rotation.x = Math.PI * 0.42;
    rail.position.set(0, 0.9, 6.9);

    // Category color badges flanking V logo
    const badgeColors = [0x1d4ed8, 0xdc2626, 0xea580c, 0x0284c7];
    badgeColors.forEach((col, i) => {
      const bL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.62, 0.2)), trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })));
      bL.position.set(-5.6, 8.8 - i * 0.85, 5.62);
      const bR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.62, 0.2)), trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 })));
      bR.position.set(5.6, 8.8 - i * 0.85, 5.62);
      vm.add(bL, bR);
    });

    vm.add(body, redBand, centerSq, vLogo, vGlass, rail);
    group.add(vm);
    physics.addBox('redma_vmart', 260, -14, 20, 11, 10.5);
  }

  // B. SHRI RAM JANKI MANDIR (284, -14) — White/saffron shikhara & courtyard
  {
    const tm = new THREE.Group();
    tm.position.set(284, 0, -14);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 0.8, 9.5)), whiteMat);
    plinth.position.y = 0.4;
    const sanctum = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.4, 4.6, 6.4)), whiteMat);
    sanctum.position.y = 3.1;
    sanctum.castShadow = true;
    const shikhara1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.9, 3.2, 3.6, 8)), whiteMat);
    shikhara1.position.y = 7.1;
    const shikhara2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.95, 3.2, 8)), saffronMat);
    shikhara2.position.y = 10.4;
    const kalash = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 10, 8)), brassMat);
    kalash.position.y = 12.15;
    const flagPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 2.2, 6)), darkMetalMat);
    flagPole.position.set(0.4, 12.9, 0);
    const flag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.65, 0.06)), saffronMat);
    flag.position.set(0.95, 13.65, 0);
    const sign = makeSign('श्री राम जानकी मंदिर', 'SHRI RAM JANKI MANDIR · REDMA', '#9a3412', '#fef08a', '#facc15', 6.4, 1.3);
    sign.position.set(0, 4.6, 3.4);
    tm.add(plinth, sanctum, shikhara1, shikhara2, kalash, flagPole, flag, sign);
    group.add(tm);
    physics.addBox('redma_ram_janki', 284, -14, 10.5, 9.5, 8);
  }

  // C. KALI MANDIR REDMA (222, 16) — White ornate shikhara, turrets, scalloped wall & peepal tree
  {
    const km = new THREE.Group();
    km.position.set(222, 0, 16);

    const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14, 0.45, 11)), whiteMat);
    floor.position.y = 0.22;
    const shrine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 4.8, 6.2)), whiteMat);
    shrine.position.y = 2.8;
    shrine.castShadow = true;
    const tower = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.8, 5.2, 8)), whiteMat);
    tower.position.y = 7.8;
    const kalash = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 10, 8)), brassMat);
    kalash.position.y = 10.5;
    km.add(floor, shrine, tower, kalash);

    // 4 Corner white ornamental turrets along scalloped compound wall
    for (const [tx, tz] of [[-5.6, -4.6], [5.6, -4.6], [-5.6, 4.6], [5.6, 4.6]] as [number, number][]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.45, 2.8, 8)), whiteMat);
      col.position.set(tx, 1.4, tz);
      const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 1.0, 8)), whiteMat);
      cap.position.set(tx, 3.2, tz);
      km.add(col, cap);
    }
    const wallF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.4, 1.25, 0.35)), maroonMat);
    wallF.position.set(0, 0.85, -4.8);
    const gateSign = makeSign('माँ काली मंदिर · रेड़मा', 'KALI MANDIR REDMA', '#7f1d1d', '#fef3c7', '#ffffff', 6.4, 1.2);
    gateSign.position.set(0, 4.6, -3.25);
    gateSign.rotation.y = Math.PI;
    const flagPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6)), darkMetalMat);
    flagPole.position.set(-0.5, 10.6, 0);
    const flag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.65, 0.06)), crimsonMat);
    flag.position.set(-1.1, 11.45, 0);
    // Shade peepal tree beside shrine
    const pTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.52, 4.2, 8)), woodMat);
    pTrunk.position.set(-7.8, 2.1, -1.5);
    const pCrown = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(3.2, 1)), grassMat);
    pCrown.position.set(-7.8, 5.6, -1.5);
    pCrown.scale.set(1.25, 0.85, 1.15);
    km.add(wallF, gateSign, flagPole, flag, pTrunk, pCrown);

    group.add(km);
    physics.addBox('redma_kali_mandir', 222, 16, 12, 9.5, 7);
  }

  // D. G.L.A. COLLEGE MEDININAGAR (244, 150) — 2-storey cream block, maroon parapets & arched gate
  {
    const gla = new THREE.Group();
    gla.position.set(244, 0, 150);

    const campus = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(42, 0.16, 26)), grassMat);
    campus.position.y = 0.05;
    const main = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(34, 9.2, 12)), creamWallMat);
    main.position.set(0, 4.75, 2.8);
    main.castShadow = true;
    main.receiveShadow = true;
    // Open pillared corridor fascia & dark maroon perforated parapet railings
    const bandLow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(34.3, 0.9, 0.35)), maroonMat);
    bandLow.position.set(0, 3.8, -3.25);
    const bandTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(34.3, 0.9, 0.35)), maroonMat);
    bandTop.position.set(0, 7.6, -3.25);
    const cornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(34.8, 0.55, 12.8)), creamWallMat);
    cornice.position.set(0, 9.5, 2.8);
    gla.add(campus, main, bandLow, bandTop, cornice);

    for (let cx = -15; cx <= 15; cx += 5) {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 8.8, 0.48)), creamWallMat);
      col.position.set(cx, 4.6, -3.35);
      gla.add(col);
    }

    // Compound front wall facing north toward G.L.A. College Road (z = 128)
    for (const wx of [-12.5, 12.5]) {
      const cw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15, 2.1, 0.45)), creamWallMat);
      cw.position.set(wx, 1.05, -10.8);
      gla.add(cw);
    }
    // Twin square gate piers & arched white banner
    for (const px of [-4.6, 4.6]) {
      const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 4.4, 1.15)), creamWallMat);
      pier.position.set(px, 2.2, -10.8);
      pier.castShadow = true;
      const gDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 2.7, 0.16)), darkMetalMat);
      gDoor.position.set(px * 0.48, 1.5, -10.8);
      gla.add(pier, gDoor);
    }
    const banner = makeSign('G.L.A. COLLEGE MEDININAGAR', 'गणेश लाल अग्रवाल महाविद्यालय · मेदिनीनगर', '#f8fafc', '#1e3a8a', '#0284c7', 10.6, 1.55);
    banner.position.set(0, 4.9, -10.8);
    banner.rotation.y = Math.PI;
    gla.add(banner);

    group.add(gla);
    physics.addBox('gla_college_main', 244, 152.8, 34, 12, 9.5);
  }

  // =========================================================================
  // 5. REDMA COMMERCIAL SHOPS (Fictional local brands along SH-10 / NH-75 frontage)
  // =========================================================================
  const commercialShops: [string, number, number, number, string, string, string, string, number][] = [
    ['redma_shop_1', 206, -14, 9.5, 'रेड़मा किराना एवं जनरल', 'GROCERY & DAILY NEEDS', '#14532d', '#fef3c7', 0xd97706],
    ['redma_shop_2', 246, 16, 10, 'पलामू मेडिकल स्टोर', 'PHARMACY · CLINIC', '#065f46', '#ffffff', 0x0ea5e9],
    ['redma_shop_3', 262, 16, 12, 'जनता होटल व रेस्टोरेंट', 'HOTEL & FAMILY DINING', '#7c2d12', '#fef08a', 0xb91c1c],
    ['redma_shop_4', 278, 16, 10, 'मोबाइल व इलेक्ट्रॉनिक्स', 'MOBILES · ACCESSORIES', '#1e3a8a', '#ffffff', 0x2563eb],
    ['redma_shop_5', 218, -14, 9.5, 'रेड़मा बैंक एवं एटीएम', 'BANK · 24×7 ATM', '#0f172a', '#38bdf8', 0x0284c7],
  ];
  for (const [id, x, z, w, hi, en, bg, fg, wall] of commercialShops) {
    const sg = new THREE.Group();
    sg.position.set(x, 0, z);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 6.2, 8.2)), getWallMat(wall));
    body.position.y = 3.2;
    body.castShadow = true;
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.3, 0.45, 8.5)), concreteMat);
    roof.position.y = 6.45;
    const shutter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.72, 2.5, 0.16)), silverPanelMat);
    shutter.position.set(0, 1.35, z < 0 ? 4.18 : -4.18);
    const board = makeSign(hi, en, bg, fg, '#facc15', Math.min(w - 0.6, 8.6), 1.45);
    board.position.set(0, 4.4, z < 0 ? 4.22 : -4.22);
    if (z > 0) board.rotation.y = Math.PI;
    sg.add(body, roof, shutter, board);
    group.add(sg);
    physics.addBox(id, x, z, w, 8.2, 6.5);
  }

  // =========================================================================
  // 6. ALL 7 LARGE READABLE BILINGUAL HIGHWAY & ZONE SIGNBOARDS
  // =========================================================================
  const highwaySigns: [number, number, number, string, string, string][] = [
    [16, -12, Math.PI, 'रेड़मा चौक / REDMA CHOWK', 'SH-10 · NH-75 जंक्शन', '#065f46'],
    [258, -24, 0, 'रेड़मा उत्तर / REDMA NORTH', '40 आवासीय घर (RED-N-001..040)', '#1e3a8a'],
    [244, 24, Math.PI, 'रेड़मा दक्षिण / REDMA SOUTH', '40 घर · काली मंदिर · GLA कॉलेज', '#1e3a8a'],
    [208, -126, Math.PI / 2, 'रेड़मा टाउन नंबर टू / REDMA TOWN NO. TWO', '40 आवासीय घर (RED-T-001..040)', '#1e3a8a'],
    [298, -10, -Math.PI / 2, 'पांकी रोड / PANKI ROAD', 'लेस्लीगंज · पांकी · SH-10 →', '#065f46'],
    [194, -10, Math.PI / 2, 'मेदिनीनगर / MEDININAGAR', 'रेड़मा मुख्य बाजार क्षेत्र', '#065f46'],
    [18, 12, 0, 'डाल्टनगंज / DALTONGANJ', '← स्टेशन रोड  ↑ छःमुहान चौक', '#065f46'],
  ];
  for (const [sx, sz, ry, title, sub, bg] of highwaySigns) {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    sg.rotation.y = ry;
    const pL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 4.4, 6)), darkMetalMat);
    pL.position.set(-2.5, 2.2, 0);
    const pR = pL.clone();
    pR.position.x = 2.5;
    const board = makeSign(title, sub, bg, '#f8fafc', '#ffffff', 6.4, 1.55);
    board.position.y = 4.35;
    sg.add(pL, pR, board);
    group.add(sg);
  }

  // Roadside shade trees along SH-10 / Redma avenues (cleared off all roads & curbs!)
  const treeCoords: [number, number][] = [
    [200, -24], [218, -24], [197.5, 24], [274, 24],
    [197.5, 120], [216, 138], [274, 138], [289.5, -42],
    [289.5, -70], [288.5, -150], [288.5, -180], [196, -145],
    [196, -175], [196, -200],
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
  const redmaTreeColors = [
    new THREE.Color(0x4b6336),
    new THREE.Color(0x3f542d),
    new THREE.Color(0x596b3d),
    new THREE.Color(0x364a28),
  ];
  const instTrunk = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const instLeaf = new THREE.InstancedMesh(leafGeo, leafMat, treeCoords.length * 4);
  const dummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz], i) => {
    const sc = 0.88 + (i % 4) * 0.08;
    const yaw = (i * 1.37) % (Math.PI * 2);
    dummy.position.set(tx, 1.9 * sc, tz);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    instTrunk.setMatrixAt(i, dummy.matrix);

    const col = redmaTreeColors[i % redmaTreeColors.length];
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

  // Realistic Indian yellow/white roadside kilometre stones outside driving lanes
  const kmBaseGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.72, 0.22));
  const kmCapGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.28, 0.22));
  const kmYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a11b, roughness: 0.78 }));
  const kmSpots: [number, number, number][] = [
    [188, 9.2, 0],
    [244, 9.2, 0],
    [292, 9.2, 0],
    [200, 62, Math.PI / 2],
    [200, 110, Math.PI / 2],
  ];
  for (const [kx, kz, ry] of kmSpots) {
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

  // Speed breakers near G.L.A. College, Kali Mandir & V-Mart crossings
  const sbGeo = trackGeo(new THREE.BoxGeometry(5.6, 0.14, 0.8));
  for (const [bx, bz, ry] of [[204, 118, 0], [235, -18, 0], [204, 24, 0]] as [number, number, number][]) {
    const sb = new THREE.Mesh(sbGeo, curbMat);
    sb.position.set(bx, 0.08, bz);
    sb.rotation.y = ry;
    group.add(sb);
  }

  // Passenger bus stop shelters on NH-75/SH-10 Redma strip
  for (const [bx, bz, ry] of [[230, 12, 0], [250, -24, Math.PI]] as [number, number, number][]) {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    bg.rotation.y = ry;
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 0.16, 2.2)), trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.55 })));
    roof.position.y = 2.8;
    const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.45, 0.65)), woodMat);
    bench.position.set(0, 0.35, -0.4);
    for (const px of [-2.1, 2.1]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 6)), darkMetalMat);
      p.position.set(px, 1.4, -0.8);
      bg.add(p);
    }
    bg.add(roof, bench);
    group.add(bg);
  }

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
