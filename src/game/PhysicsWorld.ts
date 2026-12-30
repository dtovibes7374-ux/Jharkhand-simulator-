export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
  enabled?: boolean;
}

export interface CircleCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
  maxY: number;
  enabled?: boolean;
}

export interface FloorZone {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  topY: number;
  /** Soft edge ramp margin (meters) so characters walk smoothly up steps onto chabutaras. */
  rampMargin?: number;
}

export interface HeightHill {
  id: string;
  cx: number;
  cz: number;
  outerR: number;
  flatR: number;
  peak: number;
  sx?: number;
  sz?: number;
}

export interface TunnelZone {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  halfWidth: number;
  floorY1: number;
  floorY2: number;
}

export interface ResolveResult {
  x: number;
  z: number;
  hit: boolean;
  hitNormalX: number;
  hitNormalZ: number;
  blockedBySlope?: boolean;
  hitKind?: 'none' | 'bound' | 'river' | 'box' | 'circle' | 'slope';
}

export interface SweepOptions {
  /** Max allowed climb slope (rise/run). Infinity disables slope blocking. */
  maxClimbTan?: number;
  /** If true, prevents stepping onto terrain steeper than maxClimbTan. */
  blockSteepCliffs?: boolean;
  /** Max distance per CCD substep (smaller catches thinner walls at high speed). */
  maxStep?: number;
}

const GRID_CELL_SIZE = 24;

export class PhysicsWorld {
  public colliders: BoxCollider[] = [];
  public circleColliders: CircleCollider[] = [];
  public floors: FloorZone[] = [];
  public dynamicHills: HeightHill[] = [];
  public tunnels: TunnelZone[] = [];
  public extraHeightSampler?: (x: number, z: number) => number | null;
  public minXBound = -620;
  public worldBound = 2860;
  public minZBound = -1120;
  public maxZBound = 1540;
  public riverXMin = -214; // Koel River west shoreline (Garhwa side)
  public riverXMax = -152; // Koel River east shoreline (Daltonganj side)

  // Fast 2D spatial hash grids for O(1) collision lookups (30+ FPS on mobile)
  private boxGrid = new Map<string, number[]>();
  private circleGrid = new Map<string, number[]>();
  private gridDirty = false;

  // Scratch deduplication sets so swept sub-steps do zero GC allocation
  private seenBoxes = new Set<number>();
  private seenCircles = new Set<number>();

  private cellKey(cx: number, cz: number): string {
    return `${cx},${cz}`;
  }

  private indexBox(idx: number, b: BoxCollider) {
    const minCX = Math.floor(b.minX / GRID_CELL_SIZE);
    const maxCX = Math.floor(b.maxX / GRID_CELL_SIZE);
    const minCZ = Math.floor(b.minZ / GRID_CELL_SIZE);
    const maxCZ = Math.floor(b.maxZ / GRID_CELL_SIZE);
    for (let cx = minCX; cx <= maxCX; cx++) {
      for (let cz = minCZ; cz <= maxCZ; cz++) {
        const key = this.cellKey(cx, cz);
        let bucket = this.boxGrid.get(key);
        if (!bucket) {
          bucket = [];
          this.boxGrid.set(key, bucket);
        }
        bucket.push(idx);
      }
    }
  }

  private indexCircle(idx: number, c: CircleCollider) {
    const minCX = Math.floor((c.x - c.radius) / GRID_CELL_SIZE);
    const maxCX = Math.floor((c.x + c.radius) / GRID_CELL_SIZE);
    const minCZ = Math.floor((c.z - c.radius) / GRID_CELL_SIZE);
    const maxCZ = Math.floor((c.z + c.radius) / GRID_CELL_SIZE);
    for (let cx = minCX; cx <= maxCX; cx++) {
      for (let cz = minCZ; cz <= maxCZ; cz++) {
        const key = this.cellKey(cx, cz);
        let bucket = this.circleGrid.get(key);
        if (!bucket) {
          bucket = [];
          this.circleGrid.set(key, bucket);
        }
        bucket.push(idx);
      }
    }
  }

