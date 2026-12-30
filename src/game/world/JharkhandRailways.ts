import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';

export interface RailwayStationInfo {
  id: string;
  name: string;
  hindiName: string;
  announcement: string;
  x: number;
  z: number;
}

export interface MovingTrain {
  group: THREE.Group;
  trackStartX: number;
  trackEndX: number;
  z: number;
  posT: number;
  dir: 1 | -1;
  speed: number;
  dwellTimer: number;
  hornPlayed: boolean;
}

export interface JharkhandRailwaysResult {
  group: THREE.Group;
  stations: RailwayStationInfo[];
  trains: MovingTrain[];
  update: (
    dt: number,
    playerX: number,
    playerZ: number,
    onStationAnnounce: (st: RailwayStationInfo) => void,
    onTrainHorn: () => void
  ) => void;
  dispose: () => void;
}

/**
 * Adds recognizable Jharkhand Railway stations (inspired by uploaded Daltonganj night facade,
 * Barkakana Junction, and Dhanbad Junction), broad-gauge twin tracks, waiting passengers,
 * and live animated Indian Express & Local Passenger trains with Hindi PA announcements.
 */
export function buildJharkhandRailways(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld
): JharkhandRailwaysResult {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const trains: MovingTrain[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.push(t);
    return t;
  };

  const ballastMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.98 }));
  const railMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.35, metalness: 0.85 }));
  const whiteTileMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 }));
  const redPillarMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.52 }));
  const roofTileMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.84 }));
  const platformMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, map: textures.sidewalkMap }));
  const yellowLineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65 }));
  const warmGlowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 1.5, roughness: 0.3 })
  );
  const locoBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.36, metalness: 0.45 }));
  const coachRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.2 }));
  const coachBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.2 }));
  const darkWinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 }));

  const stations: RailwayStationInfo[] = [
    {
      id: 'daltonganj',
      name: 'Daltonganj Railway Station',
      hindiName: 'डाल्टनगंज',
      announcement: 'यात्रीगण कृपया ध्यान दें। बरकाकाना–डाल्टनगंज पैसेंजर ट्रेन प्लेटफ़ॉर्म नंबर एक पर आ रही है।',
      x: -96,
      z: -74,
    },
    {
      id: 'barkakana',
      name: 'Barkakana Junction',
      hindiName: 'बरकाकाना जंक्शन',
      announcement: 'यात्रीगण कृपया ध्यान दें। गाड़ी संख्या 13347 पलामू एक्सप्रेस बरकाकाना जंक्शन पर पहुँच रही है।',
      x: 940,
      z: 260,
    },
    {
      id: 'ranchi',
      name: 'Ranchi Railway Station',
      hindiName: 'रांची जंक्शन',
      announcement: 'यात्रीगण कृपया ध्यान दें। रांची–धनबाद इंटरसिटी एक्सप्रेस प्लेटफ़ॉर्म नंबर दो से प्रस्थान के लिए तैयार है।',
      x: 1030,
      z: 668,
    },
    {
      id: 'dhanbad',
      name: 'Dhanbad Junction',
      hindiName: 'धनबाद जंक्शन',
      announcement: 'धनबाद जंक्शन में आपका स्वागत है। कोयला नगरी एक्सप्रेस प्लेटफ़ॉर्म एक पर खड़ी है।',
      x: 1680,
      z: -56,
    },
  ];

  // Helper: Build a detailed multi-coach Indian Railways Train
  const createTrain = (isExpress: boolean): THREE.Group => {
    const tg = new THREE.Group();
    const loco = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, 3.9, 2.9)), locoBlueMat);
    loco.position.set(18, 2.15, 0);
    loco.castShadow = true;
    tg.add(loco);
    const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.15, 0.55, 2.96)), yellowLineMat);
    stripe.position.set(18, 1.85, 0);
    tg.add(stripe);
    const headGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.25, 0.7, 1.2)), warmGlowMat);
    headGlow.position.set(24.05, 2.4, 0);
    tg.add(headGlow);

    const cMat = isExpress ? coachRedMat : coachBlueMat;
    for (let i = 0; i < 4; i++) {
      const cx = 4 - i * 14.2;
      const coach = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.2, 3.65, 2.85)), cMat);
      coach.position.set(cx, 2.02, 0);
      coach.castShadow = true;
      tg.add(coach);
      const winBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.2, 0.88, 2.92)), darkWinMat);
      winBand.position.set(cx, 2.45, 0);
      tg.add(winBand);
    }
    return tg;
  };

  // Helper: Build waiting passengers using InstancedMesh
  const addPlatformPassengers = (target: THREE.Group, px: number, pz: number, spanX: number, count: number) => {
    const bodyGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 1.45, 6));
    const headGeo = trackGeo(new THREE.SphereGeometry(0.22, 6, 6));
    const bodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8d5f3f, roughness: 0.82 }));
    const bodyInst = new THREE.InstancedMesh(bodyGeo, bodyMat, count);
    const headInst = new THREE.InstancedMesh(headGeo, skinMat, count);
    const dummy = new THREE.Object3D();
    const pal = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xf8fafc, 0x8b5cf6, 0xec4899];
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const ox = px + ((i / count) - 0.5) * spanX + Math.sin(i * 4.3) * 1.4;
      const oz = pz + Math.cos(i * 2.7) * 1.5;
      dummy.position.set(ox, 1.25, oz);
      dummy.scale.set(1, 0.9 + (i % 3) * 0.08, 1);
      dummy.updateMatrix();
      bodyInst.setMatrixAt(i, dummy.matrix);
      tmp.setHex(pal[i % pal.length]);
      bodyInst.setColorAt(i, tmp);
      dummy.position.set(ox, 2.15, oz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      headInst.setMatrixAt(i, dummy.matrix);
    }
    bodyInst.instanceMatrix.needsUpdate = true;
    headInst.instanceMatrix.needsUpdate = true;
    if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
    bodyInst.computeBoundingSphere();
    headInst.computeBoundingSphere();
    target.add(bodyInst, headInst);
  };

  // 1) Daltonganj Railway Station Night Facade Upgrade (inspired by uploaded photo: white tile + 3 red pillars + Hindi name)
  {
    const dg = new THREE.Group();
    dg.position.set(-96, 0, -90);
    group.add(dg);

    const facade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28, 7.6, 5.5)), whiteTileMat);
    facade.position.set(0, 3.8, 0);
    facade.castShadow = true;
    dg.add(facade);
    for (const bx of [-2.4, 0, 2.4]) {
      const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 5.8, 0.95)), redPillarMat);
      bar.position.set(bx, 9.2, 2.1);
      dg.add(bar);
    }
    const roofCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(30, 1.2, 8.2)), roofTileMat);
    roofCap.position.set(0, 5.6, 2.4);
    dg.add(roofCap);
    const dgSign = trackTex(createSignboardTexture('डाल्टनगंज', 'DALTONGANJ RAILWAY STATION · ECR', '#f8fafc', '#b91c1c', '#dc2626'));
    const dgBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11.5, 2.4, 0.35)),
      trackMat(new THREE.MeshStandardMaterial({ map: dgSign, emissive: 0x3b0f0f, emissiveIntensity: 0.25 }))
    );
    dgBoard.position.set(0, 6.7, 2.9);
    dg.add(dgBoard);
    const entryLight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 0.6, 1.2)), warmGlowMat);
    entryLight.position.set(0, 3.4, 3.8);
    dg.add(entryLight);
    addPlatformPassengers(dg, 0, 10.5, 22, 16);
  }

  // 2) Barkakana Junction Full Station & Animated Passenger Line (940, 260)
  {
    const bg = new THREE.Group();
    bg.position.set(940, 0, 260);
    group.add(bg);

    const plat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(82, 0.72, 9)), platformMat);
    plat.position.set(0, 0.36, -6);
    plat.receiveShadow = true;
    bg.add(plat);
    const edge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(82, 0.08, 0.45)), yellowLineMat);
    edge.position.set(0, 0.73, -1.7);
    bg.add(edge);

    const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 8.2, 10)), whiteTileMat);
    hall.position.set(0, 4.1, -13);
    hall.castShadow = true;
    bg.add(hall);
    physics.addBox('barkakana_station_hall', 940, 247, 36, 10, 8.5);

    const bkTex = trackTex(createSignboardTexture('बरकाकाना जंक्शन', 'BARKAKANA JN · EAST CENTRAL RAILWAY', '#facc15', '#0f172a', '#0f172a'));
    const bkBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16, 2.8, 0.45)),
      trackMat(new THREE.MeshStandardMaterial({ map: bkTex, roughness: 0.4 }))
    );
    bkBoard.position.set(0, 8.8, -7.8);
    bg.add(bkBoard);

    // Broad-gauge track bed (240m span)
    const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(260, 0.16, 3.8)), ballastMat);
    bed.position.set(0, 0.04, 0.5);
    bg.add(bed);
    for (const rz of [-0.85, 0.85]) {
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(260, 0.18, 0.14)), railMat);
      rail.position.set(0, 0.18, 0.5 + rz);
      bg.add(rail);
    }
    addPlatformPassengers(bg, 0, -5.2, 54, 24);

    // Animated Barkakana–Dhanbad Passenger Train
    const train1 = createTrain(false);
    train1.position.set(940, 0, 260.5);
    group.add(train1);
    trains.push({
      group: train1,
      trackStartX: 815,
      trackEndX: 1065,
      z: 260.5,
      posT: 0.15,
      dir: 1,
      speed: 14,
      dwellTimer: 0,
      hornPlayed: false,
    });
  }

  // 3) Animated Ranchi–Daltonganj Express gliding past Ranchi Railway Station rear track (1030, 647)
  {
    const express = createTrain(true);
    express.position.set(1030, 0, 647);
    group.add(express);
    trains.push({
      group: express,
      trackStartX: 965,
      trackEndX: 1095,
      z: 647,
      posT: 0.6,
      dir: -1,
      speed: 16,
      dwellTimer: 0,
      hornPlayed: false,
    });
  }

  // 4) Dhanbad Junction Nameboard & Track Passengers near Coal Line (1680, -56)
  {
    const dbTex = trackTex(createSignboardTexture('धनबाद जंक्शन', 'DHANBAD JN · COAL CAPITAL', '#facc15', '#111827', '#b91c1c'));
    const dbBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(12.5, 2.4, 0.42)),
      trackMat(new THREE.MeshStandardMaterial({ map: dbTex, roughness: 0.4 }))
    );
    dbBoard.position.set(1680, 4.2, -56);
    group.add(dbBoard);
  }

  let lastAnnouncedId = '';
  let announceCooldown = 0;

  return {
    group,
    stations,
    trains,
    update: (dt, playerX, playerZ, onStationAnnounce, onTrainHorn) => {
      if (announceCooldown > 0) announceCooldown -= dt;

      // Animate trains smoothly arriving, pausing at station, sounding horn & departing
      for (const tr of trains) {
        if (tr.dwellTimer > 0) {
          tr.dwellTimer -= dt;
          if (tr.dwellTimer <= 0 && !tr.hornPlayed) {
            tr.hornPlayed = true;
            if (Math.hypot(playerX - tr.group.position.x, playerZ - tr.z) < 220) {
              onTrainHorn();
            }
          }
          continue;
        }
        const span = tr.trackEndX - tr.trackStartX;
        tr.posT += ((tr.speed * dt) / span) * tr.dir;
        if (tr.posT >= 1) {
          tr.posT = 1;
          tr.dir = -1;
          tr.dwellTimer = 4.0;
          tr.hornPlayed = false;
        } else if (tr.posT <= 0) {
          tr.posT = 0;
          tr.dir = 1;
          tr.dwellTimer = 4.0;
          tr.hornPlayed = false;
        }
        tr.group.position.set(tr.trackStartX + span * tr.posT, 0, tr.z);
        tr.group.rotation.y = tr.dir > 0 ? 0 : Math.PI;
      }

      // Automatic Hindi PA announcements when entering a Jharkhand Railway Station
      if (announceCooldown <= 0) {
        for (const st of stations) {
          const d = Math.hypot(playerX - st.x, playerZ - st.z);
          if (d < 42 && lastAnnouncedId !== st.id) {
            lastAnnouncedId = st.id;
            announceCooldown = 28;
            onStationAnnounce(st);
            break;
          }
        }
      }
    },
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
