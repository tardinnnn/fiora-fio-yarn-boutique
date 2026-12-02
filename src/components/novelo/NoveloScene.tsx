import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import {
  Bloom,
  ChromaticAberration,
  DepthOfField,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, type BloomEffect } from "postprocessing";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { introState } from "./state";
import {
  bloomAt,
  clamp01,
  fogColorAt,
  fogDensityAt,
  logoDrawAt,
  morphAt,
  railT,
  RAIL_CROSS_T,
  smoothstep,
} from "./timeline";
import {
  PALETTE,
  makeFuzzMaterial,
  makeLintMaterial,
  makeYarnMaterial,
  makeYarnUniforms,
  mulberry32,
  type FuzzUniforms,
} from "./yarn";

// ---- feel / layout constants ----
const PARALLAX = 0.3;
const PARALLAX_LERP = 0.05;
const MAX_ROLL = THREE.MathUtils.degToRad(8);
const GRID_COLS = 12;
const GRID_ROWS = 8;
const LOOP_SCALE_FLAT = 1.6;
const SPHERE_R = 2.3;
const SPHERE_T = 0.95;

function makeRail() {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0, 3),
      new THREE.Vector3(0.9, 0.4, -6),
      new THREE.Vector3(-1.3, -0.6, -14),
      new THREE.Vector3(1.6, 0.9, -22),
      new THREE.Vector3(-1.1, 1.2, -30),
      new THREE.Vector3(0.7, -0.8, -38),
      new THREE.Vector3(0, 0, -46),
      new THREE.Vector3(0, 0, -54),
      new THREE.Vector3(0, 0, -62),
      new THREE.Vector3(0, 0, -70),
      new THREE.Vector3(0, 0, -78),
      new THREE.Vector3(0, 0, -86),
    ],
    false,
    "catmullrom",
    0.5,
  );
}

function pickColor(rand: () => number, t: number) {
  const early = [PALETTE.terracota, PALETTE.rosa, PALETTE.noite, PALETTE.terracota, PALETTE.chiclete];
  const mid = [PALETTE.chiclete, PALETTE.rosa, PALETTE.terracota, PALETTE.chiclete, PALETTE.creme, PALETTE.salvia];
  const late = [PALETTE.creme, PALETTE.chiclete, PALETTE.rosa, PALETTE.salvia, PALETTE.creme];
  const list = t < 0.2 ? early : t < 0.45 ? mid : late;
  return new THREE.Color(list[Math.floor(rand() * list.length)] ?? PALETTE.rosa);
}