  private ensureGrids() {
    if (!this.gridDirty) return;
    this.boxGrid.clear();
    this.circleGrid.clear();
    for (let i = 0; i < this.colliders.length; i++) this.indexBox(i, this.colliders[i]);
    for (let i = 0; i < this.circleColliders.length; i++) this.indexCircle(i, this.circleColliders[i]);
    this.gridDirty = false;
  }

  public clear() {
    this.colliders = [];
    this.circleColliders = [];
    this.floors = [];
    this.dynamicHills = [];
    this.tunnels = [];
    this.boxGrid.clear();
    this.circleGrid.clear();
    this.gridDirty = false;
  }

  public registerTunnel(zone: TunnelZone) {
    this.tunnels.push(zone);
  }

  /**
   * Registers an elevated walkable/drivable platform (temple chabutara, courtyard, station forecourt, dam crest).
   *groundHeightAt() returns the exact topY inside the platform with a smooth step ramp on the outer edge.
   */
  public addFloor(id: string, cx: number, cz: number, width: number, depth: number, topY: number, rampMargin = 1.8) {
    this.floors.push({
      id,
      minX: cx - width * 0.5,
      maxX: cx + width * 0.5,
      minZ: cz - depth * 0.5,
      maxZ: cz + depth * 0.5,
      topY,
      rampMargin,
    });
  }

  /**
   * Registers a smooth hill into the exact heightfield so visual mesh height and physics collider are 100% identical.
   */
  public addHill(id: string, cx: number, cz: number, outerR: number, flatR: number, peak: number, sx = 1, sz = 1) {
    this.dynamicHills.push({ id, cx, cz, outerR, flatR, peak, sx, sz });
  }

  public addBox(id: string, cx: number, cz: number, width: number, depth: number, height = 10) {
    const box: BoxCollider = {
      id,
      minX: cx - width * 0.5,
      maxX: cx + width * 0.5,
      minZ: cz - depth * 0.5,
      maxZ: cz + depth * 0.5,
      maxY: height,
      enabled: true,
    };
    const idx = this.colliders.push(box) - 1;
    if (!this.gridDirty) this.indexBox(idx, box);
  }

  public addCircle(id: string, x: number, z: number, radius: number, maxY = 12) {
    if (radius <= 0.05) return;
    const c: CircleCollider = {
      id,
      x,
      z,
      radius,
      maxY,
      enabled: true,
    };
    const idx = this.circleColliders.push(c) - 1;
    if (!this.gridDirty) this.indexCircle(idx, c);
  }

  public setColliderEnabled(id: string, enabled: boolean) {
    for (let i = 0; i < this.colliders.length; i++) {
      if (this.colliders[i].id === id) {
        this.colliders[i].enabled = enabled;
      }
    }
    for (let i = 0; i < this.circleColliders.length; i++) {
      if (this.circleColliders[i].id === id) {
        this.circleColliders[i].enabled = enabled;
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
        this.gridDirty = true;
        return;
      }
    }
    this.addBox(id, cx, cz, width, depth, height);
  }

  public isPointInRiver(x: number, z: number, margin = 0): boolean {
    const onBridge = Math.abs(z) < 10.5;
    if (onBridge) return false;
    return x > this.riverXMin - margin && x < this.riverXMax + margin;
  }

  public isInsideWorldBounds(x: number, z: number, margin = 0): boolean {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    return (
      x >= this.minXBound + margin &&
      x <= this.worldBound - margin &&
      z >= this.minZBound + margin &&
      z <= this.maxZBound - margin
    );
  }

  public getSlopeAt(x: number, z: number): { tan: number; nx: number; nz: number } {
    const eps = 1.4;
    const hx1 = this.groundHeightAt(x + eps, z);
    const hx0 = this.groundHeightAt(x - eps, z);
    const hz1 = this.groundHeightAt(x, z + eps);
    const hz0 = this.groundHeightAt(x, z - eps);
    const gx = (hx1 - hx0) / (2 * eps);
    const gz = (hz1 - hz0) / (2 * eps);
    const mag = Math.hypot(gx, gz);
    if (mag < 0.0001) return { tan: 0, nx: 0, nz: 0 };
    // Downhill horizontal unit vector
    return { tan: mag, nx: -gx / mag, nz: -gz / mag };
  }

