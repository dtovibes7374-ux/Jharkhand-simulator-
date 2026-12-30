import * as THREE from 'three';
import { PhysicsWorld } from '../../PhysicsWorld';
import type { GraphicsQuality } from '../../GameState';
import {
  createPrototypeTextures,
  createSeededRng,
  PALASHPUR_CENTER_X,
  PALASHPUR_CENTER_Z,
  PALASHPUR_SIZE,
  palashpurPondFactor,
  palashpurRoadCenterX,
  palashpurRoadDist,
  poissonDiskScatter,
  POND_LOCAL_X,
  POND_LOCAL_Z,
  POND_RADIUS_X,
  POND_RADIUS_Z,
  POND_WATER_Y,
  samplePalashpurWorldHeight,
} from './ProceduralCore';
import {
  applyWindSway,
  createPrototypeCloudDeck,
  createSplatTerrainMaterial,
  createVillageWaterShader,
  type WindUniforms,
} from './PrototypeShaders';

interface RiggedLimb {
  hip: THREE.Group;
  knee: THREE.Group;
  foot: THREE.Group;
}

interface RiggedVillager {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  leftLeg: RiggedLimb;
  rightLeg: RiggedLimb;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  phase: number;
  speed: number;
  minZ: number;
  maxZ: number;
  z: number;
  dir: number;
  laneOffset: number;
}

const THIGH_LEN = 0.44;
const SHIN_LEN = 0.42;

/** Analytical 2-bone leg IK solver clamping target foot to exact Perlin terrain height. */
function solveLegIK(
  leg: RiggedLimb,
  hipWorldY: number,
  targetFootY: number,
  strideZ: number
): void {
  const dy = hipWorldY - targetFootY;
  const dist = Math.max(0.28, Math.min(THIGH_LEN + SHIN_LEN - 0.02, Math.hypot(dy, strideZ)));

  // Law of cosines for knee bend angle
  const cosKnee = Math.max(
    -1,
    Math.min(1, (THIGH_LEN * THIGH_LEN + SHIN_LEN * SHIN_LEN - dist * dist) / (2 * THIGH_LEN * SHIN_LEN))
  );
  const kneeInterior = Math.acos(cosKnee);
  const kneeBend = Math.PI - kneeInterior; // positive = bend backward

  const cosHipSub = Math.max(
    -1,
    Math.min(1, (THIGH_LEN * THIGH_LEN + dist * dist - SHIN_LEN * SHIN_LEN) / (2 * THIGH_LEN * dist))
  );
  const hipSub = Math.acos(cosHipSub);
  const legPitch = Math.atan2(strideZ, Math.max(0.05, dy));

  leg.hip.rotation.x = -(legPitch + hipSub);
  leg.knee.rotation.x = kneeBend;
  leg.foot.rotation.x = legPitch * 0.35; // gently keep sole parallel to ground
}

