import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import { createSignboardTexture, type ProceduralTexturePack } from '../textures';
import {
  BETLA_GATE_ZONE,
  BETLA_ZONE,
  GARHWA_ZONE,
  LATEHAR_ZONE,
  NETARHAT_GATE_ZONE,
  NETARHAT_TEMPLE_ZONE,
  NETARHAT_VIEWPOINT_ZONE,
  NETARHAT_WATERFALL_ZONE,
  NETARHAT_ZONE,
  PALAMU_FORT_GATE_ZONE,
  PALAMU_FORT_ZONE,
  RANCHI_EXPANSION_PIN,
} from './CityData';

export interface InteractiveGate {
  id: string;
  name: string;
  hindiName: string;
  x: number;
  z: number;
  colliderId: string;
  pivotLeft: THREE.Object3D;
  pivotRight?: THREE.Object3D;
  open: boolean;
  angle: number;
  targetAngle: number;
  kind: 'swing_double' | 'barrier';
}

export interface AnimatedElephant {
  id: string;
  group: THREE.Group;
  legs: THREE.Object3D[];
  ears: THREE.Object3D[];
  trunkSegments: THREE.Object3D[];
  tail: THREE.Object3D;
  head: THREE.Object3D;
  x: number;
  z: number;
  yaw: number;
  homeX: number;
  homeZ: number;
  patrolRadius: number;
  targetX: number;
  targetZ: number;
  walkPhase: number;
  idleTimer: number;
  speed: number;
  colliderId: string;
}

export interface PalamuNetarhatResult {
  group: THREE.Group;
  gates: InteractiveGate[];
  elephants: AnimatedElephant[];
  waterfallSheets: THREE.MeshStandardMaterial[];
  mistGroups: THREE.Group[];
  templeFlags: THREE.Mesh[];
  dispose: () => void;
}

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy: number,
  disposables: { dispose: () => void }[]
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  disposables.push(tex);
  return tex;
}

