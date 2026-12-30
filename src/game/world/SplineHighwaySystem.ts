import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture } from '../textures';

export interface RoadLampPlacement {
  x: number;
  y: number;
  z: number;
  yaw: number; // Direction the lamp arm points toward the road
  isDouble?: boolean;
}

export interface SplineHighwayOptions {
  width?: number;
  segments?: number;
  hasDivider?: boolean;
  hasServiceRoads?: boolean;
  serviceWidth?: number;
  serviceGap?: number;
  hasGuardrails?: boolean;
  lampSpacing?: number;
  addSlipRamps?: boolean;
  surfaceMat: THREE.Material;
  dividerMat: THREE.Material;
  serviceMat?: THREE.Material;
  curbMat: THREE.Material;
  yellowStripeMat: THREE.Material;
  whiteStripeMat: THREE.Material;
  disposables: { dispose: () => void }[];
  lampCollector?: RoadLampPlacement[];
}

/**
 * Generates a continuous welded ribbon BufferGeometry along a CatmullRomCurve3,
 * offset laterally from the centerline and grounded cleanly to terrain height.
 */
function buildRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  width: number,
  lateralOffset: number,
  yOffset: number,
  physics: PhysicsWorld,
  uvRepeatPerMeter = 0.08
): THREE.BufferGeometry {
  const pts = curve.getSpacedPoints(segments);
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices: number[] = [];

  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const right = new THREE.Vector3();
  let arcLen = 0;

  for (let i = 0; i <= segments; i++) {
    const p = pts[i];
    if (i > 0) {
      arcLen += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
    }
    const t = i / segments;
    curve.getTangentAt(t, tangent);
    tangent.y = 0;
    if (tangent.lengthSq() < 1e-5) tangent.set(1, 0, 0);
    tangent.normalize();
    right.crossVectors(tangent, up).normalize();

    const cx = p.x + right.x * lateralOffset;
    const cz = p.z + right.z * lateralOffset;

    const lx = cx - right.x * width * 0.5;
    const lz = cz - right.z * width * 0.5;
    const rx = cx + right.x * width * 0.5;
    const rz = cz + right.z * width * 0.5;

    const ly = physics.groundHeightAt(lx, lz) + yOffset;
    const ry = physics.groundHeightAt(rx, rz) + yOffset;

    const vi = i * 6;
    positions[vi] = lx;
    positions[vi + 1] = ly;
    positions[vi + 2] = lz;
    positions[vi + 3] = rx;
    positions[vi + 4] = ry;
    positions[vi + 5] = rz;

    const ui = i * 4;
    uvs[ui] = 0;
    uvs[ui + 1] = arcLen * uvRepeatPerMeter;
    uvs[ui + 2] = 1;
    uvs[ui + 3] = arcLen * uvRepeatPerMeter;

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a raised extruded box-like ribbon along a curve (center divider / curb / guardrail).
 */
function buildExtrudedStripGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number,
  width: number,
  height: number,
  lateralOffset: number,
  yBaseOffset: number,
  physics: PhysicsWorld
): THREE.BufferGeometry {
  const pts = curve.getSpacedPoints(segments);
  // 4 verts per cross-section: BL, TL, TR, BR
  const positions = new Float32Array((segments + 1) * 4 * 3);
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const tangent = new THREE.Vector3();
  const right = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const p = pts[i];
    curve.getTangentAt(i / segments, tangent);
    tangent.y = 0;
    if (tangent.lengthSq() < 1e-5) tangent.set(1, 0, 0);
    tangent.normalize();
    right.crossVectors(tangent, up).normalize();

    const cx = p.x + right.x * lateralOffset;
    const cz = p.z + right.z * lateralOffset;
    const gy = physics.groundHeightAt(cx, cz) + yBaseOffset;
    const hw = width * 0.5;

    const vi = i * 12;
    // BL
    positions[vi] = cx - right.x * hw;
    positions[vi + 1] = gy;
    positions[vi + 2] = cz - right.z * hw;
    // TL
    positions[vi + 3] = cx - right.x * hw * 0.85;
    positions[vi + 4] = gy + height;
    positions[vi + 5] = cz - right.z * hw * 0.85;
    // TR
    positions[vi + 6] = cx + right.x * hw * 0.85;
    positions[vi + 7] = gy + height;
    positions[vi + 8] = cz + right.z * hw * 0.85;
    // BR
    positions[vi + 9] = cx + right.x * hw;
    positions[vi + 10] = gy;
    positions[vi + 11] = cz + right.z * hw;

    if (i < segments) {
      const a = i * 4;
      const b = a + 4;
      // Left wall
      indices.push(a + 0, b + 0, a + 1, a + 1, b + 0, b + 1);
      // Top cap
      indices.push(a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
      // Right wall
      indices.push(a + 2, b + 2, a + 3, a + 3, b + 2, b + 3);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a complete terrain-conforming Spline Highway using CatmullRomCurve3:
 * - Main divided carriageway
 * - Continuous raised concrete center median divider with yellow reflective cap
 * - Optional parallel left & right service roads
 * - Smooth tapered entry & exit slip ramps connecting service roads to main highway
 * - Evenly spaced lamp positions pushed to `lampCollector` for InstancedMesh rendering
 */
export function buildSplineHighway(
  parent: THREE.Group,
  physics: PhysicsWorld,
  waypoints: [number, number][],
  opts: SplineHighwayOptions
): THREE.CatmullRomCurve3 {
  const width = opts.width ?? 16;
  const serviceWidth = opts.serviceWidth ?? 5.4;
  const serviceGap = opts.serviceGap ?? 2.6;
  const hasDivider = opts.hasDivider ?? true;
  const hasService = opts.hasServiceRoads ?? false;
  const lampSpacing = opts.lampSpacing ?? 30;

  const vecPts = waypoints.map(([x, z]) => new THREE.Vector3(x, 0, z));
  const curve = new THREE.CatmullRomCurve3(vecPts, false, 'centripetal', 0.45);
  const totalLen = curve.getLength();
  const segments = opts.segments ?? Math.max(16, Math.min(180, Math.ceil(totalLen / 10)));

  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    opts.disposables.push(g);
    return g;
  };

  // Main carriageway ribbon
  const mainMesh = new THREE.Mesh(
    track(buildRibbonGeometry(curve, segments, width, 0, 0.14, physics, 0.06)),
    opts.surfaceMat
  );
  mainMesh.receiveShadow = true;
  parent.add(mainMesh);

  // Outer white shoulder edge markings on main highway
  for (const side of [-1, 1]) {
    const edge = new THREE.Mesh(
      track(buildRibbonGeometry(curve, segments, 0.28, side * (width * 0.5 - 0.55), 0.17, physics, 0.1)),
      opts.whiteStripeMat
    );
    parent.add(edge);
  }

  // Center divider (concrete median barrier + subtle yellow top band)
  if (hasDivider) {
    const divider = new THREE.Mesh(
      track(buildExtrudedStripGeometry(curve, segments, 1.05, 0.52, 0, 0.1, physics)),
      opts.dividerMat
    );
    divider.receiveShadow = true;
    parent.add(divider);

    const yellowTop = new THREE.Mesh(
      track(buildRibbonGeometry(curve, segments, 0.34, 0, 0.64, physics, 0.1)),
      opts.yellowStripeMat
    );
    parent.add(yellowTop);
  } else {
    // Center dashed-style continuous yellow stripe
    const center = new THREE.Mesh(
      track(buildRibbonGeometry(curve, segments, 0.28, 0, 0.17, physics, 0.1)),
      opts.yellowStripeMat
    );
    parent.add(center);
  }

  // Parallel Left & Right Service Roads + Separation Curbs + Tapered Entry/Exit Slip Ramps
  if (hasService) {
    const serviceOffset = width * 0.5 + serviceGap + serviceWidth * 0.5;
    const curbOffset = width * 0.5 + serviceGap * 0.5;
    const sMat = opts.serviceMat ?? opts.surfaceMat;

    for (const side of [-1, 1]) {
      const curbMesh = new THREE.Mesh(
        track(buildExtrudedStripGeometry(curve, segments, 0.72, 0.26, side * curbOffset, 0.08, physics)),
        opts.curbMat
      );
      parent.add(curbMesh);

      const svcMesh = new THREE.Mesh(
        track(buildRibbonGeometry(curve, segments, serviceWidth, side * serviceOffset, 0.11, physics, 0.08)),
        sMat
      );
      svcMesh.receiveShadow = true;
      parent.add(svcMesh);

      // Subtle dashed lane divider down the center of the service road
      const svcCenter = new THREE.Mesh(
        track(buildRibbonGeometry(curve, segments, 0.18, side * serviceOffset, 0.14, physics, 0.12)),
        opts.whiteStripeMat
      );
      parent.add(svcCenter);
    }

    // Tapered Entry & Exit Slip Ramps connecting main highway to service roads at start & end
    if (opts.addSlipRamps !== false && totalLen > 120) {
      const up = new THREE.Vector3(0, 1, 0);
      const makeRamp = (tStart: number, tEnd: number, side: number, fromServiceToMain: boolean) => {
        const rampPts: THREE.Vector3[] = [];
        for (let k = 0; k <= 5; k++) {
          const u = k / 5;
          const t = tStart + (tEnd - tStart) * u;
          const p = curve.getPointAt(t);
          const tan = curve.getTangentAt(t);
          tan.y = 0;
          tan.normalize();
          const right = new THREE.Vector3().crossVectors(tan, up).normalize();
          const latStart = fromServiceToMain ? side * serviceOffset : side * (width * 0.5 - 1.2);
          const latEnd = fromServiceToMain ? side * (width * 0.5 - 1.2) : side * serviceOffset;
          const smooth = u * u * (3 - 2 * u);
          const lat = latStart + (latEnd - latStart) * smooth;
          rampPts.push(new THREE.Vector3(p.x + right.x * lat, 0, p.z + right.z * lat));
        }
        const rampCurve = new THREE.CatmullRomCurve3(rampPts, false, 'centripetal', 0.4);
        const rampMesh = new THREE.Mesh(
          track(buildRibbonGeometry(rampCurve, 12, 4.4, 0, 0.125, physics, 0.08)),
          sMat
        );
        rampMesh.receiveShadow = true;
        parent.add(rampMesh);
      };

      const entryT = Math.min(0.18, 42 / totalLen);
      const exitT = Math.max(0.82, 1 - 42 / totalLen);
      for (const side of [-1, 1]) {
        // Entry ramp (from main -> service)
        makeRamp(0.02, 0.02 + entryT, side, false);
        // Exit merge ramp (from service -> main)
        makeRamp(exitT - 0.02, 0.98, side, true);
      }
    }
  }

  // Optional outer guardrails on mountain/ghat highways
  if (opts.hasGuardrails) {
    const outerOffset = hasService
      ? width * 0.5 + serviceGap + serviceWidth + 0.55
      : width * 0.5 + 0.55;
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(
        track(buildExtrudedStripGeometry(curve, segments, 0.42, 0.72, side * outerOffset, 0.08, physics)),
        opts.curbMat
      );
      parent.add(rail);
    }
  }

  // Collect evenly spaced lamp placements along the highway for instancing
  if (opts.lampCollector && totalLen > 20) {
    const count = Math.max(2, Math.floor(totalLen / lampSpacing));
    const up = new THREE.Vector3(0, 1, 0);
    const tangent = new THREE.Vector3();
    const right = new THREE.Vector3();
    const outerLampOffset = hasService
      ? width * 0.5 + serviceGap + serviceWidth + 1.15
      : width * 0.5 + 1.15;

    for (let i = 0; i <= count; i++) {
      const t = Math.min(0.995, Math.max(0.005, i / count));
      const p = curve.getPointAt(t);
      curve.getTangentAt(t, tangent);
      tangent.y = 0;
      if (tangent.lengthSq() < 1e-5) tangent.set(1, 0, 0);
      tangent.normalize();
      right.crossVectors(tangent, up).normalize();

      if (hasDivider) {
        // Double-arm sleek median lamp every 2nd step or single alternating on edges
        const mx = p.x;
        const mz = p.z;
        const my = physics.groundHeightAt(mx, mz);
        const yaw = Math.atan2(right.x, right.z);
        opts.lampCollector.push({ x: mx, y: my + 0.45, z: mz, yaw, isDouble: true });
      }
      // Outer side lamps (alternating left/right on non-service, both sides on service expressways)
      const sides = hasService ? (i % 2 === 0 ? [-1, 1] : []) : [i % 2 === 0 ? 1 : -1];
      for (const side of sides) {
        const lx = p.x + right.x * side * outerLampOffset;
        const lz = p.z + right.z * side * outerLampOffset;
        const ly = physics.groundHeightAt(lx, lz);
        const armDirX = -right.x * side;
        const armDirZ = -right.z * side;
        const yaw = Math.atan2(armDirX, armDirZ);
        opts.lampCollector.push({ x: lx, y: ly, z: lz, yaw, isDouble: false });
      }
    }
  }

  return curve;
}

export interface TunnelBuildOptions {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width?: number;
  height?: number;
  floorY1?: number;
  floorY2?: number;
  title: string;
  subtitle: string;
  maxAnisotropy: number;
  roadMat: THREE.Material;
  concreteMat: THREE.Material;
  disposables: { dispose: () => void }[];
}

/**
 * Builds a real drive-through Mountain Tunnel:
 * - Registers flat/low-grade floor override inside PhysicsWorld so cars stay inside
 * - Arched concrete entry & exit portals with hazard chevrons and signboard
 * - Dark textured concrete arched vault shell (DoubleSide)
 * - Always-lit interior warm ceiling LED light strips
 * - Left & right wall box colliders so vehicles cannot clip into the hillside
 */
export function buildMountainTunnel(
  parent: THREE.Group,
  physics: PhysicsWorld,
  opts: TunnelBuildOptions
): void {
  const width = opts.width ?? 15.5;
  const height = opts.height ?? 7.4;
  const floorY1 = opts.floorY1 ?? physics.groundHeightAt(opts.x1, opts.z1);
  const floorY2 = opts.floorY2 ?? physics.groundHeightAt(opts.x2, opts.z2);

  // Register tunnel bore floor height FIRST so terrain queries inside see the bore floor
  physics.registerTunnel({
    id: opts.id,
    x1: opts.x1,
    z1: opts.z1,
    x2: opts.x2,
    z2: opts.z2,
    halfWidth: width * 0.5,
    floorY1,
    floorY2,
  });

  const dx = opts.x2 - opts.x1;
  const dz = opts.z2 - opts.z1;
  const len = Math.hypot(dx, dz);
  const cx = (opts.x1 + opts.x2) * 0.5;
  const cz = (opts.z1 + opts.z2) * 0.5;
  const cy = (floorY1 + floorY2) * 0.5;
  const yaw = Math.atan2(dx, dz);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    opts.disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    opts.disposables.push(m);
    return m;
  };

  const g = new THREE.Group();
  g.position.set(cx, cy, cz);
  g.rotation.y = yaw;

  // Road deck straight through tunnel
  const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, 0.36, len + 8)), opts.roadMat);
  deck.position.set(0, 0.02, 0);
  deck.receiveShadow = true;
  g.add(deck);

  // Reflective center & edge lines
  const yellowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const whiteMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }));
  const centerLine = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.28, len + 6)), yellowMat);
  centerLine.rotation.x = -Math.PI / 2;
  centerLine.position.set(0, 0.22, 0);
  g.add(centerLine);

  for (const sx of [-width * 0.5 + 0.75, width * 0.5 - 0.75]) {
    const edge = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.22, len + 6)), whiteMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(sx, 0.22, 0);
    g.add(edge);
  }

  // Interior arched concrete vault shell
  const vaultMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262b33,
      roughness: 0.92,
      metalness: 0.05,
      side: THREE.DoubleSide,
    })
  );
  const archR = width * 0.5 + 0.35;
  const vaultGeo = trackGeo(new THREE.CylinderGeometry(archR, archR, len, 18, 1, true, 0, Math.PI));
  vaultGeo.rotateZ(Math.PI * 0.5);
  vaultGeo.rotateY(Math.PI * 0.5);
  const vault = new THREE.Mesh(vaultGeo, vaultMat);
  vault.position.set(0, height - archR * 0.45, 0);
  vault.scale.set(1, 0.72, 1);
  g.add(vault);

  // Concrete side retaining walls (lower straight portion)
  const wallH = 3.2;
  const wallGeo = trackGeo(new THREE.BoxGeometry(0.85, wallH, len + 2));
  const curbGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.42, len + 4));
  const hazardMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 }));
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(wallGeo, opts.concreteMat);
    wall.position.set(side * (width * 0.5 + 0.45), wallH * 0.5, 0);
    g.add(wall);

    const curb = new THREE.Mesh(curbGeo, hazardMat);
    curb.position.set(side * (width * 0.5 - 0.12), 0.22, 0);
    g.add(curb);
  }

  // Interior warm ceiling LED light strips (always visible inside bore)
  const tunnelLightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff6dd,
      emissive: 0xffc86b,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );
  const stripGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.14, 3.6));
  const lightCount = Math.max(3, Math.floor(len / 18));
  for (let i = 0; i < lightCount; i++) {
    const lz = -len * 0.5 + ((i + 0.5) / lightCount) * len;
    for (const lx of [-width * 0.26, width * 0.26]) {
      const strip = new THREE.Mesh(stripGeo, tunnelLightMat);
      strip.position.set(lx, height - 1.15, lz);
      g.add(strip);
    }
  }

  // Entry & Exit Portal Arches + Signboards + Wing Walls
  const portalShape = new THREE.Shape();
  const pw = width * 0.5 + 3.2;
  const ph = height + 3.8;
  portalShape.moveTo(-pw, 0);
  portalShape.lineTo(pw, 0);
  portalShape.lineTo(pw, ph);
  portalShape.lineTo(-pw, ph);
  portalShape.closePath();

  const hole = new THREE.Path();
  const hw = width * 0.5;
  hole.moveTo(-hw, 0);
  hole.lineTo(-hw, 3.0);
  hole.absarc(0, 3.0, hw, Math.PI, 0, true);
  hole.lineTo(hw, 0);
  hole.closePath();
  portalShape.holes.push(hole);

  const portalGeo = trackGeo(
    new THREE.ExtrudeGeometry(portalShape, { depth: 2.4, bevelEnabled: true, bevelSize: 0.18, bevelThickness: 0.18, bevelSegments: 2 })
  );
  const signTex = createSignboardTexture(
    opts.title,
    `${opts.subtitle} · 5.5m CLEARANCE`,
    '#0f172a',
    '#fef08a',
    '#f59e0b',
    opts.maxAnisotropy
  );
  opts.disposables.push(signTex);
  const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 }));
  const signGeo = trackGeo(new THREE.BoxGeometry(9.6, 1.9, 0.26));

  for (const end of [-1, 1]) {
    const pz = end * (len * 0.5);
    const portal = new THREE.Mesh(portalGeo, opts.concreteMat);
    portal.position.set(0, 0, pz - (end > 0 ? 1.2 : 1.2));
    portal.castShadow = true;
    portal.receiveShadow = true;
    g.add(portal);

    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(0, height + 1.6, pz + end * 1.45);
    if (end < 0) sign.rotation.y = Math.PI;
    g.add(sign);

    // Hazard wing bumpers
    for (const side of [-1, 1]) {
      const bumper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 2.2, 3.4)), hazardMat);
      bumper.position.set(side * (width * 0.5 + 0.65), 1.1, pz + end * 2.2);
      g.add(bumper);
    }
  }

  parent.add(g);

  // Register segmented left & right tunnel wall box colliders aligned to tunnel direction
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const colSegs = Math.max(4, Math.ceil(len / 14));
  const segLen = len / colSegs;
  for (let i = 0; i < colSegs; i++) {
    const localZ = -len * 0.5 + (i + 0.5) * segLen;
    for (const side of [-1, 1]) {
      const localX = side * (width * 0.5 + 0.7);
      const wx = cx + localX * cosY + localZ * sinY;
      const wz = cz - localX * sinY + localZ * cosY;
      const boxW = Math.abs(cosY) * 1.4 + Math.abs(sinY) * segLen;
      const boxD = Math.abs(sinY) * 1.4 + Math.abs(cosY) * segLen;
      physics.addBox(`tunnel_${opts.id}_${side}_${i}`, wx, wz, Math.max(1.4, boxW), Math.max(1.4, boxD), 6.0);
    }
  }
}

