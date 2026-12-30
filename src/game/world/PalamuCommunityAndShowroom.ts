import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import { applyFoliageWindShader, type WindShaderController } from './AtmosphereAndShaders';

export interface PalamuCommunityResult {
  group: THREE.Group;
  windControllers: WindShaderController[];
  lampBulbs: THREE.MeshStandardMaterial;
  templeFlags: THREE.Mesh[];
  dispose: () => void;
}

const SOCIETY_RESIDENCES: { name: string; hindi: string; color: number; roof: number }[] = [
  { name: 'ANIKET VILLA', hindi: 'अनिकेत निवास', color: 0xf1e8d6, roof: 0xb45309 },
  { name: 'RAHMAN MANZIL', hindi: 'रहमान मंज़िल', color: 0xdbeafe, roof: 0x15803d },
  { name: 'SURAJ NIWAS', hindi: 'सूरज निवास', color: 0xfee2e2, roof: 0x9a3412 },
  { name: 'AMAN & ARMAN HOUSE', hindi: 'अमन व अरमान हाउस', color: 0xdcfce7, roof: 0x0f766e },
  { name: 'ROHIT COTTAGE', hindi: 'रोहित कॉटेज', color: 0xfef3c7, roof: 0x7c2d12 },
  { name: 'RAHUL RESIDENCY', hindi: 'राहुल रेजीडेंसी', color: 0xe2e8f0, roof: 0x1e3a8a },
  { name: 'ADITYA BHAWAN', hindi: 'आदित्य भवन', color: 0xf3e8ff, roof: 0x5b21b6 },
  { name: 'DEEPAK & RAVI HOME', hindi: 'दीपक व रवि होम', color: 0xece3d0, roof: 0xb91c1c },
  { name: 'SAMEER & IMRAN VILLA', hindi: 'समीर व इमरान विला', color: 0xccfbf1, roof: 0x047857 },
  { name: 'SAURABH SADAN', hindi: 'सौरभ सदन', color: 0xffedd5, roof: 0x9a3412 },
  { name: 'PRIYA & POOJA NIWAS', hindi: 'प्रिया व पूजा निवास', color: 0xfce7f3, roof: 0xbe185d },
  { name: 'NEHA · ANJALI · AYESHA · SANA · SIMRAN', hindi: 'एकता महिला अपार्टमेंट', color: 0xe0f2fe, roof: 0x0369a1 },
];

/**
 * Adds Savi Chowk, Savi Store, Gokuldham-style Shanti Niketan Society
 * (12 named Indian homes, central community park, playground, security gate),
 * respectful Shanti Mandir (Temple), and Masjid-e-Noor (Mosque) to Medininagar.
 */
