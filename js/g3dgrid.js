/* jugando · los 14 juegos se arman a la vez, en una pantalla que se multiplica (modelos del Rhino de las autoras) */
import * as THREE from './three/three.module.min.js';
import {RoomEnvironment} from './three/RoomEnvironment.js';
const RM={'#00C4FF':'#1AA2DE','#6E44FF':'#6238EC','#FF004F':'#EC0F4C','#FFC721':'#FAC020','#FF3D00':'#F5420E','#26ACE2':'#1AA2DE','#4BA3DA':'#1AA2DE'}; const rmc=h=>RM[String(h).toUpperCase()]||h;

const scene0=document.getElementById('j3scene'), stage=document.getElementById('j3stage');
const G=[['¿Dónde está?','I'],['Ta te tú','I'],['Por acá pasa','E'],['Dalo vuelta','E'],['Banco loco','E'],['Gira gira','E'],
  ['¿Me escuchás?','S'],['Toca toca','S'],['Va y viene','E'],['A ver si llego','F'],['Trepa trepa','F'],['Seguí que llegás','F'],['Paso a paso','F'],['Paso a nivel','F']];
const TN={F:'Físico',E:'Exploración',I:'Ingenio',S:'Sensorial'}, TC={F:'#FFC721',E:'#FF3D00',I:'#1AA2DE',S:'#6E44FF'};
// orden en que se suman a la pantalla (mezcla tipologías)
const ORDER=[8,0,10,6,3,1,12,7,4,9,2,13,5,11];
const SAY=['¡Mirá, se arman!','¡Uno más!','¡Y otro!','¡Cuántos juegos!','¡Ya casi!','¡Wow, buenos juegos!']; let lastSi=-1;
const STAGES=[[2,2,1],[4,2,2],[6,3,2],[9,3,3],[12,4,3],[14,5,3]];
let gl=false; try{ gl=!!(document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')); }catch(e){}
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), map=(v,a,b)=>clamp((v-a)/(b-a)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function cellsDOM(){
  return ORDER.map((gi,k)=>{ const [n,t]=G[gi]; const d=document.createElement('div'); d.className='j3c';
    d.innerHTML=`<span class="j3l"><i style="background:${TC[t]}"></i>${n}<small>${TN[t]}</small></span>`; stage.appendChild(d); return {gi,el:d,r:null,a:0}; });
}

async function init(){
  const cells=cellsDOM();
  const cv=document.createElement('canvas'); cv.className='j3-cv'; cv.setAttribute('role','img');
  cv.setAttribute('aria-label','Los 14 juegos de jugando se arman al mismo tiempo, pieza por pieza, mientras la pantalla se multiplica');
  stage.appendChild(cv);
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(1.75,devicePixelRatio)); R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.NoToneMapping; R.setScissorTest(true); R.autoClear=false;
  const S=new THREE.Scene(); const pm=new THREE.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture; S.environmentIntensity=.12;
  S.add(new THREE.HemisphereLight(0xffffff,0xd8cdb8,.4));
  const sun=new THREE.DirectionalLight(0xfff6ea,1.0); sun.position.set(-1.6,3.4,2.6); S.add(sun);
  const cam=new THREE.PerspectiveCamera(24,1,.02,60);
  const U={value:0};
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:0,side:THREE.DoubleSide});
  mat.onBeforeCompile=sh=>{ sh.uniforms.uU=U;
    sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
uniform float uU; attribute vec4 aCtr;
float backE(float t){ float c=1.6; float q=t-1.; return 1.+(c+1.)*q*q*q+c*q*q; }`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
float tt=clamp((uU-aCtr.w*.6)/.4,0.,1.); float e=tt>=1.?1.:backE(tt);
vec3 pv=vec3(aCtr.x,aCtr.y,aCtr.z);
transformed=pv+(transformed-pv)*max(e,0.);`); };
  const shad=new THREE.Mesh(new THREE.CircleGeometry(.5,48),new THREE.MeshBasicMaterial({color:0x003E55,transparent:true,opacity:.07,depthWrite:false}));
  shad.rotation.x=-Math.PI/2; S.add(shad);
  const models=new Array(G.length).fill(null);
  const load=async gi=>{ const d=await fetch(`js/g3d/${String(gi+1).padStart(2,'0')}.json`).then(r=>r.json());
    const raw=atob(d.b64); const buf=new ArrayBuffer(raw.length); const u8=new Uint8Array(buf); for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);
    const nv=d.nv, a4=n=>Math.ceil(n/4)*4; let o=0;
    const P=new Int16Array(buf,o,nv*3); o+=a4(nv*6); const N=new Int8Array(buf,o,nv*3); o+=a4(nv*3); const id=new Uint16Array(buf,o,nv); o+=a4(nv*2);
    const I=d.i32?new Uint32Array(buf,o,d.ni):new Uint16Array(buf,o,d.ni);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(P,3,true)); g.setAttribute('normal',new THREE.BufferAttribute(N,3,true)); g.setIndex(new THREE.BufferAttribute(I,1));
    const C=new Float32Array(nv*3), A=new Float32Array(nv*4), col=new THREE.Color();
    const pc=d.parts.map(p=>col.setStyle(rmc(p[5])).toArray());
    for(let v=0;v<nv;v++){ const p=d.parts[id[v]], c=pc[id[v]]; C.set(c,v*3); A[v*4]=p[0]*32767/32767; A[v*4]=p[0]; A[v*4+1]=p[3]; A[v*4+2]=p[2]; A[v*4+3]=p[4]; }
    // la posición se guarda normalizada (int16/32767): el pivote de cada pieza es su base, en las mismas unidades
    g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setAttribute('aCtr',new THREE.BufferAttribute(A,4));
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,d.size[1]/2,0),2);
    const m=new THREE.Mesh(g,mat); m.frustumCulled=false; m.visible=false; S.add(m);
    models[gi]={m,size:d.size}; };
  ORDER.forEach(gi=>load(gi).catch(e=>console.warn('juego 3D',gi,e)));

  const resize=()=>{const r=stage.getBoundingClientRect(); R.setSize(r.width,r.height,false);};
  new ResizeObserver(resize).observe(stage); resize();
  const prog=()=>{const r=scene0.getBoundingClientRect(); const tot=r.height-innerHeight; return tot>0?clamp(-r.top/tot):0;};
  let seen=false; new IntersectionObserver(es=>{seen=es[0].isIntersecting;},{rootMargin:'200px'}).observe(scene0);
  const tgt=new THREE.Vector3(), V=new THREE.Vector3();
  (function loop(now){ requestAnimationFrame(loop); if(!seen)return;
    const p=prog(); const W=stage.clientWidth, H=stage.clientHeight; const port=W<H;
    const si=Math.min(STAGES.length-1,Math.floor(map(p,.03,.7)*STAGES.length)); let [k,cx,cy]=STAGES[si]; if(port)[cx,cy]=[Math.min(cx,cy),Math.max(cx,cy)];
    if(port&&k===14){cx=3;cy=5;}
    const gap=Math.max(8,Math.min(18,W*.009)), cw=(W-gap*(cx-1))/cx, ch=(H-gap*(cy-1))/cy;
    U.value=map(p,.03,.92);
    if(si!==lastSi){ lastSi=si; const N=document.getElementById('j3N'), D=document.getElementById('j3Dice'); if(N)N.textContent=k; if(D){ D.textContent=SAY[si]; D.classList.add('pop'); setTimeout(()=>D.classList.remove('pop'),320);} }
    { const sy=document.querySelector('#j3scene .say'), top=document.querySelector('#j3scene .j3-top');
      if(sy){ const last=si===STAGES.length-1&&cx*cy>k;
        if(last){ if(sy.parentNode!==stage){ stage.appendChild(sy); sy.classList.add('in-cell'); }
          const col=k%cx, row=Math.floor(k/cx); Object.assign(sy.style,{left:col*(cw+gap)+'px',top:row*(ch+gap)+'px',width:cw+'px',height:ch+'px'}); }
        else if(sy.parentNode!==top){ sy.classList.remove('in-cell'); Object.assign(sy.style,{left:'',top:'',width:'',height:''}); top.insertBefore(sy,top.children[1]||null); } } }
    R.setScissor(0,0,W,H); R.setViewport(0,0,W,H); R.clear();
    cells.forEach((c,i)=>{ const on=i<k;
      if(on){ const col=i%cx, row=Math.floor(i/cx); const T={x:col*(cw+gap),y:row*(ch+gap),w:cw,h:ch};
        if(!c.r){ c.r={x:T.x+T.w/2,y:T.y+T.h/2,w:0,h:0}; }
        for(const q of ['x','y','w','h']) c.r[q]+=(T[q]-c.r[q])*.07; }
      else if(c.r){ c.r.w*=.8; c.r.h*=.8; if(c.r.w<2)c.r=null; }
      c.a+=((on?1:0)-c.a)*.06;
      const el=c.el; if(!c.r){ el.style.opacity=0; return; }
      el.style.opacity=c.a.toFixed(3); el.style.transform=`translate(${c.r.x}px,${c.r.y}px)`; el.style.width=c.r.w+'px'; el.style.height=c.r.h+'px';
      const M=models[c.gi]; if(!M||c.r.w<20||c.r.h<20) return;
      const x=c.r.x, y=H-c.r.y-c.r.h, w=c.r.w, h=c.r.h*.86; // deja lugar abajo para el nombre
      R.setViewport(x,y+c.r.h*.14,w,h); R.setScissor(x,y,w,c.r.h);
      const [sx,sy,sz]=M.size; tgt.set(0,sy*.5,0);
      const asp=w/h; cam.aspect=asp; cam.updateProjectionMatrix();
      const a=-.55+Math.sin(now/5200+c.gi)*.06+(1-U.value)*.25, el2=.32;
      const dir=new THREE.Vector3(Math.sin(a)*Math.cos(el2),Math.sin(el2),Math.cos(a)*Math.cos(el2));
      let lo=.3,hi=30; for(let it=0;it<16;it++){ const d=(lo+hi)/2; cam.position.copy(tgt).addScaledVector(dir,d); cam.lookAt(tgt); cam.updateMatrixWorld();
        let ok=true; for(const cx of [-sx/2,sx/2])for(const cy of [0,sy])for(const cz of [-sz/2,sz/2]){ V.set(cx,cy,cz).project(cam); if(Math.abs(V.x)>.9||Math.abs(V.y)>.88||V.z>1){ok=false;break;} }
        if(ok)hi=d; else lo=d; }
      const need=hi;
      cam.position.copy(tgt).addScaledVector(dir,need); cam.lookAt(tgt);
      shad.scale.set(sx*1.15,Math.max(sz,.2)*1.4,1);
      M.m.visible=true; R.render(S,cam); M.m.visible=false; });
  })(performance.now());
  stage.classList.add('live3d');
}
if(scene0&&stage){ if(gl){ const ob=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ ob.disconnect(); init().catch(e=>console.warn('juegos 3D',e)); } },{rootMargin:'150% 0px'}); ob.observe(scene0); }
  else scene0.closest('section').style.display='none'; }
