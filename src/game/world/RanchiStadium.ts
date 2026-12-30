import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';

export const RANCHI_STADIUM_ZONE = {
  x: 1360,
  z: 460,
  startX: 1360,
  startZ: 552,
  startYaw: Math.PI / 2,
  radius: 145,
};

export interface StadiumCheckpoint {
  index: number;
  t: number;
  x: number;
  z: number;
  yaw: number;
  mesh: THREE.Mesh;
}

export interface RanchiStadiumResult {
  group: THREE.Group;
  cx: number;
  cz: number;
  radius: number;
  curve: THREE.CatmullRomCurve3;
  trackLength: number;
  checkpoints: StadiumCheckpoint[];
  floodlightMats: THREE.MeshStandardMaterial[];
  samplePoint: (t: number, laneOffset?: number) => { x: number; z: number; yaw: number };
  dispose: () => void;
}

function buildSplineRibbon(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  width: number,
  yOffset: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = (i % segments) / segments;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan).normalize();
    right.crossVectors(up, tan).normalize();

    const lx = pt.x - right.x * (width * 0.5);
    const lz = pt.z - right.z * (width * 0.5);
    const rx = pt.x + right.x * (width * 0.5);
    const rz = pt.z + right.z * (width * 0.5);

    positions.push(lx, yOffset, lz, rx, yOffset, rz);
    const vCoord = (i / segments) * 24;
    uvs.push(0, vCoord, 1, vCoord);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildRanchiStadium(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number
): RanchiStadiumResult {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const floodlightMats: THREE.MeshStandardMaterial[] = [];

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

  const cx = RANCHI_STADIUM_ZONE.x;
  const cz = RANCHI_STADIUM_ZONE.z;

  // Closed GT Motorsport circuit with sweeping S-curves and long main straight
  const controlPts = [
    new THREE.Vector3(cx - 50, 0, cz + 92),   // Start/Finish straight west
    new THREE.Vector3(cx + 45, 0, cz + 92),   // Main straight east
    new THREE.Vector3(cx + 112, 0, cz + 68),  // Turn 1 sweeper
    new THREE.Vector3(cx + 128, 0, cz + 6),   // East curve
    new THREE.Vector3(cx + 98, 0, cz - 72),   // Turn 2 hairpin entry
    new THREE.Vector3(cx + 28, 0, cz - 92),   // Back straight east
    new THREE.Vector3(cx - 26, 0, cz - 60),   // Inner chicane dip
    new THREE.Vector3(cx - 88, 0, cz - 86),   // Turn 3 crest
    new THREE.Vector3(cx - 128, 0, cz - 14),  // West sweeping bank
    new THREE.Vector3(cx - 110, 0, cz + 66),  // Final turn onto straight
  ];
  const curve = new THREE.CatmullRomCurve3(controlPts, true, 'catmullrom', 0.5);
  const trackLength = curve.getLength();

  // Infield manicured grass apron
  const apronMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b6e34, roughness: 0.96, map: textures.grassMap })
  );
  const apron = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(156, 36)), apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(cx, 0.04, cz);
  apron.receiveShadow = true;
  group.add(apron);

  // Spline asphalt track ribbon
  const asphaltTex = textures.asphaltMap.clone();
  asphaltTex.needsUpdate = true;
  asphaltTex.wrapS = THREE.RepeatWrapping;
  asphaltTex.wrapT = THREE.RepeatWrapping;
  asphaltTex.anisotropy = Math.min(8, maxAnisotropy);
  trackTex(asphaltTex);

  const trackMatPbr = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262a30,
      map: asphaltTex,
      roughnessMap: textures.asphaltRoughness,
      roughness: 0.78,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const trackGeoMesh = trackGeo(buildSplineRibbon(curve, 140, 18.5, 0.14));
  const trackMesh = new THREE.Mesh(trackGeoMesh, trackMatPbr);
  trackMesh.receiveShadow = true;
  group.add(trackMesh);

  // Outer & Inner Red/White rumble curbs (instanced segments)
  const curbSegs = 140;
  const curbGeo = trackGeo(new THREE.BoxGeometry(1.15, 0.22, 4.8));
  const curbRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 }));
  const curbWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 }));
  const redCurbInst = new THREE.InstancedMesh(curbGeo, curbRedMat, curbSegs);
  const whiteCurbInst = new THREE.InstancedMesh(curbGeo, curbWhiteMat, curbSegs);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const pt = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const right = new THREE.Vector3();
  let ri = 0;
  let wi = 0;
  for (let i = 0; i < curbSegs; i++) {
    const t = i / curbSegs;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan).normalize();
    right.crossVectors(up, tan).normalize();
    const yaw = Math.atan2(tan.x, tan.z);
    for (const side of [-1, 1]) {
      dummy.position.set(pt.x + right.x * side * 9.8, 0.12, pt.z + right.z * side * 9.8);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      if ((i + (side > 0 ? 1 : 0)) % 2 === 0 && ri < curbSegs) {
        redCurbInst.setMatrixAt(ri++, dummy.matrix);
      } else if (wi < curbSegs) {
        whiteCurbInst.setMatrixAt(wi++, dummy.matrix);
      }
    }
  }
  redCurbInst.count = ri;
  whiteCurbInst.count = wi;
  redCurbInst.instanceMatrix.needsUpdate = true;
  whiteCurbInst.instanceMatrix.needsUpdate = true;
  redCurbInst.computeBoundingSphere();
  whiteCurbInst.computeBoundingSphere();
  group.add(redCurbInst, whiteCurbInst);

  // Start/Finish Checkered Line & Overhead Gantry Arch
  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.72 }));
  const checkerCanvas = document.createElement('canvas');
  checkerCanvas.width = 256;
  checkerCanvas.height = 64;
  const cCtx = checkerCanvas.getContext('2d')!;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 16; x++) {
      cCtx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#0f172a';
      cCtx.fillRect(x * 16, y * 16, 16, 16);
    }
  }
  const checkerTex = trackTex(new THREE.CanvasTexture(checkerCanvas));
  checkerTex.colorSpace = THREE.SRGBColorSpace;
  const startLine = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(18.2, 3.6)),
    trackMat(new THREE.MeshBasicMaterial({ map: checkerTex }))
  );
  startLine.rotation.x = -Math.PI / 2;
  startLine.rotation.z = Math.PI / 2;
  startLine.position.set(RANCHI_STADIUM_ZONE.startX, 0.21, RANCHI_STADIUM_ZONE.startZ);
  group.add(startLine);

  const gantryGroup = new THREE.Group();
  gantryGroup.position.set(RANCHI_STADIUM_ZONE.startX, 0, RANCHI_STADIUM_ZONE.startZ);
  gantryGroup.rotation.y = Math.PI / 2;
  for (const px of [-10.8, 10.8]) {
    const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 10.2, 1.1)), steelMat);
    col.position.set(px, 5.1, 0);
    col.castShadow = true;
    gantryGroup.add(col);
  }
  const signTex = trackTex(
    createSignboardTexture(
      'RANCHI SPEEDWAY',
      'बिरसा मुंडा मोटर स्पोर्ट्स स्टेडियम · 3 LAPS',
      '#0f172a',
      '#facc15',
      '#ef4444'
    )
  );
  const archBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(23.5, 3.2, 0.85)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: signTex,
        roughness: 0.35,
        emissive: 0x334155,
        emissiveMap: signTex,
        emissiveIntensity: 0.45,
      })
    )
  );
  archBoard.position.set(0, 9.6, 0);
  gantryGroup.add(archBoard);
  group.add(gantryGroup);

  // Two large Grandstands flanking the main straight with InstancedMesh spectators
  const standRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.25 }));
  const crowdGeo = trackGeo(new THREE.BoxGeometry(0.65, 1.35, 0.65));
  const crowdMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
  const crowdPalette = [0xf97316, 0x3b82f6, 0xef4444, 0x22c55e, 0xfacc15, 0xe879f9, 0x38bdf8, 0xf1f5f9];
  const crowdMatrices: THREE.Matrix4[] = [];
  const crowdColors: number[] = [];

  const buildGrandstand = (sx: number, sz: number, rotY: number, width: number, idPrefix: string) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    sg.rotation.y = rotY;
    for (let tier = 0; tier < 5; tier++) {
      const step = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(width, 1.3 + tier * 1.1, 2.4)),
        concreteMat
      );
      step.position.set(0, (1.3 + tier * 1.1) * 0.5, tier * 2.1);
      step.castShadow = true;
      step.receiveShadow = true;
      sg.add(step);

      // Populate seated spectators
      for (let c = -width * 0.44; c <= width * 0.44; c += 2.2) {
        if ((Math.sin(c * 1.7 + tier * 3.1) > -0.25)) {
          const mat4 = new THREE.Matrix4();
          const worldPt = new THREE.Vector3(c, 1.3 + tier * 1.1 + 0.68, tier * 2.1);
          worldPt.applyAxisAngle(up, rotY);
          mat4.makeTranslation(sx + worldPt.x, worldPt.y, sz + worldPt.z);
          crowdMatrices.push(mat4);
          crowdColors.push(crowdPalette[Math.abs(Math.floor(c + tier * 7)) % crowdPalette.length]);
        }
      }
    }
    // Back wall + cantilevered roof canopy
    const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, 11.5, 0.9)), concreteMat);
    backWall.position.set(0, 5.75, 10.2);
    sg.add(backWall);
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width + 2, 0.7, 13.5)), standRoofMat);
    roof.position.set(0, 12.1, 4.8);
    roof.rotation.x = 0.08;
    roof.castShadow = true;
    sg.add(roof);
    group.add(sg);
    physics.addBox(idPrefix, sx, sz + (rotY === 0 ? 5 : -5), width, 11, 12);
  };

  buildGrandstand(cx, cz + 115, 0, 74, 'ranchi_stadium_stand_south');
  buildGrandstand(cx, cz + 68, Math.PI, 44, 'ranchi_stadium_stand_pit');

  const crowdInst = new THREE.InstancedMesh(crowdGeo, crowdMat, Math.max(1, crowdMatrices.length));
  const tmpColor = new THREE.Color();
  crowdMatrices.forEach((m, i) => {
    crowdInst.setMatrixAt(i, m);
    tmpColor.setHex(crowdColors[i]);
    crowdInst.setColorAt(i, tmpColor);
  });
  crowdInst.instanceMatrix.needsUpdate = true;
  if (crowdInst.instanceColor) crowdInst.instanceColor.needsUpdate = true;
  crowdInst.computeBoundingSphere();
  group.add(crowdInst);

  // 4 Tall Stadium Floodlight Towers
  const lampOffsets: [number, number][] = [
    [-92, 106],
    [92, 106],
    [-96, -82],
    [96, -82],
  ];
  for (const [ox, oz] of lampOffsets) {
    const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.65, 1.35, 34, 8)), steelMat);
    mast.position.set(cx + ox, 17, cz + oz);
    mast.castShadow = true;
    group.add(mast);

    const headMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0xfff7ed,
        emissiveIntensity: 0.45,
        roughness: 0.2,
      })
    );
    floodlightMats.push(headMat);
    const bank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 4.2, 1.2)), headMat);
    bank.position.set(cx + ox, 34.5, cz + oz);
    bank.lookAt(cx, 0, cz);
    group.add(bank);
  }

  // 6 Glowing Track Checkpoint Rings (visible only during active race or subtle markers)
  const checkpoints: StadiumCheckpoint[] = [];
  const cpGeo = trackGeo(new THREE.TorusGeometry(9.2, 0.35, 8, 24, Math.PI));
  for (let i = 0; i < 6; i++) {
    const t = i / 6;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tan).normalize();
    const yaw = Math.atan2(tan.x, tan.z);
    const cpMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: i === 0 ? 0x22c55e : 0xf59e0b,
        transparent: true,
        opacity: 0.65,
      })
    );
    const ring = new THREE.Mesh(cpGeo, cpMat);
    ring.position.set(pt.x, 0.3, pt.z);
    ring.rotation.y = yaw;
    ring.visible = false;
    group.add(ring);
    checkpoints.push({ index: i, t, x: pt.x, z: pt.z, yaw, mesh: ring });
  }

  const samplePoint = (t: number, laneOffset = 0) => {
    const wt = ((t % 1) + 1) % 1;
    const p = new THREE.Vector3();
    const tn = new THREE.Vector3();
    const r = new THREE.Vector3();
    curve.getPointAt(wt, p);
    curve.getTangentAt(wt, tn).normalize();
    r.crossVectors(up, tn).normalize();
    return {
      x: p.x + r.x * laneOffset,
      z: p.z + r.z * laneOffset,
      yaw: Math.atan2(tn.x, tn.z),
    };
  };

  return {
    group,
    cx,
    cz,
    radius: RANCHI_STADIUM_ZONE.radius + 70,
    curve,
    trackLength,
    checkpoints,
    floodlightMats,
    samplePoint,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
