import * as THREE from 'three';

export interface SkySystem {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  stars: THREE.Points;
  starsMat: THREE.PointsMaterial;
  cloudLayer: THREE.Mesh;
  cloudMat: THREE.ShaderMaterial;
  update: (
    elapsed: number,
    focusX: number,
    focusZ: number,
    sunDir: THREE.Vector3,
    dayFactor: number,
    rainFactor: number,
    cloudyFactor: number
  ) => void;
  dispose: () => void;
}

/**
 * Custom GLSL Rayleigh/Mie atmospheric scattering sky dome with solar halo,
 * sunset horizon bloom, procedural night starfield, and drifting FBM volumetric cloud deck.
 */
export function createSkyAndAtmosphere(): SkySystem {
  const skyGeo = new THREE.SphereGeometry(2050, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.4, 0.55, 0.3).normalize() },
      uDayFactor: { value: 1.0 },
      uRainFactor: { value: 0.0 },
      uCloudyFactor: { value: 0.0 },
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform float uDayFactor;
      uniform float uRainFactor;
      uniform float uCloudyFactor;
      varying vec3 vWorldDir;

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, -0.15, 1.0);
        float horizon = pow(1.0 - max(h, 0.0), 3.6);

        // Day Rayleigh zenith & horizon (rich blue sky matching Jharkhand golden light)
        vec3 dayZenith = vec3(0.12, 0.41, 0.84);
        vec3 dayHorizon = vec3(0.68, 0.83, 0.96);

        // Golden-hour sunrise/sunset glow around low sun
        float sunsetWeight = smoothstep(0.0, 0.35, uDayFactor) * (1.0 - smoothstep(0.35, 0.9, uDayFactor));
        vec3 sunsetHorizon = vec3(1.0, 0.56, 0.22);
        vec3 sunsetZenith = vec3(0.19, 0.32, 0.64);

        // Deep clear night sky
        vec3 nightZenith = vec3(0.02, 0.035, 0.085);
        vec3 nightHorizon = vec3(0.07, 0.11, 0.20);

        vec3 zenith = mix(nightZenith, dayZenith, uDayFactor);
        vec3 horCol = mix(nightHorizon, dayHorizon, uDayFactor);
        zenith = mix(zenith, sunsetZenith, sunsetWeight * 0.75);
        horCol = mix(horCol, sunsetHorizon, sunsetWeight * 0.85);

        // Overcast / Monsoon cloud tint
        vec3 stormCol = mix(vec3(0.09, 0.11, 0.15), vec3(0.42, 0.48, 0.54), uDayFactor);
        float gloom = clamp(uCloudyFactor * 0.6 + uRainFactor * 0.8, 0.0, 0.92);
        zenith = mix(zenith, stormCol * 0.85, gloom);
        horCol = mix(horCol, stormCol, gloom * 0.9);

        vec3 col = mix(zenith, horCol, horizon);

        // Mie forward scattering sun halo + crisp disc
        float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
        float halo = pow(sunCos, 10.0) * 0.28 + pow(sunCos, 180.0) * 1.15;
        vec3 sunTint = mix(vec3(1.0, 0.55, 0.28), vec3(1.0, 0.94, 0.80), smoothstep(0.25, 0.9, uDayFactor));
        col += sunTint * halo * smoothstep(0.05, 0.35, uDayFactor) * (1.0 - gloom * 0.82);

        // Soft moon disc at night opposite the sun
        vec3 moonDir = normalize(vec3(-uSunDir.x, max(0.32, abs(uSunDir.y)), -uSunDir.z));
        float moonCos = max(dot(dir, moonDir), 0.0);
        float moonGlow = pow(moonCos, 38.0) * 0.18 + smoothstep(0.9990, 0.9995, moonCos) * 0.95;
        col += vec3(0.76, 0.85, 1.0) * moonGlow * (1.0 - uDayFactor) * (1.0 - gloom * 0.75);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(skyGeo, skyMat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  // Night Starfield
  const starCount = 720;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.12 + Math.random() * 0.88);
    const r = 1850;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starsMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 3.4,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starsGeo, starsMat);
  stars.frustumCulled = false;

  // Procedural Volumetric FBM Cloud Deck
  const cloudGeo = new THREE.PlaneGeometry(3600, 3600, 1, 1);
  cloudGeo.rotateX(Math.PI / 2);
  const cloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0.0 },
      uDayFactor: { value: 1.0 },
      uRainFactor: { value: 0.0 },
      uCloudyFactor: { value: 0.0 },
      uSunColor: { value: new THREE.Color(0xfff1d6) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying float vDist;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vDist = length(mv.xz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uDayFactor;
      uniform float uRainFactor;
      uniform float uCloudyFactor;
      uniform vec3 uSunColor;
      varying vec2 vUv;
      varying float vDist;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 drift = vec2(uTime * 0.008, uTime * 0.004);
        float n = fbm(vUv * 8.5 + drift);
        float detail = fbm(vUv * 18.0 - drift * 1.4);
        float density = n * 0.72 + detail * 0.28;

        float thresh = mix(0.56, 0.34, clamp(uCloudyFactor * 0.75 + uRainFactor * 0.9, 0.0, 1.0));
        float alpha = smoothstep(thresh, thresh + 0.22, density);
        float edgeFade = 1.0 - smoothstep(800.0, 1720.0, vDist);
        alpha *= edgeFade * mix(0.45, 0.85, clamp(uCloudyFactor + uRainFactor, 0.0, 1.0));

        vec3 baseLight = mix(vec3(0.16, 0.20, 0.30), vec3(0.95, 0.96, 0.98), uDayFactor);
        vec3 baseShadow = mix(vec3(0.06, 0.08, 0.14), vec3(0.58, 0.63, 0.70), uDayFactor);
        vec3 col = mix(baseShadow, baseLight * mix(vec3(1.0), uSunColor, 0.3), smoothstep(0.42, 0.78, n));
        col = mix(col, vec3(0.32, 0.36, 0.42) * max(0.3, uDayFactor), uRainFactor * 0.65);

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const cloudLayer = new THREE.Mesh(cloudGeo, cloudMat);
  cloudLayer.position.y = 390;
  cloudLayer.frustumCulled = false;

  return {
    mesh,
    material: skyMat,
    stars,
    starsMat,
    cloudLayer,
    cloudMat,
    update: (elapsed, focusX, focusZ, sunDir, dayFactor, rainFactor, cloudyFactor) => {
      mesh.position.set(focusX, 0, focusZ);
      stars.position.set(focusX, 0, focusZ);
      cloudLayer.position.set(focusX, 390, focusZ);

      skyMat.uniforms.uSunDir.value.copy(sunDir).normalize();
      skyMat.uniforms.uDayFactor.value = dayFactor;
      skyMat.uniforms.uRainFactor.value = rainFactor;
      skyMat.uniforms.uCloudyFactor.value = cloudyFactor;
      skyMat.uniforms.uTime.value = elapsed;

      const starVis = Math.max(0, 1 - dayFactor * 2.8) * (1 - cloudyFactor * 0.75) * (1 - rainFactor * 0.9);
      starsMat.opacity = starVis * 0.85;
      stars.visible = starVis > 0.02;

      cloudMat.uniforms.uTime.value = elapsed;
      cloudMat.uniforms.uDayFactor.value = dayFactor;
      cloudMat.uniforms.uRainFactor.value = rainFactor;
      cloudMat.uniforms.uCloudyFactor.value = cloudyFactor;
    },
    dispose: () => {
      skyGeo.dispose();
      skyMat.dispose();
      starsGeo.dispose();
      starsMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
    },
  };
}

export interface RealisticWaterShader {
  material: THREE.ShaderMaterial;
  update: (elapsed: number, sunDir: THREE.Vector3, skyColor: THREE.Color, fogColor: THREE.Color, fogDensity: number) => void;
  dispose: () => void;
}

/**
 * Custom GLSL water surface shader with animated multi-wave normals,
 * Fresnel sky reflection, directional sun specular sparkle, and exponential fog integration.
 */
export function createWaterShaderMaterial(deepHex = 0x0c4a6e, shallowHex = 0x0ea5e9): RealisticWaterShader {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.3).normalize() },
      uDeepColor: { value: new THREE.Color(deepHex) },
      uShallowColor: { value: new THREE.Color(shallowHex) },
      uSkyColor: { value: new THREE.Color(0x88b4d8) },
      uFogColor: { value: new THREE.Color(0x9dc0da) },
      uFogDensity: { value: 0.0022 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWave;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float wave = sin(wp.x * 0.14 + uTime * 1.8) * 0.11 + cos(wp.z * 0.17 - uTime * 1.4) * 0.09;
        wp.y += wave;
        vWorldPos = wp.xyz;
        vWave = wave;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uSkyColor;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying vec3 vWorldPos;
      varying float vWave;

      void main() {
        vec2 p = vWorldPos.xz;
        float nx = cos(p.x * 0.28 + uTime * 2.1) * 0.09 + sin((p.x + p.y) * 0.19 - uTime * 1.6) * 0.06;
        float nz = sin(p.y * 0.31 - uTime * 1.9) * 0.09 + cos((p.x - p.y) * 0.22 + uTime * 1.3) * 0.06;
        vec3 normal = normalize(vec3(nx, 1.0, nz));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);

        vec3 baseWater = mix(uDeepColor, uShallowColor, clamp(0.35 + vWave * 2.4, 0.0, 1.0));
        vec3 reflCol = mix(baseWater, uSkyColor, clamp(fresnel * 0.85 + 0.12, 0.0, 0.92));

        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 96.0) * 1.25;
        vec3 foam = vec3(0.88, 0.95, 1.0) * smoothstep(0.11, 0.18, vWave) * 0.22;

        vec3 col = reflCol + vec3(1.0, 0.95, 0.84) * spec + foam;

        // Match scene FogExp2
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
        col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 0.90);
      }
    `,
  });

  return {
    material,
    update: (elapsed, sunDir, skyColor, fogColor, fogDensity) => {
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uSunDir.value.copy(sunDir).normalize();
      material.uniforms.uSkyColor.value.copy(skyColor);
      material.uniforms.uFogColor.value.copy(fogColor);
      material.uniforms.uFogDensity.value = fogDensity;
    },
    dispose: () => material.dispose(),
  };
}

/**
 * Shared vehicle tire dust & drift smoke particle pool (zero GC in loop).
 */
export interface TireDustSystem {
  points: THREE.Points;
  emit: (x: number, y: number, z: number, colorHex?: number, sizeBoost?: number) => void;
  update: (dt: number) => void;
  dispose: () => void;
}

export function createTireDustSystem(maxCount = 160): TireDustSystem {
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
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.5, 'rgba(220,210,195,0.45)');
  g.addColorStop(1, 'rgba(220,210,195,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const spriteTex = new THREE.CanvasTexture(c);
  spriteTex.colorSpace = THREE.SRGBColorSpace;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    map: spriteTex,
    size: 1.45,
    vertexColors: true,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  const tmpColor = new THREE.Color();

  return {
    points,
    emit: (x, y, z, colorHex = 0xd6c7b2, sizeBoost = 1) => {
      const i = cursor;
      cursor = (cursor + 1) % maxCount;
      positions[i * 3] = x + (Math.random() - 0.5) * 0.45;
      positions[i * 3 + 1] = y + 0.18;
      positions[i * 3 + 2] = z + (Math.random() - 0.5) * 0.45;
      velocities[i * 3] = (Math.random() - 0.5) * 1.6;
      velocities[i * 3 + 1] = 0.8 + Math.random() * 1.4 * sizeBoost;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 1.6;
      life[i] = 0.55 + Math.random() * 0.45;
      tmpColor.setHex(colorHex);
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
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
          velocities[i * 3 + 1] *= Math.max(0, 1 - dt * 1.6);
          if (life[i] <= 0) {
            positions[i * 3 + 1] = -999;
          }
        }
      }
      if (dirty) {
        geo.attributes.position.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;
      }
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
      spriteTex.dispose();
    },
  };
}

export interface WindShaderController {
  update: (elapsed: number, windStrength: number) => void;
}

/**
 * Extends a PBR MeshStandardMaterial with subtle GPU vertex wind sway via
 * onBeforeCompile, keeping full shadows, alphaTest cutouts, and fog intact.
 */
export function applyFoliageWindShader(
  material: THREE.MeshStandardMaterial,
  amplitude = 0.22
): WindShaderController {
  const uniforms = {
    uWindTime: { value: 0 },
    uWindStrength: { value: 0.4 },
    uWindAmp: { value: amplitude },
  };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = uniforms.uWindTime;
    shader.uniforms.uWindStrength = uniforms.uWindStrength;
    shader.uniforms.uWindAmp = uniforms.uWindAmp;
    shader.vertexShader =
      `uniform float uWindTime;\nuniform float uWindStrength;\nuniform float uWindAmp;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float hMask = clamp((transformed.y + 0.5) * 0.45, 0.0, 1.5);
        float swayPhase = uWindTime * (1.3 + uWindStrength * 1.4) + transformed.x * 0.37 + transformed.z * 0.29;
        #ifdef USE_INSTANCING
          swayPhase += instanceMatrix[3][0] * 0.17 + instanceMatrix[3][2] * 0.13;
        #endif
        transformed.x += sin(swayPhase) * uWindAmp * uWindStrength * hMask;
        transformed.z += cos(swayPhase * 0.83) * uWindAmp * 0.65 * uWindStrength * hMask;`
      );
  };
  material.customProgramCacheKey = () => `jh_wind_${amplitude.toFixed(2)}`;
  material.needsUpdate = true;

  return {
    update: (elapsed: number, windStrength: number) => {
      uniforms.uWindTime.value = elapsed;
      uniforms.uWindStrength.value = windStrength;
    },
  };
}