  public isOverlapping(x: number, z: number, radius: number): boolean {
    if (!this.isInsideWorldBounds(x, z, radius)) return true;
    if (this.isPointInRiver(x, z, radius)) return true;
    this.ensureGrids();
    const minCX = Math.floor((x - radius) / GRID_CELL_SIZE);
    const maxCX = Math.floor((x + radius) / GRID_CELL_SIZE);
    const minCZ = Math.floor((z - radius) / GRID_CELL_SIZE);
    const maxCZ = Math.floor((z + radius) / GRID_CELL_SIZE);

    for (let cx = minCX; cx <= maxCX; cx++) {
      for (let cz = minCZ; cz <= maxCZ; cz++) {
        const key = this.cellKey(cx, cz);
        const bb = this.boxGrid.get(key);
        if (bb) {
          for (let k = 0; k < bb.length; k++) {
            const b = this.colliders[bb[k]];
            if (b.enabled === false) continue;
            const closestX = Math.max(b.minX, Math.min(x, b.maxX));
            const closestZ = Math.max(b.minZ, Math.min(z, b.maxZ));
            const dx = x - closestX;
            const dz = z - closestZ;
            if (dx * dx + dz * dz < radius * radius) return true;
          }
        }
        const cb = this.circleGrid.get(key);
        if (cb) {
          for (let k = 0; k < cb.length; k++) {
            const c = this.circleColliders[cb[k]];
            if (c.enabled === false) continue;
            const rr = radius + c.radius;
            const dx = x - c.x;
            const dz = z - c.z;
            if (dx * dx + dz * dz < rr * rr) return true;
          }
        }
      }
    }
    return false;
  }

