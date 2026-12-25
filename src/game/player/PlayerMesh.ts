import * as THREE from 'three';
import type { CharacterCustomization } from '../GameState';

export interface ArticulatedHuman {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin: THREE.Group;
  rightShin: THREE.Group;
  shadow: THREE.Mesh;
  setShoppingBag: (visible: boolean, colorHex?: string) => void;
  dispose: () => void;
}

export interface HumanAppearance {
  skinColor: number;
  shirtColor: number;
  pantsColor: number;
  hairColor: number;
  shoeColor?: number;
  scale?: number;
  hasCap?: boolean;
  capColor?: number;
  isFemale?: boolean;
  hasBackpack?: boolean;
  shadowTexture?: THREE.Texture;
  custom?: CharacterCustomization;
}

// Shared lightweight eye texture (sclera + warm brown iris + pupil + glint)
let _sharedEyeTex: THREE.CanvasTexture | null = null;
function getEyeTexture(): THREE.CanvasTexture {
  if (_sharedEyeTex) return _sharedEyeTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8f5f0';
  ctx.fillRect(0, 0, 64, 64);
  const ig = ctx.createRadialGradient(32, 32, 4, 32, 32, 20);
  ig.addColorStop(0, '#1e140e');
  ig.addColorStop(0.6, '#3b2416');
  ig.addColorStop(1, '#1a110b');
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(32, 32, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(32, 32, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.arc(25, 25, 4.2, 0, Math.PI * 2);
  ctx.fill();
  _sharedEyeTex = new THREE.CanvasTexture(c);
  _sharedEyeTex.colorSpace = THREE.SRGBColorSpace;
  return _sharedEyeTex;
}

// Tapered organic limb geometry pivoted at top joint
function makeTaperedLimb(rTop: number, rMid: number, rBot: number, len: number, segs = 12): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(Math.max(0.004, rBot * 0.72), -len),
    new THREE.Vector2(rBot, -len * 0.9),
    new THREE.Vector2(rMid, -len * 0.45),
    new THREE.Vector2(rTop, -len * 0.08),
    new THREE.Vector2(Math.max(0.004, rTop * 0.75), 0),
  ];
  return new THREE.LatheGeometry(pts, segs);
}

// Smooth contoured human torso LatheGeometry
function makeTorsoGeo(waistScale: number, chestScale: number, height: number, isFemale: boolean): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.02, -height * 0.5),
    new THREE.Vector2(waistScale * (isFemale ? 1.1 : 1.0), -height * 0.42),
    new THREE.Vector2(waistScale * (isFemale ? 0.86 : 0.94), -height * 0.14),
    new THREE.Vector2(chestScale * (isFemale ? 0.98 : 1.04), height * 0.24),
    new THREE.Vector2(chestScale * 0.92, height * 0.44),
    new THREE.Vector2(0.05, height * 0.5),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

