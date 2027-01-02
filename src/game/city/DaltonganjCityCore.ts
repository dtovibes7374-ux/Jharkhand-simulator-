import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';

export interface DaltonganjCoreResult {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Builds the Daltonganj (Medininagar) City Core Expansion:
 * - Physical road aprons for the 2 new Chhahmuhan diagonal exits (DC Bungalow Rd & District School Rd),
 *   Sabji Market lane, Police Line West spur & Forest Colony link (aligned to RoadGraph.ts)
 * - Unique roundabout monuments & bilingual boards for all 8 other city chowks
 * - Green overhead Hindi/English highway directional gantries
 * - 10 city zone kerbside marker boards
 * - Civic & commercial buildings on verified collision-free perimeter lots (fictional local names only)
 * - Overhead bazaar power lines (TubeGeometry), speed breakers & roadside signs
 *
 * NOTE: Reference alignment follows OpenStreetMap / district layout context procedurally;
 * fictional shop names are used throughout (no official private business trademarks).
 */
export function buildDaltonganjCityCore(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  streetLampBulbs: THREE.MeshStandardMaterial
): DaltonganjCoreResult {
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
  const stoneLaneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.plazaMap,
      roughness: 0.9,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.curbMap, roughness: 0.82 }));
  const dashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const whitePaintMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 }));
  const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xefe6d5, bumpMap: textures.concreteBump, bumpScale: 0.03, roughness: 0.84 }));
  const ochreMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a86c, bumpMap: textures.concreteBump, bumpScale: 0.03, roughness: 0.84 }));
  const terracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45339, roughness: 0.82 }));
  const tealMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.78 }));
  const khakiMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbca97d, roughness: 0.86 }));
  const maroonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.65 }));
  const crimsonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48 }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26303d, roughness: 0.45, metalness: 0.72 }));
  const wireMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x111827 }));
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.28, metalness: 0.85 }));
  const glassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.14, metalness: 0.78 }));
  const grassMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: 0x5c6e44, roughness: 0.96 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x734a26, roughness: 0.86 }));
  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 }));

  const makeSignBoard = (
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
      trackGeo(new THREE.BoxGeometry(w, h, 0.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }))
    );
  };

  // =========================================================================
  // 1. NEW ROAD APRONS (Exact match to RoadGraph.ts Daltonganj City Core)
  // =========================================================================
  const addAngledRoad = (
    ax: number,
    az: number,
    bx: number,
    bz: number,
    width: number,
    useStone = false
  ) => {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const cx = (ax + bx) * 0.5;
    const cz = (az + bz) * 0.5;

    const rg = new THREE.Group();
    rg.position.set(cx, 0, cz);
    rg.rotation.y = ang;

    const deck = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(width, len + 2.4)),
      useStone ? stoneLaneMat : asphaltMat
    );
    deck.rotation.x = -Math.PI / 2;
    deck.position.y = 0.032;
    deck.receiveShadow = true;
    rg.add(deck);

    // Side drainage curbs
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.45, 0.16, len)),
        curbMat
      );
      curb.position.set(side * (width * 0.5 + 0.2), 0.06, 0);
      curb.receiveShadow = true;
      rg.add(curb);
    }

    // Center dashed lane markings
    const count = Math.max(2, Math.floor(len / 6.5));
    for (let i = 1; i < count; i++) {
      const t = i / count - 0.5;
      const d = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.2, 2.5)), dashMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(0, 0.056, t * len);
      rg.add(d);
    }

    group.add(rg);
  };

  // Road 5 (NW Chhahmuhan spoke): DC Bungalow Road -> Shaheed Chowk -> Hospital/Jailhata Bypass
  addAngledRoad(0, -70, -32, -83, 6.2);
  addAngledRoad(-32, -83, -62, -83, 6.2);
  addAngledRoad(-62, -83, -62, -120, 6.0);
  addAngledRoad(-62, -83, -70, -70, 5.8);

  // Road 6 (SE Chhahmuhan spoke): District School Road -> Panchmuhan Chowk & Veg Market East
  addAngledRoad(0, -70, 38, -60, 6.2);
  addAngledRoad(38, -60, 70, -70, 6.0);
  addAngledRoad(38, -60, 38, -48, 5.6);

  // Sabji Market commercial lane (-70,-35) -> (-35,-35) -> (0,-35)
  addAngledRoad(-70, -35, -35, -35, 6.2, true);
  addAngledRoad(-35, -35, 0, -35, 6.2, true);

  // Police Line West spur & Forest Colony link
  addAngledRoad(-120, -70, -144, -70, 8.2);
  addAngledRoad(120, -42, 166, -42, 8.2);

  // =========================================================================
  // 2. UNIQUE ROUNDABOUTS & BILINGUAL BOARDS FOR OTHER CITY CHOWKS
  // =========================================================================
  const buildChowkIsland = (
    id: string,
    x: number,
    z: number,
    radius: number,
    style: 'hospital' | 'panchmuhan' | 'shaheed' | 'chhechumuhan' | 'sahitya' | 'nawatoli',
    title: string,
    hindi: string,
    boardOffset: [number, number, number]
  ) => {
    const cg = new THREE.Group();
    cg.position.set(x, 0, z);

    const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius, radius + 0.3, 0.34, 20)), curbMat);
    base.position.y = 0.17;
    base.receiveShadow = true;
    const top = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius - 0.3, radius - 0.1, 0.12, 20)), creamMat);
    top.position.y = 0.36;
    cg.add(base, top);

    if (style === 'hospital') {
      // Medical cross plinth + red ambulance beacon
      const cA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.25, 0.55)), crimsonMat);
      cA.position.y = 0.54;
      const cB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.25, 1.8)), crimsonMat);
      cB.position.y = 0.54;
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.16, 3.8, 8)), whitePaintMat);
      post.position.y = 2.3;
      const globe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 10, 8)), crimsonMat);
      globe.position.y = 4.35;
      cg.add(cA, cB, post, globe);
    } else if (style === 'panchmuhan') {
      // 5-spoke star pillar with brass lamp crown
      const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.75, 1.05, 1.6, 5)), ochreMat);
      ped.position.y = 1.2;
      ped.castShadow = true;
      const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 3.8, 10)), darkMetalMat);
      shaft.position.y = 3.8;
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.75, 0.08, 8, 15)), brassMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 5.6;
      cg.add(ped, shaft, ring);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 8, 6)), streetLampBulbs);
        lamp.position.set(Math.cos(a) * 0.75, 5.55, Math.sin(a) * 0.75);
        cg.add(lamp);
      }
    } else if (style === 'shaheed') {
      // Red-granite memorial obelisk + brass urn
      const ped = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 1.0, 1.4)), maroonMat);
      ped.position.y = 0.9;
      ped.castShadow = true;
      const obelisk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.5, 4.4, 4)), whitePaintMat);
      obelisk.position.y = 3.6;
      obelisk.rotation.y = Math.PI / 4;
      obelisk.castShadow = true;
      const urn = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), brassMat);
      urn.position.y = 6.0;
      cg.add(ped, obelisk, urn);
    } else if (style === 'chhechumuhan') {
      // Twin-pillar terracotta heritage lantern
      const pL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 3.8, 0.45)), terracottaMat);
      pL.position.set(-0.75, 2.2, 0);
      const pR = pL.clone();
      pR.position.x = 0.75;
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.36, 0.8)), creamMat);
      cap.position.y = 4.25;
      const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), streetLampBulbs);
      orb.position.y = 4.7;
      cg.add(pL, pR, cap, orb);
    } else if (style === 'sahitya') {
      // Open-book literature pedestal sculpture
      const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.8, 1.0, 1.8, 12)), creamMat);
      ped.position.y = 1.3;
      const pgL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.14, 1.25)), whitePaintMat);
      pgL.position.set(-0.46, 2.45, 0);
      pgL.rotation.z = 0.38;
      const pgR = pgL.clone();
      pgR.position.x = 0.46;
      pgR.rotation.z = -0.38;
      const spine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.18, 1.3)), maroonMat);
      spine.position.y = 2.28;
      cg.add(ped, pgL, pgR, spine);
    } else {
      // Nawatoli clock-pillar roundabout
      const ped = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 2.2, 1.3)), ochreMat);
      ped.position.y = 1.5;
      const drum = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 1.1, 1.1)), whitePaintMat);
      drum.position.y = 3.15;
      const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.9, 1.1, 4)), tealMat);
      cone.rotation.y = Math.PI / 4;
      cone.position.y = 4.25;
      cg.add(ped, drum, cone);
    }

    // Sidewalk-mounted chowk nameboard (keeps roadway clear!)
    const [bx, bz, rotY] = boardOffset;
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 6)), darkMetalMat);
    pole.position.set(bx, 1.8, bz);
    const board = makeSignBoard(title, hindi, '#065f46', '#f8fafc', '#facc15', 5.4, 1.35);
    board.position.set(bx, 3.85, bz);
    board.rotation.y = rotY;
    cg.add(pole, board);

    group.add(cg);
    physics.addBox(`chowk_island_${id}`, x, z, radius * 1.4, radius * 1.4, 3.5);
  };

  buildChowkIsland('hospital', -70, 0, 2.0, 'hospital', 'HOSPITAL CHOWK', 'अस्पताल चौक · सदर अस्पताल', [-9.2, 9.2, Math.PI * 0.25]);
  buildChowkIsland('panchmuhan', 70, -70, 2.1, 'panchmuhan', 'PANCHMUHAN CHOWK', 'पंचमुहान चौक · मुख्य बाजार', [9.2, -9.2, -Math.PI * 0.25]);
  buildChowkIsland('shaheed', -62, -83, 1.6, 'shaheed', 'SHAHEED CHOWK', 'शहीद चौक · डीसी बंगला रोड', [-6.5, -5.0, 0.25]);
  buildChowkIsland('chhechumuhan', -70, 70, 2.0, 'chhechumuhan', 'CHHECHUMUHAN CHOWK', 'छेछुमुहान चौक · हमीदगंज', [-9.2, 9.2, Math.PI * 0.25]);
  buildChowkIsland('sahitya', 0, 70, 2.0, 'sahitya', 'SAHITYA SAMAJ CHOWK', 'साहित्य समाज चौक', [9.2, 9.2, -Math.PI * 0.25]);
  buildChowkIsland('nawatoli', 0, -120, 2.0, 'nawatoli', 'NAWATOLI CHOWK', 'नवाटोली चौक · जेलहाता', [9.2, -9.2, -Math.PI * 0.25]);

  // =========================================================================
  // 3. GREEN OVERHEAD HINDI HIGHWAY DIRECTIONAL GANTRIES (NH-39 / NH-139)
  // =========================================================================
  const addHighwayGantry = (
    x: number,
    z: number,
    rotY: number,
    span: number,
    title: string,
    sub: string
  ) => {
    const gg = new THREE.Group();
    gg.position.set(x, 0, z);
    gg.rotation.y = rotY;
    for (const sx of [-span * 0.5, span * 0.5]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 6.8, 8)), darkMetalMat);
      p.position.set(sx, 3.4, 0);
      p.castShadow = true;
      gg.add(p);
    }
    const truss = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(span + 0.4, 0.28, 0.28)), darkMetalMat);
    truss.position.y = 6.7;
    const board = makeSignBoard(title, sub, '#065f46', '#f8fafc', '#ffffff', Math.min(span - 2.0, 12.2), 1.95);
    board.position.set(0, 6.0, 0);
    gg.add(truss, board);
    group.add(gg);
  };

  addHighwayGantry(0, 12, Math.PI, 16.4, 'रेड़मा चौक · REDMA CHOWK', '↑ छःमुहान  → राँची (NH-39)  ← गढ़वा / अस्पताल');
  addHighwayGantry(0, -108, 0, 16.4, 'जेलहाता · JAILHATA', '↑ बाईपास  ↓ राजेन्द्र प्रसाद चौक  ← स्टेशन रोड');
  addHighwayGantry(-70, -14, 0, 16.4, 'अस्पताल चौक · HOSPITAL CHOWK', '↓ हमीदगंज  ← पुलिस लाइन / पड़वा  ↑ स्टेशन');
  addHighwayGantry(70, -56, Math.PI, 16.4, 'पंचमुहान · PANCHMUHAN', '← मुख्य बाजार  → फॉरेस्ट कॉलोनी  ↓ सादिक मंजिल');
  addHighwayGantry(-96, -70, Math.PI / 2, 16.4, 'स्टेशन रोड · STATION ROAD', '← डाल्टनगंज जंक्शन (DTO)  → छःमुहान चौक');
  addHighwayGantry(120, 0, -Math.PI / 2, 16.4, 'मेदिनीनगर · MEDININAGAR', '← शहर केंद्र  → चतरा / राँची राजमार्ग (NH-39)');

  // =========================================================================
  // 4. 10 CITY ZONE BILINGUAL KERBSIDE MARKERS
  // =========================================================================
  const cityZones: { name: string; hindi: string; x: number; z: number; rotY: number }[] = [
    { name: 'MAIN CITY CENTRE', hindi: 'मुख्य शहर केंद्र', x: -10, z: -30, rotY: Math.PI * 0.5 },
    { name: 'CHHAHMUHAN ZONE', hindi: 'छःमुहान क्षेत्र', x: 10.2, z: -60, rotY: -Math.PI * 0.5 },
    { name: 'REDMA ZONE', hindi: 'रेड़मा क्षेत्र', x: 10.2, z: 10.2, rotY: Math.PI },
    { name: 'STATION ROAD ZONE', hindi: 'स्टेशन रोड क्षेत्र', x: -81.5, z: -78.8, rotY: 0 },
    { name: 'HAMIDGANJ ZONE', hindi: 'हमीदगंज क्षेत्र', x: -80, z: 35, rotY: Math.PI * 0.5 },
    { name: 'ABADGANJ ZONE', hindi: 'आबादगंज क्षेत्र', x: -80, z: 108, rotY: Math.PI * 0.5 },
    { name: 'BELWATIKA ZONE', hindi: 'बेलवाटिका क्षेत्र', x: -35, z: 129, rotY: 0 },
    { name: 'JAILHATA ZONE', hindi: 'जेलहाता क्षेत्र', x: 35, z: -129, rotY: Math.PI },
    { name: 'BHATHI MUHALA ZONE', hindi: 'भाठी मुहल्ला क्षेत्र', x: 80, z: 35, rotY: -Math.PI * 0.5 },
    { name: 'FOREST COLONY ZONE', hindi: 'फॉरेस्ट कॉलोनी क्षेत्र', x: 129, z: -49, rotY: -Math.PI * 0.5 },
  ];
  for (const zn of cityZones) {
    const zg = new THREE.Group();
    zg.position.set(zn.x, 0, zn.z);
    zg.rotation.y = zn.rotY;
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.7, 6)), darkMetalMat);
    post.position.y = 1.35;
    const panel = makeSignBoard(zn.name, zn.hindi, '#1e3a8a', '#fef3c7', '#60a5fa', 3.4, 0.92);
    panel.position.y = 2.85;
    zg.add(post, panel);
    group.add(zg);
  }

  // =========================================================================
  // 5. CIVIC & COMMERCIAL BUILDINGS ON VERIFIED CLEAR PERIMETER LOTS
  // =========================================================================
  const addCompositeBuilding = (
    id: string,
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    wallMat: THREE.Material,
    trimMat: THREE.Material,
    title: string,
    hindi: string,
    bg: string,
    fg: string,
    border: string,
    signFace: 'N' | 'S' | 'E' | 'W'
  ) => {
    const bgGroup = new THREE.Group();
    bgGroup.position.set(x, 0, z);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.5, 0.36, d + 0.5)), concreteMat);
    plinth.position.y = 0.18;
    plinth.receiveShadow = true;

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), wallMat);
    body.position.y = h * 0.5 + 0.25;
    body.castShadow = true;
    body.receiveShadow = true;

    const cornice = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.45, 0.45, d + 0.45)), trimMat);
    cornice.position.y = h + 0.25;

    const roofTank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 10)), darkMetalMat);
    roofTank.position.set(-w * 0.25, h + 1.1, -d * 0.2);

    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 2.5, 0.22)), glassMat);
    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.78, 0.14, 1.6)), trimMat);
    awning.rotation.x = 0.18;

    const signW = Math.min(w * 0.85, 8.8);
    const board = makeSignBoard(title, hindi, bg, fg, border, signW, signW * 0.28);

    if (signFace === 'S') {
      door.position.set(0, 1.5, d * 0.5 + 0.08);
      awning.position.set(0, 3.2, d * 0.5 + 0.7);
      board.position.set(0, Math.min(h - 0.6, 5.2), d * 0.5 + 0.22);
    } else if (signFace === 'N') {
      door.position.set(0, 1.5, -d * 0.5 - 0.08);
      awning.position.set(0, 3.2, -d * 0.5 - 0.7);
      awning.rotation.x = -0.18;
      board.position.set(0, Math.min(h - 0.6, 5.2), -d * 0.5 - 0.22);
      board.rotation.y = Math.PI;
    } else if (signFace === 'E') {
      door.rotation.y = Math.PI / 2;
      door.position.set(w * 0.5 + 0.08, 1.5, 0);
      awning.rotation.set(0, Math.PI / 2, -0.18);
      awning.position.set(w * 0.5 + 0.7, 3.2, 0);
      board.position.set(w * 0.5 + 0.22, Math.min(h - 0.6, 5.2), 0);
      board.rotation.y = Math.PI / 2;
    } else {
      door.rotation.y = Math.PI / 2;
      door.position.set(-w * 0.5 - 0.08, 1.5, 0);
      awning.rotation.set(0, Math.PI / 2, 0.18);
      awning.position.set(-w * 0.5 - 0.7, 3.2, 0);
      board.position.set(-w * 0.5 - 0.22, Math.min(h - 0.6, 5.2), 0);
      board.rotation.y = -Math.PI / 2;
    }

    bgGroup.add(plinth, body, cornice, roofTank, door, awning, board);
    group.add(bgGroup);
    physics.addBox(id, x, z, w, d, h);
  };

  // All lots verified clear in Python against CITY_BUILDINGS & NS/EW roads!
  addCompositeBuilding('dto_dc_bungalow_b', -36, -138, 16, 12, 8.2, creamMat, maroonMat, 'DC BUNGALOW', 'उपायुक्त आवास · पलामू', '#7f1d1d', '#fef3c7', '#facc15', 'S');
  addCompositeBuilding('dto_vivah_bhawan', 44, -138, 15, 11, 9.5, ochreMat, maroonMat, 'KOYEL VIVAH BHAWAN', 'कोयल विवाह भवन एवं लॉन', '#831843', '#fef08a', '#f59e0b', 'S');
  addCompositeBuilding('dto_auto_garage', -96, -35, 14, 11, 6.2, concreteMat, tealMat, 'DALTONGANJ AUTO GARAGE', 'ऑटो गैराज एवं सर्विस', '#0f172a', '#38bdf8', '#f59e0b', 'E');
  addCompositeBuilding('dto_private_bus_b', 138, 96, 11, 14, 5.5, creamMat, tealMat, 'PRIVATE BUS STAND', 'प्राइवेट बस स्टैंड · यात्री शेड', '#0c4a6e', '#fef08a', '#38bdf8', 'W');
  addCompositeBuilding('dto_forest_office', 138, -46, 13, 11, 7.2, creamMat, grassMat, 'FOREST COLONY OFFICE', 'वन विभाग कॉलोनी कार्यालय', '#14532d', '#fef9c3', '#4ade80', 'W');
  addCompositeBuilding('dto_jailhata_booth', 16, -136, 6.5, 5.2, 4.2, khakiMat, crimsonMat, 'JAILHATA CHECKPOST', 'जेलहाता पुलिस चौकी', '#1e3a5f', '#ffffff', '#ef4444', 'S');
  addCompositeBuilding('dto_police_line', -138, -48, 11, 9, 6.2, khakiMat, crimsonMat, 'POLICE LINE OUTPOST', 'पुलिस लाइन · पड़वा मार्ग', '#1e3a5f', '#fef08a', '#ef4444', 'E');
  addCompositeBuilding('dto_station_hotel', -96, -48, 15, 11, 10.5, ochreMat, terracottaMat, 'STATION HOTEL & FOOD', 'स्टेशन होटल व भोजनालय', '#7c2d12', '#ffedd5', '#fb923c', 'E');
  addCompositeBuilding('dto_south_bank', 35, 138, 13, 11, 9.0, whitePaintMat, glassMat, 'PALAMU BANK & ATM', 'पलामू बैंक एवं एटीएम', '#1e3a8a', '#ffffff', '#60a5fa', 'N');
  addCompositeBuilding('dto_nawatoli_clinic', 96, -138, 15, 11, 8.0, whitePaintMat, tealMat, 'MEDICAL HALL & CLINIC', 'नवाटोली मेडिकल व क्लिनिक', '#065f46', '#ffffff', '#6ee7b7', 'S');

  // Belwatika City Park & Playground (-35, 144) — open green park with bench ring & swing frame
  {
    const pk = new THREE.Group();
    pk.position.set(-35, 0, 144);
    const lawn = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.14, 14)), grassMat);
    lawn.position.y = 0.06;
    lawn.receiveShadow = true;
    pk.add(lawn);
    // Low boundary curb
    for (const [bx, bz, bw, bd] of [[0, -6.9, 24, 0.35], [0, 6.9, 24, 0.35], [-11.9, 0, 0.35, 14], [11.9, 0, 0.35, 14]] as [number, number, number, number][]) {
      const w = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bw, 0.65, bd)), creamMat);
      w.position.set(bx, 0.35, bz);
      pk.add(w);
    }
    // Central park bench ring + wooden swing frame
    const ring = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.4, 2.6, 0.35, 14)), curbMat);
    ring.position.set(-4.5, 0.25, 0);
    const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.5, 0.72)), woodMat);
    bench.position.set(5.5, 0.35, -3.2);
    const swingTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 6)), darkMetalMat);
    swingTop.rotation.z = Math.PI / 2;
    swingTop.position.set(5.5, 2.8, 2.2);
    const swingL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.09, 2.9, 6)), crimsonMat);
    swingL.position.set(3.5, 1.45, 2.2);
    const swingR = swingL.clone();
    swingR.position.x = 7.5;
    const pSign = makeSignBoard('BELWATIKA PARK', 'बेलवाटिका पार्क व खेल मैदान', '#14532d', '#fef9c3', '#4ade80', 4.8, 1.15);
    pSign.position.set(0, 2.55, -7.2);
    pSign.rotation.y = Math.PI;
    for (const px of [-1.8, 1.8]) {
      const sp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 2.55, 6)), darkMetalMat);
      sp.position.set(px, 1.275, -7.2);
      pk.add(sp);
    }
    pk.add(ring, bench, swingTop, swingL, swingR, pSign);
    group.add(pk);
  }

  // =========================================================================
  // 6. MAIN MARKET & STATION ROAD OVERHEAD POWER WIRES + SPEED BREAKERS
  // =========================================================================
  const addPowerLineRun = (points: [number, number][]) => {
    const poleGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 7.6, 6));
    const armGeo = trackGeo(new THREE.BoxGeometry(1.6, 0.1, 0.1));
    for (let i = 0; i < points.length; i++) {
      const [px, pz] = points[i];
      const pole = new THREE.Mesh(poleGeo, concreteMat);
      pole.position.set(px, 3.8, pz);
      const arm = new THREE.Mesh(armGeo, darkMetalMat);
      arm.position.set(px, 7.25, pz);
      group.add(pole, arm);

      if (i < points.length - 1) {
        const [nx, nz] = points[i + 1];
        for (const off of [-0.55, 0.55]) {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(px + off, 7.2, pz),
            new THREE.Vector3((px + nx) * 0.5 + off, 6.45, (pz + nz) * 0.5),
            new THREE.Vector3(nx + off, 7.2, nz),
          ]);
          const wire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 8, 0.032, 4, false)), wireMat);
          group.add(wire);
        }
      }
    }
  };

  // Sabji Market lane & Station Road classic Indian overhead power lines
  addPowerLineRun([[-62, -31], [-46, -31], [-30, -31], [-12, -31]]);
  addPowerLineRun([[-108, -79], [-92, -79], [-76, -79]]);

  // Speed breakers near Chhahmuhan, Hospital & School approaches
  const sbSpots: [number, number, number][] = [
    [0, -52, 0],
    [-20, -70, Math.PI / 2],
    [-70, 22, 0],
    [70, -86, 0],
    [0, 24, 0],
  ];
  const sbGeo = trackGeo(new THREE.BoxGeometry(12.2, 0.14, 0.85));
  for (const [sx, sz, ry] of sbSpots) {
    const sb = new THREE.Mesh(sbGeo, curbMat);
    sb.position.set(sx, 0.08, sz);
    sb.rotation.y = ry;
    sb.receiveShadow = true;
    group.add(sb);
  }

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
