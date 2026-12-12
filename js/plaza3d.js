/* jugando · la plaza de Ayacucho y Perón (Rhino de las autoras) nace en la manzana del centro y crece */
import * as THREE from './three/three.module.min.js';
import {RoomEnvironment} from './three/RoomEnvironment.js';
const sec=document.getElementById('esquema'), box=document.getElementById('esqBox'), host=sec&&sec.querySelector('.sticky');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), map=(v,a,b)=>clamp((v-a)/(b-a)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lerp=(a,b,t)=>a+(b-a)*t;
/* fases (las mismas que usa el guion de la página): A flechas · B tipologías · C la plaza se arma · D crece */
export const PH={u0:.37,u1:.62,g0:.64,g1:.86};
let gl=false; try{ gl=!!(document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')); }catch(e){}
async function init(){
  const cv=document.createElement('canvas'); cv.className='pz-cv'; cv.setAttribute('role','img');
  cv.setAttribute('aria-label','Modelo 3D de la plaza de Ayacucho y Perón: nace en la manzana del centro, pieza por pieza, y crece hasta ocupar toda la pantalla');
  host.appendChild(cv);
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(1.75,devicePixelRatio)); R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.NoToneMapping;
  const S=new THREE.Scene(); const pm=new THREE.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture; S.environmentIntensity=.35;
  S.add(new THREE.HemisphereLight(0xfffaf0,0xe6d6bc,.85));
  const sun=new THREE.DirectionalLight(0xffffff,1.45); sun.position.set(-1.6,3.4,2.6); S.add(sun);
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,1,20000);
  const U={value:0};
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0,side:THREE.DoubleSide});
  mat.onBeforeCompile=sh=>{ sh.uniforms.uU=U;
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
uniform float uU; attribute vec4 aCtr;
float backE(float t){ float c=1.6; float q=t-1.; return 1.+(c+1.)*q*q*q+c*q*q; }`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
float tt=clamp((uU-aCtr.w*.7)/.3,0.,1.); float e=tt>=1.?1.:backE(tt);
vec3 pv=vec3(aCtr.x,aCtr.y,aCtr.z);
transformed=pv+(transformed-pv)*max(e,0.);`); };
  const d=await fetch('js/plaza3d.json').then(r=>r.json());
  const raw=atob(d.b64); const buf=new ArrayBuffer(raw.length); const u8=new Uint8Array(buf); for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);
  const nv=d.nv, a4=n=>Math.ceil(n/4)*4; let o=0;
  const P=new Int16Array(buf,o,nv*3); o+=a4(nv*6); const N=new Int8Array(buf,o,nv*3); o+=a4(nv*3); const id=new Uint16Array(buf,o,nv); o+=a4(nv*2);
  const I=d.i32?new Uint32Array(buf,o,d.ni):new Uint16Array(buf,o,d.ni);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(P,3,true)); g.setAttribute('normal',new THREE.BufferAttribute(N,3,true)); g.setIndex(new THREE.BufferAttribute(I,1));
  const C=new Float32Array(nv*3), A=new Float32Array(nv*4), col=new THREE.Color(); const pc=d.parts.map(p=>col.setStyle(p[5]).toArray());
  for(let v=0;v<nv;v++){ const p=d.parts[id[v]]; C.set(pc[id[v]],v*3); A[v*4]=p[0]; A[v*4+1]=p[3]; A[v*4+2]=p[2]; A[v*4+3]=p[4]; }
  g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setAttribute('aCtr',new THREE.BufferAttribute(A,4));
  const m=new THREE.Mesh(g,mat); m.frustumCulled=false; const grp=new THREE.Group(); grp.add(m); S.add(grp);
  const [sx,sy,sz]=d.size;
  const EL=Math.asin(.577), AZ=Math.PI/4;
  const resize=()=>{const r=host.getBoundingClientRect(); R.setSize(r.width,r.height,false);};
  new ResizeObserver(resize).observe(host); resize();
  const prog=()=>{const r=sec.getBoundingClientRect(); const tot=r.height-innerHeight; return tot>0?clamp(-r.top/tot):0;};
  let seen=false; new IntersectionObserver(es=>{seen=es[0].isIntersecting;},{rootMargin:'100px'}).observe(sec);
  let spin=0, last=performance.now();
  (function loop(now){ requestAnimationFrame(loop); const dt=Math.min(.1,(now-last)/1000); last=now; if(!seen)return;
    const p=prog(); const hr=host.getBoundingClientRect(), br=box.getBoundingClientRect(); const W=hr.width, H=hr.height;
    U.value=map(p,PH.u0,PH.u1); const gr=ease(map(p,PH.g0,PH.g1));
    cv.style.opacity=p<PH.u0-.01?0:1;
    // la manzana del centro del esquema (viewBox 0 60 497 590, centro 248.5,480; ancho 124.8)
    const bx=br.left-hr.left+br.width*.5, by=br.top-hr.top+br.height*(420/590), bw=br.width*124.8/497;
    const k0=bw*.95/((sx+sz)*.7071);
    const kf=Math.min(W*.9/((sx+sz)*.7071), H*.78/((sx+sz)*.7071*.577+sy*.82));
    const k=lerp(k0,kf,gr), cx=lerp(bx,W*.5,gr), cy=lerp(by,H*.6,gr);
    if(gr>.995) spin+=dt*.07; else spin*=.96;
    grp.rotation.y=gr*.9+spin; grp.scale.setScalar(k);
    cam.left=-cx; cam.right=W-cx; cam.top=cy; cam.bottom=cy-H; cam.updateProjectionMatrix();
    cam.position.set(Math.sin(AZ)*Math.cos(EL),Math.sin(EL),Math.cos(AZ)*Math.cos(EL)).multiplyScalar(5000); cam.lookAt(0,0,0);
    R.render(S,cam);
  })(performance.now());
  window.JG_PZ=true; sec.classList.add('pz3d');
}
if(sec&&box&&host&&gl){ const ob=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ ob.disconnect(); init().catch(e=>console.warn('plaza 3D',e)); } },{rootMargin:'200% 0px'}); ob.observe(sec); }
