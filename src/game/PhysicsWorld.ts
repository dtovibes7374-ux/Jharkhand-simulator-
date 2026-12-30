export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
  enabled?: boolean;
}

export class PhysicsWorld {
  public colliders: BoxCollider[] = [];
  public minXBound = -620;
  public worldBound = 2860;
  public minZBound = -1120;
  public maxZBound = 1540;
  public riverXMin = -214; // Koel River west shoreline (Garhwa side)
  public riverXMax = -152; // Koel River east shoreline (Daltonganj side)

  public clear() {
    this.colliders = [];
  }

  public addBox(id: string, cx: number, cz: number, width: number, depth: number, height = 10) {
    this.colliders.push({
      id,
      minX: cx - width * 0.5,
      maxX: cx + width * 0.5,
      minZ: cz - depth * 0.5,
      maxZ: cz + depth * 0.5,
      maxY: height,
      enabled: true,
    });
  }

  public setColliderEnabled(id: string, enabled: boolean) {
    for (let i = 0; i < this.colliders.length; i++) {
      if (this.colliders[i].id === id) {
        this.colliders[i].enabled = enabled;
      }
    }
  }

  public updateBox(id: string, cx: number, cz: number, width: number, depth: number, height = 10) {
    for (let i = 0; i < this.colliders.length; i++) {
      const b = this.colliders[i];
      if (b.id === id) {
        b.minX = cx - width * 0.5;
        b.maxX = cx + width * 0.5;
        b.minZ = cz - depth * 0.5;
        b.maxZ = cz + depth * 0.5;
        b.maxY = height;
        return;
      }
    }
    this.addBox(id, cx, cz, width, depth, height);
  }

  public resolveCircle(
    x: number,
    z: number,
    radius: number
  ): { x: number; z: number; hit: boolean } {
    let rx = Math.max(this.minXBound + radius, Math.min(this.worldBound - radius, x));
    let rz = Math.max(this.minZBound + radius, Math.min(this.maxZBound - radius, z));
    let hit = rx !== x || rz !== z;

    // Keep players & vehicles out of the North Koel River unless crossing the highway bridge around z = 0
    const onBridge = Math.abs(rz) < 10.5;
    if (!onBridge && rx > this.riverXMin - radius && rx < this.riverXMax + radius) {
      hit = true;
      const midRiver = (this.riverXMin + this.riverXMax) * 0.5;
      rx = rx >= midRiver ? this.riverXMax + radius : this.riverXMin - radius;
    }

    for (let i = 0; i < this.colliders.length; i++) {
      const b = this.colliders[i];
      if (b.enabled === false) continue;
      const closestX = Math.max(b.minX, Math.min(rx, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(rz, b.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        hit = true;
        if (distSq > 0.000001) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          rx += (dx / dist) * overlap;
          rz += (dz / dist) * overlap;
        } else {
          const penLeft = Math.abs(rx - b.minX);
          const penRight = Math.abs(b.maxX - rx);
          const penTop = Math.abs(rz - b.minZ);
          const penBottom = Math.abs(b.maxZ - rz);
          const m = Math.min(penLeft, penRight, penTop, penBottom);
          if (m === penLeft) rx = b.minX - radius;
          else if (m === penRight) rx = b.maxX + radius;
          else if (m === penTop) rz = b.minZ - radius;
          else rz = b.maxZ + radius;
        }
      }
    }

    return { x: rx, z: rz, hit };
  }

  public clampCamera(targetX: number, targetZ: number, camX: number, camZ: number, pad = 1.0): { x: number; z: number } {
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const sx = targetX + (camX - targetX) * t;
      const sz = targetZ + (camZ - targetZ) * t;
      for (let i = 0; i < this.colliders.length; i++) {
        const b = this.colliders[i];
        if (b.enabled === false) continue;
        if (b.maxY < 2.2) continue;
        if (sx > b.minX - pad && sx < b.maxX + pad && sz > b.minZ - pad && sz < b.maxZ + pad) {
          const safeT = Math.max(0.22, (s - 1) / steps);
          return {
            x: targetX + (camX - targetX) * safeT,
            z: targetZ + (camZ - targetZ) * safeT,
          };
        }
      }
    }
    return { x: camX, z: camZ };
  }

  public groundHeightAt(x: number, z: number): number {
    let h = 0;

    // Kolhua Hill (Maa Kauleshwari Temple) centered at (390, -175)
    const kx = x - 390;
    const kz = z + 175;
    const kd = Math.hypot(kx, kz);
    if (kd < 78) {
      if (kd <= 22) h = Math.max(h, 18);
      else {
        const t = (78 - kd) / 56;
        h = Math.max(h, t * t * (3 - 2 * t) * 18);
      }
    }

    // Netarhat Plateau centered at (190, 470), smooth ghat climb from Betla/Palamu Fort
    const nx = x - 190;
    const nz = z - 470;
    const nd = Math.hypot(nx * 0.72, nz * 1.0);
    if (nd < 105) {
      if (nd <= 58) h = Math.max(h, 16);
      else {
        const t = (105 - nd) / 47;
        h = Math.max(h, t * t * (3 - 2 * t) * 16);
      }
    }

    // Elevated Netarhat Hilltop Temple Knoll at (262, 442) — rises smoothly above plateau
    const tx = x - 262;
    const tz = z - 442;
    const td = Math.hypot(tx, tz);
    if (td < 42) {
      if (td <= 17) h = Math.max(h, 24);
      else {
        const t = (42 - td) / 25;
        h = Math.max(h, 16 + t * t * (3 - 2 * t) * 8);
      }
    }

    // Helper for smooth Jharkhand hill plateaus
    const addHill = (cx: number, cz: number, outerR: number, flatR: number, peak: number, sx = 1, sz = 1) => {
      const d = Math.hypot((x - cx) * sx, (z - cz) * sz);
      if (d < outerR) {
        if (d <= flatR) h = Math.max(h, peak);
        else {
          const t = (outerR - d) / (outerR - flatR);
          h = Math.max(h, t * t * (3 - 2 * t) * peak);
        }
      }
    };

    // Patratu Valley Scenic Ridge (Ramgarh) at (940, 260)
    addHill(940, 260, 155, 42, 26, 0.85, 1.0);
    // Jagannath Temple Hillock (Ranchi) at (940, 620)
    addHill(940, 620, 68, 22, 16);
    // Hazaribagh Forest & Hill (Canary Hill style) at (1080, -560)
    addHill(1080, -560, 145, 36, 26, 0.9, 1.0);
    // Parasnath Hill / Shikharji (Giridih) — Jharkhand's highest peak!
    addHill(1580, -480, 210, 42, 54);
    // Massanjore Dam flanking hills (Dumka)
    addHill(2320, -420, 130, 28, 24);
    addHill(2520, -250, 130, 28, 22);
    // Dalma / Dimna Hills (Jamshedpur)
    addHill(1980, 940, 155, 40, 28);
    // Lodh Falls plateau lip (Latehar)
    addHill(-140, 740, 95, 28, 14);
    // Gentle rolling plateau under Ranchi city zone
    addHill(1100, 600, 340, 160, 4);

    return h;
  }
}