export function buildPalamuNetarhatWorld(
  textures: ProceduralTexturePack,
  physics: PhysicsWorld,
  maxAnisotropy: number
): PalamuNetarhatResult {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];
  const gates: InteractiveGate[] = [];
  const elephants: AnimatedElephant[] = [];
  const waterfallSheets: THREE.MeshStandardMaterial[] = [];
  const mistGroups: THREE.Group[] = [];
  const templeFlags: THREE.Mesh[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  // Shared PBR Materials
  const roadMat = trackMat(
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
  const dirtMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b6743, roughness: 0.96 }));
  const redEarthMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b6440, roughness: 0.97 }));
  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb7b3a8, roughness: 0.9 }));
  const dividerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 }));
  const yellowLineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.78 }));
  const darkMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.42, metalness: 0.72 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.88 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5d3a1f, roughness: 0.88 }));
  const darkWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2312, roughness: 0.9 }));
  const barrierRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
  const barrierWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 }));

  // Weathered Palamu Fort sandstone/brick procedural texture
  const fortStoneTex = makeCanvasTex(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#9a8062';
      ctx.fillRect(0, 0, w, h);
      let s = 42;
      const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      // Horizontal brick/stone courses
      for (let y = 0; y < h; y += 22) {
        const shift = ((y / 22) | 0) % 2 === 0 ? 0 : 20;
        for (let x = -20; x < w; x += 44) {
          const v = rand();
          ctx.fillStyle = v > 0.65 ? '#b39570' : v > 0.3 ? '#876d52' : '#6f5c49';
          ctx.fillRect(x + shift + 1, y + 1, 42, 20);
        }
      }
      // Weathering & lichen/moss blotches
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() > 0.4 ? 'rgba(65, 58, 42, 0.22)' : 'rgba(92, 108, 66, 0.16)';
        const r = 6 + rand() * 24;
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Vertical rain streaks
      for (let i = 0; i < 36; i++) {
        ctx.fillStyle = 'rgba(42, 36, 30, 0.2)';
        ctx.fillRect(rand() * w, 0, 2 + rand() * 8, h * (0.4 + rand() * 0.6));
      }
    },
    maxAnisotropy,
    disposables
  );
  fortStoneTex.wrapS = THREE.RepeatWrapping;
  fortStoneTex.wrapT = THREE.RepeatWrapping;
  fortStoneTex.repeat.set(2, 2);
  const fortStoneMat = trackMat(new THREE.MeshStandardMaterial({ map: fortStoneTex, roughness: 0.94, bumpMap: textures.concreteBump, bumpScale: 0.08 }));
  const fortDarkMat = trackMat(new THREE.MeshStandardMaterial({ map: fortStoneTex, color: 0x7c6854, roughness: 0.96 }));
  const vineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f5a28, roughness: 0.9 }));

  const rockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3e2e, roughness: 0.95 }));
  const darkRockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.96 }));
  const templeStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe7cca2, roughness: 0.78 }));
  const templeSaffronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 }));
  const templeRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.58 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.26, metalness: 0.82 }));
  const bronzeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b562e, roughness: 0.34, metalness: 0.86 }));

  const treeTrunkMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.barkMap, color: 0x6b4e38, roughness: 0.96 }));
  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.leafClusterMap,
      alphaTest: 0.44,
      side: THREE.DoubleSide,
      roughness: 0.88,
    })
  );

  // Utility: flat road strip between two points
  const addFlatRoad = (x1: number, z1: number, x2: number, z2: number, w = 12, useDirt = false, yOffset = 0.036) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz) + w * 0.42;
    const angle = Math.atan2(dx, dz);
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w, len)), useDirt ? dirtMat : roadMat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = -angle;
    mesh.position.set((x1 + x2) * 0.5, yOffset, (z1 + z2) * 0.5);
    mesh.receiveShadow = true;
    group.add(mesh);

    if (!useDirt) {
      const steps = Math.max(2, Math.floor(len / 14));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const dash = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.3, 4.4)), yellowLineMat);
        dash.rotation.x = -Math.PI / 2;
        dash.rotation.z = -angle;
        dash.position.set(x1 + dx * t, yOffset + 0.02, z1 + dz * t);
        group.add(dash);
      }
    }
  };

  // Utility: terrain-conforming road ribbon (used for Netarhat ghat roads)
  const addHillRoad = (pts: [number, number][], w = 9.5, useDirt = false) => {
    const mat = useDirt ? dirtMat : roadMat;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i];
      const [x2, z2] = pts[i + 1];
      const total = Math.hypot(x2 - x1, z2 - z1);
      const segs = Math.max(4, Math.ceil(total / 5));
      for (let s = 0; s < segs; s++) {
        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const ax = x1 + (x2 - x1) * t0;
        const az = z1 + (z2 - z1) * t0;
        const bx = x1 + (x2 - x1) * t1;
        const bz = z1 + (z2 - z1) * t1;
        const ay = physics.groundHeightAt(ax, az);
        const by = physics.groundHeightAt(bx, bz);
        const mx = (ax + bx) * 0.5;
        const mz = (az + bz) * 0.5;
        const my = (ay + by) * 0.5 + 0.14;
        const dx = bx - ax;
        const dz = bz - az;
        const dy = by - ay;
        const lenH = Math.hypot(dx, dz);
        const len3 = Math.hypot(lenH, dy) + 0.7;
        const yaw = Math.atan2(dx, dz);
        const pitch = -Math.atan2(dy, lenH);
        const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.22, len3)), mat);
        slab.position.set(mx, my - 0.08, mz);
        slab.rotation.order = 'YXZ';
        slab.rotation.y = yaw;
        slab.rotation.x = pitch;
        slab.receiveShadow = true;
        group.add(slab);
      }
    }
  };

  // Utility: instanced Sal forest with optional solid trunk colliders
  const trunkPositions: { x: number; z: number; s: number; y: number }[] = [];
  const crownMatrices: THREE.Matrix4[] = [];
  const trunkMatrices: THREE.Matrix4[] = [];
  const _dummy = new THREE.Object3D();

  const queueTree = (x: number, z: number, scale = 1.0, addCollider = false, id = '') => {
    const y = physics.groundHeightAt(x, z);
    trunkPositions.push({ x, z, s: scale, y });

    // Trunk
    _dummy.position.set(x, y + 3.2 * scale, z);
    _dummy.rotation.set(0, ((x * 13 + z * 7) % 628) / 100, 0);
    _dummy.scale.set(scale, scale, scale);
    _dummy.updateMatrix();
    trunkMatrices.push(_dummy.matrix.clone());

    // Multi-tier crossed alpha-cutout canopies (no lollipop spheres!)
    for (let tier = 0; tier < 3; tier++) {
      const cy = y + (5.8 + tier * 1.65) * scale;
      const cs = (1.18 - tier * 0.2) * scale;
      for (let rot = 0; rot < 2; rot++) {
        _dummy.position.set(x, cy, z);
        _dummy.rotation.set(tier * 0.14 - 0.07, rot * (Math.PI * 0.5) + tier * 0.8 + x * 0.3, (tier - 1) * 0.1);
        _dummy.scale.set(cs, cs * 0.92, cs);
        _dummy.updateMatrix();
        crownMatrices.push(_dummy.matrix.clone());
      }
    }

    if (addCollider) {
      physics.addBox(id || `pn_tree_${Math.round(x)}_${Math.round(z)}`, x, z, 0.95 * scale, 0.95 * scale, 6 * scale);
    }
  };

  // Utility: simple roadside shop building with neutral regional sign
  const addNeutralBuilding = (
    id: string,
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    wallHex: number,
    title?: string,
    sub?: string,
    signBg = '#1e3a8a',
    rotY = 0
  ) => {
    const y = physics.groundHeightAt(x, z);
    const bg = new THREE.Group();
    bg.position.set(x, y, z);
    bg.rotation.y = rotY;
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, h, d)),
      trackMat(new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.88, bumpMap: textures.concreteBump, bumpScale: 0.04 }))
    );
    body.position.y = h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    bg.add(body);

    // Parapet
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.5, 0.55, d + 0.5)), concreteMat);
    roof.position.y = h + 0.25;
    bg.add(roof);

    // Front shutter / glass window
    const shutter = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w * 0.62, 2.8, 0.16)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 }))
    );
    shutter.position.set(0, 1.4, d * 0.5 + 0.05);
    bg.add(shutter);

    // Awning
    const awning = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w * 0.8, 0.18, 1.8)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.7 }))
    );
    awning.position.set(0, 3.25, d * 0.5 + 0.85);
    awning.rotation.x = 0.22;
    bg.add(awning);

    // Upper windows
    if (h >= 7) {
      for (const wx of [-w * 0.26, w * 0.26]) {
        const win = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.4, 1.3, 0.12)),
          trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.8 }))
        );
        win.position.set(wx, h * 0.68, d * 0.5 + 0.04);
        bg.add(win);
      }
    }

    if (title) {
      const sTex = createSignboardTexture(title, sub || '', signBg, '#fef3c7', '#f59e0b', maxAnisotropy);
      disposables.push(sTex);
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(Math.min(w * 0.9, 8.2), 1.45, 0.18)),
        trackMat(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.42 }))
      );
      board.position.set(0, 4.15, d * 0.5 + 0.18);
      bg.add(board);
    }

    group.add(bg);
    const colW = Math.abs(Math.sin(rotY)) > 0.7 ? d : w;
    const colD = Math.abs(Math.sin(rotY)) > 0.7 ? w : d;
    physics.addBox(id, x, z, colW, colD, h);
  };

  // Utility: Daltonganj-style welcome sign gate (Ref #7 — white/grey fascia, red Hindi, round emblems)
  const buildDaltonganjSignArch = (x: number, z: number, rotY: number, width = 17.5, height = 6.6) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const postMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x452218, roughness: 0.55, metalness: 0.35 }));
    for (const sx of [-width * 0.5, width * 0.5]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, height, 10)), postMat);
      post.position.set(sx, height * 0.5, 0);
      post.castShadow = true;
      g.add(post);

      // Curved shoulder corbel bracket
      const bracket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.3, 0.3)), postMat);
      bracket.position.set(sx - Math.sign(sx) * 0.7, height - 1.35, 0);
      bracket.rotation.z = Math.sign(sx) * 0.65;
      g.add(bracket);
    }

    const fasciaTex = makeCanvasTex(
      1024,
      256,
      (ctx, cw, ch) => {
        ctx.fillStyle = '#dde1e4';
        ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#9aa1a8';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, cw - 8, ch - 8);
        // Subtle vertical gradient
        const grad = ctx.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, 'rgba(255,255,255,0.45)');
        grad.addColorStop(1, 'rgba(130,136,142,0.18)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);

        // Twin circular red-and-white medallions (inspired by Indian Railways station gate)
        for (const cx of [145, cw - 145]) {
          ctx.beginPath();
          ctx.arc(cx, ch * 0.5, 72, 0, Math.PI * 2);
          ctx.fillStyle = '#b91c1c';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx, ch * 0.5, 50, 0, Math.PI * 2);
          ctx.fillStyle = '#f8fafc';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx, ch * 0.5, 34, 0, Math.PI * 2);
          ctx.strokeStyle = '#b91c1c';
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.fillStyle = '#1e3a8a';
          ctx.font = 'bold 26px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('DTO', cx, ch * 0.5);
        }

        // Bold Red Hindi Typography
        ctx.fillStyle = '#b91c1c';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 92px sans-serif';
        ctx.fillText('डाल्टनगंज', cw * 0.5, ch * 0.44);
        ctx.fillStyle = '#7f1d1d';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText('आपकी यात्रा मंगलमय हो', cw * 0.5, ch * 0.78);
      },
      maxAnisotropy,
      disposables
    );

    const fascia = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width + 0.8, 2.75, 0.52)),
      trackMat(new THREE.MeshStandardMaterial({ map: fasciaTex, roughness: 0.48, metalness: 0.12 }))
    );
    fascia.position.set(0, height - 0.1, 0);
    fascia.castShadow = true;
    g.add(fascia);

    // Side concrete base curbs
    for (const sx of [-width * 0.5, width * 0.5]) {
      const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.8, 1.1)), concreteMat);
      base.position.set(sx, 0.4, 0);
      g.add(base);
    }

    group.add(g);
  };

  // Utility: Standard highway arch
  const buildWelcomeArch = (x: number, z: number, title: string, sub: string, rotY = 0, bg = '#14532d', width = 16.5) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    for (const sx of [-width * 0.5, width * 0.5]) {
      const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 7.6, 8)), darkMetalMat);
      pillar.position.set(sx, 3.8, 0);
      pillar.castShadow = true;
      g.add(pillar);
    }
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width + 0.8, 0.45, 0.45)), darkMetalMat);
    beam.position.set(0, 7.5, 0);
    const tex = createSignboardTexture(title, sub, bg, '#fef08a', '#f59e0b', maxAnisotropy);
    disposables.push(tex);
    const board = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(Math.min(width - 2.4, 13.4), 2.4, 0.3)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }))
    );
    board.position.set(0, 7.15, 0);
    g.add(beam, board);
    group.add(g);
  };

  // Utility: interactive road barrier gate (for Betla & Netarhat)
  const buildBarrierGate = (
    id: string,
    name: string,
    hindiName: string,
    x: number,
    z: number,
    span: number,
    rotY = 0
  ) => {
    const baseY = physics.groundHeightAt(x, z);
    const g = new THREE.Group();
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;

    const postGeo = trackGeo(new THREE.BoxGeometry(0.6, 2.2, 0.6));
    const postL = new THREE.Mesh(postGeo, concreteMat);
    postL.position.set(-span * 0.5, 1.1, 0);
    postL.castShadow = true;
    const postR = new THREE.Mesh(postGeo, concreteMat);
    postR.position.set(span * 0.5, 1.1, 0);
    postR.castShadow = true;
    g.add(postL, postR);

    const pivot = new THREE.Group();
    pivot.position.set(-span * 0.5, 1.32, 0);

    const segCount = 6;
    const segLen = span / segCount;
    for (let i = 0; i < segCount; i++) {
      const seg = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(segLen, 0.24, 0.16)),
        i % 2 === 0 ? barrierRedMat : barrierWhiteMat
      );
      seg.position.set((i + 0.5) * segLen, 0, 0);
      seg.castShadow = true;
      pivot.add(seg);
    }
    g.add(pivot);
    group.add(g);

    const colId = `gate_${id}`;
    const colW = Math.abs(Math.sin(rotY)) > 0.7 ? 1.2 : span;
    const colD = Math.abs(Math.sin(rotY)) > 0.7 ? span : 1.2;
    physics.addBox(colId, x, z, colW, colD, 2.6);

    gates.push({
      id,
      name,
      hindiName,
      x,
      z,
      colliderId: colId,
      pivotLeft: pivot,
      open: false,
      angle: 0,
      targetAngle: 0,
      kind: 'barrier',
    });
  };

  // =========================================================================
  // 1. DALTONGANJ ENTRANCE SIGNS (Ref #7), DOORDARSHAN TOWER (Ref #3) & STATUE (Ref #9)
  // =========================================================================
  buildDaltonganjSignArch(216, 0, Math.PI * 0.5, 18.2, 6.8);
  buildDaltonganjSignArch(-146, 0, Math.PI * 0.5, 17.0, 6.6);
  buildDaltonganjSignArch(-96, -72, 0, 15.2, 6.2); // Railway station approach gate

  // Roadside snack stall & wires flanking railway entrance gate (Ref #7 vibe)
  addNeutralBuilding('dto_gate_stall_l', -108, -74, 4.4, 3.2, 3.2, 0x9a3412, 'SNACKS & TEA', 'नाश्ता व चाय', '#7c2d12', 0);
  addNeutralBuilding('dto_gate_stall_r', -84, -74, 4.4, 3.2, 3.2, 0x0f766e, 'GENERAL STORE', 'दैनिक सामान', '#14532d', 0);

  // ICONIC DALTONGANJ DOORDARSHAN (PRASAR BHARATI) TV TOWER (Ref #3) at (146, -92)
  {
    const tx = 146;
    const tz = -92;
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);

    // Concrete fenced compound pad
    const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 0.25, 22)), concreteMat);
    pad.position.y = 0.12;
    pad.receiveShadow = true;
    tg.add(pad);

    // Tapered cylindrical concrete shaft (height ~46m)
    const shaftMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc2bcb0,
        roughness: 0.9,
        bumpMap: textures.concreteBump,
        bumpScale: 0.06,
      })
    );
    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.45, 3.35, 42, 18)), shaftMat);
    shaft.position.y = 21;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    tg.add(shaft);

    // 3 protruding circular balcony observation decks (matching Ref #3!)
    const ringHeights: [number, number][] = [
      [17, 3.45],
      [30, 2.75],
      [41.5, 2.55],
    ];
    for (const [ry, rr] of ringHeights) {
      const ring = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(rr, rr * 0.88, 1.05, 18)), concreteMat);
      ring.position.y = ry;
      ring.castShadow = true;
      tg.add(ring);
      const rail = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(rr - 0.1, 0.08, 6, 20)), darkMetalMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.y = ry + 0.85;
      tg.add(rail);
    }

    // Red-and-white lattice steel mast antenna on top
    for (let s = 0; s < 6; s++) {
      const seg = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.18 + (5 - s) * 0.04, 0.22 + (5 - s) * 0.04, 2.2, 6)),
        s % 2 === 0 ? barrierRedMat : barrierWhiteMat
      );
      seg.position.y = 43.2 + s * 2.1;
      tg.add(seg);
    }
    const beacon = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.32, 8, 8)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xff2222, emissive: 0xff1111, emissiveIntensity: 2.2 }))
    );
    beacon.position.y = 55.2;
    tg.add(beacon);

    // Small light-blue/white control building beside base (Ref #3!)
    const ctrlHouse = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 4.4, 5.2)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xd8eaf2, roughness: 0.86 }))
    );
    ctrlHouse.position.set(-5.8, 2.2, 6.2);
    ctrlHouse.castShadow = true;
    tg.add(ctrlHouse);
    const ctrlRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 0.4, 5.6)), concreteMat);
    ctrlRoof.position.set(-5.8, 4.5, 6.2);
    tg.add(ctrlRoof);

    // Yellow Prasar Bharati signboard
    const pbTex = createSignboardTexture('DOORDARSHAN KENDRA', 'दूरदर्शन केंद्र · डाल्टनगंज', '#facc15', '#1e293b', '#78350f', maxAnisotropy);
    disposables.push(pbTex);
    const pbSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 2.0, 0.16)),
      trackMat(new THREE.MeshStandardMaterial({ map: pbTex, roughness: 0.45 }))
    );
    pbSign.position.set(-2.5, 2.1, 10.6);
    tg.add(pbSign);

    group.add(tg);
    physics.addBox('doordarshan_tower', tx, tz, 7.0, 7.0, 44);
    physics.addBox('doordarshan_ctrl', tx - 5.8, tz + 6.2, 6.8, 5.2, 4.6);

    // Surrounding palm/broadleaf trees
    queueTree(tx + 9, tz + 7, 1.05, true, 'dd_t1');
    queueTree(tx - 10, tz - 6, 1.12, true, 'dd_t2');
    queueTree(tx + 9, tz - 8, 0.96, true, 'dd_t3');
  }

  // SEATED BRONZE GANDHI STATUE MONUMENT (Ref #9) at Heritage Square (-35, 35)
  {
    const sx = -35;
    const sz = 35;
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);

    // Raised stepped circular/square stone plinth
    const plinth1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6, 0.45, 9.6)), concreteMat);
    plinth1.position.y = 0.22;
    plinth1.receiveShadow = true;
    sg.add(plinth1);
    const plinth2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.95, 5.6)), templeStoneMat);
    plinth2.position.y = 0.9;
    plinth2.castShadow = true;
    sg.add(plinth2);

    // Sculpted seated meditating bronze figure (Ref #9 silhouette)
    const fig = new THREE.Group();
    fig.position.y = 1.42;
    // Crossed legs base
    const lap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.18, 1.38, 0.65, 14)), bronzeMat);
    lap.scale.set(1.15, 1, 0.85);
    lap.position.y = 0.34;
    lap.castShadow = true;
    fig.add(lap);
    // Torso & shawl drape
    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.82, 1.48, 12)), bronzeMat);
    torso.position.y = 1.24;
    torso.castShadow = true;
    fig.add(torso);
    const shawlL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 1.35, 0.72)), bronzeMat);
    shawlL.position.set(-0.56, 1.22, 0.04);
    shawlL.rotation.z = 0.16;
    fig.add(shawlL);
    const shawlR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 1.35, 0.72)), bronzeMat);
    shawlR.position.set(0.56, 1.22, 0.04);
    shawlR.rotation.z = -0.16;
    fig.add(shawlR);
    // Folded hands resting in lap
    const hands = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 0.24, 0.42)), bronzeMat);
    hands.position.set(0, 0.72, 0.62);
    fig.add(hands);
    // Head + ears
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.46, 16, 14)), bronzeMat);
    head.scale.set(0.92, 1.06, 0.96);
    head.position.y = 2.42;
    head.castShadow = true;
    fig.add(head);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 8, 8)), bronzeMat);
      ear.scale.set(0.5, 1.1, 0.8);
      ear.position.set(side * 0.44, 2.38, -0.02);
      fig.add(ear);
    }
    sg.add(fig);

    // Stainless steel perimeter railing (matching Ref #9!)
    for (const side of [-4.4, 4.4]) {
      const railH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.9, 0.09, 0.09)), steelMat);
      railH.position.set(0, 1.15, side);
      sg.add(railH);
      const railV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.09, 8.9)), steelMat);
      railV.position.set(side, 1.15, 0);
      sg.add(railV);
    }
    for (const rx of [-4.4, 0, 4.4]) {
      for (const rz of [-4.4, 0, 4.4]) {
        if (rx === 0 && rz === 0) continue;
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.18, 6)), steelMat);
        post.position.set(rx, 0.59, rz);
        sg.add(post);
      }
    }

    // Potted terracotta plants around pedestal
    const potMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a4b2a, roughness: 0.9 }));
    const shrubMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f6b29, roughness: 0.9 }));
    for (const px of [-3.1, -1.6, 1.6, 3.1]) {
      const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.24, 0.52, 8)), potMat);
      pot.position.set(px, 0.72, 3.3);
      sg.add(pot);
      const shrub = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.38, 0)), shrubMat);
      shrub.position.set(px, 1.12, 3.3);
      sg.add(shrub);
    }

    group.add(sg);
    physics.addBox('heritage_statue', sx, sz, 5.8, 5.8, 4.2);
  }

  // =========================================================================
  // 2. GARHWA DISTRICT (WEST ACROSS NORTH KOEL RIVER) — Ref #6 Map
  // =========================================================================
  addFlatRoad(-216, 0, -148, 0, 14, false, 0.12); // bridge deck extension
  // Bridge concrete parapets & river piers
  for (const pz of [-7.6, 7.6]) {
    const parapet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(68, 1.1, 0.7)), concreteMat);
    parapet.position.set(-182, 0.65, pz);
    parapet.castShadow = true;
    group.add(parapet);
  }
  for (const px of [-202, -182, -162]) {
    const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 5.5, 16)), concreteMat);
    pier.position.set(px, -2.5, 0);
    group.add(pier);
  }
  addFlatRoad(-216, 0, -345, 0, 13);
  addFlatRoad(GARHWA_ZONE.x, -70, GARHWA_ZONE.x, 70, 11);
  buildWelcomeArch(-232, 0, 'GARHWA DISTRICT', 'गढ़वा जिला · पलामू प्रमंडल', Math.PI * 0.5, '#14532d', 15.8);

  addNeutralBuilding('garhwa_b1', -276, -18, 14, 11, 8.5, 0xd8c6a6, 'GARHWA MARKET', 'गढ़वा मुख्य बाजार', '#1e3a8a', 0);
  addNeutralBuilding('garhwa_b2', -316, -18, 12, 10, 7.5, 0xc78962, 'AUTO REPAIR', 'वाहन मरम्मत', '#7c2d12', 0);
  addNeutralBuilding('garhwa_b3', -276, 18, 12, 10, 6.8, 0xe2e8f0, 'HARDWARE STORE', 'हार्डवेयर दुकान', '#0f766e', Math.PI);
  addNeutralBuilding('garhwa_b4', -318, 18, 13, 11, 9.2, 0xd8b47c, 'TEA & SNACKS', 'चाय व जलपान', '#78350f', Math.PI);
  addNeutralBuilding('garhwa_b5', -295, -52, 15, 10, 7.0, 0x93c5fd, 'BUS SHELTER', 'गढ़वा बस स्टैंड', '#0c4a6e', 0);

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = 68 + (i % 3) * 14;
    const tx = GARHWA_ZONE.x + Math.cos(a) * r;
    const tz = GARHWA_ZONE.z + Math.sin(a) * r;
    if (tx < -222 && Math.abs(tz) > 12) queueTree(tx, tz, 0.9 + (i % 4) * 0.12, i % 3 === 0);
  }

  // =========================================================================
  // 3. LATEHAR DISTRICT & RANCHI NH-39 EXPANSION MARKER — Ref #6 Map
  // =========================================================================
  addFlatRoad(295, 0, 295, 195, 12);
  addFlatRoad(295, 195, 150, 310, 11);
  addFlatRoad(295, 195, RANCHI_EXPANSION_PIN.x, RANCHI_EXPANSION_PIN.z, 12);
  buildWelcomeArch(295, 128, 'LATEHAR DISTRICT', 'लातेहार जिला · नेतरहाट मार्ग', 0, '#14532d', 15.2);

  addNeutralBuilding('lat_b1', 274, 178, 13, 10, 8.2, 0xe8d7b9, 'LATEHAR BAZAAR', 'लातेहार बाजार', '#1e3a8a', 0);
  addNeutralBuilding('lat_b2', 318, 178, 12, 10, 7.2, 0xd48e66, 'GENERAL STORE', 'किराना व दैनिक सामान', '#14532d', 0);
  addNeutralBuilding('lat_b3', 316, 214, 14, 10, 6.8, 0xe2e8f0, 'HIGHWAY DHABA', 'भोजनालय', '#7c2d12', Math.PI);

  // Ranchi NH-39 Future Expansion Gantry
  buildWelcomeArch(
    RANCHI_EXPANSION_PIN.x,
    RANCHI_EXPANSION_PIN.z,
    'RANCHI · NH-39 (EXPANSION)',
    'राँची मार्ग · आगामी विस्तार क्षेत्र',
    Math.PI * 0.44,
    '#312e81',
    16.5
  );

  // =========================================================================
  // 4. BETLA NATIONAL PARK GATE, FOREST & ANIMATED ELEPHANTS (Refs #5 & #10)
  // =========================================================================
  addFlatRoad(0, 162, 0, 234, 12);
  addFlatRoad(0, 234, 0, 302, 10, true);
  addFlatRoad(0, 302, 118, 310, 10, true);

  // Betla Entrance Portal + Authentic JTDC #Betla Signboard (Ref #5!)
  {
    const gx = BETLA_GATE_ZONE.x;
    const gz = BETLA_GATE_ZONE.z;
    const gg = new THREE.Group();
    gg.position.set(gx, 0, gz);

    // Timber arch frame + green forest railings
    for (const sx of [-7.5, 7.5]) {
      const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 6.2, 1.1)), fortStoneMat);
      col.position.set(sx, 3.1, 0);
      col.castShadow = true;
      gg.add(col);
      physics.addBox(`betla_gate_col_${sx}`, gx + sx, gz, 1.2, 1.2, 6.2);
    }
    const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.6, 0.9, 1.1)), darkWoodMat);
    lintel.position.set(0, 6.2, 0);
    gg.add(lintel);

    // Authentic JTDC #Betla National Park Signboard Texture (Ref #5!)
    const betlaTex = makeCanvasTex(
      1024,
      384,
      (ctx, cw, ch) => {
        ctx.fillStyle = '#4e2715';
        ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#d6b48a';
        ctx.lineWidth = 10;
        ctx.strokeRect(12, 12, cw - 24, ch - 24);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 124px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('#Betla', cw * 0.44, ch * 0.42);
        // White heart motif accent around 'a'
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(cw * 0.65, ch * 0.36, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 46px sans-serif';
        ctx.fillText('NATIONAL PARK', cw * 0.5, ch * 0.72);
        ctx.font = '24px sans-serif';
        ctx.fillStyle = '#fed7aa';
        ctx.fillText('Jharkhand Tourism Development Corporation · पलामू टाइगर रिजर्व', cw * 0.5, ch * 0.88);
      },
      maxAnisotropy,
      disposables
    );
    const mainSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(11.2, 3.3, 0.28)),
      trackMat(new THREE.MeshStandardMaterial({ map: betlaTex, roughness: 0.6 }))
    );
    mainSign.position.set(0, 7.6, 0);
    gg.add(mainSign);

    // Side JTDC timber hanging signboard + Forest Dept green spotted-deer board (Ref #5!)
    const deerTex = makeCanvasTex(
      512,
      384,
      (ctx, cw, ch) => {
        ctx.fillStyle = '#14532d';
        ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = '#dcfce7';
        ctx.font = 'bold 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('वन एवं जलवायु परिवर्तन विभाग, झारखण्ड सरकार', cw * 0.5, 42);
        ctx.fillStyle = '#86efac';
        ctx.fillRect(28, 70, cw - 56, 230);
        // Stylized spotted deer silhouette
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.ellipse(cw * 0.5, 210, 62, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cw * 0.56, 148, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText('बेतला वन्यजीव अभ्यारण्य', cw * 0.5, 344);
      },
      maxAnisotropy,
      disposables
    );
    const deerBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.4, 3.2, 0.22)),
      trackMat(new THREE.MeshStandardMaterial({ map: deerTex, roughness: 0.55 }))
    );
    deerBoard.position.set(-11.2, 3.0, 1.4);
    gg.add(deerBoard);
    for (const px of [-13.3, -9.1]) {
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 4.6, 8)), trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 })));
      p.position.set(px, 2.3, 1.4);
      gg.add(p);
    }

    // Green tubular safety fence extending along park border
    const fenceMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.62 }));
    for (const side of [-1, 1]) {
      const railTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.14, 0.14)), fenceMat);
      railTop.position.set(side * 20, 1.25, 0);
      gg.add(railTop);
      const railBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.14, 0.14)), fenceMat);
      railBot.position.set(side * 20, 0.6, 0);
      gg.add(railBot);
    }

    group.add(gg);

    // Interactive Betla barrier gate
    buildBarrierGate('betla_main', 'Betla National Park Gate', 'बेतला राष्ट्रीय उद्यान द्वार', gx, gz, 13.4, 0);
  }

  // Sandy red-earth wildlife clearing & perimeter red/white wall (Ref #10!)
  const betlaClearing = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(46, 32)), redEarthMat);
  betlaClearing.rotation.x = -Math.PI / 2;
  betlaClearing.position.set(BETLA_ZONE.x, 0.02, BETLA_ZONE.z);
  betlaClearing.receiveShadow = true;
  group.add(betlaClearing);

  // Wildlife Watchtower at (-18, 286)
  {
    const wx = -18;
    const wz = 286;
    const wt = new THREE.Group();
    wt.position.set(wx, 0, wz);
    for (const ox of [-2.2, 2.2]) {
      for (const oz of [-2.2, 2.2]) {
        const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 9.0, 8)), darkWoodMat);
        leg.position.set(ox, 4.5, oz);
        leg.castShadow = true;
        wt.add(leg);
      }
    }
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.0, 0.35, 6.0)), woodMat);
    deck.position.y = 9.0;
    wt.add(deck);
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.8, 2.5, 4)), trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 })));
    roof.rotation.y = Math.PI * 0.25;
    roof.position.y = 12.6;
    wt.add(roof);
    group.add(wt);
    physics.addBox('betla_watchtower', wx, wz, 5.2, 5.2, 12);
  }

  // Dense Betla Sal Forest (solid colliders on interior trunks!)
  for (let i = 0; i < 62; i++) {
    const angle = i * 2.39996;
    const rad = 18 + Math.sqrt(i) * 8.5;
    const tx = BETLA_ZONE.x + Math.cos(angle) * rad;
    const tz = BETLA_ZONE.z + Math.sin(angle) * rad;
    // Keep safari road & gate clear
    if (Math.abs(tx) < 10 && tz < 308) continue;
    if (Math.abs(tz - 306) < 11 && tx > -6 && tx < 102) continue;
    if (Math.hypot(tx + 18, tz - 286) < 9) continue;
    queueTree(tx, tz, 0.95 + (i % 5) * 0.14, rad < 52, `betla_tree_${i}`);
  }

  // 3 SCULPTED ANIMATED ASIATIC ELEPHANTS (Ref #10!)
  const createElephant = (id: string, hx: number, hz: number, patrolRadius: number, scale = 1.0) => {
    const eg = new THREE.Group();
    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6c7178,
        roughness: 0.94,
        metalness: 0.04,
        bumpMap: textures.concreteBump,
        bumpScale: 0.12,
      })
    );
    const tuskMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.35 }));
    const darkEarMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x52565c, roughness: 0.95 }));

    // Barrel body + sloped shoulder hump
    const torso = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.45, 16, 12)), skinMat);
    torso.scale.set(0.95, 1.05, 1.62);
    torso.position.set(0, 2.35, 0);
    torso.castShadow = true;
    eg.add(torso);

    const hump = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.08, 12, 10)), skinMat);
    hump.scale.set(0.98, 1.0, 1.05);
    hump.position.set(0, 2.8, 0.95);
    hump.castShadow = true;
    eg.add(hump);

    // Articulated head
    const head = new THREE.Group();
    head.position.set(0, 2.75, 2.05);
    const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.96, 14, 12)), skinMat);
    skull.scale.set(0.92, 1.12, 0.98);
    skull.castShadow = true;
    head.add(skull);

    // Eyes
    const eyeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 }));
    for (const sx of [-0.52, 0.52]) {
      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 8, 8)), eyeMat);
      eye.position.set(sx, 0.15, 0.72);
      head.add(eye);
    }

    // Broad ears (flapping animation!)
    const ears: THREE.Object3D[] = [];
    for (const sx of [-1, 1]) {
      const earPivot = new THREE.Group();
      earPivot.position.set(sx * 0.78, 0.18, -0.05);
      const ear = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.75, 0.85, 0.14, 12)), darkEarMat);
      ear.rotation.z = Math.PI * 0.5;
      ear.scale.set(1.15, 1, 0.85);
      ear.position.set(sx * 0.36, -0.08, -0.2);
      ear.castShadow = true;
      earPivot.add(ear);
      head.add(earPivot);
      ears.push(earPivot);
    }

    // Long curving white ivory tusks (matching Ref #10!)
    for (const sx of [-1, 1]) {
      const tusk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.11, 1.65, 8)), tuskMat);
      tusk.position.set(sx * 0.42, -0.58, 0.98);
      tusk.rotation.x = Math.PI * 0.42;
      tusk.rotation.z = sx * -0.14;
      tusk.castShadow = true;
      head.add(tusk);
    }

    // Articulated 3-segment trunk
    const trunkSegments: THREE.Object3D[] = [];
    let parentObj: THREE.Object3D = head;
    for (let s = 0; s < 3; s++) {
      const piv = new THREE.Group();
      piv.position.set(0, s === 0 ? -0.35 : -0.78, s === 0 ? 0.78 : 0.08);
      const seg = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.28 - s * 0.05, 0.23 - s * 0.05, 0.88, 10)),
        skinMat
      );
      seg.position.y = -0.4;
      seg.castShadow = true;
      piv.add(seg);
      parentObj.add(piv);
      trunkSegments.push(piv);
      parentObj = piv;
    }
    eg.add(head);

    // 4 columnar legs
    const legCoords: [number, number][] = [
      [-0.68, 1.15],
      [0.68, 1.15],
      [-0.68, -1.1],
      [0.68, -1.1],
    ];
    const legs: THREE.Object3D[] = [];
    for (const [lx, lz] of legCoords) {
      const lp = new THREE.Group();
      lp.position.set(lx, 1.75, lz);
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.34, 1.78, 10)), skinMat);
      leg.position.y = -0.88;
      leg.castShadow = true;
      lp.add(leg);
      eg.add(lp);
      legs.push(lp);
    }

    // Tail
    const tail = new THREE.Group();
    tail.position.set(0, 2.2, -2.28);
    const tMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.05, 1.25, 6)), skinMat);
    tMesh.position.y = -0.6;
    tail.add(tMesh);
    eg.add(tail);

    eg.scale.setScalar(scale);
    const hy = physics.groundHeightAt(hx, hz);
    eg.position.set(hx, hy, hz);
    group.add(eg);

    const colId = `elephant_${id}`;
    physics.addBox(colId, hx, hz, 2.6 * scale, 3.6 * scale, 3.8 * scale);

    elephants.push({
      id,
      group: eg,
      legs,
      ears,
      trunkSegments,
      tail,
      head,
      x: hx,
      z: hz,
      yaw: Math.random() * Math.PI * 2,
      homeX: hx,
      homeZ: hz,
      patrolRadius,
      targetX: hx + 6,
      targetZ: hz + 4,
      walkPhase: Math.random() * 6,
      idleTimer: Math.random() * 3,
      speed: 1.5 + Math.random() * 0.5,
      colliderId: colId,
    });
  };

  createElephant('tusker_1', 28, 290, 14, 1.08);
  createElephant('female_2', -10, 322, 12, 0.94);
  createElephant('tusker_3', 54, 276, 13, 1.02);

  // =========================================================================
  // 5. PALAMU FORT — CHERO HERITAGE (Ref #2: pointed Mughal arch, niches, battlements!)
  // =========================================================================
  {
    const fx = PALAMU_FORT_ZONE.x;
    const fz = PALAMU_FORT_ZONE.z;
    const fg = new THREE.Group();
    fg.position.set(fx, 0, fz);

    // Courtyard weathered stone floor
    const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(62, 0.2, 58)), fortDarkMat);
    court.position.y = 0.08;
    court.receiveShadow = true;
    fg.add(court);

    // Perimeter weathered stone curtain walls (open west entrance at PALAMU_FORT_GATE_ZONE = 118, 310)
    const wallH = 9.5;
    // North wall
    const wN = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(64, wallH, 3.2)), fortStoneMat);
    wN.position.set(0, wallH * 0.5, -30);
    wN.castShadow = true;
    wN.receiveShadow = true;
    fg.add(wN);
    physics.addBox('fort_wall_n', fx, fz - 30, 64, 3.2, wallH);

    // South wall (small opening toward Netarhat ghat road)
    const wSL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, wallH, 3.2)), fortStoneMat);
    wSL.position.set(-20, wallH * 0.5, 30);
    wSL.castShadow = true;
    fg.add(wSL);
    physics.addBox('fort_wall_sl', fx - 20, fz + 30, 24, 3.2, wallH);
    const wSR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, wallH, 3.2)), fortStoneMat);
    wSR.position.set(20, wallH * 0.5, 30);
    wSR.castShadow = true;
    fg.add(wSR);
    physics.addBox('fort_wall_sr', fx + 20, fz + 30, 24, 3.2, wallH);

    // East wall
    const wE = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, wallH, 62)), fortStoneMat);
    wE.position.set(31, wallH * 0.5, 0);
    wE.castShadow = true;
    fg.add(wE);
    physics.addBox('fort_wall_e', fx + 31, fz, 3.2, 62, wallH);

    // West wall segments flanking grand gate
    for (const sz of [-18.5, 18.5]) {
      const wW = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, wallH, 23)), fortStoneMat);
      wW.position.set(-31, wallH * 0.5, sz);
      wW.castShadow = true;
      fg.add(wW);
      physics.addBox(`fort_wall_w_${sz}`, fx - 31, fz + sz, 3.2, 23, wallH);
    }

    // 4 Corner Cylindrical Bastions
    for (const bx of [-31, 31]) {
      for (const bz of [-30, 30]) {
        const bastion = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(5.6, 6.2, 12.2, 14)), fortStoneMat);
        bastion.position.set(bx, 6.1, bz);
        bastion.castShadow = true;
        fg.add(bastion);
      }
    }

    // Grand Chero-Mughal Entrance Gateway Tower (Ref #2!) centered at local (-32, 0, 0) = world (118, 310)
    const gateTower = new THREE.Group();
    gateTower.position.set(-32, 0, 0);

    // Left & Right tall fortified rectangular piers
    for (const pz of [-5.8, 5.8]) {
      const pier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.8, 17.5, 4.4)), fortStoneMat);
      pier.position.set(0, 8.75, pz);
      pier.castShadow = true;
      pier.receiveShadow = true;
      gateTower.add(pier);

      // Decorative recessed niches along piers (Ref #2!)
      for (let row = 0; row < 4; row++) {
        const niche = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 1.5, 1.15)), fortDarkMat);
        niche.position.set(-2.9, 3.2 + row * 2.9, pz);
        gateTower.add(niche);
      }
    }
    // Corner slender turrets flanking top of gateway (Ref #2!)
    for (const pz of [-7.2, 7.2]) {
      const turret = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.65, 0.8, 19.6, 10)), fortStoneMat);
      turret.position.set(-2.3, 9.8, pz);
      gateTower.add(turret);
    }

    // Upper bridge lintel over pointed archway
    const spandrel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.8, 6.8, 10.6)), fortStoneMat);
    spandrel.position.set(0, 14.1, 0);
    spandrel.castShadow = true;
    gateTower.add(spandrel);

    // Blue-ochre tile trim framing the pointed arch (Ref #2!)
    const trimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6078, roughness: 0.72 }));
    const archTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.85, 0.28, 6, 18, Math.PI)), trimMat);
    archTrim.rotation.y = Math.PI * 0.5;
    archTrim.position.set(-2.95, 7.8, 0);
    gateTower.add(archTrim);

    // 3 upper recessed window niches above arch (Ref #2!)
    for (const wz of [-3.4, 0, 3.4]) {
      const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.6, 2.2, 1.4)), darkRockMat);
      win.position.set(-2.85, 14.2, wz);
      gateTower.add(win);
    }

    // Rounded scalloped merlon battlements along roof crest (Ref #2!)
    for (let mz = -7.2; mz <= 7.2; mz += 1.8) {
      const merlon = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.65, 0.65, 1.5, 8)), fortStoneMat);
      merlon.position.set(-2.4, 18.2, mz);
      gateTower.add(merlon);
    }

    // Creeping green vines down the weathered stone wall (Ref #2!)
    for (let vi = 0; vi < 6; vi++) {
      const vine = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(1.1 + (vi % 2) * 0.35, 0)), vineMat);
      vine.position.set(-2.95, 10.5 - vi * 1.4, 7.5 + (vi % 2) * 0.6);
      gateTower.add(vine);
    }

    // Interactive heavy double wooden fort doors
    const leftDoorPiv = new THREE.Group();
    leftDoorPiv.position.set(-0.2, 0, -3.55);
    const doorL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 7.4, 3.5)), darkWoodMat);
    doorL.position.set(0, 3.7, 1.75);
    doorL.castShadow = true;
    leftDoorPiv.add(doorL);
    gateTower.add(leftDoorPiv);

    const rightDoorPiv = new THREE.Group();
    rightDoorPiv.position.set(-0.2, 0, 3.55);
    const doorR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 7.4, 3.5)), darkWoodMat);
    doorR.position.set(0, 3.7, -1.75);
    doorR.castShadow = true;
    rightDoorPiv.add(doorR);
    gateTower.add(rightDoorPiv);

    fg.add(gateTower);
    physics.addBox('fort_gate_door', PALAMU_FORT_GATE_ZONE.x, PALAMU_FORT_GATE_ZONE.z, 1.6, 7.2, 7.4);
    gates.push({
      id: 'palamu_fort_gate',
      name: 'Palamu Fort Main Gate',
      hindiName: 'पलामू किला मुख्य द्वार',
      x: PALAMU_FORT_GATE_ZONE.x,
      z: PALAMU_FORT_GATE_ZONE.z,
      colliderId: 'fort_gate_door',
      pivotLeft: leftDoorPiv,
      pivotRight: rightDoorPiv,
      open: false,
      angle: 0,
      targetAngle: 0,
      kind: 'swing_double',
    });

    // Courtyard ruins: pillared pavilion arches & heritage stone plaque
    for (let pi = -2; pi <= 2; pi++) {
      for (const rz of [-12, 12]) {
        const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 6.2 - Math.abs(pi) * 0.4, 1.1)), fortStoneMat);
        pillar.position.set(8 + pi * 5.2, 3.0, rz);
        pillar.castShadow = true;
        fg.add(pillar);
        physics.addBox(`fort_pillar_${pi}_${rz}`, fx + 8 + pi * 5.2, fz + rz, 1.2, 1.2, 6);
      }
    }
    const ruinBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22, 1.1, 1.4)), fortStoneMat);
    ruinBeam.position.set(8, 6.2, -12);
    fg.add(ruinBeam);

    const fortSignTex = createSignboardTexture('PALAMU FORT', 'पलामू किला · चेरो वंश ऐतिहासिक धरोहर', '#451a03', '#fef3c7', '#d97706', maxAnisotropy);
    disposables.push(fortSignTex);
    const fortSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 2.1, 5.4)),
      trackMat(new THREE.MeshStandardMaterial({ map: fortSignTex, roughness: 0.5 }))
    );
    fortSign.position.set(-35.2, 3.1, 10.2);
    fg.add(fortSign);

    group.add(fg);

    // Peepal/Sal trees framing ancient fort ruins
    queueTree(fx - 20, fz - 18, 1.18, true, 'fort_t1');
    queueTree(fx + 20, fz + 18, 1.12, true, 'fort_t2');
    queueTree(fx - 40, fz - 16, 1.05, true, 'fort_t3');
    queueTree(fx - 40, fz + 18, 1.08, true, 'fort_t4');
  }

  // =========================================================================
  // 6. NETARHAT ELEVATED PLATEAU TERRAIN MESH (Matches physics.groundHeightAt!)
  // =========================================================================
  {
    const xMin = 72;
    const xMax = 328;
    const zMin = 345;
    const zMax = 570;
    const geo = trackGeo(new THREE.PlaneGeometry(xMax - xMin, zMax - zMin, 48, 44));
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cx = (xMin + xMax) * 0.5;
    const cz = (zMin + zMax) * 0.5;
    const lowGreen = new THREE.Color(0x4b7034);
    const highGreen = new THREE.Color(0x5d823b);
    const rockTint = new THREE.Color(0x6b5342);
    const tmpC = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const wx = cx + pos.getX(i);
      const wz = cz + pos.getZ(i);
      const h = physics.groundHeightAt(wx, wz);
      pos.setY(i, h);
      const dhx = physics.groundHeightAt(wx + 2, wz) - h;
      const dhz = physics.groundHeightAt(wx, wz + 2) - h;
      const slope = Math.hypot(dhx, dhz) * 0.5;
      tmpC.copy(lowGreen).lerp(highGreen, Math.min(1, h / 24));
      if (slope > 0.25) tmpC.lerp(rockTint, Math.min(0.85, (slope - 0.25) * 2.2));
      colors[i * 3] = tmpC.r;
      colors[i * 3 + 1] = tmpC.g;
      colors[i * 3 + 2] = tmpC.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const terrainMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.grassMap,
        vertexColors: true,
        roughness: 0.96,
      })
    );
    const terrainMesh = new THREE.Mesh(geo, terrainMat);
    terrainMesh.position.set(cx, -0.02, cz);
    terrainMesh.receiveShadow = true;
    group.add(terrainMesh);
  }

  // Winding Ghat Road climbing from Palamu Fort -> Netarhat Forest Gateway -> Plateau -> Destinations
  addHillRoad([
    [150, 342],
    [150, 365],
    [190, 412],
    [190, 470],
  ]);
  addHillRoad([
    [190, 470],
    [156, 480],
    [NETARHAT_WATERFALL_ZONE.x, NETARHAT_WATERFALL_ZONE.z],
  ], 7.5, true);
  addHillRoad([
    [190, 470],
    [NETARHAT_VIEWPOINT_ZONE.x, NETARHAT_VIEWPOINT_ZONE.z],
  ], 7.5);
  addHillRoad([
    [190, 470],
    [228, 456],
    [NETARHAT_TEMPLE_ZONE.x, NETARHAT_TEMPLE_ZONE.z + 18],
  ], 7.5);

  // =========================================================================
  // 7. NETARHAT FOREST GATEWAY (Ref #8: Terracotta Triple Columns & Folk Relief Arch!)
  // =========================================================================
  {
    const nx = NETARHAT_GATE_ZONE.x;
    const nz = NETARHAT_GATE_ZONE.z;
    const ny = physics.groundHeightAt(nx, nz);
    const ng = new THREE.Group();
    ng.position.set(nx, ny, nz);

    const terracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb95335, roughness: 0.8 }));
    const gateYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdfb13b, roughness: 0.72 }));
    const gateCreamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeed9b0, roughness: 0.78 }));

    // Twin flared triple-column towers (Ref #8!) with deep slope-anchored plinths
    for (const side of [-1, 1]) {
      const tx = side * 8.2;
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 3.6, 3.6)), fortStoneMat);
      plinth.position.set(tx, -0.9, 0);
      plinth.receiveShadow = true;
      ng.add(plinth);
      const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 1.4, 3.2)), terracottaMat);
      base.position.set(tx, 0.7, 0);
      base.castShadow = true;
      ng.add(base);

      // 3 clustered vertical terracotta columns per tower
      for (const ox of [-1.05, 0, 1.05]) {
        const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 7.6, 10)), terracottaMat);
        col.position.set(tx + ox, 5.2, 0);
        col.castShadow = true;
        ng.add(col);
      }

      // Square capital block with yellow-cream decorative relief trim
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 2.5, 3.4)), terracottaMat);
      cap.position.set(tx, 10.1, 0);
      cap.castShadow = true;
      ng.add(cap);
      const capTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.3, 0.45, 3.7)), gateYellowMat);
      capTrim.position.set(tx, 11.4, 0);
      ng.add(capTrim);
      const capPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 1.4, 3.55)), gateCreamMat);
      capPanel.position.set(tx, 10.1, 0);
      ng.add(capPanel);

      physics.addBox(`netarhat_gate_col_${side}`, nx + tx, nz, 4.0, 3.4, 12);
    }

    // Sweeping sculpted frieze lintel with tribal folk artwork (Ref #8!)
    const friezeTex = makeCanvasTex(
      1024,
      256,
      (ctx, cw, ch) => {
        ctx.fillStyle = '#c46c43';
        ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#e5bd4b';
        ctx.lineWidth = 14;
        ctx.strokeRect(7, 7, cw - 14, ch - 14);
        // Inner carved ochre band
        ctx.fillStyle = '#d38a57';
        ctx.fillRect(28, 28, cw - 56, ch - 92);
        // Tribal sun motif in center
        ctx.beginPath();
        ctx.arc(cw * 0.5, 92, 34, 0, Math.PI * 2);
        ctx.fillStyle = '#fde68a';
        ctx.fill();
        // Stylized elephant silhouettes flanking sun
        for (const ex of [cw * 0.34, cw * 0.66]) {
          ctx.fillStyle = '#7c2d12';
          ctx.beginPath();
          ctx.ellipse(ex, 102, 42, 24, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Hindi welcome inscription along arch lower curve
        ctx.fillStyle = '#fef3c7';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 48px sans-serif';
        ctx.fillText('नेतरहाट में आपका स्वागत है', cw * 0.5, ch - 46);
      },
      maxAnisotropy,
      disposables
    );
    const lintel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(15.6, 3.2, 2.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: friezeTex, roughness: 0.72 }))
    );
    lintel.position.set(0, 9.7, 0);
    lintel.castShadow = true;
    ng.add(lintel);

    // Arched soffit beams underneath lintel
    for (const side of [-1, 1]) {
      const haunch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 1.0, 2.0)), terracottaMat);
      haunch.position.set(side * 4.5, 7.6, 0);
      haunch.rotation.z = side * 0.36;
      ng.add(haunch);
    }

    // Blue welcome roadside signboard (Ref #8: स्वागतम् - ये वादियाँ आपका स्वागत करती हैं)
    // Placed clearly off the road shoulder and flush to the local terrain height
    const blueSignX = 11.4;
    const blueSignZ = -4.5;
    const blueBaseY = physics.groundHeightAt(nx + blueSignX, nz + blueSignZ) - ny;
    const blueSignTex = createSignboardTexture('स्वागतम्', 'ये वादियाँ आपका स्वागत करती हैं', '#1d4ed8', '#ffffff', '#facc15', maxAnisotropy);
    disposables.push(blueSignTex);
    const blueSign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.8, 2.0, 0.14)),
      trackMat(new THREE.MeshStandardMaterial({ map: blueSignTex, roughness: 0.45 }))
    );
    blueSign.position.set(blueSignX, blueBaseY + 2.9, blueSignZ);
    blueSign.castShadow = true;
    ng.add(blueSign);
    const bluePlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.5, 0.9)), concreteMat);
    bluePlinth.position.set(blueSignX, blueBaseY + 0.15, blueSignZ);
    ng.add(bluePlinth);
    const bluePost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.1, 3.3, 6)), darkMetalMat);
    bluePost.position.set(blueSignX, blueBaseY + 1.55, blueSignZ);
    ng.add(bluePost);

    group.add(ng);

    // Interactive barrier gate directly beneath the Netarhat Forest Gateway
    buildBarrierGate('netarhat_forest_gate', 'Netarhat Forest Gate', 'नेतरहाट प्रवेश द्वार', nx, nz + 1.8, 12.2, 0);
  }

  // Dense Netarhat Hilltop Forest (grounded via physics.groundHeightAt)
  for (let i = 0; i < 68; i++) {
    const a = i * 2.39996;
    const rad = 18 + Math.sqrt(i) * 8.2;
    const tx = NETARHAT_ZONE.x + Math.cos(a) * rad;
    const tz = NETARHAT_ZONE.z + Math.sin(a) * rad;
    // Keep gate approach, viewpoint, resort, temple & waterfall clearing open
    if (Math.abs(tx - 190) < 12 && tz < 476) continue;
    if (Math.hypot(tx - NETARHAT_TEMPLE_ZONE.x, tz - NETARHAT_TEMPLE_ZONE.z) < 22) continue;
    if (Math.hypot(tx - NETARHAT_WATERFALL_ZONE.x, tz - NETARHAT_WATERFALL_ZONE.z) < 20) continue;
    if (Math.hypot(tx - NETARHAT_VIEWPOINT_ZONE.x, tz - NETARHAT_VIEWPOINT_ZONE.z) < 14) continue;
    if (Math.hypot(tx - 208, tz - 454) < 15) continue; // Resort cottages clearing
    queueTree(tx, tz, 0.9 + (i % 4) * 0.16, rad < 42 && i % 2 === 0, `nh_tree_${i}`);
  }

  // =========================================================================
  // 8. NETARHAT HILLSIDE RESORT & ECO-COTTAGES (Ref #4: Teal canopy, cream cottages, peach lodge)
  // =========================================================================
  {
    const rx = 208;
    const rz = 452;
    const ry = physics.groundHeightAt(rx, rz);
    const rg = new THREE.Group();
    rg.position.set(rx, ry, rz);

    // Peach 3-story hillside guest lodge
    const lodgeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdfb99b, roughness: 0.86 }));
    const lodge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 8.8, 9)), lodgeMat);
    lodge.position.set(0, 4.4, -8);
    lodge.castShadow = true;
    rg.add(lodge);
    physics.addBox('netarhat_lodge', rx, rz - 8, 16, 9, 9);

    // Teal-green canopy courtyard deck with row of white gabled eco-cottages (Ref #4!)
    const tealCanopyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5a4, roughness: 0.65, side: THREE.DoubleSide }));
    const canopy = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(18, 10)), tealCanopyMat);
    canopy.rotation.x = -Math.PI / 2;
    canopy.position.set(0, 0.35, 3);
    rg.add(canopy);

    for (let ci = -1; ci <= 1; ci++) {
      const cottage = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(4.2, 3.0, 4.0)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.82 }))
      );
      cottage.position.set(ci * 5.2, 1.5, 6.2);
      cottage.castShadow = true;
      rg.add(cottage);
      const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.2, 1.8, 4)), terracottaMatOrRed());
      roof.rotation.y = Math.PI * 0.25;
      roof.position.set(ci * 5.2, 3.9, 6.2);
      rg.add(roof);
    }
    group.add(rg);
  }

  function terracottaMatOrRed() {
    return trackMat(new THREE.MeshStandardMaterial({ color: 0xb94d32, roughness: 0.84 }));
  }

  // =========================================================================
  // 9. NETARHAT SUNSET VIEWPOINT DECK
  // =========================================================================
  {
    const vx = NETARHAT_VIEWPOINT_ZONE.x;
    const vz = NETARHAT_VIEWPOINT_ZONE.z;
    const vy = physics.groundHeightAt(vx, vz);
    const vg = new THREE.Group();
    vg.position.set(vx, vy, vz);

    const deck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(8.5, 9.2, 1.2, 16)), concreteMat);
    deck.position.y = 0.2;
    deck.receiveShadow = true;
    vg.add(deck);

    // Gazebo canopy
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 3.8, 8)), woodMat);
      p.position.set(Math.cos(a) * 4.5, 2.5, Math.sin(a) * 4.5);
      vg.add(p);
    }
    const gRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(5.8, 2.4, 6)), templeRedMat);
    gRoof.position.y = 5.4;
    gRoof.castShadow = true;
    vg.add(gRoof);

    // Perimeter railing
    const rail = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(8.2, 0.12, 6, 24)), darkMetalMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 1.65;
    vg.add(rail);

    const vpSignTex = createSignboardTexture('SUNSET VIEWPOINT', 'नेतरहाट सनसेट पॉइंट', '#78350f', '#fef08a', '#f59e0b', maxAnisotropy);
    disposables.push(vpSignTex);
    const vpSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 1.4, 0.18)), trackMat(new THREE.MeshStandardMaterial({ map: vpSignTex, roughness: 0.45 })));
    vpSign.position.set(0, 2.2, -7.8);
    vg.add(vpSign);

    group.add(vg);
  }

  // =========================================================================
  // 10. UPPER GHAGHRI WATERFALL (Refs #1 & #11: Tiered Rocks, Emerald Pool, Wooden Bridge!)
  // =========================================================================
  {
    const wx = NETARHAT_WATERFALL_ZONE.x;
    const wz = NETARHAT_WATERFALL_ZONE.z;
    const wy = physics.groundHeightAt(wx, wz);
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);

    // Stratified dark reddish-brown rocky cliff face (Ref #1!)
    const mainCliff = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(32, 26, 12)), darkRockMat);
    mainCliff.position.set(0, 12.5, -15);
    mainCliff.castShadow = true;
    wg.add(mainCliff);
    physics.addBox('netarhat_wf_cliff', wx, wz - 15, 32, 12, 26);

    // Layered cascading boulder ledges
    for (let i = 0; i < 8; i++) {
      const boulder = new THREE.Mesh(
        trackGeo(new THREE.DodecahedronGeometry(3.6 + (i % 3) * 1.4, 0)),
        i % 2 === 0 ? rockMat : darkRockMat
      );
      boulder.position.set(-14 + i * 4, 2.0 + (i % 3) * 3.8, -8 + (i % 2) * 3);
      boulder.scale.set(1.2, 0.9, 1.0);
      wg.add(boulder);
    }

    // Multiple animated foaming white water sheets (Ref #1!)
    for (const [sx, sw, sh, sz] of [
      [0, 10.5, 24, -8.5],
      [-5.5, 4.2, 18, -7.2],
      [6.0, 4.8, 16, -7.0],
    ] as [number, number, number, number][]) {
      const wfTex = textures.waterMap.clone();
      wfTex.needsUpdate = true;
      wfTex.wrapS = THREE.RepeatWrapping;
      wfTex.wrapT = THREE.RepeatWrapping;
      wfTex.repeat.set(1.8, 3.2);
      disposables.push(wfTex);

      const wfMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: wfTex,
          color: 0xe6f7ff,
          emissive: 0x3b82a0,
          emissiveIntensity: 0.35,
          transparent: true,
          opacity: 0.86,
          roughness: 0.16,
          side: THREE.DoubleSide,
        })
      );
      waterfallSheets.push(wfMat);
      const sheet = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(sw, sh)), wfMat);
      sheet.position.set(sx, sh * 0.5, sz);
      sheet.rotation.x = 0.24;
      wg.add(sheet);
    }

    // Emerald-green rocky plunge pool (Ref #11!)
    const pool = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(15.5, 28)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x2b7a6b, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.88 }))
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.25, 2);
    wg.add(pool);

    // Iconic brown wooden footbridge spanning the lower cascade (Ref #11!)
    const bridgeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 0.45, 2.8)), woodMat);
    bridgeDeck.position.set(0, 2.6, 5.5);
    bridgeDeck.castShadow = true;
    wg.add(bridgeDeck);
    for (const rz of [-1.2, 1.2]) {
      const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 0.16, 0.16)), darkWoodMat);
      topRail.position.set(0, 3.85, 5.5 + rz);
      wg.add(topRail);
      for (let bx = -12; bx <= 12; bx += 4) {
        const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 1.35, 0.18)), darkWoodMat);
        post.position.set(bx, 3.25, 5.5 + rz);
        wg.add(post);
      }
    }

    // Foreground rocks + safety chain posts (Ref #11!)
    for (const px of [-6, 0, 6]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 1.7, 6)), darkMetalMat);
      post.position.set(px, 0.85, 16.5);
      wg.add(post);
    }

    // Rising mist puffs
    const mistGroup = new THREE.Group();
    const mistMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.28, depthWrite: false }));
    for (let m = 0; m < 10; m++) {
      const puff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.2 + (m % 3) * 0.8, 8, 8)), mistMat);
      puff.position.set((m - 4.5) * 1.6, 1.2 + (m % 4) * 0.9, -2.5 + (m % 3) * 1.6);
      mistGroup.add(puff);
    }
    wg.add(mistGroup);
    mistGroups.push(mistGroup);

    group.add(wg);
  }

  // =========================================================================
  // 11. ELEVATED NETARHAT HILLTOP TEMPLE COMPLEX (24m Knoll — Great for Drone View!)
  // =========================================================================
  {
    const tx = NETARHAT_TEMPLE_ZONE.x;
    const tz = NETARHAT_TEMPLE_ZONE.z;
    const ty = physics.groundHeightAt(tx, tz);
    const tg = new THREE.Group();
    tg.position.set(tx, ty, tz);

    // Stepped stone terrace platform
    const plat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28, 1.2, 26)), templeStoneMat);
    plat.position.y = 0.2;
    plat.receiveShadow = true;
    tg.add(plat);

    // Garbhagriha sanctum
    const sanctum = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10, 7.2, 10)), templeStoneMat);
    sanctum.position.set(0, 4.4, -3);
    sanctum.castShadow = true;
    tg.add(sanctum);
    physics.addBox('netarhat_temple_main', tx, tz - 3, 10.2, 10.2, 8);

    // Tiered Shikhara spire + golden kalash + fluttering saffron flag
    for (let s = 0; s < 5; s++) {
      const w = 9.4 - s * 1.55;
      const tier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 2.0, w)), s % 2 === 0 ? templeSaffronMat : templeStoneMat);
      tier.position.set(0, 8.9 + s * 1.9, -3);
      tier.castShadow = true;
      tg.add(tier);
    }
    const kalash = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.9, 12, 12)), goldMat);
    kalash.position.set(0, 18.6, -3);
    tg.add(kalash);
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 6)), steelMat);
    pole.position.set(0, 21.0, -3);
    tg.add(pole);
    const flag = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.6, 1.3)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xff6b00, side: THREE.DoubleSide, roughness: 0.5 }))
    );
    flag.position.set(1.3, 22.3, -3);
    tg.add(flag);
    templeFlags.push(flag);

    // Pillared Mandapa hall
    const mandapaRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12, 1.1, 9)), templeRedMat);
    mandapaRoof.position.set(0, 6.2, 5.5);
    tg.add(mandapaRoof);
    for (const px of [-4.8, 0, 4.8]) {
      for (const pz of [2.5, 8.5]) {
        if (px === 0) continue;
        const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.52, 5.4, 8)), templeStoneMat);
        p.position.set(px, 3.2, pz);
        tg.add(p);
      }
    }

    // Perimeter boundary wall (open south entrance at z + 13)
    const wallMat = templeStoneMat;
    const addTW = (cx: number, cz: number, w: number, d: number, id: string) => {
      const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 2.4, d)), wallMat);
      mesh.position.set(cx, 1.8, cz);
      mesh.castShadow = true;
      tg.add(mesh);
      physics.addBox(id, tx + cx, tz + cz, w, d, 2.8);
    };
    addTW(0, -13, 28, 1.0, 'nt_wall_n');
    addTW(-14, 0, 1.0, 27, 'nt_wall_w');
    addTW(14, 0, 1.0, 27, 'nt_wall_e');
    addTW(-8.5, 13, 11, 1.0, 'nt_wall_sl');
    addTW(8.5, 13, 11, 1.0, 'nt_wall_sr');

    // Interactive double temple entrance gate
    const tDoorL = new THREE.Group();
    tDoorL.position.set(-2.9, 0.8, 13);
    const tLeafL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 2.8, 0.28)), woodMat);
    tLeafL.position.set(1.4, 1.4, 0);
    tDoorL.add(tLeafL);
    tg.add(tDoorL);

    const tDoorR = new THREE.Group();
    tDoorR.position.set(2.9, 0.8, 13);
    const tLeafR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 2.8, 0.28)), woodMat);
    tLeafR.position.set(-1.4, 1.4, 0);
    tDoorR.add(tLeafR);
    tg.add(tDoorR);

    physics.addBox('netarhat_temple_gate_col', tx, tz + 13, 5.8, 1.0, 3.2);
    gates.push({
      id: 'netarhat_temple_gate',
      name: 'Hilltop Temple Gate',
      hindiName: 'पहाड़ी मंदिर प्रवेश द्वार',
      x: tx,
      z: tz + 13,
      colliderId: 'netarhat_temple_gate_col',
      pivotLeft: tDoorL,
      pivotRight: tDoorR,
      open: false,
      angle: 0,
      targetAngle: 0,
      kind: 'swing_double',
    });

    const tSignTex = createSignboardTexture('HILLTOP TEMPLE', 'नेतरहाट पहाड़ी मंदिर', '#7c2d12', '#fef08a', '#f59e0b', maxAnisotropy);
    disposables.push(tSignTex);
    const tSign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 1.5, 0.2)), trackMat(new THREE.MeshStandardMaterial({ map: tSignTex, roughness: 0.45 })));
    tSign.position.set(0, 4.4, 13.0);
    tg.add(tSign);

    group.add(tg);
  }

  // =========================================================================
  // 12. FLUSH ALL INSTANCED SAL FORESTS (Single High-Performance Draw Pair!)
  // =========================================================================
  if (trunkMatrices.length > 0) {
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.48, 6.4, 7));
    const trunkInst = new THREE.InstancedMesh(trunkGeo, treeTrunkMat, trunkMatrices.length);
    trunkInst.castShadow = true;
    trunkInst.receiveShadow = true;
    for (let i = 0; i < trunkMatrices.length; i++) trunkInst.setMatrixAt(i, trunkMatrices[i]);
    trunkInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    group.add(trunkInst);
  }

  if (crownMatrices.length > 0) {
    const crownGeo = trackGeo(new THREE.PlaneGeometry(6.8, 5.8));
    const crownInst = new THREE.InstancedMesh(crownGeo, leafMat, crownMatrices.length);
    crownInst.castShadow = true;
    crownInst.receiveShadow = true;
    for (let i = 0; i < crownMatrices.length; i++) crownInst.setMatrixAt(i, crownMatrices[i]);
    crownInst.instanceMatrix.needsUpdate = true;
    crownInst.computeBoundingSphere();
    group.add(crownInst);
  }

  return {
    group,
    gates,
    elephants,
    waterfallSheets,
    mistGroups,
    templeFlags,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
