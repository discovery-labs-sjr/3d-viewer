import React, { Suspense, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import './style.css';

function Headphones({ color = '#c6c9ce', exploded = false }) {
  const group = useRef();
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color, metalness: .82, roughness: .22 }), [color]);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#17191e', metalness: .28, roughness: .48 }), []);
  useFrame((_, delta) => { if (group.current) group.current.rotation.y += delta * .12; });
  return <group ref={group} rotation={[0, -.18, 0]}>
    <mesh position={[0, 1.05 + (exploded ? .28 : 0), 0]} rotation={[0, 0, Math.PI]} material={material}>
      <torusGeometry args={[1.18, .105, 18, 96, Math.PI]} />
    </mesh>
    {[-1, 1].map((side) => <group key={side} position={[side * 1.12 + (exploded ? side * .32 : 0), .05, 0]}>
      <mesh material={material}><boxGeometry args={[.22, .95, .24]} /></mesh>
      <mesh position={[0, -.48, 0]} material={material}><boxGeometry args={[.48, .72, .42]} /></mesh>
      <mesh position={[0, -.48, .22]} material={dark}><boxGeometry args={[.36, .57, .08]} /></mesh>
      <mesh position={[0, -.48, .27]} material={dark}><boxGeometry args={[.25, .43, .035]} /></mesh>
    </group>)}
    <mesh position={[0, 1.05 + (exploded ? .28 : 0), 0]} material={dark}><torusGeometry args={[1.08, .045, 12, 96, Math.PI]} /></mesh>
  </group>;
}

function UploadedModel({ url }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene.clone()} />;
}

function App() {
  const [finish, setFinish] = useState('silver');
  const [exploded, setExploded] = useState(false);
  const [modelUrl, setModelUrl] = useState(null);
  const [modelName, setModelName] = useState('Studio Headphones');
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(5.2);
  const color = finish === 'silver' ? '#c6c9ce' : finish === 'midnight' ? '#303846' : '#b78b58';
  const input = useRef(null);
  const openFile = (file) => {
    if (!file) return;
    if (!/\.(glb|gltf)$/i.test(file.name)) { setError('Choisis un fichier .glb ou .gltf.'); return; }
    if (modelUrl) URL.revokeObjectURL(modelUrl);
    setModelUrl(URL.createObjectURL(file));
    setModelName(file.name.replace(/\.(glb|gltf)$/i, ''));
    setError('');
    setExploded(false);
  };
  const fullscreen = () => document.querySelector('.viewer')?.requestFullscreen?.();
  return <main>
    <nav className="nav"><a className="brand" href="#">3D<span>VIEWER</span></a><div className="nav-right"><span className="live-dot"/> INTERACTIVE SHOWROOM <button className="upload top-upload" onClick={() => input.current?.click()}>＋ Import model</button></div></nav>
    <input ref={input} hidden type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={e => openFile(e.target.files?.[0])}/>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">A NEW DIMENSION OF PRODUCT</p><h1>See it.<br/><em>Feel it.</em></h1><p className="intro">Explore every angle. Discover every detail.<br/>A more immersive way to experience design.</p><div className="hero-meta"><span>01 / PRODUCT EXPERIENCE</span><span>DRAG TO EXPLORE ↗</span></div></div>
      <div className="hero-stage"><div className="giant-type">FORM<br/>MEETS<br/>FEELING</div><div className="viewer"><Canvas camera={{position:[0,0,zoom],fov:38}} gl={{antialias:true, alpha:true}} dpr={[1,2]}><color attach="background" args={['#101216']}/><ambientLight intensity={.7}/><spotLight position={[4,6,5]} intensity={90} angle={.45} penumbra={1}/><pointLight position={[-4,1,-3]} intensity={35} color="#7e9bc5"/><Suspense fallback={<Html center><span className="loading">Loading 3D…</span></Html>}><Environment preset="studio"/>{modelUrl ? <UploadedModel url={modelUrl}/> : <Headphones color={color} exploded={exploded}/>}<ContactShadows position={[0,-1.5,0]} opacity={.45} scale={5} blur={2.5}/></Suspense><OrbitControls makeDefault enablePan={false} minDistance={3.4} maxDistance={8} autoRotate={false}/></Canvas><div className="viewer-tag"><span/> LIVE 3D VIEW</div><button className="fullscreen" onClick={fullscreen} aria-label="Plein écran">⛶</button></div><div className="stage-caption"><span>{modelName}</span><span>360° / INTERACTIVE</span></div></div>
    </section>
    <section className="controls"><div className="control-block"><p className="control-label">01 — FINISH</p><div className="swatches"><button className={finish==='silver'?'active':''} onClick={()=>setFinish('silver')}><i className="silver"/>Silver</button><button className={finish==='midnight'?'active':''} onClick={()=>setFinish('midnight')}><i className="midnight"/>Midnight</button><button className={finish==='bronze'?'active':''} onClick={()=>setFinish('bronze')}><i className="bronze"/>Warm bronze</button></div></div><div className="control-block"><p className="control-label">02 — EXPLORE</p><div className="actions"><button className={exploded?'selected':''} onClick={()=>setExploded(v=>!v)}>◇ {exploded?'Reassemble':'Exploded view'}</button><button onClick={()=>setZoom(z=>Math.max(3.4,z-.6))}>＋ Zoom</button><button onClick={()=>setZoom(z=>Math.min(8,z+.6))}>－ Zoom</button></div></div><div className="control-block import-block"><p className="control-label">03 — YOUR OBJECT</p><button className="upload" onClick={()=>input.current?.click()}>↑ Import GLB / GLTF</button>{error && <p className="error">{error}</p>}</div></section>
    <section className="bottom"><div><span className="eyebrow">DESIGNED TO BE EXPLORED</span><h2>Not just seen.<br/><em>Experienced.</em></h2></div><p>Bring your 3D creations to life in a focused, cinematic space. Rotate, inspect and discover your model from every perspective.</p><span className="bottom-index">3D / 001</span></section>
    <footer><span>© 2026 3D VIEWER</span><span>BUILT FOR THE CURIOUS <b>✳</b></span></footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<App/>);