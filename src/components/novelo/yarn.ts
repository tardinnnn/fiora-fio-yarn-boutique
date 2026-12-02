import * as THREE from "three";

export const PALETTE = {
  chiclete: "#F29BB0",
  rosa: "#E8A0A8",
  terracota: "#A8423A",
  creme: "#F4ECE1",
  salvia: "#9CAF88",
  noite: "#1C2340",
} as const;

/** Deterministic PRNG so the tunnel is the same on every load. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type YarnUniforms = {
  uTime: { value: number };
  uMouse: { value: THREE.Vector3 };
  uMouseStrength: { value: number };
};

export const makeYarnUniforms = (): YarnUniforms => ({
  uTime: { value: 0 },
  uMouse: { value: new THREE.Vector3(0, 0, 999) },
  uMouseStrength: { value: 0 },
});

/** Breathing (noise in time) + push-away from the cursor. Shared by yarn, fuzz. */
export const DISPLACE_GLSL = /* glsl */ `
uniform float uTime;
uniform vec3 uMouse;
uniform float uMouseStrength;
vec3 fioDisplace(vec3 p) {
  vec3 o = vec3(
    sin(p.z * 0.7 + uTime * 0.6 + p.y * 1.3),
    cos(p.z * 0.55 + uTime * 0.45 + p.x * 1.1),
    sin(p.x * 0.8 + uTime * 0.35) * 0.4
  ) * 0.06;
  vec3 d = p - uMouse;
  float dist = length(d);
  o += (d / max(dist, 0.0001)) * uMouseStrength * smoothstep(1.1, 0.0, dist);
  return p + o;
}
`;

/**
 * Soft, matte wool: MeshPhysicalMaterial with sheen, plus a shader patch that
 * draws 3 twisted plies (helical stripes) into colour and into the normal.
 */
export function makeYarnMaterial(uniforms: YarnUniforms, opts: { vertexColors: boolean }) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.9,
    metalness: 0,
    sheen: 1,
    sheenColor: new THREE.Color("#F7B7C6"),
    sheenRoughness: 0.5,
    vertexColors: opts.vertexColors,
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${DISPLACE_GLSL}\nvarying vec2 vYarnUv;`)
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = fioDisplace(vec3(position));\nvYarnUv = uv;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vYarnUv;`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float yarnPh = vYarnUv.x * 180.0 + vYarnUv.y * 6.2831853 * 3.0;
        float yarnStripe = sin(yarnPh);
        float yarnNear = smoothstep(16.0, 2.0, length(vViewPosition));
        diffuseColor.rgb *= 1.0 + 0.12 * yarnStripe * yarnNear;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          float h = (0.5 + 0.5 * yarnStripe) * 0.05 * yarnNear;
          vec3 sx = dFdx(-vViewPosition);
          vec3 sy = dFdy(-vViewPosition);
          float dhx = dFdx(h);
          float dhy = dFdy(h);
          vec3 r1 = cross(sy, normal);
          vec3 r2 = cross(normal, sx);
          float det = dot(sx, r1);
          vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
          normal = normalize(abs(det) * normal - grad);
        }`,
      );
  };
  return mat;
}

/** Fuzz fibres and floating lint: unlit, glow when the light sits behind them. */
export function makeFuzzMaterial(uniforms: YarnUniforms, shared: FuzzUniforms) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, ...shared, uOpacity: { value: 0.24 } },
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      ${DISPLACE_GLSL}
      uniform vec3 uLight;
      varying vec3 vCol;
      varying float vGlow;
      varying float vDepth;
      void main() {
        vec3 p = fioDisplace(position);
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vDepth = -mv.z;
        vGlow = smoothstep(7.0, 0.0, distance(p, uLight));
        vCol = color;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform float uOpacity;
      varying vec3 vCol;
      varying float vGlow;
      varying float vDepth;
      void main() {
        vec3 col = vCol * (0.7 + 1.5 * vGlow);
        float f = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
        col = mix(col, uFogColor, f);
        gl_FragColor = vec4(col, uOpacity * (0.6 + vGlow) * (1.0 - f * 0.8));
      }`,
  });
}

export type FuzzUniforms = {
  uLight: { value: THREE.Vector3 };
  uFogColor: { value: THREE.Color };
  uFogDensity: { value: number };
};

export function makeLintMaterial(uniforms: YarnUniforms, shared: FuzzUniforms, pixelRatio: number) {
  return new THREE.ShaderMaterial({
    uniforms: { ...uniforms, ...shared, uPixelRatio: { value: pixelRatio } },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec3 uLight;
      attribute float aSeed;
      varying float vGlow;
      varying float vDepth;
      void main() {
        vec3 p = position;
        float s = aSeed * 6.2831;
        // cheap curl-like drift
        p += vec3(
          sin(uTime * 0.21 + s) + 0.5 * sin(uTime * 0.37 + p.z * 0.4),
          cos(uTime * 0.17 + s * 1.3) + 0.5 * cos(uTime * 0.29 + p.x * 0.5),
          sin(uTime * 0.13 + s * 0.7)
        ) * 0.28;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vDepth = -mv.z;
        vGlow = smoothstep(8.0, 0.0, distance(p, uLight));
        gl_PointSize = clamp((26.0 + aSeed * 30.0) * uPixelRatio / max(vDepth, 0.1), 1.0, 40.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      varying float vGlow;
      varying float vDepth;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        // a curly little fibre: thin ring segment
        float fibre = smoothstep(0.5, 0.15, d) * (0.35 + 0.65 * smoothstep(0.06, 0.0, abs(d - 0.25)));
        vec3 col = mix(vec3(0.96, 0.85, 0.8), vec3(1.0, 0.75, 0.82), 0.5) * (0.6 + 1.4 * vGlow);
        float f = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
        col = mix(col, uFogColor, f);
        gl_FragColor = vec4(col, fibre * (0.18 + 0.45 * vGlow) * (1.0 - f * 0.8));
      }`,
  });
}