  public resolveCircle(x: number, z: number, radius: number): ResolveResult {
    this.ensureGrids();
    let rx = Math.max(this.minXBound + radius, Math.min(this.worldBound - radius, Number.isFinite(x) ? x : 0));
    let rz = Math.max(this.minZBound + radius, Math.min(this.maxZBound - radius, Number.isFinite(z) ? z : 0));
    let hit = rx !== x || rz !== z;
    let hnx = 0;
    let hnz = 0;
    let hitKind: ResolveResult['hitKind'] = hit ? 'bound' : 'none';

    if (hit) {
      if (rx !== x) hnx = rx > x ? 1 : -1;
      if (rz !== z) hnz = rz > z ? 1 : -1;
    }

    // Keep players & vehicles out of the North Koel River unless crossing the highway bridge around z = 0
    const onBridge = Math.abs(rz) < 10.5;
    if (!onBridge && rx > this.riverXMin - radius && rx < this.riverXMax + radius) {
      hit = true;
      hitKind = 'river';
      const midRiver = (this.riverXMin + this.riverXMax) * 0.5;
      const pushRight = rx >= midRiver;
      rx = pushRight ? this.riverXMax + radius : this.riverXMin - radius;
      hnx = pushRight ? 1 : -1;
      hnz = 0;
    }

    const minCX = Math.floor((rx - radius - 1) / GRID_CELL_SIZE);
    const maxCX = Math.floor((rx + radius + 1) / GRID_CELL_SIZE);
    const minCZ = Math.floor((rz - radius - 1) / GRID_CELL_SIZE);
    const maxCZ = Math.floor((rz + radius + 1) / GRID_CELL_SIZE);

    this.seenBoxes.clear();
    this.seenCircles.clear();

    // Two solver passes prevent corner jitter between adjacent walls & trees
    for (let pass = 0; pass < 2; pass++) {
      let passHit = false;
      for (let cx = minCX; cx <= maxCX; cx++) {
        for (let cz = minCZ; cz <= maxCZ; cz++) {
          const key = this.cellKey(cx, cz);

          const bb = this.boxGrid.get(key);
          if (bb) {
            for (let k = 0; k < bb.length; k++) {
              const bi = bb[k];
              if (pass === 0 && this.seenBoxes.has(bi)) continue;
              if (pass === 0) this.seenBoxes.add(bi);
              const b = this.colliders[bi];
              if (b.enabled === false) continue;
              const closestX = Math.max(b.minX, Math.min(rx, b.maxX));
              const closestZ = Math.max(b.minZ, Math.min(rz, b.maxZ));
              const dx = rx - closestX;
              const dz = rz - closestZ;
              const distSq = dx * dx + dz * dz;

              if (distSq < radius * radius) {
                hit = true;
                passHit = true;
                hitKind = 'box';
                if (distSq > 0.000001) {
                  const dist = Math.sqrt(distSq);
                  const nx = dx / dist;
                  const nz = dz / dist;
                  const overlap = radius - dist;
                  rx += nx * overlap;
                  rz += nz * overlap;
                  hnx = nx;
                  hnz = nz;
                } else {
                  const penLeft = Math.abs(rx - b.minX);
                  const penRight = Math.abs(b.maxX - rx);
                  const penTop = Math.abs(rz - b.minZ);
                  const penBottom = Math.abs(b.maxZ - rz);
                  const m = Math.min(penLeft, penRight, penTop, penBottom);
                  if (m === penLeft) {
                    rx = b.minX - radius;
                    hnx = -1;
                    hnz = 0;
                  } else if (m === penRight) {
                    rx = b.maxX + radius;
                    hnx = 1;
                    hnz = 0;
                  } else if (m === penTop) {
                    rz = b.minZ - radius;
                    hnx = 0;
                    hnz = -1;
                  } else {
                    rz = b.maxZ + radius;
                    hnx = 0;
                    hnz = 1;
                  }
                }
              }
            }
          }

          const cb = this.circleGrid.get(key);
          if (cb) {
            for (let k = 0; k < cb.length; k++) {
              const ci = cb[k];
              if (pass === 0 && this.seenCircles.has(ci)) continue;
              if (pass === 0) this.seenCircles.add(ci);
              const c = this.circleColliders[ci];
              if (c.enabled === false) continue;
              const rr = radius + c.radius;
              const dx = rx - c.x;
              const dz = rz - c.z;
              const distSq = dx * dx + dz * dz;
              if (distSq < rr * rr) {
                hit = true;
                passHit = true;
                hitKind = 'circle';
                if (distSq > 0.000001) {
                  const dist = Math.sqrt(distSq);
                  const nx = dx / dist;
                  const nz = dz / dist;
                  const overlap = rr - dist;
                  rx += nx * overlap;
                  rz += nz * overlap;
                  hnx = nx;
                  hnz = nz;
                } else {
                  rx += rr;
                  hnx = 1;
                  hnz = 0;
                }
              }
            }
          }
        }
      }
      if (!passHit) break;
    }

    // Re-clamp world bounds after push-out so corners never escape map
    rx = Math.max(this.minXBound + radius, Math.min(this.worldBound - radius, rx));
    rz = Math.max(this.minZBound + radius, Math.min(this.maxZBound - radius, rz));

    return { x: rx, z: rz, hit, hitNormalX: hnx, hitNormalZ: hnz, hitKind };
  }

