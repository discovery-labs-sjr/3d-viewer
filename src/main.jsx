import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import './style.css';

const FINISHES = {
  silver: { color: '#cbd0d7', metalness: .92, roughness: .2 },
  midnight: { color: '#303b4b', metalness: .72, roughness: .29 },
  bronze: { color: '#b98550', metalness: .86, roughness: .24 }
};

function spring(ref, open, axis, amount) {
  const velocity = useRef(0);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const dt = Math.min(delta, .04);
    const target = open ? amount : 0;
    velocity.current += ((target - ref.current.position[axis]) * 95 - velocity.current * 15) * dt;
    ref.current.position[axis] += velocity.current * dt;
  });
}

function Hotspot({ position, title, detail, active, onClick, number }) {
  return <Html position={position} center distanceFactor={7} style={{ pointerEvents: 'auto' }}>
    <button className={'hotspot ' + (active ? 'hotspot-active' : '')} onClick={onClick} aria-label={title}>
      {number}{active && <span className="hotspot-card"><b>{title}</b><small>{detail}</small></span>}
    </button>
  </Html>;
}

function Headphones({ finish, exploded, activeHotspot, setActiveHotspot, scroll }) {
  const band = useRef(), left = useRef(), right = useRef();
  const style = FINISHES[finish];
  const shell = useMemo(() => new THREE.MeshPhysicalMaterial({ color: style.color, metalness: style.metalness, roughness: style.roughness, clearcoat: .9, clearcoatRoughness: .16, reflectivity: 1 }), [style]);
  const cushion = useMemo(() => new THREE.MeshStandardMaterial({ color: '#171a20', metalness: .12, roughness: .84 }), []);
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ color: '#090b0f', metalness: .25, roughness: .58 }), []);
  spring(left, exploded, 'x', -.48); spring(right, exploded, 'x', .48);
  spring(left, exploded, 'y', -.24); spring(right, exploded, 'y', -.24);
  useFrame(() => { if (band.current) { band.current.rotation.y = Math.sin(scroll * Math.PI * 1.7) * .28; band.current.rotation.x = Math.sin(scroll * Math.PI) * .07; } });
  return <group rotation={[0, -.12, 0]} scale={.92}>
    <group ref={band}>
      <mesh position={[0, 1.03, 0]} rotation={[0, 0, Math.PI]} material={shell}><torusGeometry args={[1.12, .105, 24, 128, Math.PI]} /></mesh>
      <mesh position={[0, 1.03, -.015]} rotation={[0, 0, Math.PI]} material={cushion}><torusGeometry args={[1.02, .045, 16, 128, Math.PI]} /></mesh>
    </group>
    <group ref={left} position={[-1.08, -.02, 0]}>
      <mesh position={[0, .38, 0]} material={shell}><boxGeometry args={[.18, .68, .2]} /></mesh>
      <mesh position={[0, -.04, .03]} material={shell}><boxGeometry args={[.28, .14, .25]} /></mesh>
      <mesh position={[0, -.43, .02]} rotation={[0, 0, -.08]} material={shell}><capsuleGeometry args={[.32, .42, 8, 24]} /></mesh>
      <mesh position={[0, -.43, .205]} material={cushion}><cylinderGeometry args={[.255, .255, .12, 48]} /></mesh>
      <mesh position={[0, -.43, .275]} rotation={[Math.PI / 2, 0, 0]} material={inner}><cylinderGeometry args={[.19, .19, .035, 48]} /></mesh>
    </group>
    <group ref={right} position={[1.08, -.02, 0]}>
      <mesh position={[0, .38, 0]} material={shell}><boxGeometry args={[.18, .68, .2]} /></mesh>
      <mesh position={[0, -.04, .03]} material={shell}><boxGeometry args={[.28, .14, .25]} /></mesh>
      <mesh position={[0, -.43, .02]} rotation={[0, 0, .08]} material={shell}><capsuleGeometry args={[.32, .42, 8, 24]} /></mesh>
      <mesh position={[0, -.43, .205]} material={cushion}><cylinderGeometry args={[.255, .255, .12, 48]} /></mesh>
      <mesh position={[0, -.43, .275]} rotation={[Math.PI / 2, 0, 0]} material={inner}><cylinderGeometry args={[.19, .19, .035, 48]} /></mesh>
    </group>
    <Hotspot number="01" position={[-1.45, -.42, .38]} title="Memory foam" detail="Soft acoustic cushions for long listening sessions." active={activeHotspot === 1} onClick={() => setActiveHotspot(activeHotspot === 1 ? null : 1)} />
    <Hotspot number="02" position={[1.42, -.42, .38]} title="Precision driver" detail="A tuned driver chamber for detailed sound." active={activeHotspot === 2} onClick={() => setActiveHotspot(activeHotspot === 2 ? null : 2)} />
    <Hotspot number="03" position={[0, 1.35, .08]} title="Flex headband" detail="A lightweight frame designed for a balanced fit." active={activeHotspot === 3} onClick={() => setActiveHotspot(activeHotspot === 3 ? null : 3)} />
  </group>;
}

