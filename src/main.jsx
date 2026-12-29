import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import './style.css';

const FINISHES = {
  silver: { color:'#c8ced6', metalness:.9, roughness:.23, accent:'#e8edf2' },
  midnight: { color:'#252d3a', metalness:.72, roughness:.31, accent:'#64748b' },
  bronze: { color:'#b87949', metalness:.86, roughness:.25, accent:'#e0a46c' }
};

function Hotspot({ position, number, title, detail, active, onClick }) {
  return <Html position={position} center distanceFactor={7} style={{pointerEvents:'auto'}}>
    <button className={'hotspot '+(active?'hotspot-active':'')} onClick={onClick} aria-label={title}>
      {number}{active && <span className="hotspot-card"><b>{title}</b><small>{detail}</small></span>}
    </button>
  </Html>;
}

function EarCup({ side, finish, exploded }) {
  const group=useRef(), palette=FINISHES[finish];
  const metal=useMemo(()=>new THREE.MeshPhysicalMaterial({color:palette.color,metalness:palette.metalness,roughness:palette.roughness,clearcoat:1,clearcoatRoughness:.12}),[palette]);
  const accent=useMemo(()=>new THREE.MeshPhysicalMaterial({color:palette.accent,metalness:.92,roughness:.2}),[palette]);
  const matte=useMemo(()=>new THREE.MeshStandardMaterial({color:'#17191e',metalness:.08,roughness:.88}),[]);
  const grille=useMemo(()=>new THREE.MeshStandardMaterial({color:'#30343b',metalness:.28,roughness:.65}),[]);
  useFrame((_,dt)=>{
    if(!group.current)return;
    const t=Math.min(1,1-Math.exp(-dt*7));
    const target=exploded?side*.72:0;
    group.current.position.x=THREE.MathUtils.damp(group.current.position.x,side*1.12+target,8,dt);
    group.current.position.y=THREE.MathUtils.damp(group.current.position.y,-.58-(exploded?.35:0),8,dt);
    group.current.rotation.z=THREE.MathUtils.damp(group.current.rotation.z,exploded?side*.13:0,8,dt);
  });
  return <group ref={group} position={[side*1.12,-.58,0]}>
    {/* articulated yoke */}
    <mesh position={[0,.42,-.02]} rotation={[0,0,side*.08]} material={accent}><capsuleGeometry args={[.045,.48,8,16]}/></mesh>
    <mesh position={[0,.12,-.02]} material={metal}><sphereGeometry args={[.095,32,24]}/></mesh>
    {/* deep acoustic housing */}
    <mesh rotation={[Math.PI/2,0,0]} material={metal}><cylinderGeometry args={[.47,.45,.3,96,1]}/></mesh>
    <mesh position={[0,0,.17]} material={accent}><cylinderGeometry args={[.405,.405,.055,96]}/></mesh>
    <mesh position={[0,0,.205]} material={matte}><cylinderGeometry args={[.355,.355,.025,96]}/></mesh>
    <mesh position={[0,0,.224]} material={grille}><cylinderGeometry args={[.292,.292,.012,96]}/></mesh>
    <mesh position={[0,0,.236]} material={accent}><torusGeometry args={[.315,.014,12,96]}/></mesh>
    {/* thick memory-foam cushion */}
    <mesh position={[0,0,.265]} material={matte}><torusGeometry args={[.365,.105,24,96]}/></mesh>
    <mesh position={[0,0,.29]} material={grille}><circleGeometry args={[.245,64]}/></mesh>
    {/* tiny controls */}
    {side===1 && <><mesh position={[.39,.22,.02]} material={accent}><sphereGeometry args={[.055,24,16]}/></mesh><mesh position={[.43,.05,.02]} material={matte}><sphereGeometry args={[.035,20,12]}/></mesh></>}
    <mesh position={[0,-.49,-.02]} material={matte}><boxGeometry args={[.22,.035,.12]}/></mesh>
  </group>;
}

