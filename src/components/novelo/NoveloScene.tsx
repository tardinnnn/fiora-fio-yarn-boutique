import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, Outlines } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { introState } from "./state";
import { clamp01, morphAt, railT, RAIL_CROSS_T, smoothstep, skyAt,
  TUNNEL_COUNT, MAGIC_COUNT, MAX_ROLL_DEGREES, springStep } from "./timeline";
import { makeYarnMaterial, makeOutlineMaterial, makeYarnUniforms, makeToonRamp,
  mulberry32, readIllustrationTheme, type IllustrationTheme } from "./yarn";

const PARALLAX = .18;
const GRID_COLS = 10, GRID_ROWS = 6, SPHERE_R = 2.3;
const MAX_ROLL = THREE.MathUtils.degToRad(MAX_ROLL_DEGREES);
function makeRail() {
  return new THREE.CatmullRomCurve3([
    [0,0,3], [.9,.4,-6], [-1.3,-.6,-14], [1.6,.9,-22], [-1.1,1.2,-30],
    [.7,-.8,-38], [0,0,-46], [0,0,-54], [0,0,-62], [0,0,-70], [0,0,-78], [0,0,-86],
  ].map(([x,y,z]) => new THREE.Vector3(x,y,z)), false, "catmullrom", .5);
}
function paint(geometry: THREE.BufferGeometry, color: THREE.Color) {
  const count = geometry.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([color.r,color.g,color.b], i * 3);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}
