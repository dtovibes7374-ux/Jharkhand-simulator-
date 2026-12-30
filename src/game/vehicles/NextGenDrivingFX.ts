import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import type { GraphicsQuality, WeatherMode } from '../GameState';

// ---------------------------------------------------------------------------
// Shared procedural PBR textures for ALL vehicles (zero 404 external assets)
// ---------------------------------------------------------------------------
export interface SharedVehicleTextures {
  tireMap: THREE.CanvasTexture;
  tireBumpMap: THREE.CanvasTexture;
  tireRoughMap: THREE.CanvasTexture;
  rainDropletBump: THREE.CanvasTexture;
  headlightGlowTex: THREE.CanvasTexture;
  taillightGlowTex: THREE.CanvasTexture;
  amberGlowTex: THREE.CanvasTexture;
  beamConeMat: THREE.ShaderMaterial;
  dispose: () => void;
}

let cachedVehicleTex: SharedVehicleTextures | null = null;
let cachedMaxAniso = 1;

function createGlowSpriteTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0.0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(0.68, outer);
  g.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVolumetricBeamMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(0xfff4c2) },
      uIntensity: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormalV = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        // Fade softly along beam length (vUv.y: 1 = lamp, 0 = far end) and grazing edges
        float distFade = pow(clamp(vUv.y, 0.0, 1.0), 1.65) * (1.0 - smoothstep(0.92, 1.0, vUv.y));
        float rim = abs(dot(normalize(vNormalV), normalize(vViewPos)));
        float edgeFade = pow(rim, 1.4);
        float alpha = distFade * edgeFade * uIntensity;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(uColor * (0.9 + distFade * 0.55), alpha);
      }
    `,
  });
}

export function getSharedVehicleTextures(maxAniso = 4): SharedVehicleTextures {
  if (cachedVehicleTex) {
    if (maxAniso > cachedMaxAniso) {
      cachedMaxAniso = maxAniso;
      cachedVehicleTex.tireMap.anisotropy = maxAniso;
      cachedVehicleTex.tireBumpMap.anisotropy = maxAniso;
    }
    return cachedVehicleTex;
  }
  cachedMaxAniso = maxAniso;

  // Procedural tire tread albedo, bump & roughness
  const tw = 256;
  const th = 256;
  const tc = document.createElement('canvas');
  tc.width = tw;
  tc.height = th;
  const tctx = tc.getContext('2d')!;
  tctx.fillStyle = '#14171c';
  tctx.fillRect(0, 0, tw, th);

  const bc = document.createElement('canvas');
  bc.width = tw;
  bc.height = th;
  const bctx = bc.getContext('2d')!;
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, tw, th);

  const rc = document.createElement('canvas');
  rc.width = tw;
  rc.height = th;
  const rctx = rc.getContext('2d')!;
  rctx.fillStyle = '#e0e0e0';
  rctx.fillRect(0, 0, tw, th);

  // Circumferential grooves & chevron sipes
  for (let gx = 32; gx < tw; gx += 48) {
    tctx.fillStyle = '#0a0c0f';
    tctx.fillRect(gx, 0, 10, th);
    bctx.fillStyle = '#0c0c0c';
    bctx.fillRect(gx, 0, 10, th);
    rctx.fillStyle = '#b0b0b0';
    rctx.fillRect(gx, 0, 10, th);
  }
  for (let y = 0; y < th; y += 22) {
    tctx.strokeStyle = '#22262e';
    tctx.lineWidth = 4;
    tctx.beginPath();
    tctx.moveTo(0, y);
    tctx.lineTo(tw * 0.5, y + 10);
    tctx.lineTo(tw, y);
    tctx.stroke();

    bctx.strokeStyle = '#dadada';
    bctx.lineWidth = 5;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(tw * 0.5, y + 10);
    bctx.lineTo(tw, y);
    bctx.stroke();

    rctx.strokeStyle = '#f2f2f2';
    rctx.lineWidth = 4;
    rctx.beginPath();
    rctx.moveTo(0, y);
    rctx.lineTo(tw * 0.5, y + 10);
    rctx.lineTo(tw, y);
    rctx.stroke();
  }

  const tireMap = new THREE.CanvasTexture(tc);
  tireMap.colorSpace = THREE.SRGBColorSpace;
  tireMap.wrapS = THREE.RepeatWrapping;
  tireMap.wrapT = THREE.RepeatWrapping;
  tireMap.repeat.set(3, 1);
  tireMap.anisotropy = maxAniso;

  const tireBumpMap = new THREE.CanvasTexture(bc);
  tireBumpMap.wrapS = THREE.RepeatWrapping;
  tireBumpMap.wrapT = THREE.RepeatWrapping;
  tireBumpMap.repeat.set(3, 1);
  tireBumpMap.anisotropy = maxAniso;

  const tireRoughMap = new THREE.CanvasTexture(rc);
  tireRoughMap.wrapS = THREE.RepeatWrapping;
  tireRoughMap.wrapT = THREE.RepeatWrapping;
  tireRoughMap.repeat.set(3, 1);

  // Rain droplet bump texture for clearcoat vehicle paint & glass in rain
  const dc = document.createElement('canvas');
  dc.width = 256;
  dc.height = 256;
  const dctx = dc.getContext('2d')!;
  dctx.fillStyle = '#808080';
  dctx.fillRect(0, 0, 256, 256);
  let seed = 7331;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const r = 1.6 + rnd() * 4.2;
    const g = dctx.createRadialGradient(x - r * 0.2, y - r * 0.25, 0.2, x, y, r);
    g.addColorStop(0, '#f5f5f5');
    g.addColorStop(0.65, '#a8a8a8');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    dctx.fillStyle = g;
    dctx.beginPath();
    dctx.arc(x, y, r, 0, Math.PI * 2);
    dctx.fill();
  }
  // Subtle rain streaks
  for (let i = 0; i < 42; i++) {
    const x = rnd() * 256;
    const y = rnd() * 256;
    const len = 14 + rnd() * 34;
    dctx.strokeStyle = 'rgba(225,225,225,0.55)';
    dctx.lineWidth = 1.2 + rnd() * 1.1;
    dctx.beginPath();
    dctx.moveTo(x, y);
    dctx.lineTo(x + (rnd() - 0.5) * 4, y + len);
    dctx.stroke();
  }
  const rainDropletBump = new THREE.CanvasTexture(dc);
  rainDropletBump.wrapS = THREE.RepeatWrapping;
  rainDropletBump.wrapT = THREE.RepeatWrapping;
  rainDropletBump.repeat.set(2, 2);

  const headlightGlowTex = createGlowSpriteTexture(
    'rgba(255,255,240,1.0)',
    'rgba(255,244,185,0.58)',
    'rgba(255,220,120,0.14)'
  );
  const taillightGlowTex = createGlowSpriteTexture(
    'rgba(255,190,190,1.0)',
    'rgba(255,48,48,0.62)',
    'rgba(220,20,20,0.16)'
  );
  const amberGlowTex = createGlowSpriteTexture(
    'rgba(255,240,175,1.0)',
    'rgba(245,158,11,0.55)',
    'rgba(217,119,6,0.12)'
  );

  const beamConeMat = createVolumetricBeamMaterial();

  cachedVehicleTex = {
    tireMap,
    tireBumpMap,
    tireRoughMap,
    rainDropletBump,
    headlightGlowTex,
    taillightGlowTex,
    amberGlowTex,
    beamConeMat,
    dispose: () => {
      tireMap.dispose();
      tireBumpMap.dispose();
      tireRoughMap.dispose();
      rainDropletBump.dispose();
      headlightGlowTex.dispose();
      taillightGlowTex.dispose();
      amberGlowTex.dispose();
      beamConeMat.dispose();
      cachedVehicleTex = null;
    },
  };
  return cachedVehicleTex;
}

// ---------------------------------------------------------------------------
// Global Wet-Road Puddles, Rain Ripples & Headlight Reflection Overlay
// Works seamlessly across ALL states, districts, highways, villages & forests
// ---------------------------------------------------------------------------
export interface GlobalRoadWeatherSystem {
  group: THREE.Group;
  update: (params: {
    elapsed: number;
    focusX: number;
    focusZ: number;
    groundY: number;
    playerYaw: number;
    inVehicle: boolean;
    headlightsOn: boolean;
    isRain: boolean;
    isHeavyRain: boolean;
    isNight: boolean;
    isSunset: boolean;
    sunDir: THREE.Vector3;
    sunColor: THREE.Color;
    skyColor: THREE.Color;
    quality: GraphicsQuality;
    isSoftwareGl: boolean;
  }) => void;
  dispose: () => void;
}

export function createGlobalRoadWeatherSystem(): GlobalRoadWeatherSystem {
  const group = new THREE.Group();
  const puddleCount = 14;

  const puddleGeo = new THREE.CircleGeometry(3.2, 18);
  puddleGeo.rotateX(-Math.PI / 2);

  const puddleMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: {
      uTime: { value: 0 },
      uWetness: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.3).normalize() },
      uSunColor: { value: new THREE.Color(0xfff1d6) },
      uSkyColor: { value: new THREE.Color(0x88b4d8) },
      uLightGlow: { value: 0 },
      uRipplesOn: { value: 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        #ifdef USE_INSTANCING
          wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        #endif
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uWetness;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform float uLightGlow;
      uniform float uRipplesOn;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      float rippleRing(vec2 p, vec2 c, float phase) {
        float t = fract(uTime * 1.15 + phase);
        float d = length(p - c);
        float r = t * 0.42;
        float ring = smoothstep(0.035, 0.0, abs(d - r)) * (1.0 - t);
        return ring;
      }

      void main() {
        vec2 c = vUv - 0.5;
        float ang = atan(c.y, c.x);
        float dist = length(c) * (1.0 + 0.14 * sin(ang * 3.0 + vWorldPos.x * 0.15) + 0.08 * cos(ang * 5.0));
        float edge = 1.0 - smoothstep(0.28, 0.48, dist);
        if (edge < 0.02) discard;

        // Animated rain-drop concentric ripple rings
        float rip = 0.0;
        if (uRipplesOn > 0.5) {
          rip += rippleRing(c, vec2(-0.14, 0.08), 0.12);
          rip += rippleRing(c, vec2(0.18, -0.11), 0.47);
          rip += rippleRing(c, vec2(-0.04, -0.18), 0.78);
        }

        vec3 n = normalize(vec3(rip * 0.25, 1.0, rip * 0.25));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 2.5);
        float spec = pow(max(dot(n, normalize(uSunDir + viewDir)), 0.0), 64.0) * 0.9;

        vec3 darkWet = vec3(0.04, 0.055, 0.075);
        vec3 col = mix(darkWet, uSkyColor * 0.95, clamp(fresnel * 0.85 + 0.18, 0.0, 0.92));
        col += uSunColor * spec * (0.4 + 0.6 * uWetness);
        col += vec3(0.95, 0.98, 1.0) * rip * 0.42;
        col += vec3(1.0, 0.92, 0.68) * uLightGlow * 0.22;

        float alpha = edge * clamp(uWetness * 0.72, 0.0, 0.72);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const puddles = new THREE.InstancedMesh(puddleGeo, puddleMat, puddleCount);
  puddles.frustumCulled = false;
  puddles.renderOrder = 1;
  group.add(puddles);

  // Player-anchored headlight wet-road specular reflection pool
  const headPoolGeo = new THREE.PlaneGeometry(5.6, 17);
  headPoolGeo.rotateX(-Math.PI / 2);
  const headPoolMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
    uniforms: {
      uColor: { value: new THREE.Color(0xfff1bf) },
      uStrength: { value: 0 },
      uTime: { value: 0 },
      uWet: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uStrength;
      uniform float uTime;
      uniform float uWet;
      varying vec2 vUv;
      void main() {
        // Two parallel beam tracks streaking forward along wet road
        float along = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.28, 1.0, vUv.y));
        float leftBeam = exp(-pow((vUv.x - 0.34) * 5.2, 2.0));
        float rightBeam = exp(-pow((vUv.x - 0.66) * 5.2, 2.0));
        float shimmer = 0.85 + 0.15 * sin(vUv.y * 42.0 - uTime * 9.0);
        float beam = (leftBeam + rightBeam) * along * mix(1.0, shimmer, uWet);
        float alpha = beam * uStrength;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(uColor * (0.9 + uWet * 0.45), alpha);
      }
    `,
  });
  const headPool = new THREE.Mesh(headPoolGeo, headPoolMat);
  headPool.frustumCulled = false;
  headPool.renderOrder = 2;
  group.add(headPool);

  // Subtle planar road reflection strip on HIGH/ULTRA (!isSoftwareGl) during rainfall
  const reflectGeo = new THREE.PlaneGeometry(11, 18);
  const roadReflector = new Reflector(reflectGeo, {
    clipBias: 0.005,
    textureWidth: 256,
    textureHeight: 256,
    color: 0x3b4858,
  });
  roadReflector.rotation.x = -Math.PI / 2;
  roadReflector.visible = false;
  roadReflector.frustumCulled = false;
  roadReflector.renderOrder = 0;
  group.add(roadReflector);

  // Fixed cell spacing so puddles stay anchored stably in world coordinates as you drive
  const cell = 14;
  const dummy = new THREE.Object3D();
  const offsets: [number, number][] = [
    [-2, -2], [-1, -2], [0, -2], [1, -2],
    [-2, -1], [0, -1], [2, -1],
    [-1, 0], [1, 0],
    [-2, 1], [0, 1], [2, 1],
    [-1, 2], [1, 2],
  ];
  let lastGridX = Number.NaN;
  let lastGridZ = Number.NaN;
  let lastBaseY = 0;

  return {
    group,
    update: (p) => {
      const wetness = p.isHeavyRain ? 1.0 : p.isRain ? 0.78 : 0.0;
      const showPuddles = wetness > 0.05 && p.quality !== 'LOW';
      puddles.visible = showPuddles;

      if (showPuddles) {
        const gx = Math.floor(p.focusX / cell);
        const gz = Math.floor(p.focusZ / cell);
        if (gx !== lastGridX || gz !== lastGridZ || Math.abs(p.groundY - lastBaseY) > 0.4) {
          lastGridX = gx;
          lastGridZ = gz;
          lastBaseY = p.groundY;
          for (let i = 0; i < puddleCount; i++) {
            const [ox, oz] = offsets[i];
            const wx = (gx + ox) * cell;
            const wz = (gz + oz) * cell;
            const h = Math.sin(wx * 12.9898 + wz * 78.233) * 43758.5453;
            const f1 = h - Math.floor(h);
            const h2 = Math.sin(wx * 39.3468 + wz * 11.135) * 24634.6345;
            const f2 = h2 - Math.floor(h2);
            dummy.position.set(wx + (f1 - 0.5) * 7.5, p.groundY + 0.055, wz + (f2 - 0.5) * 7.5);
            dummy.rotation.set(0, f1 * Math.PI * 2, 0);
            const sx = 0.65 + f1 * 0.95;
            const sz = 0.48 + f2 * 0.75;
            dummy.scale.set(sx, 1, sz);
            dummy.updateMatrix();
            puddles.setMatrixAt(i, dummy.matrix);
          }
          puddles.instanceMatrix.needsUpdate = true;
        }
        puddleMat.uniforms.uTime.value = p.elapsed;
        puddleMat.uniforms.uWetness.value = wetness;
        puddleMat.uniforms.uSunDir.value.copy(p.sunDir).normalize();
        puddleMat.uniforms.uSunColor.value.copy(p.sunColor);
        puddleMat.uniforms.uSkyColor.value.copy(p.skyColor);
        puddleMat.uniforms.uLightGlow.value = p.headlightsOn || p.isNight ? 1.0 : 0.0;
        puddleMat.uniforms.uRipplesOn.value = p.quality === 'HIGH' || p.quality === 'ULTRA' ? 1.0 : 0.0;
      }

      // Wet road headlight reflection streak ahead of player vehicle
      const showHeadPool = p.inVehicle && (p.headlightsOn || p.isNight || p.isRain);
      headPool.visible = showHeadPool;
      if (showHeadPool) {
        const forwardX = Math.sin(p.playerYaw);
        const forwardZ = Math.cos(p.playerYaw);
        headPool.position.set(p.focusX + forwardX * 10.5, p.groundY + 0.075, p.focusZ + forwardZ * 10.5);
        headPool.rotation.y = p.playerYaw;
        headPoolMat.uniforms.uTime.value = p.elapsed;
        headPoolMat.uniforms.uWet.value = wetness;
        const baseStr = p.isNight ? 0.34 : p.isSunset ? 0.24 : 0.14;
        headPoolMat.uniforms.uStrength.value = baseStr + wetness * 0.24;
      }

      // Live planar road reflection ONLY on HIGH/ULTRA non-software GL while raining
      const useRoadReflect =
        wetness > 0.2 && !p.isSoftwareGl && (p.quality === 'ULTRA' || p.quality === 'HIGH');
      roadReflector.visible = useRoadReflect;
      if (useRoadReflect) {
        const fx = Math.sin(p.playerYaw);
        const fz = Math.cos(p.playerYaw);
        roadReflector.position.set(p.focusX + fx * 6.5, p.groundY + 0.032, p.focusZ + fz * 6.5);
      }
    },
    dispose: () => {
      puddleGeo.dispose();
      puddleMat.dispose();
      headPoolGeo.dispose();
      headPoolMat.dispose();
      reflectGeo.dispose();
      roadReflector.dispose();
    },
  };
}

