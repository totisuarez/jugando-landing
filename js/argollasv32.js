/* jugando · v32: solapa con las argollas de PEAD (Rhino de las autoras): las grandes con la bolita que corre por el túnel
   y las chicas con textura. Giran solas y se pueden girar con el mouse o el dedo. */
import * as THREE from './three/three.module.min.js';
import {RoomEnvironment} from './three/RoomEnvironment.js';
const box=document.getElementById('argCv'), scene0=document.getElementById('argScene');
let gl=false; try{ gl=!!(document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')); }catch(e){}
async function init(){
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true}); box.appendChild(R.domElement);
  R.domElement.setAttribute('role','img'); R.domElement.setAttribute('aria-label','Argollas flor, estrella y corazón en 3D: en las grandes una bolita violeta recorre el túnel interno; las chicas tienen textura');
  R.setPixelRatio(Math.min(2,devicePixelRatio)); R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.NoToneMapping;
  const S=new THREE.Scene(); const pm=new THREE.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture; S.environmentIntensity=.45;
  S.add(new THREE.HemisphereLight(0xfffaf0,0xe6d6bc,.8)); const sun=new THREE.DirectionalLight(0xffffff,1.6); sun.position.set(-1.5,2.2,3); S.add(sun);
  const cam=new THREE.PerspectiveCamera(26,1,10,8000);
  const d=await fetch('js/argollas.json').then(r=>r.json());
  const dec=(o)=>{ const b=Uint8Array.from(atob(o.b64p),c=>c.charCodeAt(0)); const P=new Int16Array(b.buffer);
    const bi=Uint8Array.from(atob(o.b64i),c=>c.charCodeAt(0)); const I=o.i32?new Uint32Array(bi.buffer):new Uint16Array(bi.buffer);
    const g=new THREE.BufferGeometry(); const F=new Float32Array(P.length); for(let i=0;i<P.length;i++)F[i]=P[i]/32767*o.S;
    g.setAttribute('position',new THREE.BufferAttribute(F,3)); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeVertexNormals(); return g; };
  const ballM=new THREE.MeshStandardMaterial({color:0x6E44FF,roughness:.35});
  const items=[]; const lay=[['g_flor',-440,165],['g_estrella',0,165],['g_corazon',450,165],['c_flor',-420,-170],['c_estrella',0,-170],['c_corazon',420,-170]];
  lay.forEach(([k,x,y],i)=>{ const o=d[k]; if(!o)return; const g=dec(o);
    const piv=new THREE.Group(); piv.position.set(x,y,0); S.add(piv);
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:new THREE.Color(o.col),roughness:.55,side:THREE.DoubleSide}));
    m.position.set(0,0,-o.ext[2]/2); piv.add(m); // gira sobre su centro
    // el modelo viene con Z = espesor; lo centro también en X/Y (c = centro de la caja)
    const it={piv,m,ph:i*1.3,big:k[0]==='g'};
    if(o.path){ const pts=o.path.map(q=>new THREE.Vector3(q[0],q[1],q[2])); const crv=new THREE.CatmullRomCurve3(pts,true);
      const b=new THREE.Mesh(new THREE.SphereGeometry(o.br,24,16),ballM); m.add(b); it.crv=crv; it.ball=b; it.t=Math.random(); it.len=crv.getLength(); }
    items.push(it); });
  const resize=()=>{ const r=box.getBoundingClientRect(); R.setSize(r.width,r.height,false); cam.aspect=r.width/Math.max(1,r.height);
    const fit=Math.max(640/(2*Math.tan(THREE.MathUtils.degToRad(cam.fov/2))), 1250/(2*Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*cam.aspect));
    cam.position.set(0,-30,fit); cam.lookAt(0,0,0); cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(box); resize();
  // arrastrar para girar
  let drag=null, ry=0, rx=0, vy=0;
  box.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY}; box.setPointerCapture(e.pointerId); box.classList.add('grab');});
  box.addEventListener('pointermove',e=>{ if(!drag)return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag={x:e.clientX,y:e.clientY}; vy=dx*.01; ry+=vy; rx=Math.max(-1,Math.min(1,rx+dy*.008)); });
  const up=()=>{drag=null; box.classList.remove('grab');}; box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up);
  let seen=false; new IntersectionObserver(es=>{seen=es[0].isIntersecting;}).observe(box);
  let last=performance.now();
  (function loop(now){ requestAnimationFrame(loop); const dt=Math.min(.05,(now-last)/1000); last=now; if(!seen)return;
    if(!drag){ ry+=vy; vy*=.94; rx*=.97; }
    items.forEach(it=>{ const s=now/1000; it.piv.rotation.y=ry+Math.sin(s*.5+it.ph)*.55; it.piv.rotation.x=rx+Math.sin(s*.37+it.ph)*.18;
      if(it.crv){ it.t=(it.t+dt*90/it.len)%1; it.ball.position.copy(it.crv.getPointAt(it.t)); } });
    R.render(S,cam); })(performance.now());
}
if(box&&gl){ const ob=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ ob.disconnect(); init().catch(e=>console.warn('argollas 3D',e)); } },{rootMargin:'150% 0px'}); ob.observe(scene0||box); }