/** Ordered helices, waves and infinity loops; no random control-point tangles. */
function buildTunnel(rail: THREE.CatmullRomCurve3, count: number, palette: string[]) {
  const pieces: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i++) {
    const layer = Math.floor(i / 8), lane = i % 8;
    const t0 = layer * .082;
    const angle = lane / 8 * Math.PI * 2 + layer * .28;
    const radius = .045 + (i % 3) * .01;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 32; k++) {
      const u = k / 32;
      const center = rail.getPointAt(Math.min(.69, t0 + u * .12));
      const a = angle + u * Math.PI * (i % 3 === 0 ? 1.5 : .35);
      const r = 2.25 + lane % 3 * .6 + Math.sin(u * Math.PI * 2) * .22;
      pts.push(center.add(new THREE.Vector3(Math.cos(a)*r, Math.sin(a)*r, 0)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const color = new THREE.Color(palette[i % palette.length]);
    const tube = paint(new THREE.TubeGeometry(curve, 40, radius, 6, false), color);
    const uv = tube.getAttribute("uv");
    for (let j=0; j<uv.count; j++) uv.setX(j, uv.getX(j) * curve.getLength() / 12);
    pieces.push(tube);
    for (const end of [curve.getPoint(0), curve.getPoint(1)]) {
      pieces.push(paint(new THREE.SphereGeometry(radius, 6, 4).translate(end.x,end.y,end.z), color));
    }
  }
  const merged = mergeGeometries(pieces, false);
  pieces.forEach(g => g.dispose());
  return merged;
}
function loopGeometry() {
  const pts = Array.from({length:32}, (_,i) => {
    const a = i/32*Math.PI*2;
    return new THREE.Vector3(.28*Math.sin(a), .43*Math.cos(a), .055*Math.sin(2*a));
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 24, .052, 6, true);
}
function windingGeometry(radius: number) {
  const pts = Array.from({length:241}, (_,i) => {
    const a = i / 240 * Math.PI * 2 * 10;
    const b = .45*Math.sin(a*.57) + i/240*Math.PI;
    return new THREE.Vector3(radius*Math.cos(a)*Math.cos(b),radius*Math.sin(a),radius*Math.cos(a)*Math.sin(b));
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, .037, 5, false);
}
function YarnBall({ theme, material, radius = .55 }: { theme: IllustrationTheme; material: THREE.Material; radius?: number }) {
  const winding = useMemo(() => windingGeometry(radius * 1.02), [radius]);
  useEffect(() => () => winding.dispose(), [winding]);
  return <>
    <mesh><sphereGeometry args={[radius, 20, 12]} /><meshToonMaterial color={theme.pink} />
      <Outlines thickness={.012} color={theme.ink} /></mesh>
    <mesh geometry={winding} material={material} />
  </>;
}
function Scene({ mobile, theme, onReady }: { mobile: boolean; theme: IllustrationTheme; onReady: () => void }) {
  const { camera, size } = useThree();
  const rail = useMemo(makeRail, []);
  const uniforms = useMemo(makeYarnUniforms, []);
  const still = useMemo(makeYarnUniforms, []);
  const ramp = useMemo(makeToonRamp, []);
  const palette = useMemo(() => [theme.pink,theme.lilac,theme.mint,theme.butter,theme.peach,theme.blue,
    theme.pink,theme.lilac,theme.mint,theme.blue,theme.butter,theme.accent], [theme]);
  const tunnel = useMemo(() => buildTunnel(rail, mobile ? 40 : TUNNEL_COUNT, palette), [rail,mobile,palette]);
  const yarnMat = useMemo(() => makeYarnMaterial(uniforms,ramp,theme.white,true), [uniforms,ramp,theme]);
  const loopMat = useMemo(() => makeYarnMaterial(still,ramp,theme.white), [still,ramp,theme]);
  const pinkMat = useMemo(() => makeYarnMaterial(still,ramp,theme.pink), [still,ramp,theme]);
  const outline = useMemo(() => makeOutlineMaterial(uniforms,theme.ink), [uniforms,theme]);
  const loopOutline = useMemo(() => makeOutlineMaterial(still,theme.ink), [still,theme]);
  const loopGeo = useMemo(loopGeometry, []);
  const crossPoint = useMemo(() => rail.getPointAt(RAIL_CROSS_T), [rail]);
  const sphereCenter = useMemo(() => rail.getPointAt(.95), [rail]);
  const skies = useMemo(() => [
    [theme.skyPink,theme.paper], [theme.skyLilac,theme.skyPeach], [theme.skyBlue,theme.paper], [theme.paper,theme.paper],
  ].map(pair => pair.map(c => new THREE.Color(c))), [theme]);
  const skyMaterial = useMemo(() => new THREE.ShaderMaterial({ depthWrite:false, depthTest:false,
    uniforms:{uTop:{value:new THREE.Color(theme.skyPink)},uBottom:{value:new THREE.Color(theme.paper)},uHeight:{value:1}},
    vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 uTop; uniform vec3 uBottom; uniform float uHeight;
      void main(){gl_FragColor=vec4(mix(uBottom,uTop,smoothstep(0.,1.,gl_FragCoord.y/uHeight)),1.);
      #include <colorspace_fragment>
      }`,
  }), [theme]);
  const loops = useMemo(() => {
    const list = [];
    for (let r=0;r<GRID_ROWS;r++) for (let c=0;c<GRID_COLS;c++) {
      const lon = (c-5)/GRID_COLS*Math.PI*2, lat=(r-2.5)/GRID_ROWS*Math.PI*.85;
      const out=new THREE.Vector3(Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon));
      const east=new THREE.Vector3(Math.cos(lon),0,-Math.sin(lon));
      const north=new THREE.Vector3().crossVectors(out,east).normalize();
      list.push({ fp:new THREE.Vector3(crossPoint.x+(c-5)*.92,crossPoint.y+(r-3)*1.3,crossPoint.z+(c%2)*.045),
        sp:out.multiplyScalar(SPHERE_R), sq:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east,north,out)),
        color:new THREE.Color(palette[(c+r)%6]) });
    }
    return list;
  }, [crossPoint,palette]);
  const magic = useMemo(() => {
    const rand=mulberry32(77), count=mobile?150:MAGIC_COUNT;
    const pos=new Float32Array(count*3), seeds=new Float32Array(count);
    for(let i=0;i<count;i++) {
      const c=rail.getPointAt(rand()*.95), a=rand()*Math.PI*2, r=1.2+rand()*3.2;
      pos.set([c.x+Math.cos(a)*r,c.y+Math.sin(a)*r,c.z],i*3); seeds[i]=rand();
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
    geo.setAttribute("aSeed",new THREE.BufferAttribute(seeds,1));
    return geo;
  }, [rail,mobile]);
  const magicMat = useMemo(() => new THREE.ShaderMaterial({ transparent:true, depthWrite:false,
    uniforms:{uTime:{value:0},uInk:{value:new THREE.Color(theme.ink)},uWhite:{value:new THREE.Color(theme.white)},
      uButter:{value:new THREE.Color(theme.butter)},uFog:{value:new THREE.Color(theme.paper)}},
    vertexShader:`attribute float aSeed; uniform float uTime; varying float vSeed; varying float vDepth;
      void main(){vec3 p=position; p.y+=sin(uTime*.4+aSeed*30.)*.09;
      vec4 mv=modelViewMatrix*vec4(p,1.); vDepth=-mv.z; vSeed=aSeed;
      gl_Position=projectionMatrix*mv; gl_PointSize=clamp((48.+aSeed*30.)/max(1.,-mv.z),3.,26.)*(.85+.15*sin(uTime*.6+aSeed*40.));}`,
    fragmentShader:`uniform vec3 uInk;uniform vec3 uWhite;uniform vec3 uButter;uniform vec3 uFog;
      varying float vSeed;varying float vDepth;
      void main(){vec2 p=(gl_PointCoord-.5)*2.; float d;
      if(vSeed<.65){d=abs(p.x)*abs(p.y)+.16*length(p);}
      else{p.y=-p.y; p.x*=1.1; p.y+=.25; float q=dot(p,p)-.55; d=q*q*q-p.x*p.x*p.y*p.y*p.y;}
      float edge=vSeed<.65?.16:0.;if(d>edge)discard;
      vec3 col=d>edge-.035?uInk:mix(uWhite,uButter,step(.35,vSeed))*1.25;
      float fog=smoothstep(6.,24.,vDepth);gl_FragColor=vec4(mix(col,uFog,fog),1.-fog*.65);
      #include <colorspace_fragment>
      }`,
  }), [theme]);
  const skyRef=useRef<THREE.Mesh>(null), fogRef=useRef<THREE.Fog>(null);
  const loopsRef=useRef<THREE.InstancedMesh>(null), loopOutlineRef=useRef<THREE.InstancedMesh>(null);
  const sphereGroup=useRef<THREE.Group>(null), ornaments=useRef<THREE.Group>(null);
  const frames=useRef(0);
  const tmp=useMemo(() => ({p:new THREE.Vector3(),q:new THREE.Quaternion(),s:new THREE.Vector3(),m:new THREE.Matrix4(),
    right:new THREE.Vector3(),up:new THREE.Vector3(),look:new THREE.Vector3(),ndc:new THREE.Vector3(),
    sm:{x:0,y:0}, spring:{value:0,velocity:0}, top:new THREE.Color(), bottom:new THREE.Color()}), []);
  useEffect(() => {
    loops.forEach((l,i) => loopsRef.current?.setColorAt(i,l.color));
    if(loopsRef.current?.instanceColor) loopsRef.current.instanceColor.needsUpdate=true;
  }, [loops]);
  useEffect(() => () => {
    tunnel?.dispose(); loopGeo.dispose(); magic.dispose(); ramp.dispose();
    [yarnMat,loopMat,pinkMat,outline,loopOutline,skyMaterial,magicMat].forEach(m=>m.dispose());
  }, [tunnel,loopGeo,magic,ramp,yarnMat,loopMat,pinkMat,outline,loopOutline,skyMaterial,magicMat]);
  useFrame((state,delta) => {
    const dt=Math.min(delta,.05), p=introState.current, time=state.clock.elapsedTime;
    uniforms.uTime.value=time;
    const t=railT(p), morph=morphAt(p);
    const pos=rail.getPointAt(clamp01(t)), ahead=rail.getPointAt(clamp01(t+.02));
    tmp.look.copy(ahead).lerp(sphereCenter,morph);
    const k=1-Math.exp(-3*dt);
    tmp.sm.x+=(introState.mx-tmp.sm.x)*k;tmp.sm.y+=(introState.my-tmp.sm.y)*k;
    camera.position.copy(pos);camera.up.set(0,1,0);camera.lookAt(tmp.look);
    tmp.right.setFromMatrixColumn(camera.matrixWorld,0);tmp.up.setFromMatrixColumn(camera.matrixWorld,1);
    const near=1-smoothstep(0,.05,Math.abs(t-RAIL_CROSS_T));
    camera.position.addScaledVector(tmp.right,tmp.sm.x*PARALLAX*(1-near*.85)).addScaledVector(tmp.up,tmp.sm.y*PARALLAX);
    camera.lookAt(tmp.look);
    const a=rail.getTangentAt(t), b=rail.getTangentAt(clamp01(t+.03));
    camera.rotateZ(THREE.MathUtils.clamp((b.x-a.x)*3,-MAX_ROLL,MAX_ROLL)*(1-morph));
    tmp.spring=springStep(tmp.spring.value,tmp.spring.velocity,introState.hasPointer?.28:0,dt);
    if(introState.hasPointer){tmp.ndc.set(introState.mx,introState.my,.5).unproject(camera).sub(camera.position).normalize();
      uniforms.uMouse.value.copy(camera.position).addScaledVector(tmp.ndc,2.8);}
    uniforms.uMouseStrength.value=tmp.spring.value;
    const sky=skyAt(p), from=skies[sky.from], to=skies[sky.to];
    const ftop=from?.[0], fbottom=from?.[1], ttop=to?.[0], tbottom=to?.[1];
    if(ftop&&fbottom&&ttop&&tbottom){tmp.top.copy(ftop).lerp(ttop,sky.mix);tmp.bottom.copy(fbottom).lerp(tbottom,sky.mix);}
    skyMaterial.uniforms['uTop']?.value.copy(tmp.top);skyMaterial.uniforms['uBottom']?.value.copy(tmp.bottom);
    if (skyMaterial.uniforms['uHeight']) skyMaterial.uniforms['uHeight'].value=size.height*state.gl.getPixelRatio();
    fogRef.current?.color.copy(tmp.bottom).lerp(tmp.top,.4);
    magicMat.uniforms['uFog']?.value.copy(tmp.bottom);
    if (magicMat.uniforms['uTime']) magicMat.uniforms['uTime'].value=time;
    if(skyRef.current){camera.getWorldDirection(tmp.ndc);skyRef.current.position.copy(camera.position).addScaledVector(tmp.ndc,50);skyRef.current.quaternion.copy(camera.quaternion);}
    const mesh=loopsRef.current, hull=loopOutlineRef.current;
    if(mesh&&hull){
      for(let i=0;i<loops.length;i++) {const l=loops[i];if(!l)continue;
        tmp.p.copy(l.sp).add(sphereCenter);tmp.p.lerpVectors(l.fp,tmp.p,morph);
        tmp.q.identity().slerp(l.sq,morph);const scale=THREE.MathUtils.lerp(1.7,1.25,morph);
        tmp.s.setScalar(scale);tmp.m.compose(tmp.p,tmp.q,tmp.s);mesh.setMatrixAt(i,tmp.m);hull.setMatrixAt(i,tmp.m);}
      mesh.instanceMatrix.needsUpdate=true;hull.instanceMatrix.needsUpdate=true;
      mesh.visible=p>.3;hull.visible=p>.3;
    }
    if(sphereGroup.current){sphereGroup.current.position.copy(sphereCenter);
      const amount=smoothstep(.76,.84,p);sphereGroup.current.scale.setScalar(Math.max(.001,amount));sphereGroup.current.visible=amount>.001;}
    if(ornaments.current) for(const child of ornaments.current.children){child.rotation.y+=dt*.13;}
    if(++frames.current===3)onReady();
  });
  return <>
    <fog ref={fogRef} attach="fog" args={[theme.paper,6,26]} />
    <mesh ref={skyRef} renderOrder={-100} material={skyMaterial} frustumCulled={false}><planeGeometry args={[200,200]} /></mesh>
    <ambientLight intensity={.8} color={theme.white} />
    <directionalLight position={[2,5,4]} intensity={1.1} color={theme.white} />
    <Environment resolution={32}><Lightformer intensity={.7} color={theme.white} position={[0,5,0]} scale={[10,10,1]} /></Environment>
    {tunnel&&<><mesh geometry={tunnel} material={outline} frustumCulled={false} /><mesh geometry={tunnel} material={yarnMat} frustumCulled={false} /></>}
    <points geometry={magic} material={magicMat} frustumCulled={false} />
    <instancedMesh ref={loopOutlineRef} args={[loopGeo,loopOutline,loops.length]} frustumCulled={false} />
    <instancedMesh ref={loopsRef} args={[loopGeo,loopMat,loops.length]} frustumCulled={false} />
    <group ref={ornaments}>
      {[.09,.24,.37,.53,.65].map((t,i)=>{const c=rail.getPointAt(t);return <group key={t} position={[c.x+(i%2? -2.8:2.5),c.y+(i%2?.7:-.7),c.z]}>
        <YarnBall theme={theme} material={pinkMat} radius={i===0?1.35:.5} />
      </group>;})}
      {[.18,.32,.48].map((t,i)=>{const c=rail.getPointAt(t);return <group key={t} position={[c.x-1.9,c.y+1.6,c.z]} rotation={[.2,.3,.3]}>
        <mesh><circleGeometry args={[.3,24]} /><meshToonMaterial color={palette[i+1] ?? theme.lilac} side={THREE.DoubleSide} /></mesh>
        {[-.09,.09].flatMap(x=>[-.09,.09].map(y=><mesh key={`${x}:${y}`} position={[x,y,.015]}><circleGeometry args={[.035,8]} /><meshBasicMaterial color={theme.ink} /></mesh>))}
      </group>;})}
      {[.22,.42].map(t=>{const c=rail.getPointAt(t);return <group key={t} position={[c.x+2.2,c.y+1,c.z]}>
        {[-1,1].map(side=><mesh key={side} position={[side*.22,0,0]} rotation-z={side*.4}><torusGeometry args={[.2,.045,6,20]} /><meshToonMaterial color={theme.lilac} /></mesh>)}
        <mesh><sphereGeometry args={[.09,12,8]} /><meshToonMaterial color={theme.lilac} /></mesh>
      </group>;})}
      {[.27,.39,.55].map(t=>{const c=rail.getPointAt(t);return <group key={t} position={[c.x-2.3,c.y-.8,c.z]} rotation-z={.3}>
        {[0,1,2,3].map(i=><mesh key={i} position={[0,i*.38,0]} scale={[.75,.75,.75]} geometry={loopGeo}><meshToonMaterial color={theme.mint} gradientMap={ramp} /><Outlines thickness={.01} color={theme.ink} /></mesh>)}
      </group>;})}
      <group position={[2.5,1,-19]} rotation-z={-.5}>
        <mesh><capsuleGeometry args={[.065,1.4,4,8]} /><meshToonMaterial color={theme.butter} gradientMap={ramp} /><Outlines thickness={.012} color={theme.ink} /></mesh>
        <mesh position={[.1,.77,0]} rotation-z={.7}><torusGeometry args={[.14,.065,6,16,Math.PI*1.3]} /><meshToonMaterial color={theme.butter} gradientMap={ramp} /><Outlines thickness={.012} color={theme.ink} /></mesh>
      </group>
      {[.12,.29,.46,.58].map((t,i)=>{const c=rail.getPointAt(t);return <mesh key={t} position={[c.x+(i%2?2:-2),c.y-1.5,c.z]}>
        <sphereGeometry args={[.16,16,12]} /><meshToonMaterial color={palette[i] ?? theme.mint} gradientMap={ramp} /><Outlines thickness={.01} color={theme.ink} />
      </mesh>;})}
    </group>
    <group ref={sphereGroup}>
      <YarnBall theme={theme} material={pinkMat} radius={SPHERE_R*.94} />
      {[-.56,.56].map(x=><group key={x} position={[x,.15,SPHERE_R*1.1]}>
        <mesh scale={[1,1.15,.4]}><sphereGeometry args={[.17,16,12]} /><meshBasicMaterial color={theme.eye} /></mesh>
        <mesh position={[-.045,.06,.07]}><sphereGeometry args={[.045,8,6]} /><meshBasicMaterial color={theme.white} /></mesh>
      </group>)}
      {[-1,1].map(x=><mesh key={x} position={[x,-.3,SPHERE_R*1.08]} rotation-y={x*.4}><circleGeometry args={[.22,20]} /><meshBasicMaterial color={theme.accent} transparent opacity={.5} /></mesh>)}
      <mesh position={[0,-.35,SPHERE_R*1.1]} rotation-z={Math.PI}><torusGeometry args={[.16,.028,6,16,Math.PI]} /><meshBasicMaterial color={theme.ink} /></mesh>
    </group>
    <EffectComposer multisampling={0} enableNormalPass={false}><Bloom intensity={.2} luminanceThreshold={1.05} luminanceSmoothing={.1} mipmapBlur /></EffectComposer>
  </>;
}
export default function NoveloScene({ mobile,onReady }: { mobile:boolean;onReady:()=>void }) {
  const [theme,setTheme]=useState<IllustrationTheme|null>(null);
  useEffect(()=>setTheme(readIllustrationTheme()),[]);
  if(!theme)return null;
  return <Canvas flat dpr={mobile?1:[1,1.5]} camera={{fov:mobile?72:62,near:.05,far:80,position:[0,0,3]}}
    gl={{antialias:true,powerPreference:"high-performance"}} style={{position:"absolute",inset:0}}>
    <Scene mobile={mobile} theme={theme} onReady={onReady} />
  </Canvas>;
}