  /**
   * Continuous Collision Detection (CCD) sweep for high-speed vehicles and steep terrain blocking.
   * Sub-steps the movement vector so fast vehicles can NEVER tunnel through thin walls, poles, or trees.
   */
  public resolveSweptCircle(
    prevX: number,
    prevZ: number,
    nextX: number,
    nextZ: number,
    radius: number,
    opts?: SweepOptions
  ): ResolveResult {
    if (!Number.isFinite(nextX) || !Number.isFinite(nextZ)) {
      return { x: prevX, z: prevZ, hit: true, hitNormalX: 0, hitNormalZ: 0, hitKind: 'bound' };
    }
    const maxStep = Math.max(0.25, opts?.maxStep ?? 0.65);
    const totalDist = Math.hypot(nextX - prevX, nextZ - prevZ);
    const steps = Math.max(1, Math.min(24, Math.ceil(totalDist / maxStep)));
    const dx = (nextX - prevX) / steps;
    const dz = (nextZ - prevZ) / steps;

    let curX = prevX;
    let curZ = prevZ;
    let anyHit = false;
    let hnx = 0;
    let hnz = 0;
    let blockedBySlope = false;
    let hitKind: ResolveResult['hitKind'] = 'none';

    const checkSlope = Boolean(opts?.blockSteepCliffs) && Number.isFinite(opts?.maxClimbTan ?? Infinity);
    const maxClimb = opts?.maxClimbTan ?? Infinity;

    for (let s = 1; s <= steps; s++) {
      const tryX = curX + dx;
      const tryZ = curZ + dz;

      // Prevent climbing sheer cliffs while allowing normal uphill roads & trekking paths
      if (checkSlope) {
        const y0 = this.groundHeightAt(curX, curZ);
        const y1 = this.groundHeightAt(tryX, tryZ);
        const horiz = Math.hypot(tryX - curX, tryZ - curZ);
        if (horiz > 0.01 && (y1 - y0) / horiz > maxClimb) {
          const sl = this.getSlopeAt(tryX, tryZ);
          anyHit = true;
          blockedBySlope = true;
          hitKind = 'slope';
          hnx = sl.nx;
          hnz = sl.nz;
          const dot = dx * sl.nx + dz * sl.nz;
          const slideX = curX + (dx - dot * sl.nx) * 0.65;
          const slideZ = curZ + (dz - dot * sl.nz) * 0.65;
          const slideY = this.groundHeightAt(slideX, slideZ);
          const slideH = Math.hypot(slideX - curX, slideZ - curZ);
          if (slideH > 0.005 && (slideY - y0) / slideH <= maxClimb) {
            const resSlide = this.resolveCircle(slideX, slideZ, radius);
            curX = resSlide.x;
            curZ = resSlide.z;
          }
          break;
        }
      }

      const res = this.resolveCircle(tryX, tryZ, radius);
      curX = res.x;
      curZ = res.z;
      if (res.hit) {
        anyHit = true;
        hnx = res.hitNormalX;
        hnz = res.hitNormalZ;
        hitKind = res.hitKind;
        if (s < steps) {
          const remSteps = steps - s;
          const dot = dx * hnx + dz * hnz;
          if (dot < 0 && remSteps > 0) {
            const slideRes = this.resolveCircle(
              curX + (dx - dot * hnx) * Math.min(2, remSteps) * 0.45,
              curZ + (dz - dot * hnz) * Math.min(2, remSteps) * 0.45,
              radius
            );
            curX = slideRes.x;
            curZ = slideRes.z;
          }
        }
        break;
      }
    }

    return { x: curX, z: curZ, hit: anyHit, hitNormalX: hnx, hitNormalZ: hnz, blockedBySlope, hitKind };
  }

