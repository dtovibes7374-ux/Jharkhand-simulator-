import * as THREE from 'three';
import { PhysicsWorld } from '../PhysicsWorld';
import type { ProceduralTexturePack } from '../textures';
import type { HousePlotDef } from './DistrictTypes';

export interface SharedPrefabMaterials {
  concreteMat: THREE.MeshStandardMaterial;
  plinthMat: THREE.MeshStandardMaterial;
  darkMetalMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  glassDarkMat: THREE.MeshStandardMaterial;
  tankBlueMat: THREE.MeshStandardMaterial;
  shutterMat: THREE.MeshStandardMaterial;
  compoundWallMat: THREE.MeshStandardMaterial;
  pillarMat: THREE.MeshStandardMaterial;
  interiorFloorMat: THREE.MeshStandardMaterial;
  interiorWallMat: THREE.MeshStandardMaterial;
}

export interface PrefabFactoryContext {
  textures: ProceduralTexturePack;
  physics: PhysicsWorld;
  maxAnisotropy: number;
  shared: SharedPrefabMaterials;
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
}

export function createSharedPrefabMaterials(
  textures: ProceduralTexturePack,
  trackMat: <T extends THREE.Material>(m: T) => T
): SharedPrefabMaterials {
  return {
    concreteMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc8c3b8,
        roughness: 0.9,
        metalness: 0.02,
        bumpMap: textures.concreteBump,
        bumpScale: 0.035,
      })
    ),
    plinthMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8f887d,
        roughness: 0.94,
        metalness: 0.02,
      })
    ),
    darkMetalMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x262d36,
        roughness: 0.42,
        metalness: 0.72,
      })
    ),
    woodMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6b4423,
        roughness: 0.86,
        metalness: 0.02,
      })
    ),
    glassDarkMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x162436,
        roughness: 0.14,
        metalness: 0.78,
        envMapIntensity: 1.25,
      })
    ),
    tankBlueMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0c4a6e,
        roughness: 0.46,
        metalness: 0.08,
      })
    ),
    shutterMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x4b5563,
        roughness: 0.52,
        metalness: 0.62,
      })
    ),
    compoundWallMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd8cfc2,
        roughness: 0.9,
        metalness: 0.02,
        bumpMap: textures.concreteBump,
        bumpScale: 0.03,
      })
    ),
    pillarMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb5ab9b,
        roughness: 0.86,
        metalness: 0.02,
      })
    ),
    interiorFloorMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6dcc8,
        roughness: 0.76,
      })
    ),
    interiorWallMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf7f1e3,
        roughness: 0.88,
      })
    ),
  };
}

