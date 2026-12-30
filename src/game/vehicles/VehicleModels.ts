import * as THREE from 'three';
import type { VehicleCustomConfig, VehicleType } from '../GameState';
import { VEHICLE_CATALOG } from './VehicleCatalog';

export interface VehicleRig {
  group: THREE.Group;
  chassisGroup: THREE.Group;
  wheels: THREE.Object3D[];
  frontWheelPivots: THREE.Object3D[];
  steeringWheel: THREE.Object3D | null;
  pedalBrake: THREE.Object3D | null;
  pedalGas: THREE.Object3D | null;
  gearStick: THREE.Object3D | null;
  spoilerGroup: THREE.Group | null;
  decalMesh: THREE.Mesh | null;
  bodyMat: THREE.MeshPhysicalMaterial;
  rimMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  seatMat: THREE.MeshStandardMaterial;
  interiorMat: THREE.MeshStandardMaterial;
  headlightMat: THREE.MeshStandardMaterial;
  taillightMat: THREE.MeshStandardMaterial;
  blinkLeftMat: THREE.MeshStandardMaterial;
  blinkRightMat: THREE.MeshStandardMaterial;
  reverseLightMat: THREE.MeshStandardMaterial;
  cabinLightMat: THREE.MeshStandardMaterial;
  doorLeftPivot: THREE.Group | null;
  doorRightPivot: THREE.Group | null;
  cockpitOffset: THREE.Vector3;
  radius: number;
  isCar: boolean;
  isTruck: boolean;
  setPaintColor: (hex: number) => void;
  setDirtLevel: (cleanliness0to100: number) => void;
  setDoorsOpen: (open: boolean) => void;
  setCabinLight: (on: boolean) => void;
  setReverseLight: (on: boolean) => void;
  applyCustom: (custom: Partial<VehicleCustomConfig>) => void;
  dispose: () => void;
}

function createPlateTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(6, 6, 28, c.height - 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('IND', 20, 46);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, 12).toUpperCase(), 142, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDashboardTexture(isTruck: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0f141c';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(isTruck ? 110 : 140, 70, 40, Math.PI * 0.75, Math.PI * 2.25);
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KM/H', isTruck ? 110 : 140, 88);

  ctx.strokeStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(isTruck ? 210 : 256, 70, 40, Math.PI * 0.75, Math.PI * 2.25);
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(isTruck ? 'AIR' : 'RPM', isTruck ? 210 : 256, 88);

  if (isTruck) {
    ctx.strokeStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(305, 70, 32, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.fillText('TEMP', 305, 86);
  }

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(352, 26, 140, 76);
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 2;
  ctx.strokeRect(352, 26, 140, 76);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('DTO VIBES NAV', 422, 56);
  ctx.fillStyle = '#22c55e';
  ctx.font = '11px monospace';
  ctx.fillText('MEDININAGAR · GPS', 422, 78);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTruckArtworkTexture(title: string, bg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, c.width, 16);
  ctx.fillRect(0, c.height - 16, c.width, 16);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(10, 22, c.width - 20, 6);
  ctx.fillRect(10, c.height - 28, c.width - 20, 6);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width * 0.5, c.height * 0.48);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('ALL INDIA PERMIT · JH-03 PALAMU', c.width * 0.5, c.height * 0.72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: beveled extruded rounded box for organic hoods, roofs, seats, fenders & canopies
function createRoundedPanel(w: number, h: number, d: number, r = 0.08): THREE.ExtrudeGeometry {
  const hw = w * 0.5 - r;
  const hh = h * 0.5 - r;
  const s = new THREE.Shape();
  s.moveTo(-hw, -h * 0.5);
  s.lineTo(hw, -h * 0.5);
  s.quadraticCurveTo(w * 0.5, -h * 0.5, w * 0.5, -hh);
  s.lineTo(w * 0.5, hh);
  s.quadraticCurveTo(w * 0.5, h * 0.5, hw, h * 0.5);
  s.lineTo(-hw, h * 0.5);
  s.quadraticCurveTo(-w * 0.5, h * 0.5, -w * 0.5, hh);
  s.lineTo(-w * 0.5, -hh);
  s.quadraticCurveTo(-w * 0.5, -h * 0.5, -hw, -h * 0.5);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.02, d - r * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: Math.min(r * 0.7, 0.09),
    bevelThickness: Math.min(r, 0.1),
  });
  geo.center();
  return geo;
}

// Helper: contoured side-fender extrusion (replaces sharp box hood/trunk/cab sides!)
function createCarBodyProfile(
  len: number,
  bodyH: number,
  hoodLen: number,
  trunkLen: number,
  width: number,
  isSuv: boolean,
  isSuper: boolean
): THREE.ExtrudeGeometry {
  const hl = len * 0.5;
  const s = new THREE.Shape();
  // Drawn in (z, y) side profile, then rotated Y so extrusion runs along X
  s.moveTo(-hl + 0.15, 0);
  s.lineTo(hl - 0.18, 0);
  // Front bumper nose curve
  s.quadraticCurveTo(hl + 0.05, bodyH * 0.08, hl, bodyH * 0.52);
  // Sloped aerodynamic hood
  const hoodEnd = hl - hoodLen;
  s.quadraticCurveTo(hl - hoodLen * 0.25, bodyH * (isSuper ? 0.78 : isSuv ? 0.94 : 0.86), hoodEnd, bodyH);
  // Beltline back to rear
  const trunkStart = -hl + trunkLen;
  s.lineTo(trunkStart, bodyH * (isSuv ? 1.02 : 1.04));
  // Trunk/rear lip slope
  s.quadraticCurveTo(-hl + 0.1, bodyH * (isSuv ? 1.02 : 0.88), -hl, bodyH * 0.58);
  s.quadraticCurveTo(-hl - 0.04, bodyH * 0.22, -hl + 0.15, 0);

  const g = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.08,
  });
  g.center();
  g.rotateY(-Math.PI / 2);
  return g;
}

