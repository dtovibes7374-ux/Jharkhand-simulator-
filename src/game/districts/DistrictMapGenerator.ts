import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { ROAD_GRAPH_NODES } from '../city/RoadGraph';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import type { RegionChunk } from '../world/JharkhandWorldBuilder';
import type { DistrictMapConfig, FacilityDef, RoadSegmentDef } from './DistrictTypes';
import {
  buildDistrictHousePrefab,
  createSharedPrefabMaterials,
  type PrefabFactoryContext,
} from './DistrictPrefabBuilder';

export interface DistrictBuildResult {
  districtId: string;
  group: THREE.Group;
  chunks: RegionChunk[];
  houseCount: number;
  dispose: () => void;
}

const NODE_BY_ID = new Map(ROAD_GRAPH_NODES.map((n) => [n.id, n]));

/**
 * Reusable data-driven 3D District Map Generator.
 * Works identically for Palamu today and Ranchi / Garhwa / Chatra / remaining 20 districts next.
 * Uses InstancedMesh for streetlamps, electric poles, and trees + RegionChunk culling for Android 8GB RAM.
 */
export function buildDistrictMap(
  config: DistrictMapConfig,
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  sharedLampBulbMat?: THREE.MeshStandardMaterial
): DistrictBuildResult {
  const group = new THREE.Group();
  const chunks: RegionChunk[] = [];
  const disposables: { dispose: () => void }[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAnisotropy;
    disposables.push(t);
    return t;
  };

  const shared = createSharedPrefabMaterials(textures, trackMat);
  const ctx: PrefabFactoryContext = {
    textures,
    physics,
    maxAnisotropy,
    shared,
    trackGeo,
    trackMat,
    trackTex,
  };

  const wallMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const roofMatCache = new Map<number, THREE.MeshStandardMaterial>();
  const accentMatCache = new Map<number, THREE.MeshStandardMaterial>();

  const makeChunk = (id: string, cx: number, cz: number, radius: number): THREE.Group => {
    const cg = new THREE.Group();
    cg.name = `district_chunk_${id}`;
    group.add(cg);
    chunks.push({ id, cx, cz, radius, group: cg });
    return cg;
  };

  // Shared district surface materials
  const asphaltTownMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltMap,
      roughnessMap: textures.asphaltRoughness,
      roughness: 0.87,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const dirtLaneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa48863,
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const kharanjaMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x807970,
      roughness: 0.92,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const curbMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.curbMap,
      roughness: 0.82,
    })
  );
  const dividerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.72,
    })
  );
  const wireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.65,
      metalness: 0.25,
    })
  );
  const grassMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.grassMap,
      color: 0x5c8c42,
      roughness: 0.96,
    })
  );
  const paddyGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6c9c3a, roughness: 0.96 }));
  const paddyGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa3a348, roughness: 0.96 }));
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d6f8a,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.88,
    })
  );
  const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf2e8d4, roughness: 0.86 }));
  const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.84 }));
  const saffronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.62 }));
  const emeraldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.48, metalness: 0.15 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.85 }));
  const schoolBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.72 }));
  const lampBulbMat =
    sharedLampBulbMat ??
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff7d6,
        emissive: 0xffc857,
        emissiveIntensity: 0.0,
      })
    );

  // ==================== 1. SETTLEMENT CHUNKS & HOUSES ====================
  const chunkBySettlement = new Map<string, THREE.Group>();
  for (const s of config.settlements) {
    chunkBySettlement.set(s.id, makeChunk(`${config.id}_${s.id}`, s.cx, s.cz, s.radius + 90));
  }
  const roadChunk = makeChunk(
    `${config.id}_roads_props`,
    (config.bounds.minX + config.bounds.maxX) * 0.5,
    (config.bounds.minZ + config.bounds.maxZ) * 0.5,
    Math.hypot(config.bounds.maxX - config.bounds.minX, config.bounds.maxZ - config.bounds.minZ) * 0.5 + 80
  );

  for (const house of config.houses) {
    const target = chunkBySettlement.get(house.settlementId) ?? roadChunk;
    const mesh = buildDistrictHousePrefab(house, ctx, wallMatCache, roofMatCache, accentMatCache);
    target.add(mesh);
  }

  // ==================== 2. CONNECTED ROADS + INSTANCED POLES, LAMPS & WIRES ====================
  const lampPositions: { x: number; y: number; z: number; yaw: number }[] = [];
  const polePositions: { x: number; y: number; z: number; yaw: number }[] = [];
  const wirePairs: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];

  const NODE_BY_ID_LIVE = new Map(ROAD_GRAPH_NODES.map((n) => [n.id, n]));
  const isInsideExclusion = (px: number, pz: number, pad = 2.0): boolean => {
    for (const fac of config.facilities) {
      if (fac.kind === 'temple' || fac.kind === 'mosque' || fac.kind === 'pond' || fac.kind === 'dam_reservoir') {
        if (
          Math.abs(px - fac.x) < fac.w * 0.5 + pad &&
          Math.abs(pz - fac.z) < fac.d * 0.5 + pad
        ) {
          return true;
        }
      }
    }
    // Core Chatra & Palamu sanctuary exclusions (Itkhori temple + Sarovar, Kolhua Hill summit, Netarhat temple)
    if (Math.hypot(px - 560, pz + 165) < 22 + pad) return true;
    if (Math.hypot(px - 524, pz + 172) < 15 + pad) return true;
    if (Math.hypot(px - 390, pz + 175) < 24 + pad) return true;
    if (Math.hypot(px - 262, pz - 442) < 18 + pad) return true;
    return false;
  };

  // Terrain-conforming ribbon helper (eliminates floating/buried roads over hills like Kolhua & Netarhat)
  const buildTerrainRibbon = (
    ax: number,
    az: number,
    bx: number,
    bz: number,
    width: number,
    yOff: number,
    lateralOffset = 0,
    uvScale = 0.08
  ): THREE.BufferGeometry => {
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    const segs = Math.max(2, Math.ceil(len / 8));
    const nx = -dz / Math.max(len, 1e-4);
    const nz = dx / Math.max(len, 1e-4);
    const hw = width * 0.5;
    const positions = new Float32Array((segs + 1) * 2 * 3);
    const uvs = new Float32Array((segs + 1) * 2 * 2);
    const indices: number[] = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const cx = ax + dx * t + nx * lateralOffset;
      const cz = az + dz * t + nz * lateralOffset;
      const lx = cx - nx * hw;
      const lz = cz - nz * hw;
      const rx = cx + nx * hw;
      const rz = cz + nz * hw;
      const ly = physics.groundHeightAt(lx, lz) + yOff;
      const ry = physics.groundHeightAt(rx, rz) + yOff;
      const vi = i * 6;
      positions[vi] = lx;
      positions[vi + 1] = ly;
      positions[vi + 2] = lz;
      positions[vi + 3] = rx;
      positions[vi + 4] = ry;
      positions[vi + 5] = rz;
      const ui = i * 4;
      uvs[ui] = 0;
      uvs[ui + 1] = t * len * uvScale;
      uvs[ui + 2] = 1;
      uvs[ui + 3] = t * len * uvScale;
      if (i < segs) {
        const a = i * 2;
        indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const buildRoad = (rd: RoadSegmentDef) => {
    const na = NODE_BY_ID_LIVE.get(rd.fromNodeId) ?? NODE_BY_ID.get(rd.fromNodeId);
    const nb = NODE_BY_ID_LIVE.get(rd.toNodeId) ?? NODE_BY_ID.get(rd.toNodeId);
    if (!na || !nb) return;
    const dx = nb.x - na.x;
    const dz = nb.z - na.z;
    const len = Math.hypot(dx, dz);
    if (len < 1) return;
    const yaw = Math.atan2(dx, dz);

    const mat =
      rd.surface === 'village_dirt'
        ? dirtLaneMat
        : rd.surface === 'village_paved'
          ? kharanjaMat
          : asphaltTownMat;

    const roadMesh = new THREE.Mesh(
      trackGeo(buildTerrainRibbon(na.x, na.z, nb.x, nb.z, rd.width, 0.08, 0, 0.085)),
      mat
    );
    roadMesh.receiveShadow = true;
    roadChunk.add(roadMesh);

    if (rd.hasCurbs) {
      for (const side of [-1, 1]) {
        const curb = new THREE.Mesh(
          trackGeo(buildTerrainRibbon(na.x, na.z, nb.x, nb.z, 0.48, 0.16, side * (rd.width * 0.5 + 0.24), 0.18)),
          curbMat
        );
        curb.receiveShadow = true;
        roadChunk.add(curb);
      }
    }

    if (rd.hasDivider) {
      const div = new THREE.Mesh(
        trackGeo(buildTerrainRibbon(na.x, na.z, nb.x, nb.z, 0.36, 0.18, 0, 0.15)),
        dividerMat
      );
      roadChunk.add(div);
    }

    if (rd.hasStreetLamps) {
      const spacing = 26;
      const count = Math.max(1, Math.floor(len / spacing));
      for (let i = 0; i <= count; i++) {
        const t = count === 0 ? 0.5 : 0.12 + (i / count) * 0.76;
        const px = na.x + dx * t;
        const pz = na.z + dz * t;
        const side = i % 2 === 0 ? 1 : -1;
        const lx = px + Math.cos(yaw) * side * (rd.width * 0.5 + 1.15);
        const lz = pz - Math.sin(yaw) * side * (rd.width * 0.5 + 1.15);
        if (isInsideExclusion(lx, lz, 1.5)) continue;
        lampPositions.push({
          x: lx,
          y: physics.groundHeightAt(lx, lz),
          z: lz,
          yaw: yaw + (side === 1 ? Math.PI : 0),
        });
      }
    }

    if (rd.hasPowerLines) {
      const spacing = 24;
      const count = Math.max(1, Math.ceil(len / spacing));
      let prevPt: THREE.Vector3 | null = null;
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const px = na.x + dx * t + Math.cos(yaw) * (rd.width * 0.5 + 1.55);
        const pz = na.z + dz * t - Math.sin(yaw) * (rd.width * 0.5 + 1.55);
        if (isInsideExclusion(px, pz, 2.2)) {
          prevPt = null;
          continue;
        }
        const py = physics.groundHeightAt(px, pz);
        polePositions.push({ x: px, y: py, z: pz, yaw });
        const topPt = new THREE.Vector3(px, py + 7.4, pz);
        if (prevPt) wirePairs.push({ a: prevPt, b: topPt });
        prevPt = topPt;
      }
    }
  };

  for (const rd of config.roads) buildRoad(rd);

  // Instanced Streetlamps (2 draw calls total)
  if (lampPositions.length > 0) {
    const poleGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 5.6, 7));
    const bulbGeo = trackGeo(new THREE.BoxGeometry(0.5, 0.14, 0.34));
    const polesIM = new THREE.InstancedMesh(poleGeo, shared.darkMetalMat, lampPositions.length);
    const bulbsIM = new THREE.InstancedMesh(bulbGeo, lampBulbMat, lampPositions.length);
    const dummy = new THREE.Object3D();
    lampPositions.forEach((lp, i) => {
      dummy.position.set(lp.x, lp.y + 2.8, lp.z);
      dummy.rotation.set(0, lp.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      polesIM.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lp.x + Math.cos(lp.yaw) * 0.55, lp.y + 5.55, lp.z - Math.sin(lp.yaw) * 0.55);
      dummy.updateMatrix();
      bulbsIM.setMatrixAt(i, dummy.matrix);
    });
    polesIM.computeBoundingSphere();
    bulbsIM.computeBoundingSphere();
    roadChunk.add(polesIM, bulbsIM);
  }

  // Instanced Concrete Electric Poles + Overhead Sagging Wires
  if (polePositions.length > 0) {
    const epGeo = trackGeo(new THREE.BoxGeometry(0.24, 7.8, 0.24));
    const armGeo = trackGeo(new THREE.BoxGeometry(1.5, 0.14, 0.16));
    const epIM = new THREE.InstancedMesh(epGeo, shared.concreteMat, polePositions.length);
    const armIM = new THREE.InstancedMesh(armGeo, shared.darkMetalMat, polePositions.length);
    const dummy = new THREE.Object3D();
    polePositions.forEach((p, i) => {
      dummy.position.set(p.x, p.y + 3.9, p.z);
      dummy.rotation.set(0, p.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      epIM.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, p.y + 7.4, p.z);
      dummy.updateMatrix();
      armIM.setMatrixAt(i, dummy.matrix);
    });
    epIM.computeBoundingSphere();
    armIM.computeBoundingSphere();
    roadChunk.add(epIM, armIM);

    for (const wp of wirePairs) {
      const mid = wp.a.clone().lerp(wp.b, 0.5);
      mid.y -= 0.72;
      const curve = new THREE.QuadraticBezierCurve3(wp.a, mid, wp.b);
      const wire = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 6, 0.032, 4, false)), wireMat);
      roadChunk.add(wire);
    }
  }

  // ==================== 3. FACILITIES (SCHOOL, TEMPLE, MOSQUE, POND, PARK, ARCHES) ====================
  const buildFacility = (fac: FacilityDef) => {
    const fy = physics.groundHeightAt(fac.x, fac.z);
    const fg = new THREE.Group();
    fg.position.set(fac.x, fy, fac.z);
    if (fac.rotY) fg.rotation.y = fac.rotY;

    if (fac.kind === 'arch_gate') {
      const halfSpan = fac.w * 0.5 - 0.8;
      for (const sx of [-halfSpan, halfSpan]) {
        const pil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.35, 6.4, 1.35)), creamMat);
        pil.position.set(sx, 3.2, 0);
        pil.castShadow = true;
        fg.add(pil);
        physics.addBox(`${fac.id}_p_${sx}`, fac.x + sx, fac.z, 1.5, 1.5, fy + 6.6);
      }
      const boardTex = createSignboardTexture(fac.name, fac.hindiName, '#14532d', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(boardTex);
      const lintel = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(fac.w + 1.0, 1.9, 0.55)),
        trackMat(new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.44 }))
      );
      lintel.position.set(0, 6.3, 0);
      lintel.castShadow = true;
      fg.add(lintel);
    } else if (fac.kind === 'guard_booth') {
      const booth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 2.9, fac.d)), whiteMat);
      booth.position.y = 1.45;
      booth.castShadow = true;
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.5, 0.25, fac.d + 0.5)), emeraldMat);
      cap.position.y = 3.0;
      const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.72, 1.1, 0.14)), shared.glassDarkMat);
      win.position.set(0, 1.75, fac.d * 0.5 + 0.03);
      fg.add(booth, cap, win);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 3.2);
    } else if (fac.kind === 'park') {
      const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 0.14, fac.d)), shared.concreteMat);
      deck.position.y = 0.05;
      deck.receiveShadow = true;
      const lawn = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(fac.w - 3.6, fac.d - 3.6)), grassMat);
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.y = 0.14;
      lawn.receiveShadow = true;
      fg.add(deck, lawn);

      // Central circular fountain / flower bed
      const rim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 3.5, 0.55, 16)), creamMat);
      rim.position.y = 0.35;
      const pool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.7, 2.7, 0.45, 16)), waterMat);
      pool.position.y = 0.4;
      fg.add(rim, pool);

      // Benches along walkway
      for (const bx of [-fac.w * 0.32, fac.w * 0.32]) {
        for (const bz of [-fac.d * 0.28, fac.d * 0.28]) {
          const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.14, 0.58)), shared.woodMat);
          seat.position.set(bx, 0.56, bz);
          const legL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.48, 0.46)), shared.darkMetalMat);
          legL.position.set(bx - 0.85, 0.3, bz);
          const legR = legL.clone();
          legR.position.x = bx + 0.85;
          fg.add(seat, legL, legR);
        }
      }
    } else if (fac.kind === 'pond') {
      // Natural organic curved-shoreline Jharkhand village talab (kidney/oval shape with earthen embankment & stone walkway)
      const makeOrganicShape = (scaleX: number, scaleZ: number, seed: number) => {
        const s = new THREE.Shape();
        const pts = 26;
        for (let i = 0; i < pts; i++) {
          const ang = (i / pts) * Math.PI * 2;
          const wob =
            1.0 +
            0.14 * Math.sin(ang * 2 + seed) +
            0.09 * Math.cos(ang * 3 - seed * 0.7) +
            0.05 * Math.sin(ang * 5 + seed * 1.3);
          const px = Math.cos(ang) * scaleX * wob;
          const py = Math.sin(ang) * scaleZ * wob;
          if (i === 0) s.moveTo(px, py);
          else s.lineTo(px, py);
        }
        s.closePath();
        return s;
      };
      const seed = fac.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) * 0.17;
      const rx = fac.w * 0.48;
      const rz = fac.d * 0.48;

      const grassBermGeo = trackGeo(new THREE.ExtrudeGeometry(makeOrganicShape(rx + 2.8, rz + 2.8, seed), { depth: 0.42, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.9, bevelSegments: 2 }));
      grassBermGeo.rotateX(-Math.PI / 2);
      const berm = new THREE.Mesh(grassBermGeo, grassMat);
      berm.position.y = -0.18;
      berm.receiveShadow = true;

      const rimPathGeo = trackGeo(new THREE.ShapeGeometry(makeOrganicShape(rx + 1.5, rz + 1.5, seed), 24));
      rimPathGeo.rotateX(-Math.PI / 2);
      const rimPath = new THREE.Mesh(rimPathGeo, trackMat(new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })));
      rimPath.position.y = 0.34;
      rimPath.receiveShadow = true;

      const bankBedGeo = trackGeo(new THREE.ShapeGeometry(makeOrganicShape(rx + 0.3, rz + 0.3, seed), 24));
      bankBedGeo.rotateX(-Math.PI / 2);
      const bankBed = new THREE.Mesh(bankBedGeo, trackMat(new THREE.MeshStandardMaterial({ color: 0x3b3528, roughness: 0.98 })));
      bankBed.position.y = 0.36;

      const poolGeo = trackGeo(new THREE.ShapeGeometry(makeOrganicShape(rx - 0.15, rz - 0.15, seed), 26));
      poolGeo.rotateX(-Math.PI / 2);
      const talabWaterMat = trackMat(new THREE.MeshStandardMaterial({
        map: textures.waterMap,
        color: 0x2f6860,
        roughness: 0.22,
        metalness: 0.28,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }));
      const pool = new THREE.Mesh(poolGeo, talabWaterMat);
      pool.position.y = 0.41;

      // Shoreline reeds / wetland grass tufts around edges
      const reedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c30, roughness: 0.94 }));
      const reedGeo = trackGeo(new THREE.ConeGeometry(0.42, 1.35, 5));
      for (let k = 0; k < 14; k++) {
        const ang = (k / 14) * Math.PI * 2 + seed;
        const wob = 1.0 + 0.14 * Math.sin(ang * 2 + seed) + 0.09 * Math.cos(ang * 3 - seed * 0.7);
        const tuft = new THREE.Mesh(reedGeo, reedMat);
        tuft.position.set(Math.cos(ang) * (rx + 0.25) * wob, 0.72, -Math.sin(ang) * (rz + 0.25) * wob);
        tuft.scale.set(0.85 + (k % 3) * 0.25, 0.7 + (k % 2) * 0.45, 0.85);
        fg.add(tuft);
      }

      // Stone ghat steps on west village-facing bank
      for (let i = 0; i < 4; i++) {
        const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.24, Math.min(8.5, fac.d * 0.34))), shared.concreteMat);
        step.position.set(-rx - 0.8 + i * 0.72, 0.62 - i * 0.12, 0);
        step.receiveShadow = true;
        fg.add(step);
      }
      fg.add(berm, rimPath, bankBed, pool);
    } else if (fac.kind === 'school') {
      const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 4.4, fac.d)), creamMat);
      hall.position.y = 2.2;
      hall.castShadow = true;
      const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.15, 0.8, fac.d + 0.15)), schoolBlueMat);
      band.position.y = 4.1;
      const sTex = createSignboardTexture(fac.name, fac.hindiName, '#1e3a8a', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(sTex);
      const sBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(8.6, 1.35, 0.18)),
        trackMat(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.44 }))
      );
      sBoard.position.set(0, 3.6, fac.d * 0.5 + 0.15);
      // Flagpole
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 6.2, 6)), shared.darkMetalMat);
      pole.position.set(0, 3.1, fac.d * 0.5 + 4.0);
      const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.4, 0.9)), saffronMat);
      flag.position.set(0.7, 5.7, fac.d * 0.5 + 4.0);
      fg.add(hall, band, sBoard, pole, flag);
      physics.addBox(fac.id, fac.x, fac.z, fac.d, fac.w, fy + 4.8);
    } else if (fac.kind === 'temple') {
      // Proper Jharkhand village temple compound (inner plinth + yellow/white boundary wall + open pedestrian gate)
      const cw = Math.max(fac.w + 3.0, 12.6);
      const cd = Math.max(fac.d + 3.0, 12.2);
      const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cw, 0.28, cd)), trackMat(new THREE.MeshStandardMaterial({ color: 0xe6d5b8, roughness: 0.9 })));
      court.position.y = 0.14;
      court.receiveShadow = true;
      const wallYel = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.85 }));
      const wallWhite = whiteMat;
      const addWall = (wx: number, wz: number, ww: number, wd: number) => {
        const wLower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(ww, 1.35, wd)), wallYel);
        wLower.position.set(wx, 0.68, wz);
        wLower.castShadow = true;
        const wTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(ww + 0.08, 0.22, wd + 0.08)), wallWhite);
        wTop.position.set(wx, 1.44, wz);
        fg.add(wLower, wTop);
      };
      addWall(0, -cd * 0.5 + 0.25, cw, 0.42);
      addWall(-cw * 0.5 + 0.25, 0, 0.42, cd);
      addWall(cw * 0.5 - 0.25, 0, 0.42, cd);
      addWall(-cw * 0.31, cd * 0.5 - 0.25, cw * 0.38, 0.42);
      addWall(cw * 0.31, cd * 0.5 - 0.25, cw * 0.38, 0.42);
      // Gate pillars & pedestrian bollards (blocks vehicles)
      for (const gx of [-1.8, 1.8]) {
        const pil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 2.5, 0.65)), wallWhite);
        pil.position.set(gx, 1.25, cd * 0.5 - 0.25);
        fg.add(pil);
      }
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.8, 0.72, 7.6)), creamMat);
      plinth.position.set(0, 0.48, -0.8);
      const sanctum = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 4.2, 5.4)), creamMat);
      sanctum.position.set(0, 2.9, -0.8);
      sanctum.castShadow = true;
      for (let t = 0; t < 4; t++) {
        const sz = 5.0 - t * 1.05;
        const tier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sz, 1.15, sz)), t % 2 === 0 ? saffronMat : creamMat);
        tier.position.set(0, 5.4 + t * 1.08, -0.8);
        tier.castShadow = true;
        fg.add(tier);
      }
      const kalash = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.38, 1.3, 10)), goldMat);
      kalash.position.set(0, 9.9, -0.8);
      const dhwajaPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 6)), goldMat);
      dhwajaPole.position.set(0, 11.2, -0.8);
      const dhwaja = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.1, 0.62)), saffronMat);
      dhwaja.position.set(0.55, 11.9, -0.8);
      fg.add(court, plinth, sanctum, kalash, dhwajaPole, dhwaja);
      physics.addBox(fac.id, fac.x, fac.z, cw * 0.88, cd * 0.88, fy + 10.5);
    } else if (fac.kind === 'mosque') {
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 0.65, fac.d)), whiteMat);
      plinth.position.y = 0.32;
      const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.4, 4.6, 7.8)), whiteMat);
      hall.position.y = 2.95;
      hall.castShadow = true;
      const dome = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(2.4, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)),
        emeraldMat
      );
      dome.position.y = 5.2;
      for (const mx of [-4.6, 4.6]) {
        const min = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.52, 9.2, 10)), whiteMat);
        min.position.set(mx, 4.6, 3.8);
        const cap = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.5, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)),
          emeraldMat
        );
        cap.position.set(mx, 9.25, 3.8);
        fg.add(min, cap);
      }
      fg.add(plinth, hall, dome);
      physics.addBox(fac.id, fac.x, fac.z, 8.8, 8.4, fy + 9.2);
    } else if (fac.kind === 'tea_stall') {
      const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 2.5, fac.d)), shared.woodMat);
      base.position.y = 1.25;
      const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 1.0, 0.16, fac.d + 1.2)), saffronMat);
      roof.position.set(0, 2.65, 0.25);
      roof.rotation.x = 0.18;
      const tTex = createSignboardTexture('CHAI DUKAN', 'बरगद चाय · गरमा-गरम समोसा', '#7c2d12', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(tTex);
      const tSign = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(fac.w * 0.9, 0.85, 0.14)),
        trackMat(new THREE.MeshStandardMaterial({ map: tTex, roughness: 0.45 }))
      );
      tSign.position.set(0, 2.95, fac.d * 0.5 + 0.15);
      fg.add(base, roof, tSign);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 2.8);
    } else if (fac.kind === 'well') {
      const rim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.45, 1.55, 1.05, 14)), shared.plinthMat);
      rim.position.y = 0.52;
      const inner = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.15, 0.95, 14)), waterMat);
      inner.position.y = 0.55;
      fg.add(rim, inner);
      physics.addBox(fac.id, fac.x, fac.z, 3.0, 3.0, fy + 1.2);
    } else if (fac.kind === 'bus_stop') {
      const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 2.6, 0.25)), shared.concreteMat);
      back.position.set(0, 1.3, -fac.d * 0.4);
      const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.6, 0.2, fac.d + 0.5)), emeraldMat);
      roof.position.set(0, 2.65, 0);
      const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.72, 0.18, 0.55)), shared.woodMat);
      bench.position.set(0, 0.58, -fac.d * 0.18);
      fg.add(back, roof, bench);
    } else if (fac.kind === 'paddy_field') {
      const idx = Math.abs(Math.round(fac.x + fac.z)) % 2;
      const plot = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(fac.w, fac.d)),
        idx === 0 ? paddyGreenMat : paddyGoldMat
      );
      plot.rotation.x = -Math.PI / 2;
      plot.position.y = 0.03;
      plot.receiveShadow = true;
      fg.add(plot);
      // Raised mud bund border (med)
      const bund = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.5, 0.18, 0.45)), dirtLaneMat);
      bund.position.set(0, 0.09, fac.d * 0.5);
      const bundB = bund.clone();
      bundB.position.z = -fac.d * 0.5;
      fg.add(bund, bundB);
    } else if (fac.kind === 'flyover') {
      // Real elevated concrete pillared flyover with smooth drive-on approach ramps (drivable over & under!)
      const span = fac.w;
      const deckW = fac.d;
      const elev = 6.2;
      const rampLen = 30;
      const deckLen = Math.max(24, span - rampLen * 2);
      const pitch = Math.atan2(elev, rampLen);
      const slopeLen = Math.hypot(rampLen, elev);

      const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(deckLen, 0.9, deckW)), shared.concreteMat);
      deck.position.y = elev - 0.45;
      deck.castShadow = true;
      deck.receiveShadow = true;
      const roadTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(deckLen, 0.12, deckW - 1.1)), asphaltTownMat);
      roadTop.position.y = elev + 0.02;
      roadTop.receiveShadow = true;
      const div = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(deckLen, 0.32, 0.42)), dividerMat);
      div.position.y = elev + 0.18;
      fg.add(deck, roadTop, div);

      // Side concrete parapets
      for (const sz of [-deckW * 0.5 + 0.3, deckW * 0.5 - 0.3]) {
        const para = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(deckLen, 1.05, 0.5)), shared.concreteMat);
        para.position.set(0, elev + 0.42, sz);
        fg.add(para);
      }
      // Concrete supporting piers (spaced wide so traffic flows freely beneath)
      const pierCount = Math.max(3, Math.floor(deckLen / 22));
      for (let i = 0; i <= pierCount; i++) {
        const px = -deckLen * 0.46 + (i / pierCount) * deckLen * 0.92;
        const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, elev - 0.7, 2.2)), shared.concreteMat);
        pier.position.set(px, (elev - 0.7) * 0.5, 0);
        pier.castShadow = true;
        const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.7, deckW * 0.88)), shared.concreteMat);
        cap.position.set(px, elev - 1.0, 0);
        fg.add(pier, cap);
      }
      // Drive-on approach ramps (West & East)
      for (const dir of [-1, 1]) {
        const rx = dir * (deckLen * 0.5 + rampLen * 0.5);
        const ramp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(slopeLen + 0.4, 0.65, deckW)), shared.concreteMat);
        ramp.position.set(rx, elev * 0.5 - 0.25, 0);
        ramp.rotation.z = -dir * pitch;
        ramp.receiveShadow = true;
        const rampTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(slopeLen + 0.4, 0.12, deckW - 1.1)), asphaltTownMat);
        rampTop.position.set(rx, elev * 0.5 + 0.08, 0);
        rampTop.rotation.z = -dir * pitch;
        fg.add(ramp, rampTop);
      }
      // Board at entry
      const fTex = createSignboardTexture(fac.name, fac.hindiName, '#0f172a', '#fef08a', '#38bdf8', maxAnisotropy);
      disposables.push(fTex);
      const sign = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.28, 1.8, deckW * 0.75)),
        trackMat(new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.4 }))
      );
      sign.position.set(-deckLen * 0.48, elev + 4.4, 0);
      fg.add(sign);
      // Drivable elevated FloorZone with smooth approach margin
      physics.addFloor(`${fac.id}_deck`, fac.x, fac.z, deckLen + 2, deckW, fy + elev + 0.08, rampLen);
    } else if (fac.kind === 'hospital') {
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 10.5, fac.d)), whiteMat);
      body.position.y = 5.25;
      body.castShadow = true;
      const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.3, 0.9, fac.d + 0.3)), trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 })));
      trim.position.y = 10.4;
      const portico = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 0.5, 4.4)), whiteMat);
      portico.position.set(0, 4.2, fac.d * 0.5 + 2.0);
      const crossMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }));
      const crossV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 3.0, 0.2)), crossMat);
      crossV.position.set(0, 7.6, fac.d * 0.5 + 0.14);
      const crossH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.9, 0.2)), crossMat);
      crossH.position.set(0, 7.6, fac.d * 0.5 + 0.14);
      const hTex = createSignboardTexture(fac.name, fac.hindiName, '#f8fafc', '#b91c1c', '#dc2626', maxAnisotropy);
      disposables.push(hTex);
      const hBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(9.6, 1.5, 0.2)),
        trackMat(new THREE.MeshStandardMaterial({ map: hTex, roughness: 0.4 }))
      );
      hBoard.position.set(0, 4.8, fac.d * 0.5 + 4.1);
      fg.add(body, trim, portico, crossV, crossH, hBoard);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 11);
    } else if (fac.kind === 'college') {
      const main = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 8.2, fac.d)), creamMat);
      main.position.y = 4.1;
      main.castShadow = true;
      const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.8, 0.7, fac.d + 0.8)), trackMat(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.78 })));
      roof.position.y = 8.5;
      for (let i = -3; i <= 3; i++) {
        const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 4.8, 8)), whiteMat);
        col.position.set(i * (fac.w * 0.12), 2.4, fac.d * 0.5 + 1.2);
        fg.add(col);
      }
      const cTex = createSignboardTexture(fac.name, fac.hindiName, '#7c2d12', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(cTex);
      const cBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(11.5, 1.65, 0.22)),
        trackMat(new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.42 }))
      );
      cBoard.position.set(0, 6.4, fac.d * 0.5 + 0.18);
      fg.add(main, roof, cBoard);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 9);
    } else if (fac.kind === 'police_station') {
      const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 4.8, fac.d)), trackMat(new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.85 })));
      hall.position.y = 2.4;
      hall.castShadow = true;
      const redBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.16, 0.8, fac.d + 0.16)), trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 })));
      redBand.position.y = 4.55;
      const blueBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.16, 0.55, fac.d + 0.16)), trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.6 })));
      blueBand.position.y = 3.9;
      const pTex = createSignboardTexture(fac.name, fac.hindiName, '#1e3a8a', '#fef08a', '#ef4444', maxAnisotropy);
      disposables.push(pTex);
      const pBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(8.8, 1.35, 0.18)),
        trackMat(new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.4 }))
      );
      pBoard.position.set(0, 3.6, fac.d * 0.5 + 0.15);
      fg.add(hall, redBand, blueBand, pBoard);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 5.2);
    } else if (fac.kind === 'airport') {
      // Birsa Munda Airport terminal facade + glass concourse + ATC tower + tarmac runway strip
      const runway = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(fac.w * 2.8, 20)), asphaltTownMat);
      runway.rotation.x = -Math.PI / 2;
      runway.position.set(0, 0.04, fac.d * 0.5 + 18);
      runway.receiveShadow = true;
      const line = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(fac.w * 2.5, 0.65)), whiteMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.06, fac.d * 0.5 + 18);

      const term = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 8.6, fac.d)), whiteMat);
      term.position.y = 4.3;
      term.castShadow = true;
      const glassWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.86, 5.4, 0.25)), shared.glassDarkMat);
      glassWall.position.set(0, 4.0, fac.d * 0.5 + 0.08);
      const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 4, 0.55, fac.d + 5)), emeraldMat);
      canopy.position.y = 8.9;
      const atc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.8, 2.5, 19, 10)), whiteMat);
      atc.position.set(fac.w * 0.5 + 8, 9.5, -2);
      const atcCab = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.4, 2.4, 3.2, 10)), shared.glassDarkMat);
      atcCab.position.set(fac.w * 0.5 + 8, 20.2, -2);
      const aTex = createSignboardTexture(fac.name, fac.hindiName, '#0f172a', '#fde047', '#38bdf8', maxAnisotropy);
      disposables.push(aTex);
      const aBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(16.5, 2.1, 0.28)),
        trackMat(new THREE.MeshStandardMaterial({ map: aTex, roughness: 0.38 }))
      );
      aBoard.position.set(0, 10.2, fac.d * 0.5 + 0.5);
      fg.add(runway, line, term, glassWall, canopy, atc, atcCab, aBoard);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 9.5);
    } else if (fac.kind === 'ground_park') {
      // Open public ground (Morabadi Ground) with running track ring & perimeter lighting masts
      const field = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(fac.w, fac.d)), grassMat);
      field.rotation.x = -Math.PI / 2;
      field.position.y = 0.05;
      field.receiveShadow = true;
      const trackMat = trackMatLocal(0xb45309);
      const borderF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 4, 0.14, 2.2)), trackMat);
      borderF.position.set(0, 0.06, fac.d * 0.5 + 1.0);
      const borderB = borderF.clone();
      borderB.position.z = -fac.d * 0.5 - 1.0;
      fg.add(field, borderF, borderB);
      for (const sx of [-fac.w * 0.45, fac.w * 0.45]) {
        for (const sz of [-fac.d * 0.45, fac.d * 0.45]) {
          const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.26, 13, 7)), shared.darkMetalMat);
          mast.position.set(sx, 6.5, sz);
          const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 0.45, 0.8)), lampBulbMat);
          head.position.set(sx, 13.0, sz);
          fg.add(mast, head);
        }
      }
    } else if (fac.kind === 'chowk_plaza') {
      const r = Math.max(3.6, fac.w * 0.5);
      const island = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r, r + 0.4, 0.42, 20)), curbMat);
      island.position.y = 0.2;
      const lawn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r - 0.7, r - 0.7, 0.48, 20)), grassMat);
      lawn.position.y = 0.22;
      const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.1, 1.4, 2.6, 12)), creamMat);
      ped.position.y = 1.5;
      const finial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.85, 12, 10)), goldMat);
      finial.position.y = 3.5;
      const cTex = createSignboardTexture(fac.name, fac.hindiName, '#0f172a', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(cTex);
      const sign = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(5.6, 1.15, 0.2)),
        trackMat(new THREE.MeshStandardMaterial({ map: cTex, roughness: 0.4 }))
      );
      sign.position.set(0, 5.1, 0);
      fg.add(island, lawn, ped, finial, sign);
    } else if (fac.kind === 'high_mast_light') {
      const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.34, 17, 8)), shared.darkMetalMat);
      mast.position.y = 8.5;
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.4, 0.14, 6, 12)), lampBulbMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 17.0;
      fg.add(mast, ring);
    } else if (fac.kind === 'clock_tower') {
      // Ghanta Ghar Chowk — 3-tier brick & cream square clock tower with 4 dial faces & belfry cupola
      const brickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a4b32, roughness: 0.88 }));
      const blueGlassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.14, metalness: 0.78 }));
      const islandR = Math.max(5.2, fac.w * 0.56);
      const island = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(islandR, islandR + 0.45, 0.42, 24)), curbMat);
      island.position.y = 0.21;
      island.receiveShadow = true;
      const lawn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(islandR - 0.8, islandR - 0.8, 0.48, 24)), grassMat);
      lawn.position.y = 0.24;

      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 1.3, 5.6)), shared.plinthMat);
      plinth.position.y = 0.65;
      plinth.castShadow = true;

      const t1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 6.2, 4.4)), creamMat);
      t1.position.y = 4.4;
      t1.castShadow = true;
      const t1Brick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.56, 0.85, 4.56)), brickMat);
      t1Brick.position.y = 7.4;

      const t2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 5.4, 3.8)), creamMat);
      t2.position.y = 10.1;
      t2.castShadow = true;
      const t2Brick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.96, 0.75, 3.96)), brickMat);
      t2Brick.position.y = 12.8;

      const t3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.45, 3.6, 3.45)), whiteMat);
      t3.position.y = 14.9;
      t3.castShadow = true;

      // Clock dial CanvasTexture shared on all 4 sides
      const clockCanvas = document.createElement('canvas');
      clockCanvas.width = 256;
      clockCanvas.height = 256;
      const cg = clockCanvas.getContext('2d')!;
      cg.fillStyle = '#fefce8';
      cg.beginPath();
      cg.arc(128, 128, 118, 0, Math.PI * 2);
      cg.fill();
      cg.strokeStyle = '#7c2d12';
      cg.lineWidth = 14;
      cg.stroke();
      cg.fillStyle = '#1e293b';
      for (let h = 0; h < 12; h++) {
        const ang = (h / 12) * Math.PI * 2 - Math.PI / 2;
        cg.beginPath();
        cg.arc(128 + Math.cos(ang) * 90, 128 + Math.sin(ang) * 90, h % 3 === 0 ? 8 : 4.5, 0, Math.PI * 2);
        cg.fill();
      }
      cg.strokeStyle = '#0f172a';
      cg.lineWidth = 10;
      cg.lineCap = 'round';
      cg.beginPath();
      cg.moveTo(128, 128);
      cg.lineTo(128 + 46, 128 - 32);
      cg.stroke();
      cg.lineWidth = 6;
      cg.beginPath();
      cg.moveTo(128, 128);
      cg.lineTo(128 - 10, 128 - 76);
      cg.stroke();
      const clockTex = new THREE.CanvasTexture(clockCanvas);
      clockTex.colorSpace = THREE.SRGBColorSpace;
      clockTex.anisotropy = maxAnisotropy;
      disposables.push(clockTex);
      const clockMat = trackMat(new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.35 }));
      const dialGeo = trackGeo(new THREE.CircleGeometry(1.12, 20));
      const dirs: [number, number, number][] = [
        [0, 1.75, 0],
        [0, -1.75, Math.PI],
        [1.75, 0, Math.PI * 0.5],
        [-1.75, 0, -Math.PI * 0.5],
      ];
      for (const [dx, dz, ry] of dirs) {
        const dial = new THREE.Mesh(dialGeo, clockMat);
        dial.position.set(dx, 14.95, dz);
        dial.rotation.y = ry;
        fg.add(dial);
        const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 1.9, 0.14)), blueGlassMat);
        win.position.set(dx * 1.12, 10.1, dz * 1.12);
        win.rotation.y = ry;
        fg.add(win);
      }

      // Overhanging cornice + cupola roof + golden finial
      const eave = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.35, 0.45, 4.35)), brickMat);
      eave.position.y = 16.9;
      const domeBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.15, 1.55, 2.2, 8)), brickMat);
      domeBase.position.y = 18.2;
      const cupola = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.18, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58)), shared.darkMetalMat);
      cupola.position.y = 19.3;
      const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 2.3, 8)), goldMat);
      spire.position.y = 21.1;

      const signTex = createSignboardTexture(fac.name, fac.hindiName, '#7c2d12', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(signTex);
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.8, 1.05, 0.2)),
        trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }))
      );
      board.position.set(0, 6.2, 2.32);

      fg.add(island, lawn, plinth, t1, t1Brick, t2, t2Brick, t3, eave, domeBase, cupola, spire, board);
      physics.addBox(fac.id, fac.x, fac.z, 5.8, 5.8, fy + 22);
    } else if (fac.kind === 'collectorate') {
      // Garhwa Collectorate — Grand 3-storey symmetrical white winged govt complex + blue glass atrium + circular garden plaza
      const blueGlassMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x0b5280, roughness: 0.14, metalness: 0.82, envMapIntensity: 1.3 })
      );
      const lawnPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 8, 0.14, fac.d + 16)), grassMat);
      lawnPad.position.set(0, 0.04, 3.0);
      lawnPad.receiveShadow = true;

      // Concentric manicured circular lawn plaza in front
      const plazaCurb = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(8.2, 8.6, 0.36, 24)), curbMat);
      plazaCurb.position.set(0, 0.18, fac.d * 0.5 + 8.5);
      const plazaLawn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(7.2, 7.2, 0.42, 24)), grassMat);
      plazaLawn.position.set(0, 0.21, fac.d * 0.5 + 8.5);
      const flagPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.16, 12.5, 8)), shared.darkMetalMat);
      flagPole.position.set(0, 6.4, fac.d * 0.5 + 8.5);
      const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.6, 1.5)), saffronMat);
      flag.position.set(1.3, 11.4, fac.d * 0.5 + 8.5);

      const mainBlock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 12.0, fac.d)), whiteMat);
      mainBlock.position.y = 6.0;
      mainBlock.castShadow = true;
      mainBlock.receiveShadow = true;

      // Curved/angled wing bands + blue glass central atrium
      const centerWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.36, 14.2, fac.d + 2.2)), whiteMat);
      centerWing.position.set(0, 7.1, 0.8);
      centerWing.castShadow = true;
      const atriumGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.28, 10.6, 0.35)), blueGlassMat);
      atriumGlass.position.set(0, 6.6, fac.d * 0.5 + 2.02);
      const dome = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(fac.w * 0.12, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        blueGlassMat
      );
      dome.position.set(0, 14.2, 0.8);

      // Symmetrical side glass window strips
      for (const side of [-1, 1]) {
        const wingGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.24, 6.8, 0.24)), blueGlassMat);
        wingGlass.position.set(side * fac.w * 0.32, 6.2, fac.d * 0.5 + 0.12);
        const wingEave = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.3, 0.55, fac.d + 1.2)), creamMat);
        wingEave.position.set(side * fac.w * 0.33, 12.15, 0.2);
        fg.add(wingGlass, wingEave);
      }

      const portico = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 0.65, 5.2)), whiteMat);
      portico.position.set(0, 4.4, fac.d * 0.5 + 3.4);
      const colGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 4.4, 8));
      for (const cx of [-4.2, 4.2]) {
        const col = new THREE.Mesh(colGeo, whiteMat);
        col.position.set(cx, 2.2, fac.d * 0.5 + 5.2);
        fg.add(col);
      }

      const sTex = createSignboardTexture(fac.name, fac.hindiName, '#7f1d1d', '#fef08a', '#f8fafc', maxAnisotropy);
      disposables.push(sTex);
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(14.5, 1.9, 0.25)),
        trackMat(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.4 }))
      );
      board.position.set(0, 13.0, fac.d * 0.5 + 2.1);

      fg.add(lawnPad, plazaCurb, plazaLawn, flagPole, flag, mainBlock, centerWing, atriumGlass, dome, portico, board);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d + 2.4, fy + 16);
    } else if (fac.kind === 'cultural_hall') {
      // Nilamber-Pitamber Bahuuddeshiya Sanskritik Bhawan — cream overhanging eaves, brick pilasters, tall vertical blue curtain-glass bays, wide porte-cochere
      const brickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9c4b37, roughness: 0.86 }));
      const blueGlassMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.12, metalness: 0.8, envMapIntensity: 1.3 })
      );
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 8.8, fac.d)), creamMat);
      body.position.y = 4.4;
      body.castShadow = true;
      body.receiveShadow = true;

      // Two stepped cream overhanging eaves
      const eave1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 2.6, 0.55, fac.d + 2.2)), whiteMat);
      eave1.position.y = 8.95;
      const eave2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.84, 0.9, fac.d * 0.72)), creamMat);
      eave2.position.y = 9.65;

      // Tall blue glass curtain bays separated by brick pilasters
      const bayCount = 5;
      for (let i = 0; i < bayCount; i++) {
        const bx = -fac.w * 0.34 + i * (fac.w * 0.17);
        const glass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 7.6, 0.24)), blueGlassMat);
        glass.position.set(bx, 4.4, fac.d * 0.5 + 0.08);
        fg.add(glass);
        const pil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 8.6, 0.55)), brickMat);
        pil.position.set(bx - 2.1, 4.3, fac.d * 0.5 + 0.22);
        fg.add(pil);
      }

      // Wide side porte-cochere canopy on white round columns
      const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 0.65, 8.5)), whiteMat);
      canopy.position.set(-fac.w * 0.38, 5.2, fac.d * 0.5 + 4.0);
      canopy.castShadow = true;
      for (const cx of [-fac.w * 0.38 - 3.6, -fac.w * 0.38 + 3.2]) {
        const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.38, 5.2, 10)), whiteMat);
        col.position.set(cx, 2.6, fac.d * 0.5 + 7.2);
        fg.add(col);
      }

      const hTex = createSignboardTexture(fac.name, fac.hindiName, '#f8fafc', '#7f1d1d', '#b91c1c', maxAnisotropy);
      disposables.push(hTex);
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(fac.w * 0.72, 1.45, 0.22)),
        trackMat(new THREE.MeshStandardMaterial({ map: hTex, roughness: 0.38 }))
      );
      board.position.set(0, 10.6, fac.d * 0.5 - 1.5);

      fg.add(body, eave1, eave2, canopy, board);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 11.5);
    } else if (fac.kind === 'railway_station') {
      // Garhwa Railway Station — classic Indian Railways ochre/cream hall, covered platform & twin steel tracks
      const irYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72 }));
      const irRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.76 }));
      const plat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 10, 0.9, fac.d + 5)), shared.concreteMat);
      plat.position.set(0, 0.45, 0);
      plat.receiveShadow = true;

      const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 6.2, fac.d * 0.65)), irYellowMat);
      hall.position.set(0, 3.9, fac.d * 0.1);
      hall.castShadow = true;
      const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.5, 0.85, fac.d * 0.65 + 0.5)), irRedMat);
      trim.position.set(0, 6.9, fac.d * 0.1);
      const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 6, 0.28, 5.2)), shared.darkMetalMat);
      canopy.position.set(0, 4.4, -fac.d * 0.38);

      // Steel rail tracks running along north edge behind platform
      for (const rz of [-fac.d * 0.5 - 2.6, -fac.d * 0.5 - 4.4]) {
        const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 18, 0.22, 0.24)), shared.darkMetalMat);
        rail.position.set(0, 0.12, rz);
        fg.add(rail);
      }

      const rTex = createSignboardTexture(fac.name, fac.hindiName, '#facc15', '#0f172a', '#991b1b', maxAnisotropy);
      disposables.push(rTex);
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(11.5, 1.85, 0.24)),
        trackMat(new THREE.MeshStandardMaterial({ map: rTex, roughness: 0.42 }))
      );
      board.position.set(0, 5.4, fac.d * 0.45);
      fg.add(plat, hall, trim, canopy, board);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d * 0.7, fy + 7.5);
    } else if (fac.kind === 'bus_stand') {
      // Town Bus Stand — concrete apron, covered bay shelter, ticket counter & signboard
      const apron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 0.14, fac.d)), shared.concreteMat);
      apron.position.y = 0.07;
      apron.receiveShadow = true;
      const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.78, 3.8, fac.d * 0.42)), creamMat);
      cabin.position.set(0, 1.9, -fac.d * 0.22);
      cabin.castShadow = true;
      const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.94, 0.3, fac.d * 0.65)), emeraldMat);
      canopy.position.set(0, 4.1, 0.3);
      canopy.rotation.x = 0.08;
      for (const sx of [-fac.w * 0.38, 0, fac.w * 0.38]) {
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 4.0, 8)), shared.darkMetalMat);
        post.position.set(sx, 2.0, fac.d * 0.26);
        fg.add(post);
      }
      const bTex = createSignboardTexture(fac.name, fac.hindiName, '#0c4a6e', '#fef08a', '#38bdf8', maxAnisotropy);
      disposables.push(bTex);
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(fac.w * 0.76, 1.35, 0.2)),
        trackMat(new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.4 }))
      );
      board.position.set(0, 4.9, fac.d * 0.28);
      fg.add(apron, cabin, canopy, board);
      const rot90 = Math.abs(Math.sin(fac.rotY ?? 0)) > 0.7;
      physics.addBox(fac.id, fac.x, fac.z, rot90 ? fac.d * 0.5 : fac.w * 0.82, rot90 ? fac.w * 0.82 : fac.d * 0.5, fy + 5.2);
    } else if (fac.kind === 'kauleshwari_gate') {
      // Maa Kauleshwari Dwar — white double-pillared arch gateway with twin golden guardian lions & triangular crest shrine
      const halfSpan = Math.max(4.6, fac.w * 0.45);
      for (const side of [-1, 1]) {
        const px = side * halfSpan;
        const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 1.4, 2.2)), whiteMat);
        base.position.set(px, 0.7, 0);
        const colA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 6.2, 0.65)), whiteMat);
        colA.position.set(px - 0.62, 4.4, 0);
        colA.castShadow = true;
        const colB = colA.clone();
        colB.position.x = px + 0.62;
        const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.65, 1.9)), whiteMat);
        cap.position.set(px, 7.6, 0);
        // Stylized golden guardian lion figure atop each double-pillar capital
        const lionBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 0.7, 1.4)), goldMat);
        lionBody.position.set(px, 8.28, 0);
        const lionHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.45, 10, 8)), goldMat);
        lionHead.position.set(px - side * 0.35, 8.75, 0);
        fg.add(base, colA, colB, cap, lionBody, lionHead);
        physics.addBox(`${fac.id}_p_${side}`, fac.x + px, fac.z, 2.7, 2.2, fy + 8.5);
      }
      // Graceful arched lintel + central triangular pediment crest
      const arch = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(halfSpan, 0.58, 8, 22, Math.PI)),
        whiteMat
      );
      arch.position.y = 7.4;
      arch.scale.set(1, 0.58, 1.15);
      const crest = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.2, 2.8, 4)), whiteMat);
      crest.rotation.y = Math.PI * 0.25;
      crest.position.set(0, 11.4, 0);
      const gTex = createSignboardTexture(fac.name, fac.hindiName, '#f8fafc', '#991b1b', '#f59e0b', maxAnisotropy);
      disposables.push(gTex);
      const gBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(Math.min(fac.w * 0.74, 8.8), 1.35, 0.25)),
        trackMat(new THREE.MeshStandardMaterial({ map: gTex, roughness: 0.4 }))
      );
      gBoard.position.set(0, 9.65, 0.45);
      fg.add(arch, crest, gBoard);
    } else if (fac.kind === 'fort_ruins') {
      // Kunda Fort Ruins — 3-storey weathered sandstone square fort ruin with arched windows, stepped ruined dome & vines
      const sandMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbfa37d, roughness: 0.94, bumpMap: textures.concreteBump, bumpScale: 0.06 }));
      const stoneDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6e5d48, roughness: 0.96 }));
      const vineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6327, roughness: 0.92 }));
      const mound = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(fac.w * 0.65, fac.w * 0.85, 1.1, 14)), stoneDarkMat);
      mound.position.y = 0.55;
      const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 12.2, fac.d)), sandMat);
      body.position.y = 6.9;
      body.castShadow = true;
      body.receiveShadow = true;
      // Horizontal cornice stone bands between weathered storeys
      for (const by of [4.8, 8.8, 12.6]) {
        const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.5, 0.45, fac.d + 0.5)), stoneDarkMat);
        band.position.y = by;
        fg.add(band);
      }
      // Stepped ruined pyramidal roof dome
      for (let t = 0; t < 4; t++) {
        const sz = fac.w * 0.62 - t * (fac.w * 0.11);
        const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sz, 1.15, sz * 0.92)), sandMat);
        step.position.y = 13.5 + t * 1.05;
        fg.add(step);
      }
      // Dark arched openings on front & back walls
      for (const fz of [-fac.d * 0.5 - 0.06, fac.d * 0.5 + 0.06]) {
        for (const ax of [-fac.w * 0.28, 0, fac.w * 0.28]) {
          const arch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.7, 3.0, 0.22)), shared.darkMetalMat);
          arch.position.set(ax, 2.7, fz);
          fg.add(arch);
        }
        const upperWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 2.2, 0.22)), shared.darkMetalMat);
        upperWin.position.set(0, 10.6, fz);
        fg.add(upperWin);
      }
      // Creeping green moss/vine patches along weathered upper corners
      for (const sx of [-1, 1]) {
        const vine = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(2.2, 0)), vineMat);
        vine.position.set(sx * fac.w * 0.44, 11.4, fac.d * 0.42);
        vine.scale.set(1.2, 0.75, 0.7);
        fg.add(vine);
      }
      const fTex = createSignboardTexture(fac.name, fac.hindiName, '#44403c', '#fef08a', '#d97706', maxAnisotropy);
      disposables.push(fTex);
      const fBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(8.8, 1.6, 0.2)),
        trackMat(new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.44 }))
      );
      fBoard.position.set(0, 3.2, fac.d * 0.5 + 4.8);
      fg.add(mound, body, fBoard);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 15);
    } else if (fac.kind === 'stadium') {
      // Jawaharlal Nehru Stadium — oval turf, terracotta track, grandstand canopy & 4 floodlight masts
      const trackRingMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.9 }));
      const trackBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 0.14, fac.d)), trackRingMat);
      trackBase.position.y = 0.06;
      trackBase.receiveShadow = true;
      const pitch = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(fac.w - 8, fac.d - 8)), grassMat);
      pitch.rotation.x = -Math.PI / 2;
      pitch.position.y = 0.15;
      pitch.receiveShadow = true;
      // Spectator grandstand on back edge
      const stand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.78, 5.2, 5.6)), creamMat);
      stand.position.set(0, 2.6, -fac.d * 0.5 - 2.6);
      stand.castShadow = true;
      const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.82, 0.4, 7.2)), schoolBlueMat);
      canopy.position.set(0, 5.6, -fac.d * 0.5 - 2.0);
      for (const sx of [-fac.w * 0.46, fac.w * 0.46]) {
        for (const sz of [-fac.d * 0.46, fac.d * 0.46]) {
          const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 16, 7)), shared.darkMetalMat);
          mast.position.set(sx, 8.0, sz);
          const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.5, 0.8)), lampBulbMat);
          head.position.set(sx, 16.0, sz);
          fg.add(mast, head);
        }
      }
      const sTex = createSignboardTexture(fac.name, fac.hindiName, '#1e3a8a', '#fef08a', '#38bdf8', maxAnisotropy);
      disposables.push(sTex);
      const sBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(12.5, 1.85, 0.24)),
        trackMat(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.4 }))
      );
      sBoard.position.set(0, 6.9, -fac.d * 0.5 - 1.2);
      fg.add(trackBase, pitch, stand, canopy, sBoard);
      physics.addBox(fac.id, fac.x, fac.z - fac.d * 0.5 - 2.6, fac.w * 0.78, 5.6, fy + 6.5);
    } else if (fac.kind === 'waterfall_cove') {
      // Rocky granite cliff cascade + olive plunge pool + mossy boulders + Hindi tourist signboard
      const cliffMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b5b52, roughness: 0.96, bumpMap: textures.concreteBump, bumpScale: 0.08 }));
      const foamMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 0.22, transparent: true, opacity: 0.82, roughness: 0.2 })
      );
      const basin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(fac.w * 0.52, fac.w * 0.58, 0.35, 18)), waterMat);
      basin.position.y = 0.22;
      const cliff = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w * 0.88, 10.5, 6.8)), cliffMat);
      cliff.position.set(0, 5.2, -fac.d * 0.35);
      cliff.castShadow = true;
      cliff.receiveShadow = true;
      const curtain = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(fac.w * 0.32, 10.2)), foamMat);
      curtain.position.set(0, 5.1, -fac.d * 0.35 + 3.55);
      const mist = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(fac.w * 0.24, fac.w * 0.3, 0.55, 12)), foamMat);
      mist.position.set(0, 0.45, -fac.d * 0.35 + 4.4);
      for (const bx of [-fac.w * 0.38, fac.w * 0.36]) {
        const boulder = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(2.1, 0)), cliffMat);
        boulder.position.set(bx, 1.2, fac.d * 0.14);
        boulder.scale.set(1.2, 0.72, 1.0);
        fg.add(boulder);
      }
      const wTex = createSignboardTexture(fac.name, fac.hindiName, '#0c4a6e', '#e0f2fe', '#38bdf8', maxAnisotropy);
      disposables.push(wTex);
      const wBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(8.6, 1.55, 0.22)),
        trackMat(new THREE.MeshStandardMaterial({ map: wTex, roughness: 0.4 }))
      );
      wBoard.position.set(-fac.w * 0.35, 3.0, fac.d * 0.42);
      fg.add(basin, cliff, curtain, mist, wBoard);
      physics.addBox(fac.id, fac.x, fac.z - fac.d * 0.35, fac.w * 0.85, 6.8, fy + 11);
    } else if (fac.kind === 'dam_reservoir') {
      // Lakshmanpur Dam — organic curved-shoreline reservoir, earthen embankments, engineered masonry dam wall & buttresses
      const makeReservoirShape = (rx: number, rz: number) => {
        const s = new THREE.Shape();
        const pts = 28;
        for (let i = 0; i < pts; i++) {
          const ang = (i / pts) * Math.PI * 2;
          const wob = 1.0 + 0.16 * Math.sin(ang * 2 + 0.5) + 0.1 * Math.cos(ang * 3 - 0.8);
          const px = Math.cos(ang) * rx * wob;
          const py = Math.sin(ang) * rz * wob;
          if (i === 0) s.moveTo(px, py);
          else s.lineTo(px, py);
        }
        s.closePath();
        return s;
      };
      const rx = fac.w * 0.5;
      const rz = fac.d * 0.52;
      const embGeo = trackGeo(new THREE.ExtrudeGeometry(makeReservoirShape(rx + 3.4, rz + 3.4), { depth: 0.45, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 1.4, bevelSegments: 2 }));
      embGeo.rotateX(-Math.PI / 2);
      const emb = new THREE.Mesh(embGeo, grassMat);
      emb.position.y = -0.15;
      emb.receiveShadow = true;

      const lakeBedGeo = trackGeo(new THREE.ShapeGeometry(makeReservoirShape(rx + 0.6, rz + 0.6), 24));
      lakeBedGeo.rotateX(-Math.PI / 2);
      const lakeBed = new THREE.Mesh(lakeBedGeo, trackMat(new THREE.MeshStandardMaterial({ color: 0x3b4135, roughness: 0.98 })));
      lakeBed.position.y = 0.24;

      const lakeGeo = trackGeo(new THREE.ShapeGeometry(makeReservoirShape(rx, rz), 26));
      lakeGeo.rotateX(-Math.PI / 2);
      const resWaterMat = trackMat(new THREE.MeshStandardMaterial({
        map: textures.waterMap,
        color: 0x1c6978,
        roughness: 0.18,
        metalness: 0.34,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }));
      const lake = new THREE.Mesh(lakeGeo, resWaterMat);
      lake.position.y = 0.32;

      // Engineered stone-masonry dam wall with buttress piers along the north crest edge (facing access road)
      const crestZ = -rz - 1.2;
      const crestLen = fac.w * 0.78;
      const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(crestLen, 1.8, 2.2)), trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88 })));
      wall.position.set(0, 0.9, crestZ);
      wall.castShadow = true;
      wall.receiveShadow = true;
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(crestLen, 0.22, 0.35)), shared.darkMetalMat);
      rail.position.set(0, 2.15, crestZ - 0.85);
      for (let p = -2; p <= 2; p++) {
        const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 2.15, 2.9)), shared.concreteMat);
        pier.position.set(p * (crestLen / 5), 1.05, crestZ);
        fg.add(pier);
      }
      const dTex = createSignboardTexture(fac.name, fac.hindiName, '#0f172a', '#7dd3fc', '#0284c7', maxAnisotropy);
      disposables.push(dTex);
      const dBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(8.8, 1.5, 0.22)),
        trackMat(new THREE.MeshStandardMaterial({ map: dTex, roughness: 0.4 }))
      );
      dBoard.position.set(0, 3.2, crestZ - 1.35);
      dBoard.rotation.y = Math.PI;
      fg.add(emb, lakeBed, lake, wall, rail, dBoard);
      physics.addBox(fac.id + '_crest', fac.x, fac.z + crestZ, crestLen, 2.6, fy + 2.2);
    } else if (fac.kind === 'block_hq') {
      // Administrative Block Headquarters Office + signboard (reusable across all 12 Chatra blocks)
      const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w, 5.2, fac.d)), creamMat);
      hall.position.y = 2.6;
      hall.castShadow = true;
      hall.receiveShadow = true;
      const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(fac.w + 0.2, 0.75, fac.d + 0.2)), emeraldMat);
      band.position.y = 4.9;
      const portico = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.0, 0.45, 3.2)), whiteMat);
      portico.position.set(0, 3.2, fac.d * 0.5 + 1.4);
      const bTex = createSignboardTexture(fac.name, fac.hindiName, '#14532d', '#fef08a', '#f59e0b', maxAnisotropy);
      disposables.push(bTex);
      const bBoard = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(Math.min(fac.w * 0.85, 9.6), 1.45, 0.2)),
        trackMat(new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.42 }))
      );
      bBoard.position.set(0, 4.1, fac.d * 0.5 + 0.16);
      fg.add(hall, band, portico, bBoard);
      physics.addBox(fac.id, fac.x, fac.z, fac.w, fac.d, fy + 5.8);
    }

    roadChunk.add(fg);
  };

  const trackMatLocal = (color: number) =>
    trackMat(new THREE.MeshStandardMaterial({ color, roughness: 0.88 }));

  for (const fac of config.facilities) buildFacility(fac);

  // ==================== 4. INSTANCED DISTRICT SHADE TREES (2 DRAW CALLS) ====================
  const isNearDistrictRoad = (tx: number, tz: number, pad = 9.5) => {
    for (const rd of config.roads) {
      const a = NODE_BY_ID.get(rd.fromNodeId);
      const b = NODE_BY_ID.get(rd.toNodeId);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const lenSq = dx * dx + dz * dz;
      const t = lenSq > 0.01 ? Math.max(0, Math.min(1, ((tx - a.x) * dx + (tz - a.z) * dz) / lenSq)) : 0;
      const px = a.x + t * dx;
      const pz = a.z + t * dz;
      if (Math.hypot(tx - px, tz - pz) < rd.width * 0.5 + pad) return true;
    }
    return false;
  };
  const treeCoords: [number, number, number][] = [];
  if (config.id === 'palamu') {
    treeCoords.push(
      [-70, -218, 1.05], [-50, -218, 1.1], [-70, -230, 0.95], [-50, -230, 1.0],
      [-108, -172, 1.05], [-16, -172, 1.0],
      [60, -264, 1.35], [80, -274, 1.2], [-44, -260, 1.15], [-44, -304, 1.1],
      [-46, -342, 1.2], [174, -262, 1.2], [174, -320, 1.15], [164, -372, 1.1],
      [22, -392, 1.2], [70, -392, 1.25], [126, -392, 1.15], [-18, -394, 1.1],
      [4, -226, 1.05], [34, -226, 1.0], [104, -226, 1.05], [136, -226, 1.1],
      [-2, -142, 1.0], [64, -142, 1.05], [124, -142, 1.0], [156, -148, 1.05]
    );
  } else {
    const pushSafeTree = (tx: number, tz: number, sc: number) => {
      if (isNearDistrictRoad(tx, tz, 6.4)) return;
      if (isInsideExclusion(tx, tz, 3.2)) return;
      for (const h of config.houses) {
        if (Math.hypot(tx - h.x, tz - h.z) < Math.max(h.w, h.d) * 0.68 + 2.5) return;
      }
      treeCoords.push([tx, tz, sc]);
    };
    // Dynamic district-scoped shade trees around parks, ponds & settlement perimeters
    for (const fac of config.facilities) {
      if (fac.kind === 'park' || fac.kind === 'ground_park') {
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            pushSafeTree(fac.x + sx * (fac.w * 0.44), fac.z + sz * (fac.d * 0.42), 1.05 + Math.abs(sx + sz) * 0.05);
          }
        }
      } else if (fac.kind === 'pond') {
        pushSafeTree(fac.x - fac.w * 0.58, fac.z - fac.d * 0.45, 1.15);
        pushSafeTree(fac.x + fac.w * 0.58, fac.z - fac.d * 0.35, 1.2);
        pushSafeTree(fac.x + fac.w * 0.58, fac.z + fac.d * 0.42, 1.1);
      }
    }
    for (const s of config.settlements) {
      if (s.kind === 'village' || s.kind === 'colony') {
        const ringN = s.kind === 'village' ? 14 : 6;
        for (let k = 0; k < ringN; k++) {
          const ang = (k / ringN) * Math.PI * 2;
          const r = s.radius + 10 + (k % 2) * 6;
          pushSafeTree(s.cx + Math.cos(ang) * r, s.cz + Math.sin(ang) * r, 1.0 + (k % 3) * 0.12);
        }
      }
    }
  }

  if (treeCoords.length > 0) {
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.34, 3.8, 7));
    const crownGeo = trackGeo(new THREE.DodecahedronGeometry(2.35, 1));
    const trunkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barkMap, roughness: 0.94 }));
    const crownMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3f7030, roughness: 0.88 }));
    const trunkIM = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
    const crownIM = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length);
    const td = new THREE.Object3D();
    treeCoords.forEach(([tx, tz, sc], i) => {
      const ty = physics.groundHeightAt(tx, tz);
      td.position.set(tx, ty + 1.9 * sc, tz);
      td.rotation.set(0, i * 0.7, 0);
      td.scale.set(sc, sc, sc);
      td.updateMatrix();
      trunkIM.setMatrixAt(i, td.matrix);

      td.position.set(tx, ty + 4.4 * sc, tz);
      td.scale.set(sc * 1.15, sc * 0.9, sc * 1.15);
      td.updateMatrix();
      crownIM.setMatrixAt(i, td.matrix);
    });
    trunkIM.computeBoundingSphere();
    crownIM.computeBoundingSphere();
    roadChunk.add(trunkIM, crownIM);
  }

  return {
    districtId: config.id,
    group,
    chunks,
    houseCount: config.houses.length,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
