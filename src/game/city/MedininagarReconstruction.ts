import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';

export interface ReconstructionResult {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Reconstructs the 9 recognizable real landmarks of Medininagar (Daltonganj), Palamu:
 * 1. Chhahmuhan Chowk (0, -70)
 * 2. Sadiq Chowk (70, 0)
 * 3. Redma Chowk (0, 0) — paired with CityBuilder central monument
 * 4. Daltonganj Railway Station (-96, -96)
 * 5. North Koel River Front (-148, -32..68) + upgraded bridge piers & rails
 * 6. Heritage Square (-35, 35)
 * 7. Daltonganj Bus Stand (96, 96)
 * 8. Sabji Market (-35, -35)
 * 9. South Redma Commercial Area (0, 48..120)
 */
export function buildMedininagarLandmarks(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  streetLampBulbs: THREE.MeshStandardMaterial
): ReconstructionResult {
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
  const sandstoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd4be9b, bumpMap: textures.concreteBump, bumpScale: 0.04, roughness: 0.86 })
  );
  const darkStoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b675f, bumpMap: textures.concreteBump, bumpScale: 0.05, roughness: 0.9 })
  );
  const creamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xece3d0, bumpMap: textures.concreteBump, bumpScale: 0.03, roughness: 0.82 })
  );
  const brickMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.brickMap, roughness: 0.9 })
  );
  const tileRoofMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.roofTileMap, roughness: 0.84 })
  );
  const plazaMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.plazaMap, roughness: 0.88 })
  );
  const curbMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.curbMap, roughness: 0.8 })
  );
  const metalDarkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2a333f, roughness: 0.45, metalness: 0.72 })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.28, metalness: 0.88 })
  );
  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x734a26, roughness: 0.84 })
  );
  const whitePaintMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 })
  );
  const glassBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2b4e6b, roughness: 0.14, metalness: 0.78 })
  );

  // =========================================================================
  // 1. CHHAHMUHAN CHOWK (0, -70) — Multi-road hub with heritage pillar & mast
  // =========================================================================
  {
    const cg = new THREE.Group();
    cg.position.set(0, 0, -70);

    const ring = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 3.6, 0.36, 24)), curbMat);
    ring.position.y = 0.18;
    ring.receiveShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.8, 3.1, 0.18, 24)), plazaMat);
    cap.position.y = 0.4;
    const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.95, 1.35, 1.8, 8)), creamMat);
    base.position.y = 1.3;
    base.castShadow = true;
    const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.42, 4.4, 12)), metalDarkMat);
    spire.position.y = 4.2;
    const crown = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.85, 0.1, 8, 20)), brassMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 6.2;
    cg.add(ring, cap, base, spire, crown);

    // 4-lamp high-mast floodlight ring
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const bulb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.16, 0.32)), streetLampBulbs);
      bulb.position.set(Math.cos(a) * 0.9, 6.1, Math.sin(a) * 0.9);
      cg.add(bulb);
    }

    // Overhead Chhahmuhan Chowk archway signboard
    const signTex = createSignboardTexture('CHHAHMUHAN CHOWK', 'छःमुहान चौक · मेदिनीनगर', '#0f172a', '#fef08a', '#f59e0b', maxAnisotropy);
    disposables.push(signTex);
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }));
    for (const sx of [-8.2, 8.2]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 6.5, 8)), metalDarkMat);
      p.position.set(sx, 3.25, -10.5);
      cg.add(p);
    }
    const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 1.9, 0.26)), signMat);
    board.position.set(0, 5.8, -10.5);
    cg.add(board);

    // Small waiting auto-rickshaw shed on SE corner
    const shedRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.5, 0.16, 3.0)), new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65 }));
    disposables.push(shedRoof.material as THREE.Material);
    shedRoof.position.set(12.2, 2.8, 12.2);
    shedRoof.rotation.x = 0.12;
    cg.add(shedRoof);
    for (const dx of [-2.3, 2.3]) {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 6)), metalDarkMat);
      pole.position.set(12.2 + dx, 1.4, 12.2);
      cg.add(pole);
    }

    group.add(cg);
    physics.addBox('chhahmuhan_island', 0, -70, 4.6, 4.6, 3.5);
  }

  // =========================================================================
  // 2. SADIQ CHOWK (70, 0) — Busy commercial intersection & mast
  // =========================================================================
  {
    const sg = new THREE.Group();
    sg.position.set(70, 0, 0);

    const island = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.4, 2.7, 0.34, 16)), curbMat);
    island.position.y = 0.17;
    const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.65, 0.85, 1.3, 8)), sandstoneMat);
    ped.position.y = 0.95;
    const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 6.2, 10)), metalDarkMat);
    mast.position.y = 3.8;
    const topRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.75, 0.08, 8, 18)), streetLampBulbs);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = 6.7;
    sg.add(island, ped, mast, topRing);

    const sTex = createSignboardTexture('SADIQ CHOWK', 'सादिक चौक · मुख्य व्यावसायिक क्षेत्र', '#064e3b', '#fef3c7', '#34d399', maxAnisotropy);
    disposables.push(sTex);
    const sMat = trackMat(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.42 }));
    const sBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 1.65, 0.24)), sMat);
    sBoard.position.set(10.5, 5.4, 0);
    sBoard.rotation.y = -Math.PI / 2;
    for (const sz of [-4.0, 4.0]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.16, 5.8, 8)), metalDarkMat);
      post.position.set(10.5, 2.9, sz);
      sg.add(post);
    }
    sg.add(sBoard);

    group.add(sg);
    physics.addBox('sadiq_island', 70, 0, 3.6, 3.6, 3);
  }

  // =========================================================================
  // 3. REDMA CHOWK (0, 0) — High-mast floodlight ring & corner planters
  // =========================================================================
  {
    const rg = new THREE.Group();
    rg.position.set(0, 0, 0);
    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.85, 0.22, 8, 28)), curbMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.25;
    rg.add(rim);

    // Tall central high-mast floodlight above Redma monument
    const hmPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.16, 9.2, 8)), metalDarkMat);
    hmPole.position.y = 5.4;
    const hmRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.15, 0.08, 8, 24)), metalDarkMat);
    hmRing.rotation.x = Math.PI / 2;
    hmRing.position.y = 9.8;
    rg.add(hmPole, hmRing);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const lamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.16, 0.3)), streetLampBulbs);
      lamp.position.set(Math.cos(a) * 1.12, 9.72, Math.sin(a) * 1.12);
      rg.add(lamp);
    }
    group.add(rg);
  }

  // =========================================================================
  // 4. DALTONGANJ RAILWAY STATION (-96, -96) — Portico, clock gable, FOB, canopy & loco!
  // =========================================================================
  {
    const stg = new THREE.Group();
    stg.position.set(-96, 0, -96);

    // Tiled Platform 1 with yellow safety edge line
    const plat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 0.72, 6.2)), darkStoneMat);
    plat.position.set(0, 0.36, -9.8);
    plat.receiveShadow = true;
    const tactile = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(58, 0.04, 0.45)), trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.75 })));
    tactile.position.set(0, 0.74, -12.3);
    stg.add(plat, tactile);

    // Corrugated steel platform shelter canopy with iron trusses
    const shelterMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 }));
    const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(46, 0.2, 5.8)), shelterMat);
    canopy.position.set(0, 4.9, -9.8);
    canopy.rotation.x = 0.06;
    canopy.castShadow = true;
    stg.add(canopy);
    for (let px = -20; px <= 20; px += 8) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 4.5, 8)), brickMat);
      col.position.set(px, 2.6, -9.8);
      stg.add(col);
      // Platform benches
      const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.5, 0.75)), woodMat);
      bench.position.set(px + 2.5, 0.95, -9.2);
      stg.add(bench);
    }

    // Colonial-era Station Entrance Portico + Central Clock Gable (facing south toward town)
    const portico = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 0.35, 5.5)), creamMat);
    portico.position.set(0, 5.2, 9.6);
    const pRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(7.2, 2.4, 4)), tileRoofMat);
    pRoof.rotation.y = Math.PI / 4;
    pRoof.scale.set(1.25, 1.0, 0.72);
    pRoof.position.set(0, 6.5, 9.6);
    stg.add(portico, pRoof);
    for (const cx of [-4.4, -1.6, 1.6, 4.4]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 5.2, 12)), creamMat);
      col.position.set(cx, 2.6, 11.8);
      col.castShadow = true;
      stg.add(col);
    }

    // Heritage Clock Face on front gable
    const clockFace = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.15, 0.2, 20)), whitePaintMat);
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(0, 11.4, 7.2);
    const clockRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.15, 0.14, 8, 20)), brassMat);
    clockRim.position.set(0, 11.4, 7.28);
    const gableTower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 4.2, 3.6)), brickMat);
    gableTower.position.set(0, 11.2, 5.3);
    gableTower.castShadow = true;
    const gableDome = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.2, 2.0, 4)), tileRoofMat);
    gableDome.rotation.y = Math.PI / 4;
    gableDome.position.set(0, 14.3, 5.3);
    stg.add(gableTower, gableDome, clockFace, clockRim);

    // Classic Indian Railway Yellow Name Board ("डाल्टनगंज / DALTONGANJ / DTO")
    const rTex = createSignboardTexture('DALTONGANJ (DTO)', 'डाल्टनगंज जंक्शन · पूर्व मध्य रेलवे', '#facc15', '#0f172a', '#1e293b', maxAnisotropy);
    disposables.push(rTex);
    const rBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 2.2, 0.24)),
      trackMat(new THREE.MeshStandardMaterial({ map: rTex, roughness: 0.45 }))
    );
    rBoard.position.set(-19, 2.5, -8.2);
    stg.add(rBoard);
    const rBoardFront = rBoard.clone();
    rBoardFront.position.set(0, 6.1, 12.4);
    stg.add(rBoardFront);

    // Pedestrian Foot Overbridge (FOB) steel truss spanning tracks
    const fobDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 0.32, 16)), metalDarkMat);
    fobDeck.position.set(16, 6.2, -13);
    const fobRailA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 1.4, 16)), metalDarkMat);
    fobRailA.position.set(14.3, 7.0, -13);
    const fobRailB = fobRailA.clone();
    fobRailB.position.x = 17.7;
    const fobRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 0.16, 16.4)), shelterMat);
    fobRoof.position.set(16, 8.2, -13);
    stg.add(fobDeck, fobRailA, fobRailB, fobRoof);
    for (const fz of [-7, -19]) {
      const fCol = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 6.2, 0.45)), metalDarkMat);
      fCol.position.set(16, 3.1, fz);
      stg.add(fCol);
    }

    // Detailed Indian Railways Red/Cream Locomotive at front of coaches (world x=-126)
    const locoMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.35 }));
    const locoBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.5, 3.3, 3.15)), locoMat);
    locoBody.position.set(-29, 2.2, -13.1);
    locoBody.castShadow = true;
    const locoStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 0.52, 3.2)), creamMat);
    locoStripe.position.set(-29, 1.65, -13.1);
    const locoWind = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.9, 2.4)), glassBlueMat);
    locoWind.position.set(-34.8, 2.75, -13.1);
    const locoLight = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 12)), streetLampBulbs);
    locoLight.rotation.z = Math.PI / 2;
    locoLight.position.set(-34.8, 3.2, -13.1);
    stg.add(locoBody, locoStripe, locoWind, locoLight);

    group.add(stg);
  }

  // =========================================================================
  // 5. NORTH KOEL RIVER FRONT (-148, -32..68) — Promenade, ghat, chhatris & rails
  // =========================================================================
  {
    const rf = new THREE.Group();
    // Paved Riverfront Promenade Deck along east bank
    const prom = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.5, 0.38, 108)), plazaMat);
    prom.position.set(-144.5, 0.16, 36);
    prom.receiveShadow = true;
    rf.add(prom);

    // Ornate Sandstone Balustrade Railing facing the river
    const balRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.95, 104)), sandstoneMat);
    balRail.position.set(-149.2, 0.72, 36);
    balRail.castShadow = true;
    rf.add(balRail);
    for (let rz = -14; rz <= 86; rz += 8) {
      const capPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 1.35, 0.75)), creamMat);
      capPost.position.set(-149.2, 0.85, rz);
      rf.add(capPost);
      // Decorative heritage lamp globes along riverfront
      if (rz % 16 === 2) {
        const lPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 3.8, 8)), metalDarkMat);
        lPost.position.set(-148.2, 2.1, rz);
        const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), streetLampBulbs);
        orb.position.set(-148.2, 4.15, rz);
        rf.add(lPost, orb);
      }
    }

    // Two Rajasthani/Jharkhand-style Chhatri Gazebo Pavilions overlooking North Koel River
    for (const cz of [20, 58]) {
      const cg = new THREE.Group();
      cg.position.set(-143, 0.35, cz);
      const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 3.5, 0.45, 8)), sandstoneMat);
      base.position.y = 0.22;
      const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.6, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)), creamMat);
      dome.position.y = 3.55;
      const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.25, 0.9, 8)), brassMat);
      finial.position.y = 6.35;
      const eave = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.4, 3.6, 0.22, 8)), tileRoofMat);
      eave.position.y = 3.5;
      cg.add(base, dome, finial, eave);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 3.2, 8)), sandstoneMat);
        p.position.set(Math.cos(a) * 2.5, 1.9, Math.sin(a) * 2.5);
        cg.add(p);
      }
      // Wooden bench facing water
      const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.8, 0.52, 3.0)), woodMat);
      bench.position.set(-1.6, 0.65, 0);
      cg.add(bench);
      rf.add(cg);
    }

    // Riverfront Welcome Signboard
    const rfTex = createSignboardTexture('NORTH KOEL RIVER FRONT', 'उत्तर कोयल रिवर फ्रंट · मेदिनीनगर', '#083344', '#e0f2fe', '#22d3ee', maxAnisotropy);
    disposables.push(rfTex);
    const rfSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.2, 1.6, 0.24)),
      trackMat(new THREE.MeshStandardMaterial({ map: rfTex, roughness: 0.45 }))
    );
    rfSign.position.set(-140.5, 2.8, 12);
    rfSign.rotation.y = Math.PI / 2;
    rf.add(rfSign);

    // Upgraded River Bridge Concrete Piers & Truss Side Beams
    for (const bx of [-158, -172, -186]) {
      const pier = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.4, 3.2, 12)), darkStoneMat);
      pier.position.set(bx, -1.2, 0);
      rf.add(pier);
    }
    group.add(rf);
  }

  // =========================================================================
  // 6. HERITAGE SQUARE (-35, 35) — Granite civic plaza, sandstone arch & fountain
  // =========================================================================
  {
    const hg = new THREE.Group();
    hg.position.set(-35, 0, 35);

    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30, 0.16, 26)), plazaMat);
    deck.position.y = 0.06;
    deck.receiveShadow = true;
    hg.add(deck);

    // Central Tiered Stone Fountain Basin
    const basin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.6, 3.9, 0.72, 16)), sandstoneMat);
    basin.position.y = 0.42;
    basin.castShadow = true;
    const water = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.2, 3.2, 0.14, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.45 }))
    );
    water.position.y = 0.74;
    const tierCol = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.75, 2.4, 12)), creamMat);
    tierCol.position.y = 1.6;
    const tierBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.5, 0.55, 0.5, 14)), sandstoneMat);
    tierBowl.position.y = 2.6;
    hg.add(basin, water, tierCol, tierBowl);

    // Heritage Memorial Arch (facing east toward Redma/South Redma)
    const archGroup = new THREE.Group();
    archGroup.position.set(9.5, 0.1, 0);
    for (const az of [-3.4, 3.4]) {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.2, 6.2, 1.2)), sandstoneMat);
      col.position.set(0, 3.1, az);
      col.castShadow = true;
      archGroup.add(col);
    }
    const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.6, 8.6)), brickMat);
    lintel.position.set(0, 6.8, 0);
    const crown = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.5, 9.2)), creamMat);
    crown.position.set(0, 7.8, 0);
    const hTex = createSignboardTexture('HERITAGE SQUARE', 'हेरिटेज स्क्वायर · पलामू', '#451a03', '#fef3c7', '#f59e0b', maxAnisotropy);
    disposables.push(hTex);
    const hBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 1.4, 0.18)),
      trackMat(new THREE.MeshStandardMaterial({ map: hTex, roughness: 0.45 }))
    );
    hBoard.position.set(0.84, 6.8, 0);
    hBoard.rotation.y = Math.PI / 2;
    archGroup.add(lintel, crown, hBoard);
    hg.add(archGroup);

    // Corner benches, planters & warm heritage lamps
    for (const [bx, bz] of [[-9, -7], [9, -7], [-9, 7], [9, 7]]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 8)), metalDarkMat);
      post.position.set(bx, 1.85, bz);
      const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), streetLampBulbs);
      orb.position.set(bx, 3.85, bz);
      const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.48, 0.72)), woodMat);
      bench.position.set(bx * 0.65, 0.32, bz);
      hg.add(post, orb, bench);
    }

    group.add(hg);
    physics.addBox('heritage_fountain', -35, 35, 7.2, 7.2, 2.5);
  }

  // =========================================================================
  // 7. DALTONGANJ BUS STAND (96, 96) — Bay apron, terminal hall & parked buses
  // =========================================================================
  {
    const bs = new THREE.Group();
    bs.position.set(96, 0, 96);

    const apron = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(38, 32)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.asphaltMap, roughness: 0.88 }))
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, 0.03, -4);
    apron.receiveShadow = true;
    bs.add(apron);

    // Yellow painted bus bay lanes
    const bayMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.8 }));
    for (let bx = -14; bx <= 14; bx += 7) {
      const stripe = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.22, 10.5)), bayMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(bx, 0.045, -10);
      bs.add(stripe);
    }

    // Main Bus Stand Sign Gantry
    const bsTex = createSignboardTexture('DALTONGANJ BUS STAND', 'डाल्टनगंज बस स्टैंड · राँची · गढ़वा · चतरा', '#0c4a6e', '#fef08a', '#38bdf8', maxAnisotropy);
    disposables.push(bsTex);
    const bsBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11.5, 2.2, 0.28)),
      trackMat(new THREE.MeshStandardMaterial({ map: bsTex, roughness: 0.42 }))
    );
    bsBoard.position.set(0, 5.8, -18.5);
    for (const sx of [-6.0, 6.0]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 6.4, 8)), metalDarkMat);
      p.position.set(sx, 3.2, -18.5);
      bs.add(p);
    }
    bs.add(bsBoard);

    // 3 Static Parked Regional Buses in authentic Jharkhand bus liveries
    const liveries = [
      { x: -10.5, z: -10, color: 0x0284c7, accent: 0xfef08a },
      { x: -3.5, z: -10, color: 0xb91c1c, accent: 0xf8fafc },
      { x: 10.5, z: -10, color: 0xd97706, accent: 0x1e293b },
    ];
    for (const lv of liveries) {
      const bg = new THREE.Group();
      bg.position.set(lv.x, 0, lv.z);
      const bBody = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.48, 2.28, 7.6)),
        trackMat(new THREE.MeshPhysicalMaterial({ color: lv.color, roughness: 0.36, metalness: 0.25, clearcoat: 0.5 }))
      );
      bBody.position.y = 1.66;
      bBody.castShadow = true;
      const bStripe = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.54, 0.32, 7.64)),
        trackMat(new THREE.MeshStandardMaterial({ color: lv.accent, roughness: 0.45 }))
      );
      bStripe.position.y = 1.1;
      const bGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.52, 0.82, 6.9)), glassBlueMat);
      bGlass.position.y = 2.05;
      const bRack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 0.14, 4.8)), metalDarkMat);
      bRack.position.y = 2.86;
      bg.add(bBody, bStripe, bGlass, bRack);
      bs.add(bg);
      physics.addBox(`parked_bus_${lv.x}`, 96 + lv.x, 96 + lv.z, 2.7, 7.8, 3.0);
    }

    group.add(bs);
  }

  // =========================================================================
  // 8. SABJI MARKET (-35, -35) — Bustling colorful Indian vegetable mandi!
  // =========================================================================
  {
    const sm = new THREE.Group();
    sm.position.set(-35, 0, -35);

    const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 0.1, 14)), plazaMat);
    floor.position.y = 0.03;
    floor.receiveShadow = true;
    sm.add(floor);

    const tarpColors = [0x1d4ed8, 0xd97706, 0x15803d, 0xdc2626, 0x0284c7, 0x7c3aed];
    const vegColors = [0xdc2626, 0x16a34a, 0xea580c, 0xfacc15, 0x65a30d, 0xa855f7];

    const crateGeo = trackGeo(new THREE.BoxGeometry(1.1, 0.42, 0.85));
    const vegGeo = trackGeo(new THREE.SphereGeometry(0.18, 7, 6));
    const poleGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 2.6, 6));
    const canopyGeo = trackGeo(new THREE.BoxGeometry(3.2, 0.08, 2.5));

    // Two lively parallel rows of Sabji Mandi stalls
    let sIdx = 0;
    for (const rz of [-3.6, 3.6]) {
      for (let rx = -7.8; rx <= 7.8; rx += 3.9) {
        const stall = new THREE.Group();
        stall.position.set(rx, 0, rz);
        const table = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.82, 1.35)), woodMat);
        table.position.y = 0.41;
        table.castShadow = true;
        const tarpMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: tarpColors[sIdx % tarpColors.length],
            map: textures.awningStripedMap,
            roughness: 0.72,
          })
        );
        const canopy = new THREE.Mesh(canopyGeo, tarpMat);
        canopy.position.y = 2.6;
        canopy.rotation.x = rz < 0 ? 0.16 : -0.16;
        canopy.castShadow = true;
        stall.add(table, canopy);

        for (const px of [-1.4, 1.4]) {
          for (const pz of [-0.95, 0.95]) {
            const p = new THREE.Mesh(poleGeo, woodMat);
            p.position.set(px, 1.3, pz);
            stall.add(p);
          }
        }

        // Piles of colorful Indian veggies in crates (tomatoes, greens, pumpkins, onions, potatoes)
        for (let ci = -1; ci <= 1; ci++) {
          const cr = new THREE.Mesh(crateGeo, woodMat);
          cr.position.set(ci * 0.92, 0.88, 0);
          cr.scale.set(0.75, 0.65, 1.0);
          const vMat = trackMat(new THREE.MeshStandardMaterial({ color: vegColors[(sIdx + ci + 3) % vegColors.length], roughness: 0.65 }));
          for (let vi = 0; vi < 4; vi++) {
            const veg = new THREE.Mesh(vegGeo, vMat);
            veg.position.set(ci * 0.92 + ((vi % 2) - 0.5) * 0.34, 1.08, (Math.floor(vi / 2) - 0.5) * 0.34);
            stall.add(veg);
          }
          stall.add(cr);
        }

        sm.add(stall);
        sIdx++;
      }
    }

    // Glowing overhead market bulb string spanning between rows
    for (let lx = -8; lx <= 8; lx += 2.0) {
      const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 6, 6)), streetLampBulbs);
      bulb.position.set(lx, 3.1, 0);
      sm.add(bulb);
    }

    // Classic Sabji Mandi wooden handcart (Thela)
    const thela = new THREE.Group();
    thela.position.set(-10.5, 0, 0);
    const tBed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.14, 1.35)), woodMat);
    tBed.position.y = 0.78;
    const wGeo = trackGeo(new THREE.TorusGeometry(0.32, 0.05, 6, 12));
    for (const wz of [-0.72, 0.72]) {
      const wh = new THREE.Mesh(wGeo, metalDarkMat);
      wh.position.set(0, 0.38, wz);
      thela.add(wh);
    }
    const tomatoes = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 8, 6)), trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 })));
    tomatoes.scale.set(1.2, 0.55, 0.9);
    tomatoes.position.set(-0.45, 0.98, 0);
    const greens = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 8, 6)), trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75 })));
    greens.scale.set(1.2, 0.55, 0.9);
    greens.position.set(0.45, 0.98, 0);
    thela.add(tBed, tomatoes, greens);
    sm.add(thela);

    const smTex = createSignboardTexture('SABJI MARKET', 'सब्जी मंडी · डाल्टनगंज बाजार', '#7c2d12', '#fef08a', '#fb923c', maxAnisotropy);
    disposables.push(smTex);
    const smSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(7.6, 1.5, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: smTex, roughness: 0.45 }))
    );
    smSign.position.set(11.2, 3.8, 0);
    smSign.rotation.y = Math.PI / 2;
    sm.add(smSign);

    group.add(sm);
  }

  // =========================================================================
  // 9. SOUTH REDMA COMMERCIAL BOULEVARD (0, 48..120) — Dividers & overhead gantry
  // =========================================================================
  {
    const sr = new THREE.Group();
    const divMat = curbMat;
    // Raised yellow-black road dividers on South Redma, Chhahmuhan & Sadiq arterial corridors
    const addDivider = (x: number, z: number, lenX: number, lenZ: number) => {
      const d = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(lenX, 0.26, lenZ)), divMat);
      d.position.set(x, 0.13, z);
      d.receiveShadow = true;
      sr.add(d);
    };
    addDivider(0, 35, 0.75, 42); // South Redma arterial divider
    addDivider(0, 95, 0.75, 32); // South Redma Ranchi Rd stretch
    addDivider(0, -35, 0.75, 42); // Redma to Chhahmuhan divider
    addDivider(35, 0, 42, 0.75); // Redma to Sadiq divider

    // Overhead steel sign gantry at South Redma entrance
    const srTex = createSignboardTexture('SOUTH REDMA', 'साउथ रेडमा · राँची रोड (NH-39)', '#0f172a', '#f8fafc', '#38bdf8', maxAnisotropy);
    disposables.push(srTex);
    const srBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.5, 1.85, 0.26)),
      trackMat(new THREE.MeshStandardMaterial({ map: srTex, roughness: 0.4 }))
    );
    srBoard.position.set(0, 6.2, 62);
    for (const sx of [-8.2, 8.2]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 6.8, 8)), metalDarkMat);
      post.position.set(sx, 3.4, 62);
      sr.add(post);
    }
    sr.add(srBoard);

    group.add(sr);
  }

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