function buildRiggedVillager(
  palette: { skin: number; top: number; bottom: number; scarf?: number; isSaree?: boolean },
  disposables: { dispose: () => void }[]
): RiggedVillager {
  const root = new THREE.Group();
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.88;
  root.add(pelvis);

  const skinMat = new THREE.MeshStandardMaterial({ color: palette.skin, roughness: 0.72 });
  const topMat = new THREE.MeshStandardMaterial({ color: palette.top, roughness: 0.85 });
  const botMat = new THREE.MeshStandardMaterial({ color: palette.bottom, roughness: 0.88 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.9 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.92 });
  disposables.push(skinMat, topMat, botMat, hairMat, shoeMat);

  // Pelvis block / draped waist
  const pelvisMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.2),
    palette.isSaree ? botMat : botMat
  );
  pelvis.add(pelvisMesh);

  // Torso
  const torso = new THREE.Group();
  torso.position.y = 0.12;
  pelvis.add(torso);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.22), topMat);
  chest.position.y = 0.22;
  chest.castShadow = true;
  torso.add(chest);

  // Optional gamcha / saree pallu scarf across shoulder
  if (palette.scarf !== undefined) {
    const scarfMat = new THREE.MeshStandardMaterial({ color: palette.scarf, roughness: 0.82 });
    disposables.push(scarfMat);
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.25), scarfMat);
    scarf.position.set(0.1, 0.22, 0.01);
    scarf.rotation.z = -0.25;
    torso.add(scarf);
  }

  // Head & hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), skinMat);
  head.position.y = 0.58;
  head.castShadow = true;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.142, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 0.59, -0.01);
  torso.add(head, hair);

  // Articulated arms
  const makeArm = (side: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.23, 0.4, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.26, 7), topMat);
    upper.position.y = -0.13;
    upper.castShadow = true;
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.25, 7), skinMat);
    fore.position.y = -0.36;
    shoulder.add(upper, fore);
    torso.add(shoulder);
    return shoulder;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Articulated IK legs (hip -> thigh -> knee -> shin -> foot)
  const makeLeg = (side: number): RiggedLimb => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, -0.02, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.056, THIGH_LEN, 8), botMat);
    thigh.position.y = -THIGH_LEN * 0.5;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -THIGH_LEN;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.044, SHIN_LEN, 8), palette.isSaree ? botMat : skinMat);
    shin.position.y = -SHIN_LEN * 0.5;
    shin.castShadow = true;
    knee.add(shin);
    hip.add(knee);

    const foot = new THREE.Group();
    foot.position.y = -SHIN_LEN;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.22), shoeMat);
    shoe.position.set(0, 0.03, 0.05);
    foot.add(shoe);
    knee.add(foot);

    pelvis.add(hip);
    return { hip, knee, foot };
  };

  return {
    root,
    pelvis,
    torso,
    leftLeg: makeLeg(-1),
    rightLeg: makeLeg(1),
    leftArm,
    rightArm,
    phase: 0,
    speed: 1.4,
    minZ: -38,
    maxZ: 38,
    z: 0,
    dir: 1,
    laneOffset: 2.2,
  };
}

export interface PalashpurPrototypeResult {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    sunDir: THREE.Vector3,
    sunsetWeight: number,
    focusX: number,
    focusZ: number,
    graphics: GraphicsQuality
  ) => void;
  dispose: () => void;
}

