/* jugando · «Va y viene» se arma en 3D mientras se baja (modelo del Rhino de las autoras) */
import * as THREE from './three/three.module.min.js';
import {RoomEnvironment} from './three/RoomEnvironment.js';

const host=document.getElementById('preg'), scene0=document.getElementById('pregunta');
let gl=false; try{ gl=!!(document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')); }catch(e){}
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), map=(v,a,b)=>clamp((v-a)/(b-a)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const back=t=>{const c=1.5;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};

async function init(){
  const meta=await fetch('js/vyv.json').then(r=>r.json()); const raw=atob(meta.b64); const buf=new ArrayBuffer(raw.length); const u8=new Uint8Array(buf); for(let i=0;i<raw.length;i++) u8[i]=raw.charCodeAt(i);
  const P=new Float32Array(buf,0,meta.nv*3), N=new Float32Array(buf,meta.nv*12,meta.nv*3), I=new Uint32Array(buf,meta.nv*24,meta.ni);
  const cv=document.createElement('canvas'); cv.className='vyv-cv'; cv.setAttribute('role','img');
  cv.setAttribute('aria-label','El juego Va y viene se arma pieza por pieza: primero las bases, después los caños petróleo, amarillo y violeta, y al final las manijas de flor y corazón');
  host.insertBefore(cv,host.firstChild);
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(2,devicePixelRatio)); R.outputColorSpace=THREE.SRGBColorSpace; R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap;
  R.toneMapping=THREE.NoToneMapping;
  const S=new THREE.Scene(); const pm=new THREE.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture; S.environmentIntensity=.35;
  S.add(new THREE.HemisphereLight(0xfffaf0,0xe6d6bc,.7));
  const sun=new THREE.DirectionalLight(0xffffff,1.6); sun.position.set(-1.6,3.4,2.6); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-2.2,right:2.2,top:2.2,bottom:-2.2,near:.5,far:9}); sun.shadow.bias=-.0004; sun.shadow.radius=6; S.add(sun);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.ShadowMaterial({opacity:.16})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; S.add(floor);
  const cam=new THREE.PerspectiveCamera(30,1,.05,40);
  const root=new THREE.Group(); S.add(root);
  // piezas
  const parts=meta.parts.map(p=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(P.slice(p.v0*3,(p.v0+p.nv)*3),3));
    const idx=I.slice(p.i0,p.i0+p.ni); for(let i=0;i<idx.length;i++) idx[i]-=p.v0; g.setIndex(new THREE.BufferAttribute(idx,1));
    const nn=N.slice(p.v0*3,(p.v0+p.nv)*3); if(nn.some(v=>v!==0)) g.setAttribute('normal',new THREE.BufferAttribute(nn,3)); else g.computeVertexNormals();
    const c=new THREE.Vector3(...p.ctr); g.translate(-c.x,-c.y,-c.z);
    const m=new THREE.MeshStandardMaterial({color:new THREE.Color(p.c),roughness:p.k==='tornillo'?.35:.42,metalness:p.k==='tornillo'?.6:0,transparent:true,opacity:0});
    const mesh=new THREE.Mesh(g,m); mesh.position.copy(c); mesh.castShadow=true; mesh.visible=false; root.add(mesh);
    return {...p,mesh,home:c};
  });
  // orden de armado: bases → caño petróleo → amarillo → violeta → manijas
  const ord={base:0,tornillo:0,cano:1,manija:2}, gord={teal:0,amarillo:1,violeta:2};
  const seq=[...parts].sort((a,b)=>ord[a.k]-ord[b.k]||(gord[a.g]??0)-(gord[b.g]??0)||a.t-b.t||a.home.x-b.home.x);
  const W={0:[0,.14],1:[.14,.8],2:[.8,1]};
  for(const k of [0,1,2]){ const L=seq.filter(p=>ord[p.k]===k); const [a,b]=W[k]; const n=L.length;
    L.forEach((p,i)=>{ const span=k===1?(b-a)/n*3.2:(b-a)/n*2.2; const s=a+(b-a-span)*(n>1?i/(n-1):0); p.win=[s,s+span]; }); }
  const resize=()=>{const r=host.getBoundingClientRect(); if(!r.width)return; R.setSize(r.width,r.height,false); cam.aspect=r.width/r.height; cam.updateProjectionMatrix();};
  new ResizeObserver(resize).observe(host); resize();
  const prog=()=>{const r=scene0.getBoundingClientRect(); const tot=r.height-innerHeight; return tot>0?clamp(-r.top/tot):0;};
  let seen=true; new IntersectionObserver(es=>{seen=es[0].isIntersecting;}).observe(host);
  const tgt=new THREE.Vector3(0,.62,0);
  (function loop(now){ requestAnimationFrame(loop); if(!seen)return;
    const p=prog(), u=map(p,.02,.6), box=ease(map(p,.62,.86));
    for(const q of parts){ const t=map(u,q.win[0],q.win[1]); const m=q.mesh; m.visible=t>0; if(!t)continue;
      m.material.opacity=clamp(t*2.5); m.material.transparent=t<.4;
      if(q.k==='manija'){ const s=back(t); m.scale.setScalar(Math.max(.001,s)); m.position.copy(q.home); m.rotation.set(0,0,(1-t)*2.2); }
      else if(q.k==='cano'){ const e=ease(t); m.position.set(q.home.x,q.home.y+(1-e)*.55,q.home.z); m.scale.setScalar(1); }
      else { const e=ease(t); m.position.set(q.home.x,q.home.y-(1-e)*.08,q.home.z); m.scale.set(1,Math.max(.001,e),1); }
    }
    // cámara: gira despacio alrededor del juego mientras se arma
    const a=-.62+ease(u)*.5+Math.sin(now/4200)*.03, el=.3-ease(u)*.06, d=4.1-ease(u)*.4+box*2.4;
    cam.position.set(tgt.x+Math.sin(a)*d*Math.cos(el),tgt.y+Math.sin(el)*d,tgt.z+Math.cos(a)*d*Math.cos(el)); cam.lookAt(tgt);
    // cuando sube el cartel, el juego se corre a la derecha
    const w=R.domElement.width,h=R.domElement.height; cam.setViewOffset(w,h,-w*.3*box,h*.06*box,w,h); cam.updateProjectionMatrix();
    R.render(S,cam); })(performance.now());
  host.classList.add('live3d');
}
if(gl&&host&&scene0) init().catch(e=>console.warn('va y viene 3D',e));