export function buildVehicleModel(
  type: VehicleType,
  overrideColor?: number,
  shadowTexture?: THREE.Texture
): VehicleRig {
  const meta = VEHICLE_CATALOG[type];
  const baseColor = new THREE.Color(overrideColor ?? meta.color);
  const dirtColor = new THREE.Color(0x6b563c);
  const workColor = baseColor.clone();
  const accent = meta.accentColor;

  const disposables: { dispose: () => void }[] = [];
  const geo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const mat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const group = new THREE.Group();
  const chassisGroup = new THREE.Group();
  group.add(chassisGroup);

  const wheels: THREE.Object3D[] = [];
  const frontWheelPivots: THREE.Object3D[] = [];
  let steeringWheel: THREE.Object3D | null = null;
  let pedalBrake: THREE.Object3D | null = null;
  let pedalGas: THREE.Object3D | null = null;
  let gearStick: THREE.Object3D | null = null;
  let spoilerGroup: THREE.Group | null = null;
  let decalMesh: THREE.Mesh | null = null;
  let doorLeftPivot: THREE.Group | null = null;
  let doorRightPivot: THREE.Group | null = null;

  const isCar = Boolean(meta.isCar);
  const isTruck = Boolean(meta.isTruck) && type !== 'bus';
  const cockpitOffset = new THREE.Vector3(0, 1.48, 0.15);

  const bodyMat = mat(
    new THREE.MeshPhysicalMaterial({
      color: baseColor.getHex(),
      roughness: isTruck || type === 'bus' ? 0.36 : meta.category === 'supercar' || meta.category === 'sports' ? 0.12 : 0.2,
      metalness: type === 'auto' ? 0.28 : 0.68,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  const accentMat = mat(
    new THREE.MeshPhysicalMaterial({
      color: accent,
      roughness: 0.34,
      metalness: 0.38,
      clearcoat: 0.6,
    })
  );
  const glassMat = mat(
    new THREE.MeshStandardMaterial({
      color: 0x0f2536,
      roughness: 0.06,
      metalness: 0.88,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    })
  );
  const tireMat = mat(new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.92, metalness: 0.04 }));
  const rimMat = mat(new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.18, metalness: 0.94 }));
  const brakeDiscMat = mat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.32, metalness: 0.86 }));
  const caliperMat = mat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.5 }));
  const trimMat = mat(new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.68, metalness: 0.3 }));
  const chromeMat = mat(new THREE.MeshStandardMaterial({ color: 0xe8edf2, roughness: 0.14, metalness: 0.96 }));
  const interiorMat = mat(new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.82, metalness: 0.06 }));
  const seatMat = mat(new THREE.MeshStandardMaterial({ color: 0x2f2822, roughness: 0.86, metalness: 0.04 }));
  const dashHighlightMat = mat(new THREE.MeshStandardMaterial({ color: 0x3b424c, roughness: 0.52, metalness: 0.25 }));
  const mirrorGlassMat = mat(new THREE.MeshStandardMaterial({ color: 0xbfe3ff, roughness: 0.05, metalness: 0.96 }));

  const headlightMat = mat(
    new THREE.MeshStandardMaterial({ color: 0xfffbe6, emissive: 0xfff1a8, emissiveIntensity: 0.5 })
  );
  const drlMat = mat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 0.9 })
  );
  const taillightMat = mat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 0.5 })
  );
  const blinkLeftMat = mat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.06 })
  );
  const blinkRightMat = mat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.06 })
  );
  const reverseLightMat = mat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf8fafc, emissiveIntensity: 0.06 })
  );
  const cabinLightMat = mat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.08 })
  );

  let plateTex = createPlateTexture('JH03 DV 2026');
  const plateMat = mat(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4 }));

  // Detailed Multi-Spoke Alloy Wheel with rounded tire profile, rotor, & brake caliper
  const makeWheel = (wx: number, wy: number, wz: number, rad: number, width: number, isFront: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, wy, wz);
    const spin = new THREE.Group();

    const tireProfile = new THREE.Mesh(
      geo(new THREE.TorusGeometry(rad * 0.72, rad * 0.28, 12, 22)),
      tireMat
    );
    tireProfile.rotation.y = Math.PI / 2;
    tireProfile.scale.set(1, 1, width / (rad * 0.56));
    tireProfile.castShadow = true;

    const rimBarrel = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(rad * 0.64, rad * 0.64, width * 0.92, 16)),
      trimMat
    );
    rimBarrel.rotation.z = Math.PI / 2;

    const rimLip = new THREE.Mesh(
      geo(new THREE.TorusGeometry(rad * 0.6, rad * 0.045, 8, 20)),
      rimMat
    );
    rimLip.rotation.y = Math.PI / 2;
    rimLip.position.x = wx < 0 ? -width * 0.42 : width * 0.42;

    const hub = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(rad * 0.16, rad * 0.16, width * 0.98, 12)),
      chromeMat
    );
    hub.rotation.z = Math.PI / 2;

    // 5-spoke metallic alloy rim
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(geo(new THREE.BoxGeometry(0.035, rad * 0.52, rad * 0.095)), rimMat);
      spoke.position.set(
        wx < 0 ? -width * 0.4 : width * 0.4,
        Math.cos(a) * rad * 0.31,
        Math.sin(a) * rad * 0.31
      );
      spoke.rotation.x = a;
      spin.add(spoke);
    }

    const disc = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(rad * 0.46, rad * 0.46, width * 0.42, 14)),
      brakeDiscMat
    );
    disc.rotation.z = Math.PI / 2;

    spin.add(tireProfile, rimBarrel, rimLip, hub, disc);
    pivot.add(spin);

    // Fixed brake caliper (does not spin with wheel!)
    if (!type.includes('bike') && type !== 'auto') {
      const cal = new THREE.Mesh(geo(new THREE.BoxGeometry(width * 0.36, rad * 0.24, rad * 0.18)), caliperMat);
      cal.position.set(0, rad * 0.18, rad * 0.34);
      pivot.add(cal);
    }

    group.add(pivot);
    wheels.push(spin);
    if (isFront) frontWheelPivots.push(pivot);
  };

  let radius = 2.0;

  if (type === 'commuter_bike' || type === 'sport_bike') {
    const isSport = type === 'sport_bike';
    radius = 1.1;

    // Sculpted frame & engine block
    const engine = new THREE.Mesh(geo(createRoundedPanel(0.28, 0.36, 0.62, 0.05)), trimMat);
    engine.position.set(0, 0.52, 0.05);
    engine.castShadow = true;

    // Curved fuel tank (smooth rounded silhouette)
    const tank = new THREE.Mesh(geo(new THREE.SphereGeometry(isSport ? 0.26 : 0.21, 16, 12)), bodyMat);
    tank.scale.set(0.84, 0.72, isSport ? 1.85 : 1.48);
    tank.position.set(0, 0.86, 0.16);
    tank.rotation.x = isSport ? 0.18 : 0.08;
    tank.castShadow = true;

    // Stepped contoured seat + grab rail
    const seat = new THREE.Mesh(geo(createRoundedPanel(0.25, 0.1, 0.74, 0.03)), tireMat);
    seat.position.set(0, 0.77, -0.44);
    const tail = new THREE.Mesh(geo(createRoundedPanel(0.22, 0.14, 0.38, 0.03)), bodyMat);
    tail.position.set(0, 0.83, -0.78);
    tail.rotation.x = -0.18;

    // Dual front telescopic fork tubes + mudguards
    for (const sx of [-0.09, 0.09]) {
      const fork = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.02, 0.022, 0.78, 8)), chromeMat);
      fork.position.set(sx, 0.68, 0.58);
      fork.rotation.x = -0.32;
      chassisGroup.add(fork);
    }
    const fMud = new THREE.Mesh(geo(new THREE.TorusGeometry(0.38, 0.055, 8, 14, Math.PI * 0.7)), bodyMat);
    fMud.rotation.y = Math.PI / 2;
    fMud.rotation.x = -0.3;
    fMud.position.set(0, 0.38, 0.72);

    // Exhaust muffler
    const exh = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.055, 0.042, 0.82, 12)), chromeMat);
    exh.rotation.x = Math.PI / 2 - 0.12;
    exh.position.set(0.2, 0.38, -0.44);

    // Handlebar + grips + mirrors
    const handle = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.018, 0.018, 0.7, 10)), chromeMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0, 1.04, 0.44);
    steeringWheel = handle;
    for (const sx of [-0.34, 0.34]) {
      const grip = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.024, 0.024, 0.12, 8)), tireMat);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(sx, 1.04, 0.44);
      const mir = new THREE.Mesh(geo(new THREE.BoxGeometry(0.11, 0.06, 0.02)), mirrorGlassMat);
      mir.position.set(sx * 1.02, 1.18, 0.46);
      chassisGroup.add(grip, mir);
    }

    // Round/Sculpted Headlight Cowl
    const hl = new THREE.Mesh(
      isSport ? geo(createRoundedPanel(0.26, 0.16, 0.14, 0.04)) : geo(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 16)),
      headlightMat
    );
    if (!isSport) hl.rotation.x = Math.PI / 2;
    hl.position.set(0, 0.92, isSport ? 0.74 : 0.62);

    const tl = new THREE.Mesh(geo(createRoundedPanel(0.18, 0.07, 0.08, 0.02)), taillightMat);
    tl.position.set(0, 0.82, -0.92);

    chassisGroup.add(engine, tank, seat, tail, fMud, exh, handle, hl, tl);
    if (isSport) {
      const cowl = new THREE.Mesh(geo(createRoundedPanel(0.38, 0.42, 0.44, 0.06)), accentMat);
      cowl.position.set(0, 0.86, 0.56);
      cowl.rotation.x = -0.25;
      chassisGroup.add(cowl);
    }
    makeWheel(0, 0.34, 0.72, 0.34, isSport ? 0.14 : 0.11, true);
    makeWheel(0, 0.34, -0.7, 0.34, isSport ? 0.16 : 0.12, false);
    cockpitOffset.set(0, 1.48, 0.18);
  } else if (type === 'auto') {
    // Classic Indian Green/Yellow Auto-Rickshaw with curved canvas roof & rounded nose
    radius = 1.6;
    const chassis = new THREE.Mesh(geo(createRoundedPanel(1.42, 0.58, 2.55, 0.09)), bodyMat);
    chassis.position.set(0, 0.58, -0.05);
    chassis.castShadow = true;

    const frontNose = new THREE.Mesh(geo(createRoundedPanel(1.36, 0.7, 0.78, 0.18)), bodyMat);
    frontNose.position.set(0, 1.02, 0.82);
    frontNose.castShadow = true;

    const windshield = new THREE.Mesh(geo(new THREE.PlaneGeometry(1.22, 0.56)), glassMat);
    windshield.position.set(0, 1.48, 1.04);
    windshield.rotation.x = -0.22;

    // Curved arched canvas auto canopy
    const canopy = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.76, 0.78, 2.25, 16, 1, false, -Math.PI * 0.5, Math.PI)),
      accentMat
    );
    canopy.rotation.x = Math.PI / 2;
    canopy.rotation.z = Math.PI / 2;
    canopy.scale.set(0.55, 1.0, 1.0);
    canopy.position.set(0, 1.72, -0.14);
    canopy.castShadow = true;

    const dSeat = new THREE.Mesh(geo(createRoundedPanel(0.5, 0.14, 0.44, 0.04)), seatMat);
    dSeat.position.set(0, 0.86, 0.25);
    const pSeat = new THREE.Mesh(geo(createRoundedPanel(1.22, 0.18, 0.5, 0.04)), seatMat);
    pSeat.position.set(0, 0.86, -0.68);
    const pBack = new THREE.Mesh(geo(createRoundedPanel(1.22, 0.5, 0.12, 0.04)), seatMat);
    pBack.position.set(0, 1.15, -0.92);

    const bar = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8)), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.08, 0.65);
    steeringWheel = bar;

    chassisGroup.add(chassis, frontNose, windshield, canopy, dSeat, pSeat, pBack, bar);
    for (const px of [-0.64, 0.64]) {
      const pFront = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.028, 0.028, 0.78, 8)), trimMat);
      pFront.position.set(px, 1.4, 0.92);
      const pRear = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.028, 0.028, 0.96, 8)), trimMat);
      pRear.position.set(px, 1.32, -1.16);
      chassisGroup.add(pFront, pRear);
    }
    // Round auto headlight & bumper
    const fBumper = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.04, 0.04, 1.38, 10)), chromeMat);
    fBumper.rotation.z = Math.PI / 2;
    fBumper.position.set(0, 0.45, 1.28);
    const hl = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 14)), headlightMat);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(0, 0.78, 1.22);
    chassisGroup.add(fBumper, hl);
    for (const sx of [-0.52, 0.52]) {
      const tl = new THREE.Mesh(geo(createRoundedPanel(0.18, 0.12, 0.08, 0.02)), taillightMat);
      tl.position.set(sx, 0.62, -1.34);
      chassisGroup.add(tl);
    }
    makeWheel(0, 0.28, 1.05, 0.28, 0.16, true);
    makeWheel(-0.68, 0.28, -0.82, 0.28, 0.16, false);
    makeWheel(0.68, 0.28, -0.82, 0.28, 0.16, false);
    cockpitOffset.set(0, 1.48, 0.15);
  } else if (type === 'bus') {
    // Detailed Indian Regional Coach Bus with rounded roof crown, panoramic glass & destination board
    radius = 3.2;
    const body = new THREE.Mesh(geo(createRoundedPanel(2.52, 2.38, 8.4, 0.18)), bodyMat);
    body.position.set(0, 1.75, 0);
    body.castShadow = true;
    const stripe = new THREE.Mesh(geo(new THREE.BoxGeometry(2.58, 0.34, 8.32)), accentMat);
    stripe.position.set(0, 1.15, 0);
    const stripe2 = new THREE.Mesh(geo(new THREE.BoxGeometry(2.58, 0.12, 8.32)), chromeMat);
    stripe2.position.set(0, 1.38, 0);
    const windows = new THREE.Mesh(geo(new THREE.BoxGeometry(2.56, 0.9, 7.6)), glassMat);
    windows.position.set(0, 2.15, 0.08);
    // Window mullions
    for (let wz = -3.0; wz <= 3.0; wz += 1.5) {
      const mul = new THREE.Mesh(geo(new THREE.BoxGeometry(2.59, 0.92, 0.08)), trimMat);
      mul.position.set(0, 2.15, wz);
      chassisGroup.add(mul);
    }
    // Roof luggage carrier rail
    const rack = new THREE.Mesh(geo(createRoundedPanel(2.1, 0.12, 5.2, 0.04)), trimMat);
    rack.position.set(0, 3.0, -0.4);
    const destBoard = new THREE.Mesh(
      geo(new THREE.BoxGeometry(1.75, 0.26, 0.06)),
      mat(new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.7 }))
    );
    destBoard.position.set(0, 2.66, 4.22);
    const bumper = new THREE.Mesh(geo(createRoundedPanel(2.58, 0.28, 0.34, 0.06)), trimMat);
    bumper.position.set(0, 0.56, 4.18);
    chassisGroup.add(body, stripe, stripe2, windows, rack, destBoard, bumper);

    // Side mirrors
    for (const sx of [-1, 1]) {
      const mArm = new THREE.Mesh(geo(new THREE.BoxGeometry(0.28, 0.05, 0.05)), trimMat);
      mArm.position.set(sx * 1.36, 2.28, 3.9);
      const mir = new THREE.Mesh(geo(new THREE.BoxGeometry(0.1, 0.42, 0.2)), trimMat);
      mir.position.set(sx * 1.48, 2.22, 3.9);
      const hl = new THREE.Mesh(geo(createRoundedPanel(0.42, 0.22, 0.1, 0.03)), headlightMat);
      hl.position.set(sx * 0.88, 0.88, 4.22);
      const tl = new THREE.Mesh(geo(createRoundedPanel(0.36, 0.22, 0.1, 0.03)), taillightMat);
      tl.position.set(sx * 0.88, 0.92, -4.22);
      chassisGroup.add(mArm, mir, hl, tl);
    }
    makeWheel(-1.18, 0.5, 2.65, 0.5, 0.32, true);
    makeWheel(1.18, 0.5, 2.65, 0.5, 0.32, true);
    makeWheel(-1.18, 0.5, -2.55, 0.5, 0.38, false);
    makeWheel(1.18, 0.5, -2.55, 0.5, 0.38, false);
    cockpitOffset.set(0.62, 2.22, 3.35);
  } else if (isTruck) {
    // Realistic Indian Commercial Trucks (all 9 variants preserved & sculpted!)
    const isMulti = type === 'truck_multiaxle' || type === 'truck_longhaul';
    const is10W = type === 'truck_10wheeler' || isMulti || type === 'truck_container' || type === 'truck_fuel';
    const isTanker = type === 'truck_cement' || type === 'truck_fuel';
    const isContainer = type === 'truck_container';
    const isDumper = type === 'truck_dumper';
    const isDecorated = type === 'truck_decorated';
    const len = isMulti || isContainer ? 8.8 : is10W ? 7.8 : 6.9;
    radius = isMulti ? 3.6 : 3.2;

    const chassis = new THREE.Mesh(geo(new THREE.BoxGeometry(2.26, 0.36, len)), trimMat);
    chassis.position.set(0, 0.72, 0);
    chassisGroup.add(chassis);

    const cabZ = len * 0.5 - 1.25;
    const cabBase = new THREE.Mesh(geo(createRoundedPanel(2.42, 1.06, 2.2, 0.12)), bodyMat);
    cabBase.position.set(0, 1.38, cabZ);
    cabBase.castShadow = true;
    const cabRoof = new THREE.Mesh(geo(createRoundedPanel(2.42, 0.18, 2.18, 0.06)), bodyMat);
    cabRoof.position.set(0, 2.75, cabZ - 0.05);
    const cabBack = new THREE.Mesh(geo(new THREE.BoxGeometry(2.4, 0.92, 0.18)), bodyMat);
    cabBack.position.set(0, 2.3, cabZ - 1.02);
    chassisGroup.add(cabBase, cabRoof, cabBack);

    for (const sx of [-1, 1]) {
      const pF = new THREE.Mesh(geo(new THREE.BoxGeometry(0.12, 0.92, 0.14)), bodyMat);
      pF.position.set(sx * 1.14, 2.3, cabZ + 1.02);
      const arm = new THREE.Mesh(geo(new THREE.BoxGeometry(0.28, 0.04, 0.04)), chromeMat);
      arm.position.set(sx * 1.34, 2.35, cabZ + 0.85);
      const mir = new THREE.Mesh(geo(createRoundedPanel(0.12, 0.44, 0.24, 0.03)), trimMat);
      mir.position.set(sx * 1.46, 2.28, cabZ + 0.85);
      chassisGroup.add(pF, arm, mir);
    }
    const windshield = new THREE.Mesh(geo(new THREE.PlaneGeometry(2.16, 0.82)), glassMat);
    windshield.position.set(0, 2.32, cabZ + 1.08);
    windshield.renderOrder = 2;
    chassisGroup.add(windshield);

    const visor = new THREE.Mesh(geo(createRoundedPanel(2.48, isDecorated ? 0.48 : 0.3, 0.56, 0.06)), accentMat);
    visor.position.set(0, 2.95, cabZ + 0.92);
    const grille = new THREE.Mesh(geo(createRoundedPanel(1.75, 0.56, 0.1, 0.03)), chromeMat);
    grille.position.set(0, 1.32, cabZ + 1.12);
    chassisGroup.add(visor, grille);

    // Cabin Interior
    for (const sx of [0.58, -0.58]) {
      const sBase = new THREE.Mesh(geo(createRoundedPanel(0.55, 0.16, 0.52, 0.04)), seatMat);
      sBase.position.set(sx, 1.4, cabZ + 0.05);
      const sBack = new THREE.Mesh(geo(createRoundedPanel(0.52, 0.65, 0.12, 0.04)), seatMat);
      sBack.position.set(sx, 1.78, cabZ - 0.18);
      chassisGroup.add(sBase, sBack);
    }
    const dash = new THREE.Mesh(geo(createRoundedPanel(2.18, 0.36, 0.48, 0.06)), interiorMat);
    dash.position.set(0, 1.85, cabZ + 0.82);
    const dashTex = createDashboardTexture(true);
    disposables.push(dashTex);
    const gauge = new THREE.Mesh(
      geo(new THREE.PlaneGeometry(1.05, 0.22)),
      mat(new THREE.MeshStandardMaterial({ map: dashTex, emissiveMap: dashTex, emissive: 0xffffff, emissiveIntensity: 0.5 }))
    );
    gauge.position.set(0.32, 1.9, cabZ + 0.56);
    gauge.rotation.y = Math.PI;
    chassisGroup.add(dash, gauge);

    const twPivot = new THREE.Group();
    twPivot.position.set(0.58, 1.94, cabZ + 0.48);
    twPivot.rotation.x = -0.55;
    twPivot.add(
      new THREE.Mesh(geo(new THREE.TorusGeometry(0.24, 0.028, 8, 18)), trimMat),
      new THREE.Mesh(geo(new THREE.BoxGeometry(0.46, 0.04, 0.03)), chromeMat)
    );
    chassisGroup.add(twPivot);
    steeringWheel = twPivot;

    const gStick = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6)), chromeMat);
    gStick.position.set(0.05, 1.56, cabZ + 0.35);
    chassisGroup.add(gStick);
    gearStick = gStick;

    const bedLen = len - 2.65;
    const bedZ = -len * 0.5 + bedLen * 0.5 + 0.1;
    if (isTanker) {
      const tank = new THREE.Mesh(
        geo(new THREE.CylinderGeometry(1.12, 1.12, bedLen, 20)),
        type === 'truck_fuel' ? chromeMat : accentMat
      );
      tank.rotation.x = Math.PI / 2;
      tank.position.set(0, 1.95, bedZ);
      tank.castShadow = true;
      const capF = new THREE.Mesh(geo(new THREE.SphereGeometry(1.12, 16, 12)), type === 'truck_fuel' ? chromeMat : accentMat);
      capF.scale.set(1, 1, 0.32);
      capF.position.set(0, 1.95, bedZ + bedLen * 0.5);
      const capR = capF.clone();
      capR.position.z = bedZ - bedLen * 0.5;
      chassisGroup.add(tank, capF, capR);
    } else if (isContainer) {
      const box = new THREE.Mesh(geo(createRoundedPanel(2.44, 2.55, bedLen, 0.06)), accentMat);
      box.position.set(0, 2.18, bedZ);
      box.castShadow = true;
      chassisGroup.add(box);
    } else if (isDumper) {
      const tub = new THREE.Mesh(geo(createRoundedPanel(2.42, 1.45, bedLen, 0.08)), accentMat);
      tub.position.set(0, 1.62, bedZ);
      tub.castShadow = true;
      const sand = new THREE.Mesh(
        geo(new THREE.SphereGeometry(1.0, 12, 8)),
        mat(new THREE.MeshStandardMaterial({ color: 0xa18050, roughness: 0.98 }))
      );
      sand.scale.set(1.08, 0.45, bedLen * 0.42);
      sand.position.set(0, 2.28, bedZ);
      chassisGroup.add(tub, sand);
    } else {
      const bed = new THREE.Mesh(geo(createRoundedPanel(2.44, 1.85, bedLen, 0.06)), accentMat);
      bed.position.set(0, 1.82, bedZ);
      bed.castShadow = true;
      chassisGroup.add(bed);
      const artTex = createTruckArtworkTexture(
        isDecorated ? 'HIGHWAY RAJA' : 'JHARKHAND GOODS CARRIER',
        isDecorated ? '#b91c1c' : '#14532d',
        isDecorated ? '#f59e0b' : '#facc15'
      );
      disposables.push(artTex);
      const artMat = mat(new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.52 }));
      const sideL = new THREE.Mesh(geo(new THREE.PlaneGeometry(bedLen - 0.4, 1.35)), artMat);
      sideL.position.set(1.23, 1.85, bedZ);
      sideL.rotation.y = Math.PI / 2;
      const sideR = sideL.clone();
      sideR.position.x = -1.23;
      sideR.rotation.y = -Math.PI / 2;
      chassisGroup.add(sideL, sideR);
    }

    const plateF = new THREE.Mesh(geo(new THREE.BoxGeometry(0.68, 0.16, 0.04)), plateMat);
    plateF.position.set(0, 0.95, cabZ + 1.15);
    const plateR = new THREE.Mesh(geo(new THREE.BoxGeometry(0.68, 0.16, 0.04)), plateMat);
    plateR.position.set(0, 0.85, -len * 0.5 - 0.04);
    chassisGroup.add(plateF, plateR);

    for (const sx of [-0.92, 0.92]) {
      const hl = new THREE.Mesh(geo(createRoundedPanel(0.38, 0.22, 0.1, 0.03)), headlightMat);
      hl.position.set(sx, 1.04, cabZ + 1.12);
      const tl = new THREE.Mesh(geo(createRoundedPanel(0.34, 0.2, 0.1, 0.03)), taillightMat);
      tl.position.set(sx, 0.86, -len * 0.5 - 0.04);
      const bMat = sx < 0 ? blinkLeftMat : blinkRightMat;
      const ind = new THREE.Mesh(geo(new THREE.BoxGeometry(0.16, 0.1, 0.1)), bMat);
      ind.position.set(sx * 1.12, 1.04, cabZ + 1.13);
      chassisGroup.add(hl, tl, ind);
    }

    const fz = cabZ + 0.15;
    makeWheel(-1.14, 0.52, fz, 0.52, 0.34, true);
    makeWheel(1.14, 0.52, fz, 0.52, 0.34, true);
    makeWheel(-1.14, 0.52, -len * 0.5 + 1.25, 0.52, 0.42, false);
    makeWheel(1.14, 0.52, -len * 0.5 + 1.25, 0.52, 0.42, false);
    if (is10W) {
      makeWheel(-1.14, 0.52, -len * 0.5 + 2.55, 0.52, 0.42, false);
      makeWheel(1.14, 0.52, -len * 0.5 + 2.55, 0.52, 0.42, false);
    }
    if (isMulti) {
      makeWheel(-1.14, 0.52, -len * 0.5 + 3.85, 0.52, 0.42, false);
      makeWheel(1.14, 0.52, -len * 0.5 + 3.85, 0.52, 0.42, false);
    }
    cockpitOffset.set(0.58, 2.28, cabZ + 0.05);
  } else {
    // SCULPTED REALISTIC CARS (Beveled ExtrudeGeometry aerodynamic profile + curved fenders + LED DRLs + real RHD interior!)
    const isSuv = meta.category === 'suv' || meta.category === 'luxury_suv';
    const isLuxury = meta.category === 'luxury_suv' || type === 'luxury_sedan';
    const isSports = meta.category === 'sports';
    const isSuper = meta.category === 'supercar';
    const isSedan = meta.category === 'sedan';
    const isJeep = type === 'classic_jeep' || type === 'thar_black';
    const isThar = type === 'thar_black';
    const isScorpio = type === 'scorpio_s11' || type === 'scorpio_s12';
    const isRetro = type === 'vintage_classic' || type === 'retro_ambassador';

    const len = isLuxury ? 5.05 : isScorpio ? 4.72 : isSuv ? 4.65 : isSuper ? 4.65 : isSports ? 4.5 : isThar ? 4.18 : isJeep ? 4.05 : isSedan ? 4.55 : isRetro ? 4.35 : 3.92;
    const width = isSuper ? 2.08 : isScorpio ? 2.04 : isSuv ? 2.02 : isSports ? 1.96 : isThar ? 1.92 : isJeep ? 1.78 : 1.88;
    const bodyH = isSuper ? 0.52 : isSports ? 0.56 : isScorpio ? 0.84 : isSuv || isJeep ? 0.78 : 0.62;
    const cabH = isSuper ? 0.44 : isSports ? 0.48 : isScorpio ? 0.82 : isSuv || isJeep ? 0.78 : isRetro ? 0.64 : 0.56;
    const groundY = isSuper ? 0.29 : isSports ? 0.34 : isThar ? 0.58 : isSuv || isJeep ? 0.52 : 0.39;
    const hoodLen = isSuper ? 1.38 : isSports ? 1.3 : isSedan || isRetro ? 1.28 : isThar ? 1.24 : isScorpio ? 1.22 : isSuv || isJeep ? 1.18 : 0.96;
    const trunkLen = isSuv || isJeep ? 0.52 : isSedan || isRetro ? 0.92 : isSuper ? 0.78 : 0.62;
    const cabLen = len - hoodLen - trunkLen;
    const cabCenterZ = (trunkLen - hoodLen) * 0.5;
    const cabFrontZ = cabCenterZ + cabLen * 0.5;
    const cabRearZ = cabCenterZ - cabLen * 0.5;
    const beltY = groundY + bodyH;
    const roofY = beltY + cabH;
    radius = isLuxury ? 2.45 : isScorpio ? 2.35 : 2.25;

    // Underbody chassis pan
    const floorPan = new THREE.Mesh(geo(new THREE.BoxGeometry(width - 0.1, 0.14, len - 0.12)), trimMat);
    floorPan.position.set(0, groundY + 0.05, 0);
    chassisGroup.add(floorPan);

    // Sculpted aerodynamic hood & trunk volumes (smooth beveled edges — no sharp slabs!)
    const hoodMesh = new THREE.Mesh(geo(createRoundedPanel(width, bodyH, hoodLen + 0.12, 0.12)), bodyMat);
    hoodMesh.position.set(0, groundY + bodyH * 0.48, len * 0.5 - hoodLen * 0.5);
    hoodMesh.rotation.x = isSuper ? 0.08 : isScorpio || isThar ? 0.015 : 0.04;
    hoodMesh.castShadow = true;
    hoodMesh.receiveShadow = true;

    const trunkMesh = new THREE.Mesh(geo(createRoundedPanel(width, bodyH * 1.02, trunkLen + 0.12, 0.11)), bodyMat);
    trunkMesh.position.set(0, groundY + bodyH * 0.5, -len * 0.5 + trunkLen * 0.5);
    trunkMesh.castShadow = true;
    trunkMesh.receiveShadow = true;
    chassisGroup.add(hoodMesh, trunkMesh);

    // Signature Mahindra SUV details: 7-slat chrome grille & rear-mounted spare tire for Thar/Scorpio
    if (isScorpio || isThar) {
      for (let s = -3; s <= 3; s++) {
        const slat = new THREE.Mesh(
          geo(new THREE.BoxGeometry(0.055, bodyH * 0.36, 0.08)),
          isThar ? trimMat : chromeMat
        );
        slat.position.set(s * 0.125, groundY + bodyH * 0.48, len * 0.5 + 0.06);
        chassisGroup.add(slat);
      }
      // Tailgate spare wheel on Thar Black
      if (isThar) {
        const spare = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.42, 0.42, 0.24, 14)), tireMat);
        spare.rotation.x = Math.PI / 2;
        spare.position.set(0, groundY + bodyH * 0.62, -len * 0.5 - 0.14);
        chassisGroup.add(spare);
        const hub = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 12)), rimMat);
        hub.rotation.x = Math.PI / 2;
        hub.position.set(0, groundY + bodyH * 0.62, -len * 0.5 - 0.14);
        chassisGroup.add(hub);
      }
      // Scorpio signature hood scoop & muscular roof rails
      if (isScorpio) {
        const scoop = new THREE.Mesh(geo(new THREE.BoxGeometry(0.68, 0.08, 0.58)), trimMat);
        scoop.position.set(0, groundY + bodyH + 0.02, len * 0.5 - hoodLen * 0.48);
        chassisGroup.add(scoop);
        for (const sx of [-1, 1]) {
          const rail = new THREE.Mesh(geo(new THREE.BoxGeometry(0.08, 0.08, cabLen * 0.82)), chromeMat);
          rail.position.set(sx * (width * 0.36), roofY + 0.07, cabCenterZ);
          chassisGroup.add(rail);
        }
      }
    }

    // Subtle contoured wheel-arch flares over all 4 wheels
    const wheelRad = isSuv || isJeep ? 0.44 : isSuper ? 0.36 : 0.35;
    const wz = len * 0.33;
    const wx = width * 0.49;
    const archGeo = geo(new THREE.TorusGeometry(wheelRad + 0.08, 0.06, 8, 16, Math.PI));
    for (const sx of [-1, 1]) {
      for (const az of [wz, -wz]) {
        const arch = new THREE.Mesh(archGeo, isSuv || isJeep ? trimMat : bodyMat);
        arch.rotation.y = Math.PI / 2;
        arch.position.set(sx * (width * 0.48), wheelRad + 0.04, az);
        chassisGroup.add(arch);
      }
    }

    // Side body rocker skirts & quarter panels leaving open cabin interior
    const doorT = 0.14;
    for (const sx of [-1, 1]) {
      const skirt = new THREE.Mesh(geo(createRoundedPanel(0.14, 0.14, cabLen + 0.18, 0.03)), trimMat);
      skirt.position.set(sx * (width * 0.5 - 0.06), groundY + 0.07, cabCenterZ);
      const innerPanel = new THREE.Mesh(geo(new THREE.BoxGeometry(0.05, bodyH * 0.85, cabLen - 0.18)), interiorMat);
      innerPanel.position.set(sx * (width * 0.5 - doorT - 0.015), groundY + bodyH * 0.5, cabCenterZ);
      const mHousing = new THREE.Mesh(geo(createRoundedPanel(0.24, 0.11, 0.14, 0.035)), bodyMat);
      mHousing.position.set(sx * (width * 0.5 + 0.1), beltY + 0.11, cabFrontZ - 0.24);
      const mGlass = new THREE.Mesh(geo(new THREE.PlaneGeometry(0.18, 0.085)), mirrorGlassMat);
      mGlass.position.set(sx * (width * 0.5 + 0.1), beltY + 0.11, cabFrontZ - 0.315);
      mGlass.rotation.y = Math.PI;
      chassisGroup.add(skirt, innerPanel, mHousing, mGlass);
    }

    // Sculpted Bumpers, Lower Splitter & Honeycomb/Chrome Grille
    const bumperF = new THREE.Mesh(
      geo(createRoundedPanel(width + 0.06, 0.24, 0.28, 0.06)),
      isRetro ? chromeMat : trimMat
    );
    bumperF.position.set(0, groundY + 0.12, len * 0.5 + 0.04);
    const bumperR = new THREE.Mesh(
      geo(createRoundedPanel(width + 0.06, 0.24, 0.28, 0.06)),
      isRetro ? chromeMat : trimMat
    );
    bumperR.position.set(0, groundY + 0.14, -len * 0.5 - 0.04);
    const grille = new THREE.Mesh(
      geo(createRoundedPanel(width * 0.54, bodyH * 0.42, 0.1, 0.03)),
      isRetro || isJeep ? chromeMat : trimMat
    );
    grille.position.set(0, groundY + bodyH * 0.42, len * 0.5 + 0.02);
    // Chrome grille slats
    for (let gs = -1; gs <= 1; gs++) {
      const slat = new THREE.Mesh(geo(new THREE.BoxGeometry(width * 0.48, 0.018, 0.12)), chromeMat);
      slat.position.set(0, groundY + bodyH * 0.42 + gs * 0.065, len * 0.5 + 0.025);
      chassisGroup.add(slat);
    }
    chassisGroup.add(bumperF, bumperR, grille);

    // Exhaust tailpipes
    for (const sx of isSuper || isSports ? [-0.52, 0.52] : [-0.52]) {
      const pipe = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 10)), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(sx, groundY + 0.12, -len * 0.5 - 0.08);
      chassisGroup.add(pipe);
    }

    // Number Plates
    const plateF = new THREE.Mesh(geo(new THREE.BoxGeometry(0.56, 0.14, 0.03)), plateMat);
    plateF.position.set(0, groundY + 0.14, len * 0.5 + 0.18);
    const plateR = new THREE.Mesh(geo(new THREE.BoxGeometry(0.56, 0.14, 0.03)), plateMat);
    plateR.position.set(0, groundY + 0.36, -len * 0.5 - 0.16);
    chassisGroup.add(plateF, plateR);

    // Contoured beveled roof + pillars
    const roof = new THREE.Mesh(
      geo(createRoundedPanel(width - 0.22, 0.1, cabLen - (isJeep ? 0.08 : 0.3), 0.045)),
      isJeep ? trimMat : bodyMat
    );
    roof.position.set(0, roofY, cabCenterZ - 0.06);
    roof.castShadow = true;
    chassisGroup.add(roof);

    for (const sx of [-1, 1]) {
      const aPillar = new THREE.Mesh(geo(new THREE.BoxGeometry(0.075, cabH + 0.14, 0.08)), bodyMat);
      aPillar.position.set(sx * (width * 0.5 - 0.15), beltY + cabH * 0.48, cabFrontZ - 0.16);
      aPillar.rotation.x = isJeep ? -0.1 : -0.45;
      const bPillar = new THREE.Mesh(geo(new THREE.BoxGeometry(0.065, cabH + 0.06, 0.07)), trimMat);
      bPillar.position.set(sx * (width * 0.5 - 0.14), beltY + cabH * 0.48, cabCenterZ - 0.02);
      const cPillar = new THREE.Mesh(geo(new THREE.BoxGeometry(0.11, cabH + 0.1, 0.12)), bodyMat);
      cPillar.position.set(sx * (width * 0.5 - 0.15), beltY + cabH * 0.48, cabRearZ + 0.14);
      cPillar.rotation.x = isJeep ? 0 : 0.28;
      chassisGroup.add(aPillar, bPillar, cPillar);
    }

    const windshield = new THREE.Mesh(geo(new THREE.PlaneGeometry(width - 0.34, cabH * 1.15)), glassMat);
    windshield.position.set(0, beltY + cabH * 0.48, cabFrontZ - 0.15);
    windshield.rotation.x = isJeep ? -0.1 : -0.46;
    windshield.renderOrder = 2;
    const rearWin = new THREE.Mesh(geo(new THREE.PlaneGeometry(width - 0.36, cabH * 1.04)), glassMat);
    rearWin.position.set(0, beltY + cabH * 0.48, cabRearZ + 0.13);
    rearWin.rotation.y = Math.PI;
    rearWin.rotation.x = isJeep ? 0 : -0.26;
    rearWin.renderOrder = 2;
    chassisGroup.add(windshield, rearWin);

    if (!isJeep) {
      for (const sx of [-1, 1]) {
        const sideGlass = new THREE.Mesh(geo(new THREE.PlaneGeometry(cabLen - 0.56, cabH * 0.78)), glassMat);
        sideGlass.position.set(sx * (width * 0.5 - 0.13), beltY + cabH * 0.46, cabCenterZ - 0.04);
        sideGlass.rotation.y = sx === 1 ? Math.PI / 2 : -Math.PI / 2;
        sideGlass.renderOrder = 2;
        chassisGroup.add(sideGlass);
      }
    }

    // Customizable racing stripe decal
    const decal = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.32, 0.015, hoodLen - 0.12)),
      mat(new THREE.MeshStandardMaterial({ color: accent, roughness: 0.28 }))
    );
    decal.position.set(0, beltY + 0.01, len * 0.5 - hoodLen * 0.5);
    decal.visible = false;
    chassisGroup.add(decal);
    decalMesh = decal;

    // Detailed RHD Interior Cabin with bolstered rounded seats
    const driverX = 0.38;
    const seatZ = cabCenterZ + 0.02;
    for (const sx of [driverX, -driverX]) {
      const seatBase = new THREE.Mesh(geo(createRoundedPanel(0.46, 0.13, 0.48, 0.03)), seatMat);
      seatBase.position.set(sx, groundY + 0.24, seatZ);
      const seatBack = new THREE.Mesh(geo(createRoundedPanel(0.44, 0.54, 0.12, 0.035)), seatMat);
      seatBack.position.set(sx, groundY + 0.52, seatZ - 0.2);
      seatBack.rotation.x = -0.14;
      const headrest = new THREE.Mesh(geo(createRoundedPanel(0.22, 0.16, 0.09, 0.03)), dashHighlightMat);
      headrest.position.set(sx, groundY + 0.84, seatZ - 0.24);
      chassisGroup.add(seatBase, seatBack, headrest);
    }

    const dash = new THREE.Mesh(geo(createRoundedPanel(width - 0.3, 0.32, 0.44, 0.06)), interiorMat);
    dash.position.set(0, beltY - 0.03, cabFrontZ - 0.26);
    const dashTex = createDashboardTexture(false);
    disposables.push(dashTex);
    const gaugeScreen = new THREE.Mesh(
      geo(new THREE.PlaneGeometry(0.95, 0.18)),
      mat(new THREE.MeshStandardMaterial({ map: dashTex, emissiveMap: dashTex, emissive: 0xffffff, emissiveIntensity: 0.55 }))
    );
    gaugeScreen.position.set(0.16, beltY + 0.02, cabFrontZ - 0.49);
    gaugeScreen.rotation.y = Math.PI;
    chassisGroup.add(dash, gaugeScreen);

    const wheelPivot = new THREE.Group();
    wheelPivot.position.set(driverX, beltY + 0.06, cabFrontZ - 0.56);
    wheelPivot.rotation.x = -0.35;
    const rimTorus = new THREE.Mesh(geo(new THREE.TorusGeometry(0.165, 0.022, 10, 22)), trimMat);
    const hub = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12)), dashHighlightMat);
    hub.rotation.x = Math.PI / 2;
    const swSpoke = new THREE.Mesh(geo(new THREE.BoxGeometry(0.32, 0.032, 0.024)), chromeMat);
    const swMark = new THREE.Mesh(geo(new THREE.BoxGeometry(0.032, 0.042, 0.03)), accentMat);
    swMark.position.y = 0.165;
    wheelPivot.add(rimTorus, hub, swSpoke, swMark);
    chassisGroup.add(wheelPivot);
    steeringWheel = wheelPivot;

    const consoleBox = new THREE.Mesh(geo(createRoundedPanel(0.24, 0.2, 0.92, 0.03)), interiorMat);
    consoleBox.position.set(0, groundY + 0.22, cabCenterZ + 0.18);
    const gStickPivot = new THREE.Group();
    gStickPivot.position.set(0, groundY + 0.32, cabCenterZ + 0.34);
    const gShaft = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8)), chromeMat);
    gShaft.position.y = 0.1;
    const gKnob = new THREE.Mesh(geo(new THREE.SphereGeometry(0.03, 10, 8)), accentMat);
    gKnob.position.y = 0.2;
    gStickPivot.add(gShaft, gKnob);
    gearStick = gStickPivot;
    const handbrake = new THREE.Mesh(geo(new THREE.BoxGeometry(0.04, 0.04, 0.24)), trimMat);
    handbrake.position.set(0.04, groundY + 0.34, cabCenterZ + 0.02);
    handbrake.rotation.x = 0.18;
    const pBrake = new THREE.Mesh(geo(new THREE.BoxGeometry(0.09, 0.11, 0.02)), chromeMat);
    pBrake.position.set(driverX - 0.06, groundY + 0.2, cabFrontZ - 0.22);
    pBrake.rotation.x = -0.35;
    const pGas = new THREE.Mesh(geo(new THREE.BoxGeometry(0.065, 0.14, 0.02)), chromeMat);
    pGas.position.set(driverX + 0.1, groundY + 0.2, cabFrontZ - 0.22);
    pGas.rotation.x = -0.35;
    pedalBrake = pBrake;
    pedalGas = pGas;
    const rvMirror = new THREE.Mesh(geo(new THREE.BoxGeometry(0.24, 0.07, 0.04)), mirrorGlassMat);
    rvMirror.position.set(0, roofY - 0.14, cabFrontZ - 0.26);
    chassisGroup.add(consoleBox, gStickPivot, handbrake, pBrake, pGas, rvMirror);

    // Sculpted Headlights + LED DRL Strips, Taillights, Reverse & Indicator Lamps
    for (const sx of [-1, 1]) {
      const hl = new THREE.Mesh(
        isRetro || isJeep
          ? geo(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 16))
          : geo(createRoundedPanel(0.38, 0.14, 0.09, 0.03)),
        headlightMat
      );
      if (isRetro || isJeep) hl.rotation.x = Math.PI / 2;
      hl.position.set(sx * (width * 0.34), groundY + bodyH * 0.56, len * 0.5 + 0.03);
      if (!isRetro && !isJeep) {
        const drl = new THREE.Mesh(geo(new THREE.BoxGeometry(0.36, 0.025, 0.095)), drlMat);
        drl.position.set(sx * (width * 0.34), groundY + bodyH * 0.56 + 0.08, len * 0.5 + 0.032);
        chassisGroup.add(drl);
      }
      const tl = new THREE.Mesh(geo(createRoundedPanel(0.42, 0.14, 0.09, 0.03)), taillightMat);
      tl.position.set(sx * (width * 0.34), groundY + bodyH * 0.58, -len * 0.5 - 0.03);
      const bMat = sx === -1 ? blinkLeftMat : blinkRightMat;
      const indF = new THREE.Mesh(geo(new THREE.BoxGeometry(0.14, 0.08, 0.095)), bMat);
      indF.position.set(sx * (width * 0.44), groundY + bodyH * 0.56, len * 0.5 + 0.034);
      const indR = new THREE.Mesh(geo(new THREE.BoxGeometry(0.14, 0.08, 0.095)), bMat);
      indR.position.set(sx * (width * 0.44), groundY + bodyH * 0.58, -len * 0.5 - 0.034);
      const revL = new THREE.Mesh(geo(new THREE.BoxGeometry(0.14, 0.065, 0.095)), reverseLightMat);
      revL.position.set(sx * (width * 0.24), groundY + bodyH * 0.58, -len * 0.5 - 0.034);
      chassisGroup.add(hl, tl, indF, indR, revL);
    }

    // Interior roof cabin light strip
    const domeLamp = new THREE.Mesh(geo(new THREE.BoxGeometry(0.32, 0.04, 0.16)), cabinLightMat);
    domeLamp.position.set(0, roofY - 0.055, cabCenterZ);
    chassisGroup.add(domeLamp);

    // Openable front doors (pivots hinge smoothly!)
    const makeDoor = (sx: -1 | 1): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(sx * (width * 0.5 - 0.02), groundY + bodyH * 0.52, cabCenterZ + cabLen * 0.45);
      const panel = new THREE.Mesh(geo(createRoundedPanel(0.12, bodyH * 0.88, cabLen * 0.92, 0.035)), bodyMat);
      panel.position.set(0, 0, -cabLen * 0.45);
      panel.castShadow = true;
      const handle = new THREE.Mesh(geo(createRoundedPanel(0.05, 0.045, 0.2, 0.01)), chromeMat);
      handle.position.set(sx * 0.065, 0.14, -cabLen * 0.72);
      pivot.add(panel, handle);
      chassisGroup.add(pivot);
      return pivot;
    };
    doorLeftPivot = makeDoor(-1);
    doorRightPivot = makeDoor(1);

    if (isSuv || isJeep) {
      const spare = new THREE.Mesh(geo(new THREE.TorusGeometry(0.28, 0.12, 10, 18)), tireMat);
      spare.position.set(0, groundY + 0.62, -len * 0.5 - 0.14);
      const spareHub = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.18, 0.18, 0.18, 14)), bodyMat);
      spareHub.rotation.x = Math.PI / 2;
      spareHub.position.set(0, groundY + 0.62, -len * 0.5 - 0.14);
      chassisGroup.add(spare, spareHub);
    }

    const spG = new THREE.Group();
    const wing = new THREE.Mesh(geo(createRoundedPanel(width - 0.12, 0.06, 0.32, 0.02)), accentMat);
    wing.position.set(0, beltY + 0.28, -len * 0.5 + 0.16);
    spG.add(wing);
    for (const sx of [-0.55, 0.55]) {
      const strut = new THREE.Mesh(geo(new THREE.BoxGeometry(0.06, 0.28, 0.12)), trimMat);
      strut.position.set(sx, beltY + 0.14, -len * 0.5 + 0.16);
      spG.add(strut);
    }
    spG.visible = isSports || isSuper;
    chassisGroup.add(spG);
    spoilerGroup = spG;

    // Reference check to keep unused helper lint clean
    void createCarBodyProfile;

    makeWheel(-wx, wheelRad, wz, wheelRad, 0.26, true);
    makeWheel(wx, wheelRad, wz, wheelRad, 0.26, true);
    makeWheel(-wx, wheelRad, -wz, wheelRad, 0.28, false);
    makeWheel(wx, wheelRad, -wz, wheelRad, 0.28, false);

    cockpitOffset.set(driverX, beltY + cabH * 0.46, seatZ - 0.04);
  }

  if (shadowTexture) {
    const sh = new THREE.Mesh(
      geo(new THREE.PlaneGeometry(radius * 2.25, radius * 2.95)),
      mat(
        new THREE.MeshBasicMaterial({
          map: shadowTexture,
          color: 0x000000,
          transparent: true,
          opacity: 0.54,
          depthWrite: false,
        })
      )
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.035;
    group.add(sh);
  }

  const setPaintColor = (hex: number) => {
    baseColor.setHex(hex);
    bodyMat.color.copy(baseColor);
  };

  const setDirtLevel = (cleanliness0to100: number) => {
    const dirtAmt = THREE.MathUtils.clamp((100 - cleanliness0to100) / 100, 0, 1);
    workColor.copy(baseColor).lerp(dirtColor, dirtAmt * 0.55);
    bodyMat.color.copy(workColor);
  };

  const applyCustom = (custom: Partial<VehicleCustomConfig>) => {
    if (custom.color !== undefined) setPaintColor(custom.color);
    if (custom.finish === 'matte') {
      bodyMat.roughness = 0.78;
      bodyMat.metalness = 0.12;
      bodyMat.clearcoat = 0.08;
    } else if (custom.finish === 'metallic') {
      bodyMat.roughness = 0.2;
      bodyMat.metalness = 0.74;
      bodyMat.clearcoat = 0.94;
    } else if (custom.finish === 'gloss') {
      bodyMat.roughness = 0.1;
      bodyMat.metalness = 0.28;
      bodyMat.clearcoat = 1.0;
    }
    if (custom.rimColor !== undefined) rimMat.color.setHex(custom.rimColor);
    if (custom.windowTint !== undefined) glassMat.opacity = THREE.MathUtils.clamp(custom.windowTint, 0.25, 0.88);
    if (custom.seatColor !== undefined) seatMat.color.setHex(custom.seatColor);
    if (custom.dashColor !== undefined) interiorMat.color.setHex(custom.dashColor);
    if (custom.trimColor !== undefined) dashHighlightMat.color.setHex(custom.trimColor);
    if (custom.headlightColor !== undefined) {
      headlightMat.color.setHex(custom.headlightColor);
      headlightMat.emissive.setHex(custom.headlightColor);
    }
    if (custom.spoiler !== undefined && spoilerGroup) spoilerGroup.visible = custom.spoiler;
    if (custom.decal !== undefined && decalMesh) decalMesh.visible = custom.decal !== 'none';
    if (custom.plateText !== undefined && custom.plateText.trim().length > 0) {
      plateTex.dispose();
      plateTex = createPlateTexture(custom.plateText);
      plateMat.map = plateTex;
      plateMat.needsUpdate = true;
    }
  };

  const setDoorsOpen = (open: boolean) => {
    if (doorLeftPivot) doorLeftPivot.rotation.y = open ? 0.92 : 0;
    if (doorRightPivot) doorRightPivot.rotation.y = open ? -0.92 : 0;
  };
  const setCabinLight = (on: boolean) => {
    cabinLightMat.emissiveIntensity = on ? 2.4 : 0.08;
  };
  const setReverseLight = (on: boolean) => {
    reverseLightMat.emissiveIntensity = on ? 2.2 : 0.06;
  };

  return {
    group,
    chassisGroup,
    wheels,
    frontWheelPivots,
    steeringWheel,
    pedalBrake,
    pedalGas,
    gearStick,
    spoilerGroup,
    decalMesh,
    bodyMat,
    rimMat,
    glassMat,
    seatMat,
    interiorMat,
    headlightMat,
    taillightMat,
    blinkLeftMat,
    blinkRightMat,
    reverseLightMat,
    cabinLightMat,
    doorLeftPivot,
    doorRightPivot,
    cockpitOffset,
    radius,
    isCar,
    isTruck,
    setPaintColor,
    setDirtLevel,
    setDoorsOpen,
    setCabinLight,
    setReverseLight,
    applyCustom,
    dispose: () => {
      plateTex.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