/**
 * Renders hundreds of small, evenly spaced street lamps across every road & highway
 * using ONLY 4 InstancedMesh draw calls (+ 1 night-only ground glow pool InstancedMesh).
 * Shares `lampBulbMat` so all lamps across the entire state automatically glow at night!
 */
export function buildInstancedRoadLamps(
  parent: THREE.Group,
  placements: RoadLampPlacement[],
  lampBulbMat: THREE.MeshStandardMaterial,
  disposables: { dispose: () => void }[]
): THREE.MeshBasicMaterial {
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xffd27d,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposables.push(glowMat);

  if (placements.length === 0) return glowMat;

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.72 });
  const baseGeo = new THREE.CylinderGeometry(0.14, 0.2, 0.45, 6);
  const poleGeo = new THREE.CylinderGeometry(0.055, 0.085, 4.9, 6);
  const armGeo = new THREE.BoxGeometry(0.06, 0.06, 1.05);
  const bulbGeo = new THREE.BoxGeometry(0.28, 0.1, 0.44);
  const glowGeo = new THREE.CircleGeometry(3.2, 10);
  glowGeo.rotateX(-Math.PI / 2);

  disposables.push(poleMat, baseGeo, poleGeo, armGeo, bulbGeo, glowGeo);

  // Count total arms/bulbs (double-arm median lamps emit 2 arms & 2 bulbs)
  let armCount = 0;
  for (let i = 0; i < placements.length; i++) {
    armCount += placements[i].isDouble ? 2 : 1;
  }

  const instBase = new THREE.InstancedMesh(baseGeo, poleMat, placements.length);
  const instPole = new THREE.InstancedMesh(poleGeo, poleMat, placements.length);
  const instArm = new THREE.InstancedMesh(armGeo, poleMat, armCount);
  const instBulb = new THREE.InstancedMesh(bulbGeo, lampBulbMat, armCount);
  const instGlow = new THREE.InstancedMesh(glowGeo, glowMat, armCount);

  const d = new THREE.Object3D();
  let ai = 0;

  for (let i = 0; i < placements.length; i++) {
    const lp = placements[i];
    // Grounded base pedestal
    d.position.set(lp.x, lp.y + 0.22, lp.z);
    d.rotation.set(0, lp.yaw, 0);
    d.scale.set(1, 1, 1);
    d.updateMatrix();
    instBase.setMatrixAt(i, d.matrix);

    // Slender pole
    d.position.set(lp.x, lp.y + 2.65, lp.z);
    d.updateMatrix();
    instPole.setMatrixAt(i, d.matrix);

    const armDirs = lp.isDouble ? [0, Math.PI] : [0];
    for (const extraYaw of armDirs) {
      const ay = lp.yaw + extraYaw;
      const sx = Math.sin(ay);
      const sz = Math.cos(ay);

      // Angled arm extending toward road lane
      d.position.set(lp.x + sx * 0.48, lp.y + 5.05, lp.z + sz * 0.48);
      d.rotation.set(0, ay, 0);
      d.updateMatrix();
      instArm.setMatrixAt(ai, d.matrix);

      // Small crisp LED head
      d.position.set(lp.x + sx * 0.94, lp.y + 4.98, lp.z + sz * 0.94);
      d.updateMatrix();
      instBulb.setMatrixAt(ai, d.matrix);

      // Subtle warm asphalt glow pool (visible only at sunset/night via glowMat.opacity)
      d.position.set(lp.x + sx * 2.2, lp.y + 0.22, lp.z + sz * 2.2);
      d.rotation.set(0, 0, 0);
      d.updateMatrix();
      instGlow.setMatrixAt(ai, d.matrix);

      ai++;
    }
  }

  instBase.computeBoundingSphere();
  instPole.computeBoundingSphere();
  instArm.computeBoundingSphere();
  instBulb.computeBoundingSphere();
  instGlow.computeBoundingSphere();

  parent.add(instBase, instPole, instArm, instBulb, instGlow);
  return glowMat;
}
