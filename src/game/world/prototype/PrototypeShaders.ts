import * as THREE from 'three';
import type { PrototypeTextureSet } from './ProceduralCore';

export interface WindUniforms {
  uTime: { value: number };
  uWindStrength: { value: number };
}

/**
 * Extends MeshStandardMaterial via onBeforeCompile for PBR Splat Mapping:
 * Blends Grass (R), Red Laterite Dirt / Kachchi Sadak (G), and Rocky Slope (B)
 * while retaining full Three.js directional sun shadows, tone mapping, and fog!
 */
export function createSplatTerrainMaterial(textures: PrototypeTextureSet): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: textures.grass.map,
    normalMap: textures.grass.normalMap,
    roughnessMap: textures.grass.roughnessMap,
    roughness: 0.92,
    metalness: 0.02,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSplatMap = { value: textures.splatMap };
    shader.uniforms.uDirtTex = { value: textures.dirtRoad.map };
    shader.uniforms.uRockTex = { value: textures.rock.map };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec2 vSplatUv;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vSplatUv = uv;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D uSplatMap;
        uniform sampler2D uDirtTex;
        uniform sampler2D uRockTex;
        varying vec2 vSplatUv;`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec3 splatW = texture2D(uSplatMap, vSplatUv).rgb;
        vec2 tileUv = vSplatUv * 16.0;
        vec3 grassCol = diffuseColor.rgb;
        vec3 dirtCol = texture2D(uDirtTex, tileUv).rgb;
        vec3 rockCol = texture2D(uRockTex, tileUv * 0.72).rgb;
        float sumW = max(0.001, splatW.r + splatW.g + splatW.b);
        diffuseColor.rgb = (grassCol * splatW.r + dirtCol * splatW.g + rockCol * splatW.b) / sumW;`
      );
  };
  mat.customProgramCacheKey = () => 'palashpur-pbr-splat-v1';
  return mat;
}

/**
 * Extends MeshStandardMaterial with a gentle organic Wind Sway vertex shader.
 * Works cleanly on both regular Mesh and InstancedMesh foliage, crops, and grass.
 */
export function applyWindSway(
  mat: THREE.MeshStandardMaterial,
  wind: WindUniforms,
  amplitude = 0.24,
  speed = 1.65
): THREE.MeshStandardMaterial {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = wind.uTime;
    shader.uniforms.uWindStrength = wind.uWindStrength;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        uniform float uWindStrength;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 _wp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          _wp = instanceMatrix * _wp;
        #endif
        float swayFactor = clamp((position.y + 0.5) * 0.35, 0.0, 1.25);
        float phase = (_wp.x * 0.19 + _wp.z * 0.17) + uTime * ${speed.toFixed(2)};
        transformed.x += sin(phase) * ${amplitude.toFixed(3)} * uWindStrength * swayFactor;
        transformed.z += cos(phase * 0.85) * ${(amplitude * 0.55).toFixed(3)} * uWindStrength * swayFactor;`
      );
  };
  mat.customProgramCacheKey = () => `palashpur-wind-${amplitude.toFixed(2)}-${speed.toFixed(2)}`;
  return mat;
}

/**
 * Custom animated Water Shader with dual-direction flow ripples, Fresnel sky reflection,
 * golden sun specular glints, and shallow shoreline foam.
 */
export function createVillageWaterShader(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.75, 0.28, -0.45).normalize() },
      uSkyColor: { value: new THREE.Color(0x5ea9e6) },
      uSunColor: { value: new THREE.Color(0xffc978) },
      uDeepColor: { value: new THREE.Color(0x0f4c5c) },
      uShallowColor: { value: new THREE.Color(0x2a9d8f) },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wave = sin(p.x * 0.45 + uTime * 1.4) * 0.045 + cos(p.y * 0.55 - uTime * 1.15) * 0.035;
        p.z += wave;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSkyColor;
      uniform vec3 uSunColor;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec2 cUv = (vUv - 0.5) * 2.0;
        float edge = length(cUv);
        float shallow = smoothstep(0.32, 0.98, edge);

        // Dual animated ripple normal approximation
        float n1 = sin(vWorldPos.x * 0.8 + uTime * 1.9 + vWorldPos.z * 0.4);
        float n2 = cos(vWorldPos.z * 0.95 - uTime * 1.5 + vWorldPos.x * 0.35);
        vec3 normal = normalize(vec3(n1 * 0.09, 1.0, n2 * 0.09));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);

        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);
        vec3 waterCol = mix(uDeepColor, uShallowColor, shallow * 0.65);
        waterCol = mix(waterCol, uSkyColor, clamp(fresnel * 0.82 + 0.16, 0.0, 0.9));

        // Golden sunrise/sunset specular shimmer
        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 96.0) * 1.65;
        waterCol += uSunColor * spec;

        // Soft shoreline foam rim
        float foam = smoothstep(0.76, 0.92, edge) * (0.55 + 0.45 * sin(uTime * 2.2 + edge * 20.0));
        waterCol = mix(waterCol, vec3(0.95, 0.93, 0.86), foam * 0.42);

        float alpha = clamp(0.84 - smoothstep(0.92, 1.0, edge) * 0.72, 0.12, 0.9);
        gl_FragColor = vec4(waterCol, alpha);
      }
    `,
  });
}

