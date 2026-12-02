import * as THREE from "three";

export type IllustrationTheme = {
  pink: string; lilac: string; mint: string; butter: string; peach: string;
  blue: string; accent: string; ink: string; paper: string; white: string;
  eye: string; skyPink: string; skyLilac: string; skyPeach: string; skyBlue: string;
};
/** Read once after hydration; the illustration palette is owned by global CSS. */
export function readIllustrationTheme(): IllustrationTheme {
  const css = getComputedStyle(document.documentElement);
  const color = (token: string) => css.getPropertyValue(token).trim();
  return {
    pink: color("--yarn-pink"), lilac: color("--yarn-lilac"), mint: color("--yarn-mint"),
    butter: color("--yarn-butter"), peach: color("--yarn-peach"), blue: color("--yarn-blue"),
    accent: color("--yarn-accent"), ink: color("--intro-ink"), paper: color("--intro-paper"),
    white: color("--intro-white"), eye: color("--intro-eye"), skyPink: color("--sky-pink"),
    skyLilac: color("--sky-lilac"), skyPeach: color("--sky-peach"), skyBlue: color("--sky-blue"),
  };
}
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
export const makeYarnUniforms = () => ({
  uTime: { value: 0 }, uMouse: { value: new THREE.Vector3(0, 0, 999) },
  uMouseStrength: { value: 0 },
});
export type YarnUniforms = ReturnType<typeof makeYarnUniforms>;
const DISPLACE = /* glsl */ `
uniform float uTime;
uniform vec3 uMouse;
uniform float uMouseStrength;
vec3 fioDisplace(vec3 p) {
  vec3 sway = vec3(sin(p.z * .18 + uTime * .35), cos(p.z * .13 + uTime * .28), 0.) * .025;
  vec3 d = p - uMouse;
  float influence = 1. - smoothstep(.15, 1.4, length(d));
  return p + sway + normalize(d + vec3(.0001)) * uMouseStrength * influence;
}`;
export function makeToonRamp() {
  const texture = new THREE.DataTexture(new Uint8Array([145, 206, 255]), 3, 1, THREE.RedFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}
export function makeYarnMaterial(uniforms: YarnUniforms, ramp: THREE.DataTexture, color: string, vertexColors = false) {
  const material = new THREE.MeshToonMaterial({ color, gradientMap: ramp, vertexColors });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\n${DISPLACE}\nvarying vec2 vYarnUv;`)
      .replace("#include <begin_vertex>", "vec3 transformed = fioDisplace(position); vYarnUv = uv;");
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vYarnUv;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        float stripe = step(.5, fract(vYarnUv.x * 40. + vYarnUv.y * 2.));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, vec3(1.), .28), stripe);`);
  };
  return material;
}
/** Shared inverted hull; uses the exact same sway/cursor shader as its colored tube. */
export function makeOutlineMaterial(uniforms: YarnUniforms, color: string) {
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\n${DISPLACE}`)
      .replace("#include <begin_vertex>", "vec3 transformed = fioDisplace(position) + normal * .012;");
  };
  return material;
}