export function buildPalashpurPrototype(
  physics: PhysicsWorld,
  maxAniso: number
): PalashpurPrototypeResult {
  const group = new THREE.Group();
  group.position.set(PALASHPUR_CENTER_X, 0, PALASHPUR_CENTER_Z);

  const disposables: { dispose: () => void }[] = [];
  const textures = createPrototypeTextures(maxAniso);
  disposables.push(textures);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const wind: WindUniforms = {
    uTime: { value: 0 },
    uWindStrength: { value: 1.0 },
  };

  const localGroundY = (lx: number, lz: number) =>
    samplePalashpurWorldHeight(PALASHPUR_CENTER_X + lx, PALASHPUR_CENTER_Z + lz) ?? 0;

  // =========================================================================
  // 1) PERLIN NOISE TERRAIN + 4-CHANNEL PBR SPLAT MAPPING
  // =========================================================================
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(PALASHPUR_SIZE, PALASHPUR_SIZE, 64, 64));
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const lx = tPos.getX(i);
    const lz = tPos.getZ(i);
    tPos.setY(i, localGroundY(lx, lz));
  }
  terrainGeo.computeVertexNormals();
  const terrainMat = trackMat(createSplatTerrainMaterial(textures));
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // =========================================================================
  // 2) ONE WINDING KACHCHI SADAK (EARTHEN ROAD) WITH SHOULDERS & WELCOME BOARD
  // =========================================================================
  {
    const segs = 60;
    const roadW = 7.4;
    const positions = new Float32Array((segs + 1) * 2 * 3);
    const uvs = new Float32Array((segs + 1) * 2 * 2);
    const indices: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const lz = -PALASHPUR_SIZE * 0.5 + t * PALASHPUR_SIZE;
      const cx = palashpurRoadCenterX(lz);
      const cxNext = palashpurRoadCenterX(lz + 1.0);
      const tx = cxNext - cx;
      const tz = 1.0;
      const len = Math.hypot(tx, tz);
      const rx = tz / len;
      const rz = -tx / len;

      const lx = cx - rx * roadW * 0.5;
      const lzp = lz - rz * roadW * 0.5;
      const rrx = cx + rx * roadW * 0.5;
      const rzp = lz + rz * roadW * 0.5;

      const vi = i * 6;
      positions[vi] = lx;
      positions[vi + 1] = localGroundY(lx, lzp) + 0.08;
      positions[vi + 2] = lzp;
      positions[vi + 3] = rrx;
      positions[vi + 4] = localGroundY(rrx, rzp) + 0.08;
      positions[vi + 5] = rzp;

      const ui = i * 4;
      uvs[ui] = 0;
      uvs[ui + 1] = t * 14;
      uvs[ui + 2] = 1;
      uvs[ui + 3] = t * 14;

      if (i < segs) {
        const a = i * 2;
        indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const rGeo = trackGeo(new THREE.BufferGeometry());
    rGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    rGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    rGeo.setIndex(indices);
    rGeo.computeVertexNormals();
    const rMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.dirtRoad.map,
        normalMap: textures.dirtRoad.normalMap,
        roughnessMap: textures.dirtRoad.roughnessMap,
        roughness: 0.94,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const roadMesh = new THREE.Mesh(rGeo, rMat);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    // Village Welcome Signboard at North Entrance (z = -62)
    const sx = palashpurRoadCenterX(-62) + 5.4;
    const sy = localGroundY(sx, -62);
    const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.9 }));
    const board = new THREE.Group();
    board.position.set(sx, sy, -62);
    for (const px of [-1.45, 1.45]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 3.0, 6)), woodMat);
      p.position.set(px, 1.5, 0);
      board.add(p);
    }
    const panel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.4, 1.05, 0.14)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.villageSign, roughness: 0.45 }))
    );
    panel.position.set(0, 2.55, 0);
    board.add(panel);
    group.add(board);
  }

  // =========================================================================
  // 3) KHAPRAIL (TERRACOTTA TILED ROOF) VILLAGE HOUSES
  // =========================================================================
  const khaprailMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.khaprail.map,
      normalMap: textures.khaprail.normalMap,
      roughnessMap: textures.khaprail.roughnessMap,
      roughness: 0.86,
      metalness: 0.02,
    })
  );
  const mudWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.mudWall.map,
      normalMap: textures.mudWall.normalMap,
      roughnessMap: textures.mudWall.roughnessMap,
      roughness: 0.94,
    })
  );
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.rock.map,
      normalMap: textures.rock.normalMap,
      roughness: 0.92,
      color: 0x9b8672,
    })
  );
  const timberMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.bark.map,
      color: 0x5d3b22,
      roughness: 0.9,
    })
  );
  const terracottaPotMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 }));

  const houseSpots: { x: number; z: number; yaw: number; w: number; d: number; wallTint: number }[] = [
    { x: 16, z: -28, yaw: -Math.PI * 0.48, w: 8.4, d: 6.2, wallTint: 0xffffff },
    { x: 24, z: -8, yaw: -Math.PI * 0.56, w: 7.4, d: 5.6, wallTint: 0xffe8cc },
    { x: -16, z: -22, yaw: Math.PI * 0.48, w: 8.0, d: 5.8, wallTint: 0xf4e4c8 },
    { x: 10, z: 32, yaw: Math.PI * 0.65, w: 7.8, d: 5.8, wallTint: 0xf9e5d2 },
  ];

  const addKhaprailHouse = (h: typeof houseSpots[number], idx: number) => {
    const gy = localGroundY(h.x, h.z);
    const hg = new THREE.Group();
    hg.position.set(h.x, gy, h.z);
    hg.rotation.y = h.yaw;

    const wallMat = trackMat(mudWallMat.clone());
    wallMat.color.setHex(h.wallTint);

    // Stone foundation plinth extending slightly underground so slopes never float
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w + 1.0, 1.35, h.d + 2.2)), plinthMat);
    plinth.position.set(0, -0.22, 0.75);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    hg.add(plinth);

    // Main mud/lime-plaster house body
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(h.w, 3.05, h.d)), wallMat);
    body.position.set(0, 1.95, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    hg.add(body);

    // Sloped twin-pitch khaprail terracotta roof + overhanging veranda eave
    const roofLen = h.w + 1.6;
    const slopeW = h.d * 0.5 + 1.45;
    const slopeGeo = trackGeo(new THREE.BoxGeometry(roofLen, 0.16, slopeW));
    const frontSlope = new THREE.Mesh(slopeGeo, khaprailMat);
    frontSlope.position.set(0, 3.72, h.d * 0.25 + 0.52);
    frontSlope.rotation.x = 0.44;
    frontSlope.castShadow = true;
    const backSlope = new THREE.Mesh(slopeGeo, khaprailMat);
    backSlope.position.set(0, 3.72, -h.d * 0.25 - 0.15);
    backSlope.rotation.x = -0.44;
    backSlope.castShadow = true;
    const ridge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, roofLen + 0.1, 8)), khaprailMat);
    ridge.rotation.z = Math.PI * 0.5;
    ridge.position.set(0, 4.48, 0.18);
    hg.add(frontSlope, backSlope, ridge);

    // Wooden veranda posts
    const postGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 6));
    for (const px of [-h.w * 0.44, 0, h.w * 0.44]) {
      const p = new THREE.Mesh(postGeo, timberMat);
      p.position.set(px, 1.72, h.d * 0.5 + 1.15);
      p.castShadow = true;
      hg.add(p);
    }

    // Wooden door + small shuttered windows
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 2.15, 0.12)), timberMat);
    door.position.set(0, 1.5, h.d * 0.5 + 0.04);
    hg.add(door);
    for (const wx of [-h.w * 0.28, h.w * 0.28]) {
      const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.85, 0.1)), timberMat);
      win.position.set(wx, 2.15, h.d * 0.5 + 0.04);
      hg.add(win);
    }

    // Courtyard accents: clay matka pots + woven charpai cot
    for (const [mx, mz] of [[-h.w * 0.34, h.d * 0.5 + 1.25], [-h.w * 0.28, h.d * 0.5 + 1.48]]) {
      const pot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 8, 8)), terracottaPotMat);
      pot.position.set(mx, 0.68, mz);
      hg.add(pot);
    }
    const cotFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 0.1, 0.92)), timberMat);
    cotFrame.position.set(h.w * 0.28, 0.85, h.d * 0.5 + 1.2);
    hg.add(cotFrame);

    group.add(hg);
    physics.addBox(`palashpur_house_${idx}`, PALASHPUR_CENTER_X + h.x, PALASHPUR_CENTER_Z + h.z, h.w + 0.5, h.d + 0.5, 4.5);
  };

  houseSpots.forEach(addKhaprailHouse);

  // =========================================================================
  // 4) ROADSIDE CHAI DUKAN ("गाँव की चाय दुकान") + STEAMING KETTLE
  // =========================================================================
  const steamGroup = new THREE.Group();
  {
    const cx = palashpurRoadCenterX(-4) - 7.6;
    const cz = -4;
    const cy = localGroundY(cx, cz);
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    cg.rotation.y = Math.PI * 0.52;

    const floorPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.85, 3.8)), plinthMat);
    floorPad.position.set(0, -0.2, 0);
    floorPad.receiveShadow = true;
    cg.add(floorPad);

    // Bamboo posts
    const bGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 2.8, 6));
    for (const bx of [-2.4, 0, 2.4]) {
      for (const bz of [-1.5, 1.5]) {
        const bp = new THREE.Mesh(bGeo, timberMat);
        bp.position.set(bx, 1.6, bz);
        bp.castShadow = true;
        cg.add(bp);
      }
    }

    // Sloped terracotta / cloth roof awning
    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.0, 0.14, 4.4)), khaprailMat);
    awning.position.set(0, 3.05, 0.1);
    awning.rotation.x = 0.18;
    awning.castShadow = true;
    cg.add(awning);

    // Mud hearth counter + brass tea kettle
    const counter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 0.95, 0.95)), mudWallMat);
    counter.position.set(0, 0.7, -0.5);
    counter.castShadow = true;
    cg.add(counter);

    const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.85 }));
    const kettle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.36, 10)), brassMat);
    kettle.position.set(-0.9, 1.35, -0.45);
    cg.add(kettle);

    // Wooden customer bench
    const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.12, 0.48)), timberMat);
    bench.position.set(0.3, 0.65, 1.15);
    cg.add(bench);

    // Original Hindi signboard
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.8, 1.0, 0.12)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.chaiSign, roughness: 0.45 }))
    );
    signBoard.position.set(0, 3.55, 1.65);
    cg.add(signBoard);

    // Simple rising steam puffs above kettle
    const puffMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false })
    );
    const puffGeo = trackGeo(new THREE.SphereGeometry(0.14, 6, 6));
    steamGroup.position.set(-0.9, 1.6, -0.45);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(puffGeo, puffMat);
      sp.position.set(0, i * 0.28, 0);
      steamGroup.add(sp);
    }
    cg.add(steamGroup);

    group.add(cg);
    physics.addBox('palashpur_chai_dukan', PALASHPUR_CENTER_X + cx, PALASHPUR_CENTER_Z + cz, 4.4, 5.6, 3.2);
  }

  // =========================================================================
  // 5) FARM FIELDS (खेत) WITH WIND-SWAYING PADDY & MUSTARD ROWS
  // =========================================================================
  {
    const fieldGroup = new THREE.Group();
    const fieldMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.farmSoil.map,
        normalMap: textures.farmSoil.normalMap,
        roughness: 0.96,
      })
    );
    const paddyMat = trackMat(
      applyWindSway(
        new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85, side: THREE.DoubleSide }),
        wind,
        0.18,
        2.1
      )
    );
    const mustardMat = trackMat(
      applyWindSway(
        new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82, side: THREE.DoubleSide }),
        wind,
        0.2,
        1.9
      )
    );
    const rowGeo = trackGeo(new THREE.PlaneGeometry(14, 0.85, 6, 1));

    const plots = [
      { x: 30, z: 16, w: 16, d: 14, crop: paddyMat },
      { x: 47, z: 16, w: 16, d: 14, crop: mustardMat },
      { x: 30, z: 33, w: 16, d: 14, crop: mustardMat },
      { x: 47, z: 33, w: 16, d: 14, crop: paddyMat },
    ];

    for (const pl of plots) {
      const py = localGroundY(pl.x, pl.z);
      const soil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pl.w, 0.35, pl.d)), fieldMat);
      soil.position.set(pl.x, py + 0.02, pl.z);
      soil.receiveShadow = true;
      fieldGroup.add(soil);

      for (let rz = -pl.d * 0.4; rz <= pl.d * 0.4; rz += 1.65) {
        const crop = new THREE.Mesh(rowGeo, pl.crop);
        crop.position.set(pl.x, py + 0.56, pl.z + rz);
        crop.rotation.x = 0.1;
        fieldGroup.add(crop);
      }
    }
    group.add(fieldGroup);
  }

  // =========================================================================
  // 6) VILLAGE POND WITH ANIMATED FRESNEL WATER SHADER
  // =========================================================================
  const waterMat = trackMat(createVillageWaterShader());
  {
    const pondGeo = trackGeo(new THREE.CircleGeometry(1, 32));
    const pondMesh = new THREE.Mesh(pondGeo, waterMat);
    pondMesh.rotation.x = -Math.PI / 2;
    pondMesh.scale.set(POND_RADIUS_X * 1.08, POND_RADIUS_Z * 1.08, 1);
    pondMesh.position.set(POND_LOCAL_X, POND_WATER_Y, POND_LOCAL_Z);
    group.add(pondMesh);
  }

  // =========================================================================
  // 7) POISSON DISK SCATTERING: SAL, MAHUA, PALASH TREES + GRASS + BOULDERS
  // =========================================================================
  const lodMicroGroup = new THREE.Group(); // Grass tufts & small boulders culled on LOW / far away
  group.add(lodMicroGroup);

  {
    const rng = createSeededRng(90975);
    const treePts = poissonDiskScatter(PALASHPUR_SIZE - 20, PALASHPUR_SIZE - 20, 11.5, rng, 18);

    const salMats: THREE.Matrix4[] = [];
    const mahuaMats: THREE.Matrix4[] = [];
    const palashMats: THREE.Matrix4[] = [];
    const trunkMats: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    treePts.forEach(([px, pz], idx) => {
      const lx = px - (PALASHPUR_SIZE - 20) * 0.5;
      const lz = pz - (PALASHPUR_SIZE - 20) * 0.5;
      // Exclusion zones: road, pond, houses, chai dukan, farm fields
      if (palashpurRoadDist(lx, lz) < 9.5) return;
      if (palashpurPondFactor(lx, lz) > 0.05) return;
      if (lx > 18 && lx < 59 && lz > 5 && lz < 44) return;
      if (houseSpots.some((h) => Math.hypot(lx - h.x, lz - h.z) < 9.5)) return;
      if (Math.hypot(lx - (palashpurRoadCenterX(-4) - 7.6), lz + 4) < 8.5) return;

      const y = localGroundY(lx, lz);
      const sc = 0.85 + rng() * 0.45;
      const species = idx % 3;

      dummy.position.set(lx, y + 3.0 * sc, lz);
      dummy.rotation.set(0, rng() * Math.PI * 2, 0);
      dummy.scale.set(sc * (species === 1 ? 1.25 : 0.95), sc * (species === 0 ? 1.22 : 0.95), sc * (species === 1 ? 1.25 : 0.95));
      dummy.updateMatrix();
      trunkMats.push(dummy.matrix.clone());
      physics.addCircle(
        `palashpur_tree_${idx}`,
        PALASHPUR_CENTER_X + lx,
        PALASHPUR_CENTER_Z + lz,
        0.44 * sc,
        6.0 * sc
      );

      dummy.position.set(lx, y + (species === 0 ? 6.4 : 5.4) * sc, lz);
      dummy.scale.set(
        sc * (species === 1 ? 1.48 : species === 2 ? 1.15 : 1.05),
        sc * (species === 0 ? 1.28 : 0.9),
        sc * (species === 1 ? 1.48 : species === 2 ? 1.15 : 1.05)
      );
      dummy.updateMatrix();
      if (species === 0) salMats.push(dummy.matrix.clone());
      else if (species === 1) mahuaMats.push(dummy.matrix.clone());
      else palashMats.push(dummy.matrix.clone());
    });

    const trunkMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.bark.map,
        normalMap: textures.bark.normalMap,
        roughness: 0.94,
      })
    );
    const salLeafMat = trackMat(
      applyWindSway(new THREE.MeshStandardMaterial({ color: 0x2d6a2e, roughness: 0.84 }), wind, 0.28, 1.5)
    );
    const mahuaLeafMat = trackMat(
      applyWindSway(new THREE.MeshStandardMaterial({ color: 0x4d7c2b, roughness: 0.82 }), wind, 0.22, 1.35)
    );
    const palashLeafMat = trackMat(
      applyWindSway(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.78 }), wind, 0.3, 1.8)
    );

    const emitInst = (geo: THREE.BufferGeometry, mat: THREE.Material, list: THREE.Matrix4[], target: THREE.Group, shadow = true) => {
      if (list.length === 0) return;
      const inst = new THREE.InstancedMesh(trackGeo(geo), mat, list.length);
      inst.castShadow = shadow;
      inst.receiveShadow = true;
      for (let i = 0; i < list.length; i++) inst.setMatrixAt(i, list[i]);
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      target.add(inst);
    };

    emitInst(new THREE.CylinderGeometry(0.24, 0.42, 6.2, 7), trunkMat, trunkMats, group, true);
    emitInst(new THREE.DodecahedronGeometry(3.0, 1), salLeafMat, salMats, group, true);
    emitInst(new THREE.DodecahedronGeometry(3.3, 1), mahuaLeafMat, mahuaMats, group, true);
    emitInst(new THREE.DodecahedronGeometry(2.9, 1), palashLeafMat, palashMats, group, true);

    // Grass tufts + small granite boulders scattered via Poisson Disk (LOD-gated!)
    const microPts = poissonDiskScatter(PALASHPUR_SIZE - 30, PALASHPUR_SIZE - 30, 5.8, rng, 14);
    const grassMats: THREE.Matrix4[] = [];
    const rockMats: THREE.Matrix4[] = [];
    microPts.forEach(([px, pz], idx) => {
      const lx = px - (PALASHPUR_SIZE - 30) * 0.5;
      const lz = pz - (PALASHPUR_SIZE - 30) * 0.5;
      if (palashpurRoadDist(lx, lz) < 5.5) return;
      if (palashpurPondFactor(lx, lz) > 0.25) return;
      if (lx > 18 && lx < 59 && lz > 5 && lz < 44) return;
      const y = localGroundY(lx, lz);
      if (idx % 7 === 0) {
        const rs = 0.55 + rng() * 0.85;
        dummy.position.set(lx, y + rs * 0.28, lz);
        dummy.rotation.set(rng() * 0.5, rng() * Math.PI * 2, rng() * 0.5);
        dummy.scale.set(rs * 1.2, rs * 0.72, rs);
        dummy.updateMatrix();
        rockMats.push(dummy.matrix.clone());
        if (rs > 0.72) {
          physics.addCircle(
            `palashpur_rock_${idx}`,
            PALASHPUR_CENTER_X + lx,
            PALASHPUR_CENTER_Z + lz,
            rs * 0.92,
            rs * 1.4
          );
        }
      } else {
        const gs = 0.65 + rng() * 0.6;
        dummy.position.set(lx, y + 0.35 * gs, lz);
        dummy.rotation.set(0, rng() * Math.PI, 0);
        dummy.scale.set(gs, gs, gs);
        dummy.updateMatrix();
        grassMats.push(dummy.matrix.clone());
      }
    });

    const grassMat = trackMat(
      applyWindSway(
        new THREE.MeshStandardMaterial({ color: 0x5f8f34, roughness: 0.9, side: THREE.DoubleSide }),
        wind,
        0.2,
        2.4
      )
    );
    const boulderMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.rock.map,
        normalMap: textures.rock.normalMap,
        roughness: 0.94,
      })
    );
    emitInst(new THREE.PlaneGeometry(0.95, 0.72), grassMat, grassMats, lodMicroGroup, false);
    emitInst(new THREE.DodecahedronGeometry(0.95, 0), boulderMat, rockMats, lodMicroGroup, false);
  }

  // =========================================================================
  // 8) 3 REALISTIC ARTICULATED RIGGED VILLAGERS WITH ANALYTICAL FOOT IK
  // =========================================================================
  const villagers: RiggedVillager[] = [
    Object.assign(
      buildRiggedVillager({ skin: 0x8d5b3d, top: 0xfef3c7, bottom: 0xf8fafc, scarf: 0xdc2626 }, disposables),
      { phase: 0, speed: 1.5, minZ: -44, maxZ: 28, z: -26, dir: 1, laneOffset: 2.1 }
    ),
    Object.assign(
      buildRiggedVillager({ skin: 0x9b6848, top: 0xea580c, bottom: 0xbe123c, isSaree: true }, disposables),
      { phase: 2.1, speed: 1.25, minZ: -34, maxZ: 42, z: 12, dir: -1, laneOffset: -2.0 }
    ),
    Object.assign(
      buildRiggedVillager({ skin: 0x7c4e32, top: 0x0284c7, bottom: 0x334155 }, disposables),
      { phase: 4.0, speed: 1.65, minZ: -52, maxZ: 10, z: -6, dir: 1, laneOffset: -1.8 }
    ),
  ];
  villagers.forEach((v) => group.add(v.root));

  // =========================================================================
  // 9) VOLUMETRIC-STYLE GOLDEN CLOUD DECK
  // =========================================================================
  const clouds = createPrototypeCloudDeck(disposables);
  group.add(clouds.group);

  return {
    group,
    update: (dt, elapsed, sunDir, sunsetWeight, focusX, focusZ, graphics) => {
      const distToVillage = Math.hypot(focusX - PALASHPUR_CENTER_X, focusZ - PALASHPUR_CENTER_Z);
      const isClose = distToVillage < 240;

      // Update shaders
      wind.uTime.value = elapsed;
      wind.uWindStrength.value = graphics === 'LOW' ? 0.35 : 1.0;
      waterMat.uniforms.uTime.value = elapsed;
      waterMat.uniforms.uSunDir.value.copy(sunDir);

      // Android LOD gating: hide small grass/boulders on LOW or far camera distances
      lodMicroGroup.visible = graphics !== 'LOW' && isClose;
      clouds.update(elapsed, sunsetWeight, graphics !== 'LOW');

      // Gentle steam rising from Chai Dukan kettle
      for (let i = 0; i < steamGroup.children.length; i++) {
        const sp = steamGroup.children[i];
        const cycle = (elapsed * 0.9 + i * 0.25) % 1.0;
        sp.position.y = cycle * 1.15;
        sp.position.x = Math.sin(elapsed * 2 + i) * 0.1;
        const sc = 0.7 + cycle * 0.9;
        sp.scale.set(sc, sc, sc);
      }

      // Skip detailed IK animation if player is very far away (CPU culling for Android!)
      if (distToVillage > 190) return;

      for (const v of villagers) {
        v.z += v.dir * v.speed * dt;
        if (v.z > v.maxZ) {
          v.z = v.maxZ;
          v.dir = -1;
        } else if (v.z < v.minZ) {
          v.z = v.minZ;
          v.dir = 1;
        }

        const cx = palashpurRoadCenterX(v.z) + v.laneOffset;
        const nextCx = palashpurRoadCenterX(v.z + v.dir * 0.8) + v.laneOffset;
        const yaw = Math.atan2(nextCx - cx, v.dir * 0.8);
        v.root.position.set(cx, 0, v.z);
        v.root.rotation.y = yaw;

        v.phase += dt * v.speed * 4.4;
        const strideL = Math.sin(v.phase) * 0.28;
        const strideR = Math.sin(v.phase + Math.PI) * 0.28;
        const liftL = Math.max(0, Math.cos(v.phase)) * 0.12;
        const liftR = Math.max(0, Math.cos(v.phase + Math.PI)) * 0.12;

        // Exact Perlin terrain heights directly beneath LEFT & RIGHT feet!
        const sinY = Math.sin(yaw);
        const cosY = Math.cos(yaw);
        const footLX = cx + (-0.095) * cosY + strideL * sinY;
        const footLZ = v.z - (-0.095) * sinY + strideL * cosY;
        const footRX = cx + 0.095 * cosY + strideR * sinY;
        const footRZ = v.z - 0.095 * sinY + strideR * cosY;

        const groundL = localGroundY(footLX, footLZ) + liftL;
        const groundR = localGroundY(footRX, footRZ) + liftR;
        const lowerFootY = Math.min(localGroundY(footLX, footLZ), localGroundY(footRX, footRZ));
        const hipWorldY = lowerFootY + 0.84 + Math.abs(Math.sin(v.phase)) * 0.03;

        v.pelvis.position.y = hipWorldY;
        solveLegIK(v.leftLeg, hipWorldY, groundL, strideL);
        solveLegIK(v.rightLeg, hipWorldY, groundR, strideR);

        // Counter-swinging arms & subtle torso sway
        v.leftArm.rotation.x = -strideL * 1.4;
        v.rightArm.rotation.x = -strideR * 1.4;
        v.torso.rotation.y = Math.sin(v.phase) * 0.06;
      }
    },
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