// ---------------------------------------------------------------------------
// Pooled Electric Spark / Tire Water Spray Particles (zero GC per frame)
// ---------------------------------------------------------------------------
export interface DrivingFXParticleSystem {
  points: THREE.Points;
  emitSpray: (x: number, y: number, z: number, vx: number, vy: number, vz: number) => void;
  emitSpark: (x: number, y: number, z: number) => void;
  update: (dt: number) => void;
  setMaxRatio: (ratio01: number) => void;
  dispose: () => void;
}

export function createDrivingFXParticles(maxCount = 240): DrivingFXParticleSystem {
  const positions = new Float32Array(maxCount * 3);
  const velocities = new Float32Array(maxCount * 3);
  const life = new Float32Array(maxCount);
  const colors = new Float32Array(maxCount * 3);
  let cursor = 0;

  for (let i = 0; i < maxCount; i++) {
    positions[i * 3 + 1] = -999;
    life[i] = 0;
  }

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.45, 'rgba(215,240,255,0.55)');
  g.addColorStop(1, 'rgba(200,235,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    map: tex,
    size: 0.95,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  return {
    points,
    emitSpray: (x, y, z, vx, vy, vz) => {
      const i = cursor;
      cursor = (cursor + 1) % maxCount;
      positions[i * 3] = x + (Math.random() - 0.5) * 0.35;
      positions[i * 3 + 1] = y + 0.14;
      positions[i * 3 + 2] = z + (Math.random() - 0.5) * 0.35;
      velocities[i * 3] = vx + (Math.random() - 0.5) * 1.4;
      velocities[i * 3 + 1] = vy + Math.random() * 1.6;
      velocities[i * 3 + 2] = vz + (Math.random() - 0.5) * 1.4;
      life[i] = 0.35 + Math.random() * 0.32;
      colors[i * 3] = 0.78;
      colors[i * 3 + 1] = 0.90;
      colors[i * 3 + 2] = 1.0;
    },
    emitSpark: (x, y, z) => {
      const i = cursor;
      cursor = (cursor + 1) % maxCount;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y + 0.45;
      positions[i * 3 + 2] = z;
      velocities[i * 3] = (Math.random() - 0.5) * 5.2;
      velocities[i * 3 + 1] = 2.2 + Math.random() * 3.8;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
      life[i] = 0.24 + Math.random() * 0.24;
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.78 + Math.random() * 0.2;
      colors[i * 3 + 2] = 0.22;
    },
    update: (dt) => {
      let dirty = false;
      for (let i = 0; i < maxCount; i++) {
        if (life[i] > 0) {
          dirty = true;
          life[i] -= dt;
          positions[i * 3] += velocities[i * 3] * dt;
          positions[i * 3 + 1] += velocities[i * 3 + 1] * dt;
          positions[i * 3 + 2] += velocities[i * 3 + 2] * dt;
          velocities[i * 3 + 1] -= 7.2 * dt;
          if (life[i] <= 0 || positions[i * 3 + 1] < -2) {
            positions[i * 3 + 1] = -999;
            life[i] = 0;
          }
        }
      }
      if (dirty) {
        geo.attributes.position.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;
      }
    },
    setMaxRatio: (ratio01) => {
      geo.setDrawRange(0, Math.floor(maxCount * THREE.MathUtils.clamp(ratio01, 0.1, 1.0)));
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
      tex.dispose();
    },
  };
}

// ---------------------------------------------------------------------------
// Cinematic Color Grading Exposure Helper (Sunrise / Day / Golden / Sunset / Night / Rain / Fog)
// ---------------------------------------------------------------------------
export function computeCinematicExposure(
  hour: number,
  weather: WeatherMode,
  dayFactor: number,
  isSunset: boolean
): number {
  const isRain = weather === 'rain' || weather === 'heavy_rain';
  const isFog = weather === 'fog' || weather === 'mist';
  if (isRain) return dayFactor < 0.35 ? 1.18 : 1.04;
  if (isFog) return 1.08;
  if (hour >= 5.2 && hour < 7.2) return 1.14; // Sunrise warmth
  if (hour >= 16.0 && hour < 18.2) return 1.12; // Golden hour
  if (isSunset) return 1.1;
  if (dayFactor < 0.35) return 1.24; // Crisp night visibility
  return 1.05; // Balanced natural daylight
}
