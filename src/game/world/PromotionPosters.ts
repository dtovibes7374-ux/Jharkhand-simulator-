import * as THREE from 'three';
import { SHOP_LOCATIONS } from '../city/CityData';
import { PhysicsWorld } from '../PhysicsWorld';
import { getActivePromoLinks, getPromotionSettings } from '../promotion/PromotionConfig';

type PromoPosterVariant = 'billboard' | 'bus' | 'shop' | 'standee';

function createPromoPosterTexture(
  variant: PromoPosterVariant,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const activeLinks = getActivePromoLinks();
  const yt = activeLinks.find((l) => l.id === 'youtube');
  const ig1 = activeLinks.find((l) => l.id === 'instagram_abhisa');
  const ig2 = activeLinks.find((l) => l.id === 'instagram_dto');

  const isWide = variant === 'billboard' || variant === 'bus';
  const isStandee = variant === 'standee';
  const w = isStandee ? 512 : isWide ? 1024 : 768;
  const h = isStandee ? 768 : isWide ? 512 : 300;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    fallback.colorSpace = THREE.SRGBColorSpace;
    return fallback;
  }

  // Deep cinematic gradient background inspired by Jharkhand dusk
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#090d16');
  bg.addColorStop(0.55, '#1e1b2e');
  bg.addColorStop(1, '#3b0f18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative diagonal stripes
  ctx.save();
  ctx.fillStyle = 'rgba(245, 158, 11, 0.08)';
  ctx.beginPath();
  ctx.moveTo(w * 0.62, 0);
  ctx.lineTo(w * 0.85, 0);
  ctx.lineTo(w * 0.55, h);
  ctx.lineTo(w * 0.32, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Outer golden border frame
  const pad = isStandee ? 18 : 16;
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = isStandee ? 8 : 6;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

  // Top "प्रचार" disclosure tag
  const badgeW = isStandee ? 128 : 120;
  const badgeH = isStandee ? 40 : 34;
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(pad + 18, pad + 16, badgeW, badgeH);
  ctx.fillStyle = '#0f172a';
  ctx.font = `900 ${isStandee ? 22 : 19}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('प्रचार', pad + 18 + badgeW / 2, pad + 16 + badgeH / 2 + 1);

  if (variant === 'shop') {
    // Compact crisp horizontal banner for shop canopies
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 42px sans-serif';
    ctx.fillText('JHARKHAND LIFE', pad + 160, h * 0.34);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px sans-serif';
    ctx.fillText('ABHISHA GAMING', pad + 160, h * 0.59);

    // Valid handle pill on the right / bottom
    const line = [yt ? `YouTube: ${yt.handle}` : '', ig1 ? `IG: ${ig1.handle}` : '', ig2 ? ig2.handle : '']
      .filter(Boolean)
      .join('  ·  ');
    if (line) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(pad + 18, h - pad - 58, w - pad * 2 - 36, 44);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '800 22px sans-serif';
      ctx.fillText(line, w / 2, h - pad - 35);
    }
  } else if (isStandee) {
    // Tall A-frame vertical standee poster
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f59e0b';
    ctx.font = '800 24px sans-serif';
    ctx.fillText('OFFICIAL CREATOR', w / 2, 145);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 54px sans-serif';
    ctx.fillText('JHARKHAND', w / 2, 225);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 58px sans-serif';
    ctx.fillText('LIFE', w / 2, 290);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(80, 345);
    ctx.lineTo(w - 80, 345);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 32px sans-serif';
    ctx.fillText('ABHISHA GAMING', w / 2, 410);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('नए गेमप्ले और अपडेट्स', w / 2, 455);

    // YouTube badge (only if valid)
    let rowY = 540;
    if (yt) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(52, rowY - 38, w - 104, 76);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 26px sans-serif';
      ctx.fillText(`▶ ${yt.handle}`, w / 2, rowY - 8);
      ctx.font = '700 18px sans-serif';
      ctx.fillText('YouTube · Subscribe', w / 2, rowY + 20);
      rowY += 96;
    }
    if (ig1) {
      ctx.fillStyle = '#be185d';
      ctx.fillRect(52, rowY - 34, w - 104, 68);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px sans-serif';
      ctx.fillText(`IG: ${ig1.handle}`, w / 2, rowY + 2);
      rowY += 86;
    }
    if (ig2) {
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(52, rowY - 34, w - 104, 68);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px sans-serif';
      ctx.fillText(`IG: ${ig2.handle}`, w / 2, rowY + 2);
    }
  } else {
    // Wide 2:1 Billboard & Bus Stand Poster
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '800 26px sans-serif';
    ctx.fillText('OFFICIAL GAME CREATOR · झारखंड लाइफ़', pad + 162, pad + 35);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 84px sans-serif';
    ctx.fillText('JHARKHAND LIFE', pad + 38, 175);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 52px sans-serif';
    ctx.fillText('ABHISHA GAMING', pad + 38, 250);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 28px sans-serif';
    ctx.fillText(
      variant === 'bus'
        ? 'राँची · पलामू · नेतरहाट · चतरा — नए वीडियो देखें!'
        : 'Gameplay · Updates · Shorts · Hindi Story Mode',
      pad + 38,
      310
    );

    // Bottom horizontal CTA bar with valid handles only
    let chipX = pad + 38;
    const chipY = 378;
    if (yt) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(chipX, chipY, 445, 76);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px sans-serif';
      ctx.fillText(`▶  ${yt.handle}`, chipX + 24, chipY + 30);
      ctx.font = '700 18px sans-serif';
      ctx.fillStyle = '#fee2e2';
      ctx.fillText('YouTube Channel · Subscribe', chipX + 24, chipY + 57);
      chipX += 465;
    }
    if (ig1) {
      ctx.fillStyle = '#be185d';
      ctx.fillRect(chipX, chipY, 240, 76);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px sans-serif';
      ctx.fillText(ig1.handle, chipX + 18, chipY + 30);
      ctx.font = '700 16px sans-serif';
      ctx.fillText('Instagram · Follow', chipX + 18, chipY + 56);
      chipX += 256;
    }
    if (ig2) {
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(chipX, chipY, 220, 76);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px sans-serif';
      ctx.fillText(ig2.handle, chipX + 18, chipY + 30);
      ctx.font = '700 16px sans-serif';
      ctx.fillText('Instagram · Follow', chipX + 18, chipY + 56);
    }

    // Play badge graphic on the right side for visual punch
    ctx.save();
    ctx.translate(w - 150, 190);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(0, 0, 78, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-22, -32);
    ctx.lineTo(38, 0);
    ctx.lineTo(-22, 32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

export function buildPromotionPosters(
  parent: THREE.Group,
  physics: PhysicsWorld,
  maxAnisotropy: number,
  disposables: { dispose: () => void }[]
): void {
  const cfg = getPromotionSettings();
  if (!cfg.enabled) return;

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const billboardTex = createPromoPosterTexture('billboard', maxAnisotropy);
  const busTex = createPromoPosterTexture('bus', maxAnisotropy);
  const shopTex = createPromoPosterTexture('shop', maxAnisotropy);
  const standeeTex = createPromoPosterTexture('standee', maxAnisotropy);
  disposables.push(billboardTex, busTex, shopTex, standeeTex);

  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.78 }));
  const trimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.55 }));
  const backMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75, metalness: 0.25 }));
  const lampMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd580, emissiveIntensity: 0.9 })
  );

  const posterMatBillboard = trackMat(
    new THREE.MeshStandardMaterial({
      map: billboardTex,
      roughness: 0.42,
      metalness: 0.05,
      emissive: 0x1a1410,
      emissiveMap: billboardTex,
      emissiveIntensity: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const posterMatBus = trackMat(
    new THREE.MeshStandardMaterial({
      map: busTex,
      roughness: 0.38,
      metalness: 0.05,
      emissive: 0x1f1912,
      emissiveMap: busTex,
      emissiveIntensity: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const posterMatShop = trackMat(
    new THREE.MeshStandardMaterial({
      map: shopTex,
      roughness: 0.46,
      metalness: 0.04,
      emissive: 0x181410,
      emissiveMap: shopTex,
      emissiveIntensity: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const posterMatStandee = trackMat(
    new THREE.MeshStandardMaterial({
      map: standeeTex,
      roughness: 0.44,
      metalness: 0.04,
      emissive: 0x16120e,
      emissiveMap: standeeTex,
      emissiveIntensity: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  // Helper: Grounded twin-pole steel billboard hoarding (double-sided, zero floating)
  const addRoadsideBillboard = (
    id: string,
    x: number,
    z: number,
    rotY: number,
    width = 8.0,
    height = 4.0,
    bottomHeight = 4.0,
    useBusStyle = false
  ) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const poleH = bottomHeight + height + 0.2;
    const poleGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.24, poleH, 8));
    const footGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.52, 0.36, 8));
    for (const sx of [-width * 0.33, width * 0.33]) {
      const foot = new THREE.Mesh(footGeo, backMat);
      foot.position.set(sx, 0.18, 0);
      foot.receiveShadow = true;
      const pole = new THREE.Mesh(poleGeo, steelMat);
      pole.position.set(sx, poleH * 0.5, 0);
      pole.castShadow = true;
      g.add(foot, pole);
    }

    const frameY = bottomHeight + height * 0.5;
    // Steel frame housing
    const backing = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width + 0.36, height + 0.36, 0.38)),
      steelMat
    );
    backing.position.set(0, frameY, 0);
    backing.castShadow = true;
    g.add(backing);

    // Subtle gold top/bottom accent rails
    const railGeo = trackGeo(new THREE.BoxGeometry(width + 0.42, 0.12, 0.44));
    const topRail = new THREE.Mesh(railGeo, trimMat);
    topRail.position.set(0, frameY + height * 0.5 + 0.18, 0);
    const botRail = new THREE.Mesh(railGeo, trimMat);
    botRail.position.set(0, frameY - height * 0.5 - 0.18, 0);
    g.add(topRail, botRail);

    // Double-sided high-res poster faces offset 0.21m from center so zero z-fighting
    const faceGeo = trackGeo(new THREE.PlaneGeometry(width, height));
    const mat = useBusStyle ? posterMatBus : posterMatBillboard;
    const frontFace = new THREE.Mesh(faceGeo, mat);
    frontFace.position.set(0, frameY, 0.21);
    const backFace = new THREE.Mesh(faceGeo, mat);
    backFace.position.set(0, frameY, -0.21);
    backFace.rotation.y = Math.PI;
    g.add(frontFace, backFace);

    // Overhead spotlight arms
    const armGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.08, 0.9));
    const hoodGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.1, 0.2));
    for (const side of [-1, 1]) {
      for (const lx of [-width * 0.28, width * 0.28]) {
        const arm = new THREE.Mesh(armGeo, steelMat);
        arm.position.set(lx, frameY + height * 0.5 + 0.28, side * 0.5);
        const lamp = new THREE.Mesh(hoodGeo, lampMat);
        lamp.position.set(lx, frameY + height * 0.5 + 0.24, side * 0.92);
        g.add(arm, lamp);
      }
    }

    parent.add(g);
    physics.addBox(`promo_bb_${id}`, x, z, Math.max(2.0, width * 0.72), 1.4, 3.0);
  };

  // Helper: Compact grounded sidewalk A-frame standee near markets/shops
  const addStandee = (x: number, z: number, rotY: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const boardW = 0.92;
    const boardH = 1.38;
    const frame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(boardW + 0.1, boardH + 0.12, 0.09)),
      steelMat
    );
    frame.position.set(0, 0.88, 0);
    frame.castShadow = true;
    const standGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.9, 0.07));
    for (const sx of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(standGeo, steelMat);
      leg.position.set(sx, 0.45, 0);
      g.add(leg);
    }
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(boardW + 0.18, 0.08, 0.46)), backMat);
    base.position.set(0, 0.04, 0);
    const faceGeo = trackGeo(new THREE.PlaneGeometry(boardW, boardH));
    const f1 = new THREE.Mesh(faceGeo, posterMatStandee);
    f1.position.set(0, 0.88, 0.052);
    const f2 = new THREE.Mesh(faceGeo, posterMatStandee);
    f2.position.set(0, 0.88, -0.052);
    f2.rotation.y = Math.PI;
    g.add(frame, base, f1, f2);
    parent.add(g);
  };

  // 1. ROADSIDE BILLBOARDS (strategic intersections, highways & district approaches)
  addRoadsideBillboard('redma', 18, 22, -Math.PI * 0.25, 7.6, 3.8, 4.0);
  addRoadsideBillboard('south_redma', 14, 78, 0, 8.2, 4.1, 4.2);
  addRoadsideBillboard('north_redma', -15, -78, Math.PI, 7.8, 3.9, 4.2);
  addRoadsideBillboard('east_showroom', 142, 40, -Math.PI * 0.5, 8.2, 4.1, 4.2);
  addRoadsideBillboard('west_highway', -92, 18, Math.PI * 0.5, 8.0, 4.0, 4.2);
  addRoadsideBillboard('netarhat_rd', 32, 152, Math.PI, 8.2, 4.1, 4.2);
  addRoadsideBillboard('chatra_rd', 438, 36, -Math.PI * 0.5, 8.0, 4.0, 4.2);

  // 2. SHOP CANOPY FASCIA POSTERS (exact match to 3.6m shop canopies in CityBuilder.ts)
  for (const shop of SHOP_LOCATIONS) {
    const canopyZ = shop.z + (shop.faceYaw === 0 ? -1.4 : 1.4);
    const sg = new THREE.Group();
    sg.position.set(shop.x, 3.16, canopyZ);
    sg.rotation.y = shop.faceYaw;

    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.05, 1.18, 0.14)), steelMat);
    const front = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.88, 1.06)), posterMatShop);
    front.position.z = 0.08;
    const back = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.88, 1.06)), posterMatShop);
    back.position.z = -0.08;
    back.rotation.y = Math.PI;
    sg.add(frame, front, back);
    parent.add(sg);
  }

  // Market & Shopping Complex sidewalk A-frame standees
  addStandee(-24.2, -35, Math.PI * 0.5);
  addStandee(25.5, -24, -Math.PI * 0.25);
  addStandee(26.5, 14.5, Math.PI);

  // 3. DALTONGANJ BUS STAND (96, 88) — Flush shelter bay boards & roof fascia banner
  {
    const bs = new THREE.Group();
    bs.position.set(96, 0, 88);

    // Two backlit bay display panels mounted cleanly between shelter poles (x = -4, +4; z = 2.38)
    for (const bx of [-4, 4]) {
      const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 2.05, 0.18)), steelMat);
      box.position.set(bx, 1.95, 2.38);
      box.castShadow = true;
      const front = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.15, 1.85)), posterMatBus);
      front.position.set(bx, 1.95, 2.48);
      const back = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.15, 1.85)), posterMatBus);
      back.position.set(bx, 1.95, 2.28);
      back.rotation.y = Math.PI;
      bs.add(box, front, back);
    }

    // Shelter roof fascia banner facing the bus bays (+Z)
    const fasciaFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 1.5, 0.16)), steelMat);
    fasciaFrame.position.set(0, 4.82, 3.22);
    const fasciaFront = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(6.5, 1.32)), posterMatShop);
    fasciaFront.position.set(0, 4.82, 3.31);
    const fasciaBack = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(6.5, 1.32)), posterMatShop);
    fasciaBack.position.set(0, 4.82, 3.13);
    fasciaBack.rotation.y = Math.PI;
    bs.add(fasciaFrame, fasciaFront, fasciaBack);

    parent.add(bs);
  }

  // 4. CHATRA BUS STAND (535, 65) — Dedicated framed twin-pole bus stand hoarding
  addRoadsideBillboard('chatra_bus_stand', 546, 56, -Math.PI * 0.25, 6.4, 3.2, 2.8, true);
}