/** Builds the merged tunnel of fios plus their fuzz fibres. */
function buildTunnel(rail: THREE.CatmullRomCurve3, count: number, hairsPerFio: number) {
  const rand = mulberry32(7);
  const tubes: THREE.BufferGeometry[] = [];
  const hairPos: number[] = [];
  const hairCol: number[] = [];
  for (let i = 0; i < count; i++) {
    const t0 = rand() * 0.62;
    const t1 = Math.min(t0 + 0.12 + rand() * 0.25, 0.7);
    const close = rand() < 0.16;
    const baseR = close ? 0.38 + rand() * 0.35 : 0.85 + rand() * 2.6;
    const baseA = rand() * Math.PI * 2;
    const wob = 0.4 + rand() * 0.9;
    const pts: THREE.Vector3[] = [];
    const N = 9;
    for (let k = 0; k < N; k++) {
      const t = THREE.MathUtils.lerp(t0, t1, k / (N - 1));
      const c = rail.getPointAt(t);
      const a = baseA + Math.sin(k * wob + i) * 0.6;
      const r = baseR * (0.85 + 0.3 * Math.sin(k * 1.7 + i * 0.3));
      pts.push(new THREE.Vector3(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.z + (rand() - 0.5) * 0.8));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const len = curve.getLength();
    const radius = 0.08 + rand() * 0.07;
    const segs = THREE.MathUtils.clamp(Math.round(len * 7), 40, 200);
    const geo = new THREE.TubeGeometry(curve, segs, radius, 10, false);
    const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
    for (let v = 0; v < uv.count; v++) uv.setX(v, (uv.getX(v) * len) / 20);
    const col = pickColor(rand, t0);
    const colors = new Float32Array(geo.getAttribute("position").count * 3);
    for (let v = 0; v < colors.length; v += 3) {
      colors[v] = col.r;
      colors[v + 1] = col.g;
      colors[v + 2] = col.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    // fuzz: short fibres leaving the surface along the normal
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const nor = geo.getAttribute("normal") as THREE.BufferAttribute;
    const hc = col.clone().lerp(new THREE.Color("#fff3ee"), 0.35);
    const hairs = Math.round(hairsPerFio * (len / 10));
    for (let h = 0; h < hairs; h++) {
      const v = Math.floor(rand() * pos.count);
      const px = pos.getX(v), py = pos.getY(v), pz = pos.getZ(v);
      const nx = nor.getX(v), ny = nor.getY(v), nz = nor.getZ(v);
      const l = 0.025 + rand() * 0.06;
      hairPos.push(
        px, py, pz,
        px + nx * l + (rand() - 0.5) * 0.03,
        py + ny * l + (rand() - 0.5) * 0.03,
        pz + nz * l + (rand() - 0.5) * 0.03,
      );
      hairCol.push(hc.r, hc.g, hc.b, hc.r, hc.g, hc.b);
    }
    tubes.push(geo);
  }
  const merged = mergeGeometries(tubes, false);
  tubes.forEach((g) => g.dispose());
  const fuzz = new THREE.BufferGeometry();
  fuzz.setAttribute("position", new THREE.Float32BufferAttribute(hairPos, 3));
  fuzz.setAttribute("color", new THREE.Float32BufferAttribute(hairCol, 3));
  return { merged, fuzz };
}

/** One crochet chain stitch: an elongated teardrop loop, slightly twisted to interlock. */
function buildLoopGeometry() {
  const pts: THREE.Vector3[] = [];
  const N = 40;
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2;
    pts.push(
      new THREE.Vector3(
        0.28 * Math.sin(th) * (0.8 + 0.2 * Math.cos(th)),
        0.42 * Math.cos(th) - 0.05 * Math.cos(2 * th),
        0.07 * Math.sin(2 * th),
      ),
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  const geo = new THREE.TubeGeometry(curve, 72, 0.075, 10, true);
  const len = curve.getLength();
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  for (let v = 0; v < uv.count; v++) uv.setX(v, (uv.getX(v) * len) / 20);
  return geo;
}

function Scene({ mobile, low, onReady }: { mobile: boolean; low: boolean; onReady: () => void }) {
  const { camera, scene, gl } = useThree();
  const rail = useMemo(makeRail, []);
  const uniforms = useMemo(makeYarnUniforms, []);
  const loopUniforms = useMemo(makeYarnUniforms, []);
  const shared = useMemo<FuzzUniforms>(
    () => ({
      uLight: { value: new THREE.Vector3() },
      uFogColor: { value: new THREE.Color("#1A0F0E") },
      uFogDensity: { value: 0.08 },
    }),
    [],
  );
  const tunnel = useMemo(() => buildTunnel(rail, mobile ? 40 : 120, mobile ? 120 : 260), [rail, mobile]);
  const yarnMat = useMemo(() => makeYarnMaterial(uniforms, { vertexColors: true }), [uniforms]);
  const loopMat = useMemo(() => makeYarnMaterial(loopUniforms, { vertexColors: false }), [loopUniforms]);
  const fuzzMat = useMemo(() => makeFuzzMaterial(uniforms, shared), [uniforms, shared]);
  const lintMat = useMemo(() => makeLintMaterial(uniforms, shared, Math.min(gl.getPixelRatio(), 1.5)), [uniforms, shared, gl]);
  const loopGeo = useMemo(buildLoopGeometry, []);

  const lint = useMemo(() => {
    const n = mobile ? 700 : 2000;
    const rand = mulberry32(99);
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const c = rail.getPointAt(rand());
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 3.6;
      pos[i * 3] = c.x + Math.cos(a) * r;
      pos[i * 3 + 1] = c.y + Math.sin(a) * r;
      pos[i * 3 + 2] = c.z + (rand() - 0.5) * 2;
      seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [rail, mobile]);

  // crochet mesh: flat grid transforms and amigurumi-sphere transforms
  const crossPoint = useMemo(() => rail.getPointAt(RAIL_CROSS_T), [rail]);
  const sphereCenter = useMemo(() => rail.getPointAt(SPHERE_T), [rail]);
  const loops = useMemo(() => {
    const rand = mulberry32(3);
    const list: { fp: THREE.Vector3; fq: THREE.Quaternion; fs: number; sp: THREE.Vector3; sq: THREE.Quaternion; ss: number; color: THREE.Color }[] = [];
    const cols = [PALETTE.chiclete, PALETTE.rosa, PALETTE.chiclete, PALETTE.creme];
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const fp = new THREE.Vector3(crossPoint.x + (c - 6) * 0.9, crossPoint.y + (r - 4) * 1.15, crossPoint.z + (c % 2) * 0.05);
        const fq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, (rand() - 0.5) * 0.08));
        const lon = ((c - 6) / GRID_COLS) * Math.PI * 2;
        const lat = ((r - 3.5) / GRID_ROWS) * Math.PI * 0.86;
        const out = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
        const east = new THREE.Vector3(Math.cos(lon), 0, -Math.sin(lon));
        const north = new THREE.Vector3().crossVectors(out, east).normalize();
        const sq = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east, north, out));
        const sp = out.clone().multiplyScalar(SPHERE_R);
        const ss = 0.75 + Math.cos(lat) * 0.75;
        list.push({ fp, fq, fs: LOOP_SCALE_FLAT, sp, sq, ss, color: new THREE.Color(cols[Math.floor(rand() * cols.length)] ?? PALETTE.chiclete) });
      }
    }
    return list;
  }, [crossPoint]);

  const logoCurve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const N = 120;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      // cursive flourish: looping trochoid like a hand-written line
      const x = -3.2 + 6.4 * s - 0.32 * Math.sin(s * Math.PI * 2 * 6);
      const y = 0.38 * Math.cos(s * Math.PI * 2 * 6) * (0.6 + 0.4 * Math.sin(s * Math.PI)) + 0.15 * Math.sin(s * Math.PI * 2);
      pts.push(new THREE.Vector3(x, y, 0.05 * Math.sin(s * 20)));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, []);
  const logoGeo = useMemo(() => new THREE.TubeGeometry(logoCurve, 600, 0.045, 8, false), [logoCurve]);
  const logoMat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: PALETTE.chiclete, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color("#ffd2dd"), emissive: new THREE.Color("#F29BB0"), emissiveIntensity: 0.25 }),
    [],
  );

  const loopsRef = useRef<THREE.InstancedMesh>(null);
  const sphereGroup = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const faceRef = useRef<THREE.Group>(null);
  const logoRef = useRef<THREE.Mesh>(null);
  const keyLight = useRef<THREE.PointLight>(null);
  const rimLight = useRef<THREE.PointLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const bloomRef = useRef<BloomEffect>(null);
  const fuzzRef = useRef<THREE.LineSegments>(null);

  const tmp = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      p: new THREE.Vector3(),
      q: new THREE.Quaternion(),
      s: new THREE.Vector3(),
      look: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      ndc: new THREE.Vector3(),
      fog: new THREE.Color(),
      sm: { x: 0, y: 0 },
    }),
    [],
  );

  useEffect(() => {
    const mesh = loopsRef.current;
    if (!mesh) return;
    loops.forEach((l, i) => mesh.setColorAt(i, l.color));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [loops]);

  useEffect(() => {
    const total = tunnel.fuzz.getAttribute("position").count;
    tunnel.fuzz.setDrawRange(0, low ? Math.floor(total / 2 / 2) * 2 : total);
  }, [low, tunnel]);

  useEffect(
    () => () => {
      tunnel.merged.dispose();
      tunnel.fuzz.dispose();
      lint.dispose();
    },
    [tunnel, lint],
  );

  const frames = useRef(0);
  const readySent = useRef(false);

  // The one stepper: camera, lights, fog, crochet morph, uniforms.
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = introState.current;
    const time = state.clock.elapsedTime;
    uniforms.uTime.value = time;
    loopUniforms.uTime.value = time;

    // camera on the rail
    const t = railT(p);
    const pos = rail.getPointAt(clamp01(t));
    const ahead = rail.getPointAt(clamp01(t + 0.02));
    const morph = morphAt(p);
    tmp.look.copy(ahead).lerp(sphereCenter, morph);
    const nearCross = 1 - smoothstep(0.0, 0.05, Math.abs(t - RAIL_CROSS_T));
    tmp.sm.x += (introState.mx - tmp.sm.x) * PARALLAX_LERP;
    tmp.sm.y += (introState.my - tmp.sm.y) * PARALLAX_LERP;
    camera.position.copy(pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(tmp.look);
    tmp.right.setFromMatrixColumn(camera.matrixWorld, 0);
    tmp.up.setFromMatrixColumn(camera.matrixWorld, 1);
    const par = PARALLAX * (1 - nearCross * 0.85);
    camera.position.addScaledVector(tmp.right, tmp.sm.x * par).addScaledVector(tmp.up, tmp.sm.y * par);
    camera.lookAt(tmp.look);
    const tan0 = rail.getTangentAt(clamp01(t));
    const tan1 = rail.getTangentAt(clamp01(t + 0.03));
    const roll = THREE.MathUtils.clamp((tan1.x - tan0.x) * 6, -MAX_ROLL, MAX_ROLL) * (1 - morph);
    camera.rotateZ(roll);

    // mouse in world space: push nearby fios away
    if (introState.hasPointer) {
      tmp.ndc.set(introState.mx, introState.my, 0.5).unproject(camera).sub(camera.position).normalize();
      uniforms.uMouse.value.copy(camera.position).addScaledVector(tmp.ndc, 2.2);
      uniforms.uMouseStrength.value = 0.35;
    }

    // lights: warm "exit of the tunnel" ahead, rim light behind the fibres
    const lightPos = rail.getPointAt(clamp01(t + 0.06));
    // act 4: light moves out of the amigurumi to softly front-light it
    lightPos.lerp(tmp.p.set(sphereCenter.x + 2.5, sphereCenter.y + 3.5, sphereCenter.z + 5), morph);
    keyLight.current?.position.copy(lightPos);
    rimLight.current?.position.copy(rail.getPointAt(clamp01(t + 0.14)));
    shared.uLight.value.copy(lightPos);
    if (keyLight.current) keyLight.current.intensity = 30 + 50 * smoothstep(0.1, 0.45, p);

    // fog / background colour per act
    const [r, g, b] = fogColorAt(p);
    tmp.fog.setRGB(r, g, b, THREE.SRGBColorSpace);
    fogRef.current?.color.copy(tmp.fog);
    if (fogRef.current) fogRef.current.density = fogDensityAt(p);
    if (scene.background instanceof THREE.Color) scene.background.copy(tmp.fog);
    shared.uFogColor.value.copy(tmp.fog);
    shared.uFogDensity.value = fogDensityAt(p);

    // bloom flash when crossing the loop; avoid blooming the cream sky afterwards
    if (bloomRef.current) {
      bloomRef.current.intensity = bloomAt(p);
      bloomRef.current.luminanceMaterial.threshold = p > 0.64 ? 0.97 : 0.7;
    }

    // crochet mesh -> amigurumi
    const mesh = loopsRef.current;
    if (mesh) {
      const sway = Math.sin(time * 0.4) * 0.18 * morph;
      const swayQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, sway, 0));
      for (let i = 0; i < loops.length; i++) {
        const l = loops[i]!;
        tmp.p.copy(l.sp).applyQuaternion(swayQ).add(sphereCenter);
        tmp.p.lerpVectors(l.fp, tmp.p, morph);
        tmp.q.copy(swayQ).multiply(l.sq);
        tmp.q.slerpQuaternions(l.fq, tmp.q, morph);
        const s = THREE.MathUtils.lerp(l.fs, l.ss, morph);
        tmp.s.set(s, s, s);
        tmp.m.compose(tmp.p, tmp.q, tmp.s);
        mesh.setMatrixAt(i, tmp.m);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = p > 0.3;
    }
    if (sphereGroup.current) {
      sphereGroup.current.position.copy(sphereCenter);
      sphereGroup.current.rotation.y = Math.sin(time * 0.4) * 0.18 * morph;
      const k = smoothstep(0.78, 0.86, p);
      sphereGroup.current.scale.setScalar(Math.max(k, 0.0001));
      sphereGroup.current.visible = k > 0.001;
    }

    // logo thread writes itself
    const logo = logoRef.current;
    if (logo) {
      const draw = logoDrawAt(p);
      const stride = 8 * 6;
      const total = logoGeo.index ? logoGeo.index.count : 0;
      logo.geometry.setDrawRange(0, Math.floor((total / stride) * draw) * stride);
      logo.visible = draw > 0;
      logo.position.set(sphereCenter.x, sphereCenter.y + 2.15, sphereCenter.z + 2.4);
    }

    frames.current++;
    if (!readySent.current && frames.current > 2) {
      readySent.current = true;
      onReady();
    }
  });

  return (
    <>
      <color attach="background" args={["#1A0F0E"]} />
      <fogExp2 ref={fogRef} attach="fog" args={["#1A0F0E", 0.085]} />
      <ambientLight intensity={0.25} color="#ffd9cc" />
      <hemisphereLight args={["#ffd7dd", "#3a1c18", 0.5]} />
      <pointLight ref={keyLight} color="#ffc9a8" intensity={40} distance={22} decay={1.4} />
      <pointLight ref={rimLight} color="#F29BB0" intensity={25} distance={16} decay={1.6} />
      <Environment resolution={64}>
        <Lightformer intensity={1.6} color="#ffd6c4" position={[0, 4, -6]} scale={[10, 10, 1]} />
        <Lightformer intensity={0.8} color="#F29BB0" position={[-5, 0, 0]} rotation-y={Math.PI / 2} scale={[20, 2, 1]} />
        <Lightformer intensity={0.6} color="#9CAF88" position={[5, -1, 0]} rotation-y={-Math.PI / 2} scale={[20, 2, 1]} />
      </Environment>

      <mesh geometry={tunnel.merged} material={yarnMat} frustumCulled={false} />
      <lineSegments ref={fuzzRef} geometry={tunnel.fuzz} material={fuzzMat} frustumCulled={false} />
      <points geometry={lint} material={lintMat} frustumCulled={false} />
      <instancedMesh ref={loopsRef} args={[loopGeo, loopMat, loops.length]} frustumCulled={false} />

      <group ref={sphereGroup}>
        <mesh ref={coreRef}>
          <sphereGeometry args={[SPHERE_R * 0.93, 48, 32]} />
          <meshPhysicalMaterial color={PALETTE.rosa} roughness={0.95} sheen={1} sheenColor="#ffc2cf" />
        </mesh>
        <group ref={faceRef}>
          {[-0.55, 0.55].map((x) => (
            <mesh key={x} position={[x, 0.15, SPHERE_R * 1.02]}>
              <sphereGeometry args={[0.17, 24, 16]} />
              <meshPhysicalMaterial color="#2a1a18" roughness={0.25} clearcoat={1} />
            </mesh>
          ))}
          {[-1.0, 1.0].map((x) => (
            <mesh key={`c${x}`} position={[x, -0.3, SPHERE_R * 0.9]} rotation-y={x * 0.45}>
              <circleGeometry args={[0.22, 24]} />
              <meshBasicMaterial color={PALETTE.terracota} transparent opacity={0.35} />
            </mesh>
          ))}
        </group>
      </group>

      <mesh ref={logoRef} geometry={logoGeo} material={logoMat} frustumCulled={false} />

      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom ref={bloomRef} intensity={0.6} luminanceThreshold={0.7} luminanceSmoothing={0.2} mipmapBlur />
        <>{!mobile && !low ? <DepthOfField focusDistance={4} focusRange={3} bokehScale={3} /> : null}</>
        <Noise opacity={0.05} blendFunction={BlendFunction.OVERLAY} />
        <ChromaticAberration offset={new THREE.Vector2(0.0006, 0.0006)} radialModulation modulationOffset={0.35} />
        <Vignette darkness={0.45} offset={0.3} />
      </EffectComposer>
    </>
  );
}

export default function NoveloScene({ mobile, onReady }: { mobile: boolean; onReady: () => void }) {
  const [low, setLow] = useState(false);
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ fov: 62, near: 0.05, far: 80, position: [0, 0, 3] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <PerformanceMonitor bounds={() => [40, 1000]} onDecline={() => setLow(true)}>
        <Scene mobile={mobile} low={low} onReady={onReady} />
      </PerformanceMonitor>
    </Canvas>
  );
}