  public clampCamera(targetX: number, targetZ: number, camX: number, camZ: number, pad = 1.0): { x: number; z: number } {
    this.ensureGrids();
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const sx = targetX + (camX - targetX) * t;
      const sz = targetZ + (camZ - targetZ) * t;
      const key = this.cellKey(Math.floor(sx / GRID_CELL_SIZE), Math.floor(sz / GRID_CELL_SIZE));
      const bb = this.boxGrid.get(key);
      if (!bb) continue;
      for (let k = 0; k < bb.length; k++) {
        const b = this.colliders[bb[k]];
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
    if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;

    // 1. Drive-through mountain tunnels always override terrain height to the flat bore floor
    for (let i = 0; i < this.tunnels.length; i++) {
      const tn = this.tunnels[i];
      const vx = tn.x2 - tn.x1;
      const vz = tn.z2 - tn.z1;
      const lenSq = vx * vx + vz * vz;
      if (lenSq < 1) continue;
      const t = ((x - tn.x1) * vx + (z - tn.z1) * vz) / lenSq;
      if (t >= -0.02 && t <= 1.02) {
        const px = tn.x1 + vx * t;
        const pz = tn.z1 + vz * t;
        const perpDist = Math.hypot(x - px, z - pz);
        if (perpDist <= tn.halfWidth + 1.5) {
          const ct = Math.max(0, Math.min(1, t));
          return tn.floorY1 + (tn.floorY2 - tn.floorY1) * ct;
        }
      }
    }

    let h = 0;

    if (this.extraHeightSampler) {
      const extraH = this.extraHeightSampler(x, z);
      if (extraH !== null && Number.isFinite(extraH)) {
        h = extraH;
      }
    }

    // Helper for smooth Jharkhand hill plateaus
    const addHillShape = (cx: number, cz: number, outerR: number, flatR: number, peak: number, sx = 1, sz = 1) => {
      const d = Math.hypot((x - cx) * sx, (z - cz) * sz);
      if (d < outerR) {
        if (d <= flatR) h = Math.max(h, peak);
        else {
          const t = (outerR - d) / (outerR - flatR);
          h = Math.max(h, t * t * (3 - 2 * t) * peak);
        }
      }
    };

    // Only apply macro Jharkhand hills if we're NOT inside the isolated Palashpur sandbox patch
    if (this.extraHeightSampler === undefined || this.extraHeightSampler(x, z) === null) {
      // Kolhua Hill (Maa Kauleshwari Temple) centered at (390, -175)
      addHillShape(390, -175, 78, 22, 18);
      // Netarhat Plateau centered at (190, 470)
      addHillShape(190, 470, 105, 58, 16, 0.72, 1.0);
      // Elevated Netarhat Hilltop Temple Knoll at (262, 442)
      const td = Math.hypot(x - 262, z - 442);
      if (td < 42) {
        if (td <= 17) h = Math.max(h, 24);
        else {
          const t = (42 - td) / 25;
          h = Math.max(h, 16 + t * t * (3 - 2 * t) * 8);
        }
      }

      // Patratu Valley Scenic Ridge (Ramgarh) at (940, 260)
      addHillShape(940, 260, 155, 42, 26, 0.85, 1.0);
      // Jagannath Temple Hillock (Ranchi) at (940, 620)
      addHillShape(940, 620, 68, 22, 16);
      // Hazaribagh Forest & Hill (Canary Hill style) at (1080, -560)
      addHillShape(1080, -560, 145, 36, 26, 0.9, 1.0);
      // Parasnath Hill / Shikharji (Giridih) — Jharkhand's highest peak!
      addHillShape(1580, -480, 210, 42, 54);
      // Massanjore Dam flanking hills (Dumka)
      addHillShape(2320, -420, 130, 28, 24);
      addHillShape(2520, -250, 130, 28, 22);
      // Dalma / Dimna Hills (Jamshedpur)
      addHillShape(1980, 940, 155, 40, 28);
      // Lodh Falls plateau lip (Latehar)
      addHillShape(-140, 740, 95, 28, 14);
      // Gentle rolling plateau under Ranchi city zone
      addHillShape(1100, 600, 340, 160, 4);

      // Dynamically registered horizon hills (1:1 exact match between visual mesh & collision!)
      for (let i = 0; i < this.dynamicHills.length; i++) {
        const dh = this.dynamicHills[i];
        addHillShape(dh.cx, dh.cz, dh.outerR, dh.flatR, dh.peak, dh.sx ?? 1, dh.sz ?? 1);
      }
    }

    // Elevated architectural FloorZones (temple chabutaras, courtyards, forecourts, dam crests)
    for (let i = 0; i < this.floors.length; i++) {
      const f = this.floors[i];
      const ramp = f.rampMargin ?? 1.8;
      if (x >= f.minX - ramp && x <= f.maxX + ramp && z >= f.minZ - ramp && z <= f.maxZ + ramp) {
        if (x >= f.minX && x <= f.maxX && z >= f.minZ && z <= f.maxZ) {
          h = Math.max(h, f.topY);
        } else {
          // Smooth stepped ramp at outer edge of chabutara so player climbs up cleanly
          const dx = x < f.minX ? f.minX - x : x > f.maxX ? x - f.maxX : 0;
          const dz = z < f.minZ ? f.minZ - z : z > f.maxZ ? z - f.maxZ : 0;
          const dist = Math.hypot(dx, dz);
          if (dist < ramp) {
            const t = 1 - dist / ramp;
            const rampY = h + (f.topY - h) * (t * t * (3 - 2 * t));
            if (f.topY > h) h = rampY;
          }
        }
      }
    }

    return Number.isFinite(h) ? h : 0;
  }
}
