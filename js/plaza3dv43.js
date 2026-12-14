/* jugando · v33: cuando las 4 tipologías llegan al centro, a la izquierda (al lado del esquema) aparece el DESPIECE de la plaza (Rhino de las autoras),
   grande: cada capa se arma pieza por pieza y después las capas bajan y se juntan; al final la plaza gira despacio */
/* v36 */
import * as THREE from './three/three.module.min.js';
import {RoomEnvironment} from './three/RoomEnvironment.js';
const RM={'#00C4FF':'#1AA2DE','#6E44FF':'#6238EC','#FF004F':'#EC0F4C','#FFC721':'#FAC020','#FF3D00':'#F5420E','#26ACE2':'#1AA2DE','#4BA3DA':'#1AA2DE'}; const rmc=h=>RM[String(h).toUpperCase()]||h;
const sec=document.getElementById('esquema'), host=sec&&sec.querySelector('.sticky');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), map=(v,a,b)=>clamp((v-a)/(b-a)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lerp=(a,b,t)=>a+(b-a)*t;
/* fases sobre el avance de la escena (las mismas que usa la página) */
const PH={in0:.35,in1:.41,u0:.38,u1:.6,d0:.6,d1:.74,z0:.76,z1:.88};
const LV=['Piso de caucho','Lomas y puentes','Juegos','Muros activos','Sombra'];
const LT=['Nuestros personajes, números y líneas: el piso también juega.','Tres lomas de alturas decrecientes organizan el espacio.','Cada niño elige por dónde empezar y qué juegos combinar.','Las medianeras se vuelven superficies para trepar y hacer sonar.','Tiempo para quedarse, compartir y conocer a otros.'];
const GAP=.34;
let gl=false; try{ gl=!!(document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')); }catch(e){}
window.JG_PZ_GL=gl;
async function init(){
  const cv=document.createElement('canvas'); cv.className='pz-cv'; cv.setAttribute('role','img');
  cv.setAttribute('aria-label','Despiece 3D de la plaza de Ayacucho y Perón: piso, lomas y puentes, juegos, muros y sombra se arman pieza por pieza y se juntan');
  host.appendChild(cv);
  const labs=LV.map((t,i)=>{const d=document.createElement('div'); d.className='pz-lv'; d.innerHTML=`<i></i><span class="rot">${String(i+1).padStart(2,'0')}</span><span class="pz-tx"><b>${t}</b><span class="pz-d">${LT[i]}</span></span>`; host.appendChild(d); return d;});
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(1.75,devicePixelRatio)); R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.NoToneMapping;
  const S=new THREE.Scene(); const pm=new THREE.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture; S.environmentIntensity=.12;
  S.add(new THREE.HemisphereLight(0xffffff,0xd8cdb8,.4));
  const sun=new THREE.DirectionalLight(0xfff6ea,1.0); sun.position.set(-1.6,3.4,2.6); S.add(sun);
  const cam=new THREE.OrthographicCamera(-1,1,1,-1,1,20000);
  const U={value:0}, D={value:0}, G={value:GAP};
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:0,side:THREE.DoubleSide});
  mat.onBeforeCompile=sh=>{ sh.uniforms.uU=U; sh.uniforms.uD=D; sh.uniforms.uG=G;
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
uniform float uU; uniform float uD; uniform float uG; attribute vec4 aCtr; attribute float aLv;
float backE(float t){ float c=1.6; float q=t-1.; return 1.+(c+1.)*q*q*q+c*q*q; }`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
float tt=clamp((uU-aCtr.w*.82)/.18,0.,1.); float e=tt>=1.?1.:backE(tt);
vec3 pv=vec3(aCtr.x,aCtr.y,aCtr.z);
transformed=pv+(transformed-pv)*max(e,0.);
float dd=clamp((uD-(4.-aLv)*.1)/.6,0.,1.); dd=dd*dd*(3.-2.*dd);
transformed.y+=aLv*uG*(1.-dd);`); };
  const d=await fetch('js/plaza3d_v39.json').then(r=>r.json());
  const raw=atob(d.b64); const buf=new ArrayBuffer(raw.length); const u8=new Uint8Array(buf); for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);
  const nv=d.nv, a4=n=>Math.ceil(n/4)*4; let o=0;
  const P=new Int16Array(buf,o,nv*3); o+=a4(nv*6); const N=new Int8Array(buf,o,nv*3); o+=a4(nv*3); const id=new Uint16Array(buf,o,nv); o+=a4(nv*2);
  const I=d.i32?new Uint32Array(buf,o,d.ni):new Uint16Array(buf,o,d.ni);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(P,3,true)); g.setAttribute('normal',new THREE.BufferAttribute(N,3,true)); g.setIndex(new THREE.BufferAttribute(I,1));
  const C=new Float32Array(nv*3), A=new Float32Array(nv*4), Lv=new Float32Array(nv), col=new THREE.Color(); const pc=d.parts.map(p=>col.setStyle(rmc(p[5])).toArray());
  for(let v=0;v<nv;v++){ const p=d.parts[id[v]]; C.set(pc[id[v]],v*3); A[v*4]=p[0]; A[v*4+1]=p[3]; A[v*4+2]=p[2]; A[v*4+3]=p[4]; Lv[v]=p[6]||0; }
  g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setAttribute('aCtr',new THREE.BufferAttribute(A,4)); g.setAttribute('aLv',new THREE.BufferAttribute(Lv,1));
  const m=new THREE.Mesh(g,mat); m.frustumCulled=false; const grp=new THREE.Group(); grp.add(m); S.add(grp);
  const [sx,sy,sz]=d.size;
  const EL=Math.asin(.5), AZ=Math.PI/4;
  const resize=()=>{const r=host.getBoundingClientRect(); R.setSize(r.width,r.height,false);};
  new ResizeObserver(resize).observe(host); resize();
  const prog=()=>{const r=sec.getBoundingClientRect(); const tot=r.height-innerHeight; return tot>0?clamp(-r.top/tot):0;};
  let seen=false; new IntersectionObserver(es=>{seen=es[0].isIntersecting;},{rootMargin:'100px'}).observe(sec);
  let spin=0, last=performance.now(); const V=new THREE.Vector3();
  const dir=new THREE.Vector3(Math.sin(AZ)*Math.cos(EL),Math.sin(EL),Math.cos(AZ)*Math.cos(EL));
  (function loop(now){ requestAnimationFrame(loop); const dt=Math.min(.1,(now-last)/1000); last=now; if(!seen)return;
    const p=prog(); const hr=host.getBoundingClientRect(); const W=hr.width, H=hr.height;
    const vin=map(p,PH.in0,PH.in1); U.value=map(p,PH.u0,PH.u1); D.value=map(p,PH.d0,PH.d1);
    cv.style.opacity=ease(vin).toFixed(3);
    const dd=ease(D.value), ex=4*GAP*(1-dd); // alto extra del despiece
    const zz=ease(map(p,PH.z0,PH.z1)); if(zz>=1) spin+=dt*.22;
    const bm=ease(map(p,.36,.5)); grp.rotation.y=-.2*bm*(1-dd)+zz*.4+spin;
    // encuadre: proyecto la caja (con el despiece) a escala 1 y la centro
    grp.scale.setScalar(1); grp.position.set(0,0,0); cam.left=-1;cam.right=1;cam.top=1;cam.bottom=-1;
    cam.position.copy(dir).multiplyScalar(5000); cam.lookAt(0,0,0); cam.updateMatrixWorld(); grp.updateMatrixWorld();
    const r=cam.matrixWorldInverse; let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    for(const qx of [-sx/2,sx/2])for(const qy of [0,sy+ex])for(const qz of [-sz/2,sz/2]){ V.set(qx,qy,qz).applyEuler(grp.rotation).applyMatrix4(r); x0=Math.min(x0,V.x);x1=Math.max(x1,V.x);y0=Math.min(y0,V.y);y1=Math.max(y1,V.y); }
    const fitW=W*lerp(.56,.92,zz), fitH=H*lerp(.86,.8,zz);
    const kT=Math.min(fitW/(x1-x0),fitH/(y1-y0));
    const scx=W*lerp(.6,.5,zz), scy=H*lerp(.47,.52,zz);
    let fx0=1e9,fx1=-1e9,fy0=1e9,fy1=-1e9; for(const qx of [-sx/2,sx/2])for(const qz of [-sz/2,sz/2]){ V.set(qx,0,qz).applyEuler(grp.rotation).applyMatrix4(r); fx0=Math.min(fx0,V.x);fx1=Math.max(fx1,V.x);fy0=Math.min(fy0,V.y);fy1=Math.max(fy1,V.y); }
    let k=kT, ox=scx-kT*(x0+x1)/2, oy=scy+kT*(y0+y1)/2;
    const bx=document.getElementById('esqBox');
    if(bm<1&&bx){ const br=bx.getBoundingClientRect(); const kS=br.width*.235/(fx1-fx0); const cxS=br.left-hr.left+br.width*.5, cyS=br.top-hr.top+br.height*.53;
      const oxS=cxS-kS*(fx0+fx1)/2, oyS=cyS+kS*(fy0+fy1)/2; k=lerp(kS,kT,bm); ox=lerp(oxS,ox,bm); oy=lerp(oyS,oy,bm); }
    grp.scale.setScalar(k);
    cam.left=-ox; cam.right=W-ox; cam.top=oy; cam.bottom=oy-H; cam.updateProjectionMatrix();
    R.render(S,cam);
    // rótulos de las capas, a la izquierda del despiece
    const la=ease(map(p,PH.in1,PH.in1+.04))*(1-ease(map(p,PH.d0,PH.d0+.06)));
    const dsp=document.getElementById('pzDsp'); const t0=dsp?dsp.getBoundingClientRect().bottom-hr.top+34:120, t1=H-40, lh=(t1-t0)/5;
    labs.forEach((el,i)=>{ const pz=map(U.value,i/5*.82,i/5*.82+.12);
      const yy=t0+(4-i)*lh; const wp=document.querySelector('.wrap'); const ml=wp?parseFloat(getComputedStyle(wp).paddingLeft)||40:40; el.style.transform=`translate(${ml}px,${yy}px)`; el.style.opacity=(la*(.25+.75*pz)).toFixed(3); });
  })(performance.now());
  window.JG_PZ=PH; sec.classList.add('pz3d');
}
if(sec&&host&&gl){ const ob=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ ob.disconnect(); init().catch(e=>console.warn('plaza 3D',e)); } },{rootMargin:'200% 0px'}); ob.observe(sec); }