function makeHousePlateTexture(
  houseNumber: string,
  title: string,
  hindi: string,
  accentHex: string,
  isMarket: boolean,
  badgeLabel: string,
  ctx: PrefabFactoryContext
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = isMarket ? 160 : 128;
  const g = canvas.getContext('2d')!;

  g.fillStyle = isMarket ? accentHex : '#1e293b';
  g.fillRect(0, 0, canvas.width, canvas.height);

  g.strokeStyle = isMarket ? '#fef08a' : '#f59e0b';
  g.lineWidth = 8;
  g.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  if (isMarket) {
    g.fillStyle = '#fef08a';
    g.font = 'bold 34px sans-serif';
    g.textAlign = 'center';
    g.fillText(title.toUpperCase(), canvas.width / 2, 54);
    g.fillStyle = '#ffffff';
    g.font = 'bold 28px sans-serif';
    g.fillText(hindi, canvas.width / 2, 98);
    g.fillStyle = '#fde68a';
    g.font = 'bold 20px monospace';
    g.fillText(houseNumber, canvas.width / 2, 136);
  } else {
    g.fillStyle = '#f59e0b';
    g.fillRect(14, 14, 152, 100);
    g.fillStyle = '#0f172a';
    g.font = 'bold 24px monospace';
    g.textAlign = 'center';
    g.fillText(houseNumber.replace(/^[A-Z]+-/, ''), 90, 58);
    g.font = 'bold 17px sans-serif';
    g.fillText(badgeLabel.toUpperCase(), 90, 90);

    g.fillStyle = '#fef9c3';
    g.font = 'bold 28px sans-serif';
    g.textAlign = 'left';
    g.fillText(title.slice(0, 18), 182, 54);
    g.fillStyle = '#e2e8f0';
    g.font = '24px sans-serif';
    g.fillText(hindi.slice(0, 20), 182, 96);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = ctx.maxAnisotropy;
  return ctx.trackTex(tex);
}

/**
 * Builds a realistic multi-part Indian/Jharkhand building prefab with plinth,
 * varied roof geometry, recessed windows, chhajja sunshades, balconies,
 * overhead water tank, optional compound wall + open iron gate, crisp
 * house-number nameplate, and aligned physics colliders.
 */
export function buildDistrictHousePrefab(
  plot: HousePlotDef,
  ctx: PrefabFactoryContext,
  wallMatCache: Map<number, THREE.MeshStandardMaterial>,
  roofMatCache: Map<number, THREE.MeshStandardMaterial>,
  accentMatCache: Map<number, THREE.MeshStandardMaterial>
): THREE.Group {
  const { shared, trackGeo, trackMat, physics, textures } = ctx;
  const g = new THREE.Group();
  const baseY = physics.groundHeightAt(plot.x, plot.z);
  g.position.set(plot.x, baseY, plot.z);
  g.rotation.y = plot.rotY;

  const getWallMat = (color: number) => {
    let m = wallMatCache.get(color);
    if (!m) {
      m = trackMat(
        new THREE.MeshStandardMaterial({
          color,
          roughness: plot.style === 'khaprail_mud' ? 0.94 : 0.85,
          metalness: 0.02,
          bumpMap: textures.concreteBump,
          bumpScale: plot.style === 'khaprail_mud' ? 0.06 : 0.035,
        })
      );
      wallMatCache.set(color, m);
    }
    return m;
  };
  const getRoofMat = (color: number) => {
    let m = roofMatCache.get(color);
    if (!m) {
      m = trackMat(
        new THREE.MeshStandardMaterial({
          color,
          roughness: plot.roofStyle === 'tin_sloped' ? 0.44 : 0.82,
          metalness: plot.roofStyle === 'tin_sloped' ? 0.52 : 0.04,
        })
      );
      roofMatCache.set(color, m);
    }
    return m;
  };
  const getAccentMat = (color: number) => {
    let m = accentMatCache.get(color);
    if (!m) {
      m = trackMat(
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.72,
          metalness: 0.06,
        })
      );
      accentMatCache.set(color, m);
    }
    return m;
  };

  const w = plot.w;
  const d = plot.d;
  const isHighrise = plot.style === 'highrise_tower';
  const floorH =
    plot.style === 'khaprail_mud' || plot.style === 'brick_tin'
      ? 3.2
      : isHighrise
        ? 3.45
        : 3.35;
  const totalH = plot.floors * floorH;
  const plinthH = 0.42;
  const wallMat = getWallMat(plot.wallColor);
  const roofMat = getRoofMat(plot.roofColor);
  const accentMat = getAccentMat(plot.accentColor);
  const isMarket = plot.style === 'market_shop';

  // 1) Raised grounding plinth
  const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.65, plinthH, d + 0.85)), shared.plinthMat);
  plinth.position.y = plinthH * 0.5;
  plinth.receiveShadow = true;
  g.add(plinth);

  // 2) Main structural body (hollow walkable shell for showcase enterable homes)
  const frontZ = d * 0.5;
  if (plot.enterable) {
    // Interior floor pad
    const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.4, 0.14, d - 0.4)), shared.interiorFloorMat);
    floor.position.y = plinthH + 0.05;
    floor.receiveShadow = true;
    g.add(floor);
    physics.addFloor(`${plot.id}_floor`, plot.x, plot.z, w - 0.3, d - 0.3, baseY + plinthH + 0.12, 0.6);

    const t = 0.32;
    const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, totalH, t)), wallMat);
    backWall.position.set(0, plinthH + totalH * 0.5, -d * 0.5 + t * 0.5);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    g.add(backWall);

    const sideL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t, totalH, d)), wallMat);
    sideL.position.set(-w * 0.5 + t * 0.5, plinthH + totalH * 0.5, 0);
    sideL.castShadow = true;
    g.add(sideL);

    const sideR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t, totalH, d)), wallMat);
    sideR.position.set(w * 0.5 - t * 0.5, plinthH + totalH * 0.5, 0);
    sideR.castShadow = true;
    g.add(sideR);

    // Front wall split around a clear 2.0m doorway gap
    const wingW = (w - 2.2) * 0.5;
    const frontL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(wingW, totalH, t)), wallMat);
    frontL.position.set(-w * 0.5 + wingW * 0.5, plinthH + totalH * 0.5, frontZ - t * 0.5);
    frontL.castShadow = true;
    const frontR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(wingW, totalH, t)), wallMat);
    frontR.position.set(w * 0.5 - wingW * 0.5, plinthH + totalH * 0.5, frontZ - t * 0.5);
    frontR.castShadow = true;
    const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, totalH - 2.45, t)), wallMat);
    lintel.position.set(0, plinthH + 2.45 + (totalH - 2.45) * 0.5, frontZ - t * 0.5);
    g.add(frontL, frontR, lintel);

    // Subtle interior wall partition + table prop
    const table = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.78, 1.0)), shared.woodMat);
    table.position.set(-w * 0.22, plinthH + 0.45, -d * 0.16);
    g.add(table);

    // Wall-aligned solid colliders leaving doorway open (world-axis approx for 0/PI)
    const sign = Math.abs(Math.cos(plot.rotY) - 1) < 0.2 ? 1 : -1;
    physics.addBox(`${plot.id}_bw`, plot.x, plot.z - sign * (d * 0.5 - 0.2), w, 0.45, baseY + totalH + 1);
    physics.addBox(`${plot.id}_lw`, plot.x - sign * (w * 0.5 - 0.2), plot.z, 0.45, d, baseY + totalH + 1);
    physics.addBox(`${plot.id}_rw`, plot.x + sign * (w * 0.5 - 0.2), plot.z, 0.45, d, baseY + totalH + 1);
    physics.addBox(`${plot.id}_fl`, plot.x - sign * (w * 0.5 - wingW * 0.5), plot.z + sign * (frontZ - 0.2), wingW, 0.45, baseY + totalH + 1);
    physics.addBox(`${plot.id}_fr`, plot.x + sign * (w * 0.5 - wingW * 0.5), plot.z + sign * (frontZ - 0.2), wingW, 0.45, baseY + totalH + 1);
  } else {
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, totalH, d)), wallMat);
    body.position.y = plinthH + totalH * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const rot90 = Math.abs(Math.sin(plot.rotY)) > 0.7;
    physics.addBox(
      plot.id,
      plot.x,
      plot.z,
      rot90 ? d : w,
      rot90 ? w : d,
      baseY + plinthH + totalH + 0.5
    );
  }

  // 3) Decorative painted waist band + corner pilasters
  const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.14, 0.28, d + 0.14)), accentMat);
  band.position.y = plinthH + 1.05;
  g.add(band);

  if (plot.floors >= 2) {
    const midBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.18, 0.24, d + 0.18)), accentMat);
    midBand.position.y = plinthH + floorH;
    g.add(midBand);
  }

  // 4) Roof styles (khaprail sloped terracotta, sloped tin sheet, flat concrete parapet + mumty)
  if (plot.roofStyle === 'khaprail_sloped' || plot.roofStyle === 'tin_sloped') {
    const roofH = plot.roofStyle === 'khaprail_sloped' ? 1.85 : 1.15;
    const slopeLen = d * 0.62;
    const slopeAngle = Math.atan2(roofH, d * 0.5);
    const slabGeo = trackGeo(new THREE.BoxGeometry(w + 1.3, 0.18, slopeLen));
    const frontSlope = new THREE.Mesh(slabGeo, roofMat);
    frontSlope.position.set(0, plinthH + totalH + roofH * 0.45, d * 0.27);
    frontSlope.rotation.x = slopeAngle;
    frontSlope.castShadow = true;
    const backSlope = new THREE.Mesh(slabGeo, roofMat);
    backSlope.position.set(0, plinthH + totalH + roofH * 0.45, -d * 0.27);
    backSlope.rotation.x = -slopeAngle;
    backSlope.castShadow = true;
    const ridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 1.35, 0.26, 0.36)), accentMat);
    ridge.position.set(0, plinthH + totalH + roofH * 0.92, 0);
    g.add(frontSlope, backSlope, ridge);

    // Front veranda (baramda) shade & timber posts
    const porchRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.88, 0.14, 2.0)), roofMat);
    porchRoof.position.set(0, plinthH + 2.55, frontZ + 0.95);
    porchRoof.rotation.x = 0.2;
    g.add(porchRoof);
    for (const px of [-w * 0.38, 0, w * 0.38]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.45, 7)), shared.woodMat);
      post.position.set(px, plinthH + 1.22, frontZ + 1.72);
      g.add(post);
    }
  } else {
    // Concrete parapet slab
    const roofBaseY = plinthH + totalH;
    const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.55, 0.26, d + 0.55)), shared.concreteMat);
    slab.position.y = roofBaseY + 0.12;
    g.add(slab);
    const pH = 0.72;
    const pw = 0.24;
    const pF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.55, pH, pw)), accentMat);
    pF.position.set(0, roofBaseY + 0.24 + pH * 0.5, d * 0.5 + 0.16);
    const pB = pF.clone();
    pB.position.z = -d * 0.5 - 0.16;
    const pL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pw, pH, d + 0.3)), accentMat);
    pL.position.set(-w * 0.5 - 0.16, roofBaseY + 0.24 + pH * 0.5, 0);
    const pR = pL.clone();
    pR.position.x = w * 0.5 + 0.16;
    g.add(pF, pB, pL, pR);

    if (plot.roofStyle === 'terraced_dual') {
      const mumty = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.36, 2.15, d * 0.38)), wallMat);
      mumty.position.set(-w * 0.2, roofBaseY + 1.15, -d * 0.18);
      mumty.castShadow = true;
      g.add(mumty);
    }
    if (plot.hasWaterTank) {
      const stand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.5, 1.15)), shared.concreteMat);
      stand.position.set(w * 0.25, roofBaseY + 0.45, -d * 0.22);
      const tank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 1.25, 12)), shared.tankBlueMat);
      tank.position.set(w * 0.25, roofBaseY + 1.32, -d * 0.22);
      g.add(stand, tank);
    }
  }

  // 5) Doors / Shop Shutters / Windows / Balconies
  if (isMarket) {
    // Market shop rolling shutter + colorful sloped awning
    const shutter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.62, 2.65, 0.14)), shared.shutterMat);
    shutter.position.set(0, plinthH + 1.32, frontZ + 0.04);
    g.add(shutter);

    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.94, 0.14, 2.2)), accentMat);
    awning.position.set(0, plinthH + 2.95, frontZ + 1.02);
    awning.rotation.x = 0.24;
    awning.castShadow = true;
    g.add(awning);

    // Side display window
    for (const sx of [-w * 0.39, w * 0.39]) {
      const sw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 1.5, 0.12)), shared.glassDarkMat);
      sw.position.set(sx, plinthH + 1.65, frontZ + 0.05);
      g.add(sw);
    }
  } else {
    if (!plot.enterable) {
      const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 2.25, 0.14)), shared.woodMat);
      door.position.set(0, plinthH + 1.12, frontZ + 0.04);
      g.add(door);
    }
    // Recessed front windows with chhajja sunshades per floor
    for (let fl = 0; fl < plot.floors; fl++) {
      const wy = plinthH + fl * floorH + 1.75;
      for (const wx of [-w * 0.31, w * 0.31]) {
        const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 1.18, 0.12)), shared.glassDarkMat);
        win.position.set(wx, wy, frontZ + 0.04);
        const shade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 0.12, 0.52)), shared.concreteMat);
        shade.position.set(wx, wy + 0.72, frontZ + 0.25);
        g.add(win, shade);
      }
      if (fl >= 1) {
        const centerWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 1.15, 0.12)), shared.glassDarkMat);
        centerWin.position.set(0, wy, frontZ + 0.04);
        g.add(centerWin);
      }
    }
    // Projecting balcony with metal railing
    if (plot.hasBalcony && plot.floors >= 2) {
      const by = plinthH + floorH;
      const bDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.58, 0.18, 1.25)), shared.concreteMat);
      bDeck.position.set(0, by, frontZ + 0.6);
      const bRailTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.58, 0.09, 0.09)), shared.darkMetalMat);
      bRailTop.position.set(0, by + 0.96, frontZ + 1.16);
      g.add(bDeck, bRailTop);
      for (let i = -2; i <= 2; i++) {
        const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.92, 0.06)), shared.darkMetalMat);
        post.position.set(i * (w * 0.13), by + 0.5, frontZ + 1.16);
        g.add(post);
      }
    }
  }

  // 6) Crisp House-Number / Shop Nameplate Texture
  const accentHex = '#' + plot.accentColor.toString(16).padStart(6, '0');
  const badgeLabel = plot.houseNumber.startsWith('RNC')
    ? 'RANCHI'
    : plot.houseNumber.startsWith('GR')
      ? 'GARHWA'
      : plot.houseNumber.startsWith('CH')
        ? 'CHATRA'
        : 'PALAMU';
  const plateTex = makeHousePlateTexture(plot.houseNumber, plot.name, plot.hindiName, accentHex, isMarket, badgeLabel, ctx);
  const plateMat = trackMat(new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.42, metalness: 0.06 }));
  if (isMarket) {
    const signBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.86, 1.25, 0.22)), plateMat);
    signBoard.position.set(0, plinthH + 3.55, frontZ + 0.14);
    g.add(signBoard);
  } else {
    const plate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(isHighrise ? 4.4 : 3.2, isHighrise ? 1.05 : 0.82, 0.14)), plateMat);
    plate.position.set(0, plinthH + (isHighrise ? 3.2 : 2.75), frontZ + 0.12);
    g.add(plate);
  }

  // 7) Compound wall with open iron gate gap (no collision blocking entrance!)
  if (plot.hasCompoundWall) {
    const cwZ = frontZ + 2.35;
    const cwW = w + 1.8;
    const gateW = 2.6;
    const segW = Math.max(1.2, (cwW - gateW) * 0.5);
    const leftWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(segW, 1.25, 0.22)), shared.compoundWallMat);
    leftWall.position.set(-cwW * 0.5 + segW * 0.5, 0.62, cwZ);
    const rightWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(segW, 1.25, 0.22)), shared.compoundWallMat);
    rightWall.position.set(cwW * 0.5 - segW * 0.5, 0.62, cwZ);
    g.add(leftWall, rightWall);

    if (plot.hasGate) {
      for (const gx of [-gateW * 0.5 - 0.16, gateW * 0.5 + 0.16]) {
        const pil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 1.65, 0.36)), shared.pillarMat);
        pil.position.set(gx, 0.82, cwZ);
        g.add(pil);
      }
      // Subtle open iron gate leaf on one side
      const gateLeaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 1.22, 0.06)), shared.darkMetalMat);
      gateLeaf.position.set(-gateW * 0.5 + 0.2, 0.68, cwZ + 0.52);
      gateLeaf.rotation.y = Math.PI * 0.36;
      g.add(gateLeaf);
    }
  }

  return g;
}