export function createArticulatedHuman(app: HumanAppearance): ArticulatedHuman {
  const disposables: { dispose: () => void }[] = [];
  const geo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const mat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const c = app.custom;
  const skinHex = c ? c.skinTone : app.skinColor;
  const shirtHex = c ? c.topColor : app.shirtColor;
  const pantsHex = c ? c.bottomColor : app.pantsColor;
  const hairHex = c ? c.hairColor : app.hairColor;
  const shoeHex = c ? c.shoeColor : app.shoeColor ?? 0x1e2022;
  const outfit = c?.outfitType ?? 'shirt';
  const bottom = c?.bottomType ?? 'jeans';
  const hairStyle = c?.hairStyle ?? 'short';
  const beard = c?.beardStyle ?? 'none';
  const moustache = c?.moustacheStyle ?? 'none';
  const eyebrows = c?.eyebrowStyle ?? 'natural';
  const facePreset = c?.facePreset ?? 'classic';
  const capStyle = c ? c.cap : app.hasCap ? 'baseball' : 'none';
  const capHex = c ? c.capColor : app.capColor ?? 0x7a6544;
  const isFemale = Boolean(app.isFemale);

  const group = new THREE.Group();
  const s = app.scale ?? 1.0;

  // PBR Skin (warm soft sheen, natural roughness distinct from matte cotton & shiny leather)
  const skinMat = mat(
    new THREE.MeshPhysicalMaterial({
      color: skinHex,
      roughness: 0.62,
      metalness: 0.0,
      sheen: 0.25,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xffbfa0),
    })
  );
  const lipColor = new THREE.Color(skinHex).lerp(new THREE.Color(0x9d4e4e), 0.52);
  const lipMat = mat(new THREE.MeshStandardMaterial({ color: lipColor, roughness: 0.45, metalness: 0.0 }));
  const shirtMat = mat(
    new THREE.MeshPhysicalMaterial({
      color: shirtHex,
      roughness: outfit === 'jacket' ? 0.34 : outfit === 'formal' ? 0.62 : 0.86,
      metalness: outfit === 'jacket' ? 0.16 : 0.0,
      sheen: outfit === 'kurta' || outfit === 'hoodie' ? 0.35 : 0.18,
      sheenRoughness: 0.8,
    })
  );
  const pantsMat = mat(
    new THREE.MeshStandardMaterial({
      color: pantsHex,
      roughness: bottom === 'pajama' ? 0.94 : 0.86,
      metalness: 0.0,
    })
  );
  const hairMat = mat(
    new THREE.MeshPhysicalMaterial({
      color: hairHex,
      roughness: 0.56,
      metalness: 0.08,
      sheen: 0.45,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0x4b4238),
    })
  );
  const shoeMat = mat(
    new THREE.MeshStandardMaterial({
      color: shoeHex,
      roughness: c?.shoeType === 'formal' ? 0.24 : 0.54,
      metalness: c?.shoeType === 'formal' ? 0.2 : 0.06,
    })
  );
  const soleMat = mat(new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.85 }));
  const beltMat = mat(new THREE.MeshStandardMaterial({ color: 0x3b2a1a, roughness: 0.42, metalness: 0.18 }));
  const innerWhiteMat = mat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.82 }));
  const goldMat = mat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.92 }));

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(s);
  group.add(bodyPivot);

  // Sculpted Pelvis / Hips (rounded oval instead of box)
  const pelvisGeo = geo(new THREE.SphereGeometry(0.165, 16, 12));
  const pelvis = new THREE.Mesh(pelvisGeo, pantsMat);
  pelvis.scale.set(isFemale ? 1.12 : 1.02, 0.62, 0.72);
  pelvis.position.y = 0.91;
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  bodyPivot.add(pelvis);

  // Contoured leather belt & brass buckle
  const belt = new THREE.Mesh(geo(new THREE.TorusGeometry(0.145, 0.022, 8, 20)), beltMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.06, 0.72, 1.0);
  belt.position.y = 0.99;
  const buckle = new THREE.Mesh(geo(new THREE.BoxGeometry(0.052, 0.044, 0.02)), goldMat);
  buckle.position.set(0, 0.99, 0.115);
  bodyPivot.add(belt, buckle);

  // Sculpted Torso (flattened front-to-back anatomical chest/waist)
  const torsoRadiusW = outfit === 'jacket' || outfit === 'formal' || outfit === 'hoodie' ? 0.205 : 0.19;
  const torsoMesh = new THREE.Mesh(
    geo(makeTorsoGeo(0.155, torsoRadiusW, 0.56, isFemale)),
    shirtMat
  );
  torsoMesh.scale.set(1.08, 1.0, isFemale ? 0.64 : 0.68);
  torsoMesh.position.y = 1.24;
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  bodyPivot.add(torsoMesh);

  // Outfit-specific 3D tailoring details
  if (outfit === 'kurta') {
    const kurtaHem = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.16, 0.215, 0.34, 16, 1, false)),
      shirtMat
    );
    kurtaHem.scale.set(1.04, 1.0, 0.72);
    kurtaHem.position.y = 0.87;
    kurtaHem.castShadow = true;
    const placket = new THREE.Mesh(geo(new THREE.BoxGeometry(0.036, 0.24, 0.018)), goldMat);
    placket.position.set(0, 1.37, 0.132);
    const mandarin = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.072, 0.088, 0.055, 14)), shirtMat);
    mandarin.position.y = 1.50;
    bodyPivot.add(kurtaHem, placket, mandarin);
  } else if (outfit === 'formal') {
    const shirtFront = new THREE.Mesh(geo(new THREE.BoxGeometry(0.11, 0.38, 0.03)), innerWhiteMat);
    shirtFront.position.set(0, 1.29, 0.125);
    const tie = new THREE.Mesh(
      geo(new THREE.ConeGeometry(0.028, 0.28, 4)),
      mat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.55 }))
    );
    tie.rotation.z = Math.PI;
    tie.position.set(0, 1.28, 0.145);
    for (const sx of [-1, 1]) {
      const lapel = new THREE.Mesh(geo(new THREE.BoxGeometry(0.055, 0.24, 0.035)), shirtMat);
      lapel.position.set(sx * 0.068, 1.33, 0.132);
      lapel.rotation.z = sx * 0.22;
      bodyPivot.add(lapel);
    }
    bodyPivot.add(shirtFront, tie);
  } else if (outfit === 'jacket') {
    const zip = new THREE.Mesh(geo(new THREE.BoxGeometry(0.018, 0.44, 0.018)), goldMat);
    zip.position.set(0, 1.25, 0.138);
    const collar = new THREE.Mesh(geo(new THREE.TorusGeometry(0.09, 0.022, 8, 16, Math.PI * 1.4)), shirtMat);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = Math.PI * 0.8;
    collar.position.set(0, 1.49, 0.01);
    bodyPivot.add(zip, collar);
  } else if (outfit === 'hoodie') {
    const hood = new THREE.Mesh(geo(new THREE.SphereGeometry(0.14, 12, 10)), shirtMat);
    hood.scale.set(1.05, 0.62, 0.85);
    hood.position.set(0, 1.5, -0.09);
    const pocket = new THREE.Mesh(geo(new THREE.BoxGeometry(0.22, 0.12, 0.03)), shirtMat);
    pocket.position.set(0, 1.09, 0.13);
    bodyPivot.add(hood, pocket);
  } else if (outfit === 'casual') {
    const stripe = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.194, 0.188, 0.075, 16)), innerWhiteMat);
    stripe.scale.set(1.09, 1.0, 0.69);
    stripe.position.y = 1.32;
    bodyPivot.add(stripe);
  }

  // Soft crew/shirt collar
  const collarRing = new THREE.Mesh(geo(new THREE.TorusGeometry(0.072, 0.018, 8, 16)), shirtMat);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.set(0, 1.495, 0.005);
  bodyPivot.add(collarRing);

  // Female Indian saree / salwar pleated drape + diagonal pallu/dupatta
  if (isFemale) {
    const drape = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.165, 0.255, 0.68, 16)), pantsMat);
    drape.scale.set(1.02, 1.0, 0.78);
    drape.position.y = 0.62;
    drape.castShadow = true;
    bodyPivot.add(drape);
    const borderMat = mat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, metalness: 0.45 }));
    const hem = new THREE.Mesh(geo(new THREE.TorusGeometry(0.255, 0.018, 6, 18)), borderMat);
    hem.rotation.x = Math.PI / 2;
    hem.scale.set(1.02, 0.78, 1);
    hem.position.y = 0.29;
    const pallu = new THREE.Mesh(geo(new THREE.BoxGeometry(0.13, 0.56, 0.03)), shirtMat);
    pallu.position.set(-0.08, 1.24, 0.125);
    pallu.rotation.z = -0.35;
    bodyPivot.add(hem, pallu);
  }

  // Rounded student backpack
  if (app.hasBackpack) {
    const packMat = mat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.82 }));
    const pack = new THREE.Mesh(geo(new THREE.SphereGeometry(0.17, 12, 10)), packMat);
    pack.scale.set(0.95, 1.15, 0.55);
    pack.position.set(0, 1.25, -0.175);
    pack.castShadow = true;
    bodyPivot.add(pack);
  }

  // Sculpted Neck + Realistic Head
  const head = new THREE.Group();
  head.position.set(0, 1.5, 0);
  bodyPivot.add(head);

  const neck = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.052, 0.064, 0.12, 12)), skinMat);
  neck.position.y = 0.05;
  head.add(neck);

  const jawScaleX = facePreset === 'sharp' ? 0.88 : facePreset === 'warm' ? 0.98 : 0.92;
  // Cranium + tapered lower jaw for natural silhouette
  const cranium = new THREE.Mesh(geo(new THREE.SphereGeometry(0.116, 20, 16)), skinMat);
  cranium.scale.set(jawScaleX, 1.06, 0.98);
  cranium.position.y = 0.205;
  cranium.castShadow = true;
  head.add(cranium);

  const jaw = new THREE.Mesh(geo(new THREE.SphereGeometry(0.09, 16, 12)), skinMat);
  jaw.scale.set(jawScaleX * 0.95, 0.92, 0.9);
  jaw.position.set(0, 0.142, 0.018);
  head.add(jaw);

  // Subtle rounded ears with inner recess
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(geo(new THREE.SphereGeometry(0.024, 10, 8)), skinMat);
    ear.scale.set(0.55, 1.15, 0.85);
    ear.position.set(sx * 0.105 * jawScaleX, 0.186, -0.005);
    head.add(ear);
  }

  // Sculpted rounded nose bridge + tip
  const noseBridge = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.011, 0.016, 0.044, 8)), skinMat);
  noseBridge.position.set(0, 0.18, 0.106);
  noseBridge.rotation.x = -0.22;
  const noseTip = new THREE.Mesh(geo(new THREE.SphereGeometry(0.016, 10, 8)), skinMat);
  noseTip.scale.set(1.15, 0.8, 1.0);
  noseTip.position.set(0, 0.16, 0.118);
  head.add(noseBridge, noseTip);

  // Textured Realistic Eyes (white sclera + dark iris + catchlight)
  const eyeMat = mat(new THREE.MeshStandardMaterial({ map: getEyeTexture(), roughness: 0.12, metalness: 0.05 }));
  const eyeGeo = geo(new THREE.SphereGeometry(0.016, 10, 10));
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(sx * 0.038, 0.202, 0.096);
    eye.rotation.y = Math.PI * 0.5;
    head.add(eye);
  }

  // Curved Sculpted Eyebrows
  const browH = eyebrows === 'thick' ? 0.011 : 0.007;
  const browTilt = eyebrows === 'arched' ? 0.2 : 0.05;
  for (const sx of [-1, 1]) {
    const brow = new THREE.Mesh(geo(new THREE.CapsuleGeometry(browH, 0.026, 4, 8)), hairMat);
    brow.rotation.z = Math.PI / 2 + sx * -browTilt;
    brow.position.set(sx * 0.039, 0.224, 0.102);
    head.add(brow);
  }

  // Natural Lips
  const upperLip = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.006, 0.03, 4, 8)), lipMat);
  upperLip.rotation.z = Math.PI / 2;
  upperLip.position.set(0, 0.132, 0.098);
  const lowerLip = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.007, 0.024, 4, 8)), lipMat);
  lowerLip.rotation.z = Math.PI / 2;
  lowerLip.position.set(0, 0.123, 0.096);
  head.add(upperLip, lowerLip);

  // Female bindi accent on forehead
  if (isFemale) {
    const bindi = new THREE.Mesh(
      geo(new THREE.CircleGeometry(0.007, 10)),
      mat(new THREE.MeshBasicMaterial({ color: 0xdc2626 }))
    );
    bindi.position.set(0, 0.228, 0.108);
    head.add(bindi);
  }

  // Sunglasses accessory (curved frame)
  if (c?.sunglasses) {
    const lensMat = mat(new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.08, metalness: 0.9 }));
    const frameMat = mat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.92 }));
    for (const sx of [-1, 1]) {
      const lens = new THREE.Mesh(geo(new THREE.SphereGeometry(0.024, 10, 8)), lensMat);
      lens.scale.set(1.15, 0.72, 0.28);
      lens.position.set(sx * 0.038, 0.2, 0.114);
      head.add(lens);
    }
    const bridge = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.004, 0.004, 0.095, 6)), frameMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.206, 0.116);
    head.add(bridge);
  }

  // Moustache (curved capsules)
  if (moustache !== 'none') {
    const mw = moustache === 'handlebar' ? 0.04 : moustache === 'classic' ? 0.03 : 0.022;
    const mh = moustache === 'trim' ? 0.006 : 0.009;
    const st = new THREE.Mesh(geo(new THREE.CapsuleGeometry(mh, mw * 1.4, 4, 8)), hairMat);
    st.rotation.z = Math.PI / 2;
    st.position.set(0, 0.145, 0.104);
    head.add(st);
  }

  // Beard (rounded sculpted volume)
  if (beard === 'stubble') {
    const st = new THREE.Mesh(
      geo(new THREE.SphereGeometry(0.1, 14, 10, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.36)),
      mat(new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.9, transparent: true, opacity: 0.44 }))
    );
    st.scale.set(jawScaleX * 0.96, 0.96, 0.96);
    st.position.set(0, 0.162, 0.015);
    head.add(st);
  } else if (beard === 'full') {
    const fb = new THREE.Mesh(geo(new THREE.SphereGeometry(0.095, 14, 12)), hairMat);
    fb.scale.set(jawScaleX * 0.92, 0.72, 0.85);
    fb.position.set(0, 0.125, 0.036);
    head.add(fb);
  } else if (beard === 'goatee') {
    const gt = new THREE.Mesh(geo(new THREE.SphereGeometry(0.036, 10, 8)), hairMat);
    gt.scale.set(0.85, 1.15, 0.75);
    gt.position.set(0, 0.108, 0.088);
    head.add(gt);
  }

  // Layered Realistic Hair
  const hairCap = new THREE.Mesh(
    geo(new THREE.SphereGeometry(0.122, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.scale.set(jawScaleX + 0.025, 1.05, 1.02);
  hairCap.position.set(0, 0.212, -0.012);
  head.add(hairCap);

  if (isFemale) {
    // Tied low bun / flowing back hair for natural Indian hairstyle
    const bun = new THREE.Mesh(geo(new THREE.SphereGeometry(0.068, 12, 10)), hairMat);
    bun.position.set(0, 0.19, -0.13);
    head.add(bun);
  } else if (hairStyle === 'parted') {
    const lock = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.034, 0.085, 6, 10)), hairMat);
    lock.rotation.z = Math.PI / 2 - 0.18;
    lock.position.set(0.018, 0.3, 0.032);
    head.add(lock);
  } else if (hairStyle === 'wavy') {
    for (const sx of [-0.035, 0, 0.035]) {
      const curl = new THREE.Mesh(geo(new THREE.SphereGeometry(0.044, 10, 8)), hairMat);
      curl.scale.set(1.0, 0.85, 1.25);
      curl.position.set(sx, 0.305, 0.02);
      head.add(curl);
    }
  } else if (hairStyle === 'styled') {
    for (let i = -1; i <= 1; i++) {
      const quiff = new THREE.Mesh(geo(new THREE.ConeGeometry(0.032, 0.072, 10)), hairMat);
      quiff.position.set(i * 0.035, 0.318, 0.04);
      quiff.rotation.x = 0.35;
      head.add(quiff);
    }
  }

  // Cap / Nehru Topi
  if (capStyle === 'baseball') {
    const capMat = mat(new THREE.MeshStandardMaterial({ color: capHex, roughness: 0.78 }));
    const capCrown = new THREE.Mesh(geo(new THREE.SphereGeometry(0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)), capMat);
    capCrown.position.y = 0.235;
    const capVisor = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.1, 0.12, 0.016, 16, 1, false, -Math.PI * 0.5, Math.PI)), capMat);
    capVisor.position.set(0, 0.246, 0.088);
    capVisor.rotation.x = 0.12;
    head.add(capCrown, capVisor);
  } else if (capStyle === 'nehru') {
    const topiMat = mat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 }));
    const topi = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.095, 0.118, 0.085, 16)), topiMat);
    topi.position.y = 0.29;
    topi.scale.set(0.84, 1, 1.15);
    head.add(topi);
  }

  // Articulated Sculpted Arms with smooth joint spheres & hands
  const longSleeve = outfit === 'jacket' || outfit === 'hoodie' || outfit === 'formal' || outfit === 'kurta';
  const makeArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (torsoRadiusW + 0.025), 1.43, 0);
    bodyPivot.add(shoulder);

    const deltoid = new THREE.Mesh(geo(new THREE.SphereGeometry(0.056, 10, 8)), shirtMat);
    shoulder.add(deltoid);

    const upper = new THREE.Mesh(geo(makeTaperedLimb(0.052, 0.047, 0.041, 0.27, 12)), shirtMat);
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Mesh(geo(new THREE.SphereGeometry(0.041, 8, 8)), longSleeve ? shirtMat : skinMat);
    elbow.position.y = -0.27;
    shoulder.add(elbow);

    const forearmPivot = new THREE.Group();
    forearmPivot.position.y = -0.27;
    shoulder.add(forearmPivot);

    const forearm = new THREE.Mesh(
      geo(makeTaperedLimb(0.042, 0.038, 0.03, 0.25, 12)),
      longSleeve ? shirtMat : skinMat
    );
    forearm.castShadow = true;
    forearmPivot.add(forearm);

    if (side === -1 && c?.watch) {
      const watchStrap = new THREE.Mesh(geo(new THREE.TorusGeometry(0.032, 0.008, 6, 12)), beltMat);
      watchStrap.rotation.x = Math.PI / 2;
      watchStrap.position.y = -0.22;
      const watchDial = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.017, 0.017, 0.012, 10)), goldMat);
      watchDial.rotation.z = Math.PI / 2;
      watchDial.position.set(-0.034, -0.22, 0);
      forearmPivot.add(watchStrap, watchDial);
    }

    // Sculpted palm + thumb
    const palm = new THREE.Mesh(geo(new THREE.SphereGeometry(0.036, 10, 8)), skinMat);
    palm.scale.set(0.75, 1.15, 0.95);
    palm.position.y = -0.27;
    const thumb = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.01, 0.024, 4, 6)), skinMat);
    thumb.position.set(-side * 0.016, -0.265, 0.026);
    thumb.rotation.x = 0.4;
    forearmPivot.add(palm, thumb);

    return { shoulder, forearmPivot };
  };

  const lArm = makeArm(-1);
  const rArm = makeArm(1);

  // Articulated Tapered Legs with knees & rounded shoes
  const makeLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.095, 0.87, 0);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(geo(makeTaperedLimb(0.076, 0.068, 0.056, 0.42, 12)), pantsMat);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Mesh(geo(new THREE.SphereGeometry(0.056, 10, 8)), pantsMat);
    knee.position.y = -0.42;
    hip.add(knee);

    const shinPivot = new THREE.Group();
    shinPivot.position.y = -0.42;
    hip.add(shinPivot);

    const shin = new THREE.Mesh(geo(makeTaperedLimb(0.056, 0.054, 0.04, 0.39, 12)), pantsMat);
    shin.castShadow = true;
    shinPivot.add(shin);

    // Sculpted curved sneaker / boot / jutti
    const shoeLen = c?.shoeType === 'jutti' ? 0.24 : 0.21;
    const shoeUpper = new THREE.Mesh(geo(new THREE.SphereGeometry(0.062, 12, 8)), shoeMat);
    shoeUpper.scale.set(0.84, 0.62, shoeLen / 0.12);
    shoeUpper.position.set(0, -0.415, 0.042);
    shoeUpper.castShadow = true;
    const sole = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.052, 0.056, 0.022, 12)), soleMat);
    sole.scale.set(0.9, 1.0, shoeLen / 0.11);
    sole.position.set(0, -0.44, 0.042);
    shinPivot.add(shoeUpper, sole);

    return { hip, shinPivot };
  };

  const lLeg = makeLeg(-1);
  const rLeg = makeLeg(1);

  const shadow = new THREE.Mesh(
    geo(new THREE.PlaneGeometry(0.95, 0.95)),
    mat(
      new THREE.MeshBasicMaterial({
        map: app.shadowTexture,
        color: 0x000000,
        transparent: true,
        opacity: app.shadowTexture ? 0.56 : 0.0,
        depthWrite: false,
      })
    )
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  // Attachable 3D branded shopping bag held in right hand
  const bagMat = mat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.62, metalness: 0.08 }));
  const bagHandleMat = mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }));
  const shoppingBag = new THREE.Group();
  shoppingBag.position.set(0.05, -0.35, 0.03);
  const bagBody = new THREE.Mesh(geo(new THREE.BoxGeometry(0.16, 0.24, 0.26)), bagMat);
  bagBody.position.y = -0.1;
  bagBody.castShadow = true;
  const bagStripe = new THREE.Mesh(geo(new THREE.BoxGeometry(0.166, 0.045, 0.266)), innerWhiteMat);
  bagStripe.position.y = -0.06;
  const bagHandle = new THREE.Mesh(geo(new THREE.TorusGeometry(0.065, 0.011, 6, 14, Math.PI)), bagHandleMat);
  bagHandle.position.y = 0.01;
  bagHandle.rotation.y = Math.PI / 2;
  shoppingBag.add(bagBody, bagStripe, bagHandle);
  shoppingBag.visible = false;
  rArm.forearmPivot.add(shoppingBag);

  const setShoppingBag = (visible: boolean, colorHex?: string) => {
    shoppingBag.visible = visible;
    if (colorHex) {
      try {
        bagMat.color.set(colorHex);
      } catch {
        // ignore invalid color string
      }
    }
  };

  return {
    group,
    bodyPivot,
    head,
    leftArm: lArm.shoulder,
    rightArm: rArm.shoulder,
    leftForearm: lArm.forearmPivot,
    rightForearm: rArm.forearmPivot,
    leftLeg: lLeg.hip,
    rightLeg: rLeg.hip,
    leftShin: lLeg.shinPivot,
    rightShin: rLeg.shinPivot,
    shadow,
    setShoppingBag,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export function animateHuman(
  human: ArticulatedHuman,
  phase: number,
  speedRatio: number,
  isAirborne: boolean,
  dt: number
) {
  const k = Math.min(1, dt * 12);
  const lerp = THREE.MathUtils.lerp;

  if (isAirborne) {
    human.leftLeg.rotation.x = lerp(human.leftLeg.rotation.x, -0.45, k);
    human.rightLeg.rotation.x = lerp(human.rightLeg.rotation.x, 0.35, k);
    human.leftShin.rotation.x = lerp(human.leftShin.rotation.x, 0.65, k);
    human.rightShin.rotation.x = lerp(human.rightShin.rotation.x, 0.55, k);
    human.leftArm.rotation.x = lerp(human.leftArm.rotation.x, -0.75, k);
    human.rightArm.rotation.x = lerp(human.rightArm.rotation.x, -0.55, k);
    human.bodyPivot.position.y = lerp(human.bodyPivot.position.y, 0.02, k);
    return;
  }

  if (speedRatio < 0.05) {
    const breath = Math.sin(phase * 1.8) * 0.014;
    human.bodyPivot.position.y = lerp(human.bodyPivot.position.y, breath, k);
    human.leftLeg.rotation.x = lerp(human.leftLeg.rotation.x, 0, k);
    human.rightLeg.rotation.x = lerp(human.rightLeg.rotation.x, 0, k);
    human.leftShin.rotation.x = lerp(human.leftShin.rotation.x, 0, k);
    human.rightShin.rotation.x = lerp(human.rightShin.rotation.x, 0, k);
    human.leftArm.rotation.x = lerp(human.leftArm.rotation.x, 0.04, k);
    human.rightArm.rotation.x = lerp(human.rightArm.rotation.x, -0.04, k);
    human.leftForearm.rotation.x = lerp(human.leftForearm.rotation.x, -0.14, k);
    human.rightForearm.rotation.x = lerp(human.rightForearm.rotation.x, -0.14, k);
    human.head.rotation.y = lerp(human.head.rotation.y, Math.sin(phase * 0.7) * 0.09, k);
    human.bodyPivot.rotation.x = lerp(human.bodyPivot.rotation.x, 0, k);
    return;
  }

  const swing = 0.62 * speedRatio;
  const s = Math.sin(phase);
  const c = Math.cos(phase);

  human.leftLeg.rotation.x = lerp(human.leftLeg.rotation.x, s * swing, k);
  human.rightLeg.rotation.x = lerp(human.rightLeg.rotation.x, -s * swing, k);
  human.leftShin.rotation.x = lerp(human.leftShin.rotation.x, Math.max(0, -c) * 0.68 * speedRatio, k);
  human.rightShin.rotation.x = lerp(human.rightShin.rotation.x, Math.max(0, c) * 0.68 * speedRatio, k);

  human.leftArm.rotation.x = lerp(human.leftArm.rotation.x, -s * swing * 0.85, k);
  human.rightArm.rotation.x = lerp(human.rightArm.rotation.x, s * swing * 0.85, k);
  human.leftForearm.rotation.x = lerp(human.leftForearm.rotation.x, -0.28 - 0.34 * speedRatio, k);
  human.rightForearm.rotation.x = lerp(human.rightForearm.rotation.x, -0.28 - 0.34 * speedRatio, k);

  // Natural forward sprint lean & subtle torso counter-twist
  human.bodyPivot.rotation.x = lerp(human.bodyPivot.rotation.x, 0.055 * speedRatio, k);
  human.bodyPivot.rotation.y = lerp(human.bodyPivot.rotation.y, s * 0.05 * speedRatio, k);
  human.bodyPivot.position.y = lerp(human.bodyPivot.position.y, Math.abs(Math.sin(phase)) * 0.052 * speedRatio, k);
  human.head.rotation.y = lerp(human.head.rotation.y, 0, k);
}

export function poseHumanDriving(human: ArticulatedHuman, steerAngle: number) {
  human.bodyPivot.position.y = -0.32;
  human.bodyPivot.rotation.x = -0.06;
  human.bodyPivot.rotation.y = 0;
  human.leftLeg.rotation.x = -1.32;
  human.rightLeg.rotation.x = -1.28;
  human.leftShin.rotation.x = 1.25;
  human.rightShin.rotation.x = 1.2;
  human.leftArm.rotation.x = -0.88 - steerAngle * 0.14;
  human.rightArm.rotation.x = -0.88 + steerAngle * 0.14;
  human.leftForearm.rotation.x = -0.62;
  human.rightForearm.rotation.x = -0.62;
  human.head.rotation.y = -steerAngle * 0.25;
}

export function poseHumanSitting(human: ArticulatedHuman) {
  human.bodyPivot.position.y = -0.36;
  human.bodyPivot.rotation.x = 0.02;
  human.leftLeg.rotation.x = -1.42;
  human.rightLeg.rotation.x = -1.42;
  human.leftShin.rotation.x = 1.42;
  human.rightShin.rotation.x = 1.42;
  human.leftArm.rotation.x = -0.32;
  human.rightArm.rotation.x = -0.32;
  human.leftForearm.rotation.x = -0.85;
  human.rightForearm.rotation.x = -0.85;
}