function Headphones({finish,exploded,activeHotspot,setActiveHotspot,scroll}) {
  const frame=useRef(), palette=FINISHES[finish];
  const metal=useMemo(()=>new THREE.MeshPhysicalMaterial({color:palette.color,metalness:palette.metalness,roughness:palette.roughness,clearcoat:1,clearcoatRoughness:.13}),[palette]);
  const pad=useMemo(()=>new THREE.MeshStandardMaterial({color:'#17191e',roughness:.9}),[]);
  const curve=useMemo(()=>new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.12,.02,0),new THREE.Vector3(-1.13,.58,0),
    new THREE.Vector3(-.88,1.22,0),new THREE.Vector3(-.38,1.53,0),
    new THREE.Vector3(0,1.59,0),new THREE.Vector3(.38,1.53,0),
    new THREE.Vector3(.88,1.22,0),new THREE.Vector3(1.13,.58,0),
    new THREE.Vector3(1.12,.02,0)
  ]),[]);
  useFrame((_,dt)=>{
    if(!frame.current)return;
    frame.current.rotation.y=THREE.MathUtils.damp(frame.current.rotation.y,-.16+Math.sin(scroll*Math.PI*1.8)*.22,3,dt);
    frame.current.rotation.x=THREE.MathUtils.damp(frame.current.rotation.x,Math.sin(scroll*Math.PI)*.045,3,dt);
    frame.current.position.y=THREE.MathUtils.damp(frame.current.position.y,Math.sin(scroll*Math.PI*2)*.045,3,dt);
  });
  return <group ref={frame} scale={.88}>
    {/* padded headband */}
    <mesh material={metal}><tubeGeometry args={[curve,128,.105,24,false]}/></mesh>
    <mesh position={[0,1.49,-.015]} material={pad}><boxGeometry args={[.72,.11,.19]}/></mesh>
    <mesh position={[-.96,.43,0]} material={metal}><capsuleGeometry args={[.07,.35,8,20]}/></mesh>
    <mesh position={[.96,.43,0]} material={metal}><capsuleGeometry args={[.07,.35,8,20]}/></mesh>
    <EarCup side={-1} finish={finish} exploded={exploded}/>
    <EarCup side={1} finish={finish} exploded={exploded}/>
    <Hotspot number="01" position={[-1.42,-.58,.42]} title="Coussin mémoire" detail="Mousse à mémoire de forme et enveloppe douce." active={activeHotspot===1} onClick={()=>setActiveHotspot(activeHotspot===1?null:1)}/>
    <Hotspot number="02" position={[1.48,-.58,.42]} title="Transducteur 40 mm" detail="Une chambre acoustique conçue pour la précision." active={activeHotspot===2} onClick={()=>setActiveHotspot(activeHotspot===2?null:2)}/>
    <Hotspot number="03" position={[0,1.63,.08]} title="Arceau flexible" detail="Structure légère et équilibrée pour un confort durable." active={activeHotspot===3} onClick={()=>setActiveHotspot(activeHotspot===3?null:3)}/>
  </group>;
}

function UploadedModel({url}) { const {scene}=useGLTF(url); return <primitive object={scene.clone(true)} scale={1.5}/>; }