/**
 * Volumetric-style drifting soft cloud puffs floating above the village valley ridge,
 * tinted dynamically warm gold during sunrise/sunset and soft white in midday.
 */
export function createPrototypeCloudDeck(
  disposables: { dispose: () => void }[]
): { group: THREE.Group; mat: THREE.MeshStandardMaterial; update: (elapsed: number, sunsetWeight: number, visible: boolean) => void } {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
    transparent: true,
    opacity: 0.86,
    emissive: 0xffd2a6,
    emissiveIntensity: 0.22,
  });
  const puffGeo = new THREE.IcosahedronGeometry(1, 1);
  disposables.push(mat, puffGeo);

  const clusters: { g: THREE.Group; baseX: number; speed: number; range: number }[] = [];
  const defs = [
    { x: -65, y: 58, z: -55, s: 14, sp: 1.4 },
    { x: 18, y: 66, z: -72, s: 17, sp: 1.1 },
    { x: 75, y: 54, z: -24, s: 12, sp: 1.6 },
    { x: -32, y: 64, z: 48, s: 15, sp: 1.2 },
    { x: 46, y: 61, z: 62, s: 13, sp: 1.35 },
  ];

  defs.forEach((def, idx) => {
    const cg = new THREE.Group();
    cg.position.set(def.x, def.y, def.z);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(puffGeo, mat);
      const ox = (i - 2.5) * def.s * 0.55;
      const oy = Math.sin(i * 1.4 + idx) * def.s * 0.16;
      const oz = Math.cos(i * 1.9 + idx) * def.s * 0.25;
      const sc = def.s * (0.55 + (i % 3) * 0.22);
      m.position.set(ox, oy, oz);
      m.scale.set(sc * 1.35, sc * 0.52, sc * 0.92);
      cg.add(m);
    }
    group.add(cg);
    clusters.push({ g: cg, baseX: def.x, speed: def.sp, range: 110 });
  });

  const cDay = new THREE.Color(0xf8fafc);
  const cGold = new THREE.Color(0xffcfa0);
  const cTmp = new THREE.Color();

  return {
    group,
    mat,
    update: (elapsed: number, sunsetWeight: number, visible: boolean) => {
      group.visible = visible;
      if (!visible) return;
      cTmp.copy(cDay).lerp(cGold, Math.max(0, Math.min(1, sunsetWeight)));
      mat.color.copy(cTmp);
      mat.emissive.copy(cGold);
      mat.emissiveIntensity = 0.08 + sunsetWeight * 0.42;
      for (let i = 0; i < clusters.length; i++) {
        const cl = clusters[i];
        const drift = ((elapsed * cl.speed + i * 28) % cl.range) - cl.range * 0.5;
        cl.g.position.x = cl.baseX + drift * 0.45;
      }
    },
  };
}