function UploadedModel({ url, finish }) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => {
    const copy = scene.clone(true), palette = FINISHES[finish];
    copy.traverse(obj => { if (obj.isMesh && obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => {
      if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) { m.metalness = Math.max(m.metalness || 0, palette.metalness * .55); m.roughness = Math.min(m.roughness || .5, palette.roughness + .2); m.needsUpdate = true; }
    }); });
    return copy;
  }, [scene, finish]);
  return <primitive object={clone} />;
}

function CameraRig({ controls, zoom }) {
  useFrame(({ camera }) => { camera.position.lerp(camera.position.clone().normalize().multiplyScalar(zoom), .09); if (controls.current) controls.current.target.lerp(new THREE.Vector3(0, 0, 0), .09); });
  return null;
}

function App() {
  const [finish, setFinish] = useState('silver'), [exploded, setExploded] = useState(false);
  const [modelUrl, setModelUrl] = useState(null), [modelName, setModelName] = useState('Studio Headphones');
  const [error, setError] = useState(''), [zoom, setZoom] = useState(5.1), [activeHotspot, setActiveHotspot] = useState(null), [scroll, setScroll] = useState(0);
  const input = useRef(null), controls = useRef();
  useEffect(() => { const onScroll = () => setScroll(Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))); window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); return () => window.removeEventListener('scroll', onScroll); }, []);
  useEffect(() => () => { if (modelUrl) URL.revokeObjectURL(modelUrl); }, [modelUrl]);
  const openFile = file => { if (!file) return; if (!/\.(glb|gltf)$/i.test(file.name)) { setError('Choisis un fichier .glb ou .gltf.'); return; } setModelUrl(URL.createObjectURL(file)); setModelName(file.name.replace(/\.(glb|gltf)$/i, '')); setError(''); setExploded(false); setActiveHotspot(null); };
  const fullscreen = () => document.querySelector('.viewer')?.requestFullscreen?.();
  return <main>
    <nav className="nav"><a className="brand" href="#"><span className="brand-mark">◖))</span> onde</a><div className="nav-right"><a href="#overview">Aperçu</a><a href="#technology">Technologie</a><a href="#design">Design</a><button className="bag-button" onClick={() => document.querySelector("#buy")?.scrollIntoView({behavior:"smooth"})}>Bag ↗</button></div></nav>
    <input ref={input} hidden type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={e => openFile(e.target.files?.[0])}/>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">SOUND, REIMAGINED — 2026</p><h1>ONDE<span className="hero-index">01</span></h1><p className="intro">Le son prend forme.<br/>Une expérience qui se ressent autant qu’elle s’écoute.</p><div className="hero-meta"><span>CASQUE SANS FIL · 299 €</span><span>FAITES GLISSER POUR EXPLORER ↗</span></div></div>
      <div className="hero-stage"><div className="giant-type">ONDE</div><div className="viewer"><Canvas camera={{position:[0,0,5.1],fov:38}} gl={{antialias:true, alpha:true}} dpr={[1,2]}><color attach="background" args={['#101216']}/><ambientLight intensity={.42}/><hemisphereLight args={['#dce7ff','#10131a',.8]}/><spotLight position={[4,5,4]} intensity={105} angle={.42} penumbra={1} color="#fff0dc"/><pointLight position={[-4,1,-3]} intensity={42} color="#789bd2"/><pointLight position={[0,3,-4]} intensity={65} color="#b7c9ff"/><Suspense fallback={<Html center><span className="loading">Loading 3D…</span></Html>}><Environment preset="studio"/>{modelUrl ? <UploadedModel url={modelUrl} finish={finish}/> : <Headphones finish={finish} exploded={exploded} activeHotspot={activeHotspot} setActiveHotspot={setActiveHotspot} scroll={scroll}/>}<ContactShadows position={[0,-1.55,0]} opacity={.5} scale={5} blur={2.5}/></Suspense><OrbitControls ref={controls} makeDefault enablePan={false} minDistance={2.3} maxDistance={8} enableDamping dampingFactor={.08}/><CameraRig controls={controls} zoom={zoom}/></Canvas><div className="viewer-tag"><span/> ONDE 01 · OBJET 3D</div><button className="fullscreen" onClick={fullscreen} aria-label="Plein écran">⛶</button><div className="viewer-tools"><button onClick={() => setZoom(z => Math.max(2.5, z - .55))}>＋</button><button onClick={() => setZoom(z => Math.min(8, z + .55))}>−</button></div></div><div className="stage-caption"><span>ONDE 01 — {modelName}</span><span>360° / INTERACTIF</span></div></div>
    </section>
    <section className="product-bar" id="buy"><div><strong>Onde 01</strong><small>Casque sans fil · 299 €</small></div><button onClick={()=>setActiveHotspot(1)}>Découvrir les détails <span>↗</span></button></section><section className="controls"><div className="control-block"><p className="control-label">01 — FINISH</p><div className="swatches"><button className={finish==='silver'?'active':''} onClick={()=>setFinish('silver')}><i className="silver"/>Silver</button><button className={finish==='midnight'?'active':''} onClick={()=>setFinish('midnight')}><i className="midnight"/>Midnight</button><button className={finish==='bronze'?'active':''} onClick={()=>setFinish('bronze')}><i className="bronze"/>Warm bronze</button></div></div><div className="control-block"><p className="control-label">02 — EXPLORE</p><div className="actions"><button className={exploded?'selected':''} onClick={()=>setExploded(v=>!v)}>◇ {exploded?'Reassemble':'Exploded view'}</button><button onClick={()=>setZoom(z=>Math.max(2.5,z-.55))}>＋ Macro zoom</button><button onClick={()=>{setZoom(5.1);setActiveHotspot(null)}}>↺ Reset view</button></div></div><div className="control-block import-block"><p className="control-label">03 — YOUR OBJECT</p><button className="upload" onClick={()=>input.current?.click()}>↑ Import GLB / GLTF</button>{error && <p className="error">{error}</p>}<p className="hint">Hotspots disponibles sur le modèle démo.</p></div></section>
    <section className="story-section" id="technology"><div className="story-head"><span className="eyebrow">01 — TECHNOLOGIE</span><h2>Le son, dans<br/><em>sa forme pure.</em></h2></div><div className="story-grid"><article><span>01 / 03</span><h3>Acoustique immersive</h3><p>Une scène sonore ample et précise, pensée pour révéler chaque nuance.</p></article><article><span>02 / 03</span><h3>Confort longue durée</h3><p>Des coussinets enveloppants et un arceau équilibré pour oublier le casque.</p></article><article><span>03 / 03</span><h3>Matériaux premium</h3><p>Des surfaces métalliques brossées, des finitions mates et des détails soignés.</p></article></div></section><section className="design-section" id="design"><span className="eyebrow">02 — DESIGN</span><h2>Chaque détail<br/>a sa <em>raison d’être.</em></h2><p>Explorez le casque en 3D, changez sa finition et approchez-vous des éléments qui font la différence.</p></section>
    <footer><span>© 2026 ONDE AUDIO</span><span>CONÇU POUR ÊTRE RESSENTI <b>✳</b></span></footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<App/>);