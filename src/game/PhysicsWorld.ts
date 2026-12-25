export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

export class PhysicsWorld {
  public colliders: BoxCollider[] = [];
  public worldBound = 800;
  public minZBound = -300;
  public maxZBound = 300;
  public riverXMax = -152; // Koel River shoreline on west edge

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
    });
  }

  public resolveCircle(
    x: number,
    z: number,
    radius: number
  ): { x: number; z: number; hit: boolean } {
    const onBridge = Math.abs(z) < 9.5;
    const minWest = onBridge ? -175 + radius : this.riverXMax + radius;
    let rx = Math.max(minWest, Math.min(this.worldBound - radius, x));
    let rz = Math.max(this.minZBound + radius, Math.min(this.maxZBound - radius, z));
    let hit = rx !== x || rz !== z;

    for (let i = 0; i < this.colliders.length; i++) {
      const b = this.colliders[i];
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
    // Kolhua Hill (Maa Kauleshwari Temple) centered at (390, -175)
    const hx = x - 390;
    const hz = z + 175;
    const d = Math.hypot(hx, hz);
    if (d < 78) {
      if (d <= 22) return 18; // flat hilltop courtyard
      const t = (78 - d) / 56; // 0..1 smooth slope
      return t * t * (3 - 2 * t) * 18;
    }
    return 0;
  }
}