function App() {
 const [finish,setFinish]=useState('silver'),[exploded,setExploded]=useState(false),[modelUrl,setModelUrl]=useState(null),[modelName,setModelName]=useState('Studio Headphones');
 const [error,setError]=useState(''),[zoom,setZoom]=useState(5.4),[activeHotspot,setActiveHotspot]=useState(null),[scroll,setScroll]=useState(0);
 const input=useRef(null),controls=useRef();
 useEffect(()=>{const onScroll=()=>setScroll(Math.min(1,window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));window.addEventListener('scroll',onScroll,{passive:true});onScroll();return()=>window.removeEventListener('scroll',onScroll)},[]);
 useEffect(()=>()=>{if(modelUrl)URL.revokeObjectURL(modelUrl)},[modelUrl]);
 const openFile=file=>{if(!file)return;if(!/\.(glb|gltf)$/i.test(file.name)){setError('Choisis un fichier .glb ou .gltf.');return}setModelUrl(URL.createObjectURL(file));setModelName(file.name.replace(/\.(glb|gltf)$/i,''));setError('');setExploded(false);setActiveHotspot(null)};
 const changeZoom=next=>{setZoom(next); if(controls.current)controls.current.dollyTo(next,true)};
 const fullscreen=()=>document.querySelector('.viewer')?.requestFullscreen?.();
 return <main>
  <nav className="nav"><a className="brand" href="#"><span className="brand-mark">◖))</span> onde</a><div className="nav-right"><a href="#overview">Aperçu</a><a href="#technology">Technologie</a><a href="#design">Design</a><button className="bag-button" onClick={()=>document.querySelector('#buy')?.scrollIntoView({behavior:'smooth'})}>Bag ↗</button></div></nav>
  <input ref={input} hidden type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={e=>openFile(e.target.files?.[0])}/>
  <section className="hero" id="overview">
   <div className="hero-copy"><p className="eyebrow">SOUND, REIMAGINED — 2026</p><h1>ONDE<span className="hero-index">01</span></h1><p className="intro">Le son prend forme.<br/>Une expérience qui se ressent autant qu’elle s’écoute.</p><div className="hero-meta"><span>CASQUE SANS FIL · 299 €</span><span>FAITES GLISSER POUR EXPLORER ↗</span></div></div>
   <div className="hero-stage"><div className="giant-type">ONDE</div><div className="viewer"><Canvas camera={{position:[0,0,5.4],fov:38}} gl={{antialias:true,alpha:true}} dpr={[1,2]}><ambientLight intensity={.32}/><hemisphereLight args={['#fff0dc','#111521',.75]}/><spotLight position={[4,5,4]} intensity={95} angle={.45} penumbra={1} color="#fff1df"/><pointLight position={[-4,1,-3]} intensity={55} color="#7c9fda"/><pointLight position={[0,3,-4]} intensity={85} color="#c3d5ff"/><Suspense fallback={<Html center><span className="loading">Loading 3D…</span></Html>}><Environment preset="studio"/>{modelUrl?<UploadedModel url={modelUrl}/>:<Headphones finish={finish} exploded={exploded} activeHotspot={activeHotspot} setActiveHotspot={setActiveHotspot} scroll={scroll}/>}<ContactShadows position={[0,-1.8,0]} opacity={.42} scale={5} blur={2.8}/></Suspense><OrbitControls ref={controls} makeDefault enablePan={false} minDistance={2.6} maxDistance={8} enableDamping dampingFactor={.075}/></Canvas><div className="viewer-tag"><span/> ONDE 01 · OBJET 3D</div><button className="fullscreen" onClick={fullscreen} aria-label="Plein écran">⛶</button><div className="viewer-tools"><button onClick={()=>changeZoom(Math.max(2.7,zoom-.55))}>＋</button><button onClick={()=>changeZoom(Math.min(8,zoom+.55))}>−</button></div></div><div className="stage-caption"><span>ONDE 01 — {modelName}</span><span>360° / INTERACTIF</span></div></div>
  </section>
  <section className="product-bar" id="buy"><div><strong>Onde 01</strong><small>Casque sans fil · 299 €</small></div><button onClick={()=>setActiveHotspot(1)}>Découvrir les détails <span>↗</span></button></section>
  <section className="controls"><div className="control-block"><p className="control-label">01 — FINISH</p><div className="swatches"><button className={finish==='silver'?'active':''} onClick={()=>setFinish('silver')}><i className="silver"/>Silver</button><button className={finish==='midnight'?'active':''} onClick={()=>setFinish('midnight')}><i className="midnight"/>Midnight</button><button className={finish==='bronze'?'active':''} onClick={()=>setFinish('bronze')}><i className="bronze"/>Warm bronze</button></div></div><div className="control-block"><p className="control-label">02 — EXPLORE</p><div className="actions"><button className={exploded?'selected':''} onClick={()=>setExploded(v=>!v)}>◇ {exploded?'Reassemble':'Exploded view'}</button><button onClick={()=>changeZoom(Math.max(2.7,zoom-.8))}>＋ Macro zoom</button><button onClick={()=>{changeZoom(5.4);setActiveHotspot(null);setExploded(false)}}>↺ Reset view</button></div></div><div className="control-block import-block"><p className="control-label">03 — YOUR OBJECT</p><button className="upload" onClick={()=>input.current?.click()}>↑ Import GLB / GLTF</button>{error&&<p className="error">{error}</p>}<p className="hint">Hotspots disponibles sur le modèle démo.</p></div></section>
  <section className="story-section" id="technology"><div className="story-head"><span className="eyebrow">01 — TECHNOLOGIE</span><h2>Le son, dans<br/><em>sa forme pure.</em></h2></div><div className="story-grid"><article><span>01 / 03</span><h3>Acoustique immersive</h3><p>Une scène sonore ample et précise, pensée pour révéler chaque nuance.</p></article><article><span>02 / 03</span><h3>Confort longue durée</h3><p>Des coussinets enveloppants et un arceau équilibré pour oublier le casque.</p></article><article><span>03 / 03</span><h3>Matériaux premium</h3><p>Des surfaces métalliques brossées, des finitions mates et des détails soignés.</p></article></div></section>
  <section className="design-section" id="design"><span className="eyebrow">02 — DESIGN</span><h2>Chaque détail<br/>a sa <em>raison d’être.</em></h2><p>Explorez le casque en 3D, changez sa finition et approchez-vous des éléments qui font la différence.</p></section>
  <footer><span>© 2026 ONDE AUDIO</span><span>CONÇU POUR ÊTRE RESSENTI <b>✳</b></span></footer>
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