export function buildPalamuCommunityWorld(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number
): PalamuCommunityResult {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const windControllers: WindShaderController[] = [];
  const templeFlags: THREE.Mesh[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const asphaltMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltMap,
      roughnessMap: textures.asphaltRoughness,
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc2beb3, roughness: 0.9 }));
  const grassMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.grassMap, color: 0x5c8c42, roughness: 0.96 }));
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.curbMap, roughness: 0.82 }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.44, metalness: 0.72 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 }));
  const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.82 }));
  const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xefe2c6, roughness: 0.84 }));
  const saffronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.6 }));
  const emeraldDomeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.52, metalness: 0.14 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.86 }));
  const lampBulbs = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff7d6, emissive: 0xffc857, emissiveIntensity: 0.0 })
  );
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barkMap, roughness: 0.95 }));
  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.leafClusterMap,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      roughness: 0.88,
    })
  );
  windControllers.push(applyFoliageWindShader(leafMat, 0.26));

  const addTree = (x: number, z: number, scale = 1.0) => {
    const y = physics.groundHeightAt(x, z);
    const tg = new THREE.Group();
    tg.position.set(x, y, z);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2 * scale, 0.32 * scale, 3.8 * scale, 7)), trunkMat);
    trunk.position.y = 1.9 * scale;
    trunk.castShadow = true;
    tg.add(trunk);
    for (let t = 0; t < 2; t++) {
      const plane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.6 * scale, 4.2 * scale)), leafMat);
      plane.position.y = 4.6 * scale;
      plane.rotation.y = t * (Math.PI * 0.5) + x * 0.2;
      plane.castShadow = true;
      tg.add(plane);
    }
    group.add(tg);
    physics.addBox(`comm_tree_${Math.round(x)}_${Math.round(z)}`, x, z, 0.9 * scale, 0.9 * scale, 4.2 * scale);
  };

  const addLamp = (x: number, z: number) => {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 5.4, 7)), darkMetalMat);
    pole.position.set(x, 2.7, z);
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.1, 1.1)), darkMetalMat);
    arm.position.set(x, 5.35, z + 0.45);
    const bulb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.14, 0.28)), lampBulbs);
    bulb.position.set(x, 5.25, z + 0.85);
    group.add(pole, arm, bulb);
  };

  // =========================================================================
  // 1. SAVI CHOWK (-70, 162) & SAVI STORE (-54, 149)
  // =========================================================================
  {
    const cx = -70;
    const cz = 162;
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);

    const island = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.1, 2.4, 0.34, 18)), curbMat);
    island.position.y = 0.17;
    island.receiveShadow = true;
    const pedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.7, 0.9, 1.4, 8)), creamMat);
    pedestal.position.y = 1.0;
    pedestal.castShadow = true;
    const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.18, 4.6, 8)), darkMetalMat);
    mast.position.y = 3.8;
    const halo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.65, 0.08, 8, 18)), lampBulbs);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 6.0;
    cg.add(island, pedestal, mast, halo);

    const saviTex = createSignboardTexture('SAVI CHOWK', 'सावी चौक · मेदिनीनगर', '#0f172a', '#fde047', '#f59e0b', maxAnisotropy);
    disposables.push(saviTex);
    const board = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 1.35, 0.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: saviTex, roughness: 0.42 }))
    );
    board.position.set(0, 4.7, 0);
    cg.add(board);

    group.add(cg);
    physics.addBox('savi_chowk_island', cx, cz, 3.2, 3.2, 2.6);

    // Savi General Store beside Savi Chowk
    const sx = -54;
    const sz = 149;
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);

    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.5, 6.2, 7.6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe6dac3, roughness: 0.88, bumpMap: textures.concreteBump, bumpScale: 0.04 }))
    );
    body.position.y = 3.1;
    body.castShadow = true;
    body.receiveShadow = true;
    sg.add(body);

    const parapet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.0, 0.5, 8.1)), concreteMat);
    parapet.position.y = 6.35;
    sg.add(parapet);

    // Glass shopfront + awning
    const glass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 2.9, 0.16)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.15, metalness: 0.72 }))
    );
    glass.position.set(0, 1.45, 3.84);
    sg.add(glass);

    const awning = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.6, 0.16, 1.9)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.65 }))
    );
    awning.position.set(0, 3.3, 4.7);
    awning.rotation.x = 0.2;
    sg.add(awning);

    // Grocery crates / display rack outside
    for (let i = -1; i <= 1; i++) {
      const crate = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.1, 0.75, 0.85)),
        trackMat(new THREE.MeshStandardMaterial({ color: i === 0 ? 0xf59e0b : i < 0 ? 0xef4444 : 0x16a34a, roughness: 0.8 }))
      );
      crate.position.set(i * 1.45, 0.38, 4.45);
      sg.add(crate);
    }

    const storeTex = createSignboardTexture('SAVI STORE', 'सावी जनरल स्टोर · किराना व दैनिक सामान', '#065f46', '#ffffff', '#facc15', maxAnisotropy);
    disposables.push(storeTex);
    const sBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(8.6, 1.5, 0.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: storeTex, roughness: 0.4 }))
    );
    sBoard.position.set(0, 4.35, 3.92);
    sg.add(sBoard);

    group.add(sg);
    physics.addBox('savi_store', sx, sz, 10.6, 7.8, 6.4);
  }

  // =========================================================================
  // 2. SHANTI NIKETAN SOCIETY (Gokuldham-Style Community) at (70, 206)
  // =========================================================================
  {
    const rx = 70;
    const rz = 206;
    const soc = new THREE.Group();
    soc.position.set(rx, 0, rz);

    // Ground courtyard pad + paved loop roads
    const ground = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(86, 68)), grassMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.01;
    ground.receiveShadow = true;
    soc.add(ground);

    // Paved internal spine & cross ring road
    const entryRoad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(9.2, 46)), asphaltMat);
    entryRoad.rotation.x = -Math.PI / 2;
    entryRoad.position.set(0, 0.03, -18);
    entryRoad.receiveShadow = true;
    soc.add(entryRoad);

    const ringH1 = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(76, 6.8)), asphaltMat);
    ringH1.rotation.x = -Math.PI / 2;
    ringH1.position.set(0, 0.03, -13);
    ringH1.receiveShadow = true;
    const ringH2 = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(76, 6.8)), asphaltMat);
    ringH2.rotation.x = -Math.PI / 2;
    ringH2.position.set(0, 0.03, 14);
    ringH2.receiveShadow = true;
    soc.add(ringH1, ringH2);

    // Connector road north to south_mid / south_east_turn road at z=162
    const conn = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(9.4, 20)), asphaltMat);
    conn.rotation.x = -Math.PI / 2;
    conn.position.set(0, 0.03, -39);
    conn.receiveShadow = true;
    soc.add(conn);

    // Society Entrance Archway + Security Guard Cabin
    for (const sx of [-5.8, 5.8]) {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 6.8, 1.4)), creamMat);
      col.position.set(sx, 3.4, -33.5);
      col.castShadow = true;
      soc.add(col);
      physics.addBox(`soc_gate_col_${sx}`, rx + sx, rz - 33.5, 1.5, 1.5, 7);
    }
    const lintelTex = createSignboardTexture('SHANTI NIKETAN SOCIETY', 'शांति निकेतन सोसाइटी · मेदिनीनगर', '#14532d', '#fef08a', '#f59e0b', maxAnisotropy);
    disposables.push(lintelTex);
    const lintel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(13.8, 2.0, 0.55)),
      trackMat(new THREE.MeshStandardMaterial({ map: lintelTex, roughness: 0.45 }))
    );
    lintel.position.set(0, 6.7, -33.5);
    lintel.castShadow = true;
    soc.add(lintel);

    const guardHouse = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 3.1, 3.4)), whiteMat);
    guardHouse.position.set(-8.9, 1.55, -31.8);
    guardHouse.castShadow = true;
    soc.add(guardHouse);
    physics.addBox('soc_guard_cabin', rx - 8.9, rz - 31.8, 3.8, 3.4, 3.2);

    // Central Community Park (benches, swing set, slide, walking track, trees)
    const parkDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(34, 0.14, 18)), concreteMat);
    parkDeck.position.set(0, 0.07, 0.5);
    parkDeck.receiveShadow = true;
    soc.add(parkDeck);
    const parkLawn = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(29, 13.5)), grassMat);
    parkLawn.rotation.x = -Math.PI / 2;
    parkLawn.position.set(0, 0.15, 0.5);
    parkLawn.receiveShadow = true;
    soc.add(parkLawn);

    // Park benches
    for (const bx of [-10, 0, 10]) {
      for (const bz of [-6.0, 7.0]) {
        const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.14, 0.6)), woodMat);
        seat.position.set(bx, 0.55, bz);
        const legL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.5, 0.5)), darkMetalMat);
        legL.position.set(bx - 0.95, 0.25, bz);
        const legR = legL.clone();
        legR.position.x = bx + 0.95;
        soc.add(seat, legL, legR);
      }
    }

    // Playground swing frame
    const swingMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.6 }));
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.14, 0.14)), swingMat);
    bar.position.set(-5.5, 2.8, 0.5);
    soc.add(bar);
    for (const sx of [-7.5, -3.5]) {
      for (const sz of [-0.6, 1.6]) {
        const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 3.0, 6)), swingMat);
        leg.position.set(sx, 1.4, sz);
        leg.rotation.x = sz < 0.5 ? 0.28 : -0.28;
        soc.add(leg);
      }
    }
    // Playground slide
    const slideMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4 }));
    const slideDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 1.8, 1.4)), slideMat);
    slideDeck.position.set(5.5, 0.9, 0.5);
    const chute = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.0, 0.12, 3.2)), slideMat);
    chute.position.set(5.5, 0.95, 2.6);
    chute.rotation.x = 0.48;
    soc.add(slideDeck, chute);

    // 12 Named Indian Residences (2 neat rows facing internal ring road + park)
    SOCIETY_RESIDENCES.forEach((home, idx) => {
      const row = idx < 6 ? 0 : 1;
      const col = idx % 6;
      const hx = -30 + col * 12.0;
      const hz = row === 0 ? -24.5 : 25.5;
      const hg = new THREE.Group();
      hg.position.set(hx, 0, hz);

      const hHeight = idx === 11 ? 9.8 : 6.6 + (idx % 2) * 2.2;
      const body = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(9.6, hHeight, 8.6)),
        trackMat(new THREE.MeshStandardMaterial({ color: home.color, roughness: 0.86, bumpMap: textures.concreteBump, bumpScale: 0.04 }))
      );
      body.position.y = hHeight * 0.5;
      body.castShadow = true;
      body.receiveShadow = true;
      hg.add(body);

      // Sloped / parapet roof trim
      const roof = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(10.2, 0.55, 9.2)),
        trackMat(new THREE.MeshStandardMaterial({ color: home.roof, roughness: 0.72 }))
      );
      roof.position.y = hHeight + 0.25;
      hg.add(roof);

      // Door & windows facing courtyard park
      const faceZ = row === 0 ? 4.35 : -4.35;
      const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 2.4, 0.14)), woodMat);
      door.position.set(0, 1.2, faceZ);
      hg.add(door);
      for (const wx of [-2.8, 2.8]) {
        const win = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.4, 1.2, 0.12)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.78 }))
        );
        win.position.set(wx, hHeight > 7.5 ? 4.8 : 2.8, faceZ);
        hg.add(win);
      }

      // House nameplate board
      const pTex = createSignboardTexture(home.name, home.hindi, '#1e293b', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(pTex);
      const plate = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.6, 0.95, 0.14)),
        trackMat(new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.4 }))
      );
      plate.position.set(0, 3.25, faceZ + (row === 0 ? 0.08 : -0.08));
      if (row === 1) plate.rotation.y = Math.PI;
      hg.add(plate);

      soc.add(hg);
      physics.addBox(`soc_house_${idx}`, rx + hx, rz + hz, 9.8, 8.8, hHeight);
    });

    // Society streetlights & park shade trees
    addLamp(rx - 22, rz - 10);
    addLamp(rx + 22, rz - 10);
    addLamp(rx - 22, rz + 10);
    addLamp(rx + 22, rz + 10);
    addTree(rx - 13, rz + 0.5, 1.05);
    addTree(rx + 13, rz + 0.5, 1.1);
    addTree(rx - 36, rz - 29, 0.95);
    addTree(rx + 36, rz - 29, 1.02);

    group.add(soc);
  }

  // =========================================================================
  // 3. RESPECTFUL SHANTI MANDIR (TEMPLE) at (126, 194)
  // =========================================================================
  {
    const tx = 126;
    const tz = 194;
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15, 0.9, 13)), creamMat);
    plinth.position.y = 0.45;
    plinth.receiveShadow = true;
    tg.add(plinth);

    const sanctum = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.4, 5.6, 8.2)), creamMat);
    sanctum.position.y = 3.7;
    sanctum.castShadow = true;
    tg.add(sanctum);

    // Stepped shikhara spire
    for (let i = 0; i < 4; i++) {
      const sz = 7.4 - i * 1.45;
      const tier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sz, 1.65, sz)), i % 2 === 0 ? saffronMat : creamMat);
      tier.position.y = 7.2 + i * 1.55;
      tier.castShadow = true;
      tg.add(tier);
    }
    const kalash = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 1.8, 12)), goldMat);
    kalash.position.y = 13.7;
    tg.add(kalash);

    // Saffron flag
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.8, 1.0)), trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, side: THREE.DoubleSide, roughness: 0.7 })));
    flag.position.set(0.95, 14.3, 0);
    tg.add(flag);
    templeFlags.push(flag);

    const mTex = createSignboardTexture('SHANTI MANDIR', 'शांति मंदिर · मेदिनीनगर', '#7c2d12', '#fef08a', '#f59e0b', maxAnisotropy);
    disposables.push(mTex);
    const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 1.25, 5.2)), trackMat(new THREE.MeshStandardMaterial({ map: mTex, roughness: 0.42 })));
    sign.position.set(-7.6, 2.5, 0);
    tg.add(sign);

    group.add(tg);
    physics.addBox('shanti_mandir', tx, tz, 11.0, 10.5, 12);
  }

  // =========================================================================
  // 4. RESPECTFUL MASJID-E-NOOR (MOSQUE) at (126, 222)
  // =========================================================================
  {
    const mx = 126;
    const mz = 222;
    const mg = new THREE.Group();
    mg.position.set(mx, 0, mz);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.7, 14)), whiteMat);
    plinth.position.y = 0.35;
    plinth.receiveShadow = true;
    mg.add(plinth);

    const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 5.8, 10.2)), whiteMat);
    hall.position.y = 3.6;
    hall.castShadow = true;
    mg.add(hall);

    // Central emerald-white dome + gold finial
    const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(3.2, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55)), emeraldDomeMat);
    dome.position.y = 6.5;
    dome.castShadow = true;
    mg.add(dome);
    const finial = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 1.6, 8)), goldMat);
    finial.position.y = 10.3;
    mg.add(finial);

    // Twin slender front minarets
    for (const side of [-4.8, 4.8]) {
      const min = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.72, 12.2, 12)), whiteMat);
      min.position.set(-5.0, 6.2, side);
      min.castShadow = true;
      const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.68, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)), emeraldDomeMat);
      cap.position.set(-5.0, 12.3, side);
      mg.add(min, cap);
    }

    const qTex = createSignboardTexture('MASJID-E-NOOR', 'मस्जिद-ए-नूर · मेदिनीनगर', '#065f46', '#f8fafc', '#fbbf24', maxAnisotropy);
    disposables.push(qTex);
    const qSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 1.25, 5.6)), trackMat(new THREE.MeshStandardMaterial({ map: qTex, roughness: 0.42 })));
    qSign.position.set(-8.1, 2.5, 0);
    mg.add(qSign);

    group.add(mg);
    physics.addBox('masjid_e_noor', mx, mz, 12.0, 11.2, 12);
  }

  return {
    group,
    windControllers,
    lampBulbs,
    templeFlags,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
