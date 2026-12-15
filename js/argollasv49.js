/* jugando · v35: panel ancho que tapa las otras 3 tarjetas (al pasar el mouse por "Cómo se construye":
   1) las 3 argollas con la bolita que corre por el túnel, 2) las 3 argollas con textura,
   3) el caño que se pinta y sus 2 texturas de agarre (estrías en espiral y puntitos). */
import * as THREE from './three/three.module.min.js';
import {RoomEnvironment} from './three/RoomEnvironment.js';
const strip=document.getElementById('argStrip'), box=document.getElementById('argCv'), card=document.getElementById('catMat');
const STEPS=[...document.querySelectorAll('#argSteps button')], CAPS=[...document.querySelectorAll('#argCaps p')];
const soft=(hex)=>new THREE.Color(hex);
let gl=false; try{ gl=!!(document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')); }catch(e){}
let api=null;
async function init(){
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true}); box.appendChild(R.domElement);
  R.domElement.setAttribute('role','img'); R.domElement.setAttribute('aria-label','Piezas de jugando en 3D: argollas con bolita, argollas con textura y el caño pintado con sus texturas de agarre');
  R.setPixelRatio(Math.min(2,devicePixelRatio)); R.outputColorSpace=THREE.SRGBColorSpace; R.toneMapping=THREE.NoToneMapping;
  const S=new THREE.Scene(); const pm=new THREE.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture; S.environmentIntensity=.12;
  S.add(new THREE.HemisphereLight(0xffffff,0xe8dcc8,.5)); const sun=new THREE.DirectionalLight(0xffffff,1.0); sun.position.set(-1.5,2.2,3); S.add(sun);
  const cam=new THREE.PerspectiveCamera(24,1,10,9000);
  const d=await fetch('js/argollas_v37.json').then(r=>r.json());
  const dec=(o)=>{ const b=Uint8Array.from(atob(o.b64p),c=>c.charCodeAt(0)); const P=new Int16Array(b.buffer);
    const bi=Uint8Array.from(atob(o.b64i),c=>c.charCodeAt(0)); const I=o.i32?new Uint32Array(bi.buffer):new Uint16Array(bi.buffer);
    const g=new THREE.BufferGeometry(); const F=new Float32Array(P.length); for(let i=0;i<P.length;i++)F[i]=P[i]/32767*o.S;
    g.setAttribute('position',new THREE.BufferAttribute(F,3)); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeVertexNormals(); return g; };
  const ballM=new THREE.MeshStandardMaterial({color:soft('#6E44FF'),roughness:.35});
  const groups=[new THREE.Group(),new THREE.Group(),new THREE.Group()]; groups.forEach(g=>{g.visible=false;S.add(g);});
  const items=[], SP=360; let step=2, pos=0, t0=0, auto=true; const ORD=[2,0,1];
  // 1 y 2: argollas una abajo de la otra
  [['g_flor','g_estrella','g_corazon'],['c_flor','c_estrella','c_corazon']].forEach((ks,gi)=>{ ks.forEach((k,i)=>{ const o=d[k]; if(!o)return;
      const piv=new THREE.Group(); piv.position.set((i-1)*SP,0,0); groups[gi].add(piv);
      const m=new THREE.Mesh(dec(o),new THREE.MeshStandardMaterial({color:soft(o.col),roughness:.35,side:THREE.DoubleSide})); m.position.set(0,0,-o.ext[2]/2);
      (o.chars||[]).forEach(c=>{ c.S=c.S||o.S; m.add(new THREE.Mesh(dec(c),new THREE.MeshStandardMaterial({color:soft(c.col),roughness:.4}))); });
      const sc=gi?1.18:Math.min(1,235/o.ext[0]); piv.scale.setScalar(sc); piv.add(m);
      const it={piv,ph:i*1.7+gi,step:gi,spin:!gi};
      if(o.path){ const crv=new THREE.CatmullRomCurve3(o.path.map(q=>new THREE.Vector3(q[0],q[1],q[2])),true);
        const b=new THREE.Mesh(new THREE.SphereGeometry(o.br,24,16),ballM); m.add(b); it.crv=crv; it.ball=b; it.t=i*.3; it.len=crv.getLength(); }
      items.push(it); }); });
  // 3: caño que se pinta + 2 texturas de agarre
  const RP=38; const crv=new THREE.CatmullRomCurve3([new THREE.Vector3(-70,-470,0),new THREE.Vector3(-70,-150,0),new THREE.Vector3(-40,-60,0),new THREE.Vector3(40,60,0),new THREE.Vector3(70,150,0),new THREE.Vector3(70,470,0)]);
  const tg=new THREE.TubeGeometry(crv,220,RP,40,false);
  const paint={value:0};
  const pM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.45,metalness:.0});
  pM.onBeforeCompile=sh=>{ sh.uniforms.uP=paint;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vU; varying float vV;').replace('#include <uv_vertex>','#include <uv_vertex>\nvU=uv.x; vV=uv.y;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vU; varying float vV; uniform float uP;')
      .replace('#include <color_fragment>',`#include <color_fragment>
float edge=smoothstep(uP-.025,uP+.025,vU); vec3 painted=vec3(.01,.37,.73); float rw=.006; float r1=1.-smoothstep(rw,rw+.002,abs(vU-.04)); float r2=1.-smoothstep(rw,rw+.002,abs(vU-.38)); float r3=1.-smoothstep(rw,rw+.002,abs(vU-.55)); float r4=1.-smoothstep(rw,rw+.002,abs(vU-.66)); float r5=1.-smoothstep(rw,rw+.002,abs(vU-.96));painted=mix(painted,vec3(.955,.56,.015),r1+r3); painted=mix(painted,vec3(1.,.047,0.),r2+r5); painted=mix(painted,vec3(.838,.005,.072),r4); vec3 galv=vec3(.52,.55,.57);
diffuseColor.rgb=mix(painted,galv,edge);`); };
  const pipe=new THREE.Mesh(tg,pM); groups[2].add(pipe);
  // tapas
  [[crv.getPoint(0),-1],[crv.getPoint(1),1]].forEach(([p,s])=>{ const c=new THREE.Mesh(new THREE.CircleGeometry(RP,40),pM); c.position.copy(p); c.rotation.x=s>0?-Math.PI/2:Math.PI/2; groups[2].add(c); });
  const sleeve=(kind,col)=>{ const L=190, NU=150, NT=96, R0=RP+2, g=new THREE.BufferGeometry(); const P=[], I=[];
    for(let j=0;j<=NU;j++){ const z=j/NU*L-L/2; for(let i=0;i<=NT;i++){ const th=i/NT*Math.PI*2; let h=0;
        if(kind==='espiral'){ h=Math.pow(Math.max(0,Math.cos(4*th+z*.11)),3)*5.5; }
        else { const a=th*R0/16, ia=Math.round(a), fa=a-ia, bo=z/16+((ia&1)?.5:0), fb=bo-Math.round(bo); const r2=(fa*fa+fb*fb)*256; h=r2<30?Math.sqrt(30-r2)*0.9:0; }
        const end=Math.min(1,Math.min(j,NU-j)/5); const r=R0+h*end+3*end; P.push(Math.cos(th)*r,z,Math.sin(th)*r); } }
    for(let j=0;j<NU;j++)for(let i=0;i<NT;i++){ const a=j*(NT+1)+i, b=a+NT+1; I.push(a,b,a+1,b,b+1,a+1); }
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals();
    return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:soft(col),roughness:.8})); };
  const s1=sleeve('espiral','#FF004F'); s1.position.set(-70,-300,0); const s2=sleeve('puntos','#FFC721'); s2.position.set(70,300,0);
  groups[2].add(s1,s2);
  const resize=()=>{ const r=box.getBoundingClientRect(); R.setSize(r.width,r.height,false); cam.aspect=r.width/Math.max(1,r.height);
    cam.updateProjectionMatrix(); camZ(true); };
  const NEED=[[980,330],[980,330],[400,1080]];
  const camZ=(snap)=>{ const t=2*Math.tan(THREE.MathUtils.degToRad(cam.fov/2)); const [w,h]=NEED[step||0]; const z=Math.max(h/t,w/(t*cam.aspect));
    cam.position.set(0,0,snap?z:cam.position.z+(z-cam.position.z)*.12); cam.lookAt(0,0,0); };
  new ResizeObserver(resize).observe(box); resize();
  let drag=null, ry=0, rx=0, vy=0;
  box.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY}; box.setPointerCapture(e.pointerId); box.classList.add('grab');});
  box.addEventListener('pointermove',e=>{ if(!drag)return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag={x:e.clientX,y:e.clientY}; vy=dx*.01; ry+=vy; rx=Math.max(-1,Math.min(1,rx+dy*.008)); });
  const up=()=>{drag=null; box.classList.remove('grab');}; box.addEventListener('pointerup',up); box.addEventListener('pointercancel',up);
  t0=performance.now(); const DUR=[7000,6000,8000];
  const go=(k,user)=>{ pos=(k+3)%3; step=ORD[pos]; t0=performance.now(); if(user)auto=false; STEPS.forEach((b,i)=>b.classList.toggle('on',i===pos)); CAPS.forEach((c,i)=>c.classList.toggle('on',i===pos)); };
  STEPS.forEach((b,i)=>b.addEventListener('click',()=>go(i,true)));
  const eB=t=>{const c=1.4,q=t-1;return 1+(c+1)*q*q*q+c*q*q;};
  let last=performance.now();
  (function loop(now){ requestAnimationFrame(loop); const dt=Math.min(.05,(now-last)/1000); last=now; if(!strip.classList.contains('open'))return;
    const el=now-t0; if(auto&&el>DUR[step]) go(pos+1,false);
    if(!drag){ ry+=vy; vy*=.94; rx*=.97; }
    groups.forEach((g,i)=>{ const on=i===step; g.visible=on; if(on){ const a=Math.min(1,el/650); g.scale.setScalar(Math.max(.001,eB(a))); } });
    const s=now/1000;
    items.forEach(it=>{ it.piv.rotation.y=it.spin?ry+s*.7+it.ph*.9:ry+Math.sin(s*.6+it.ph)*.6; it.piv.rotation.x=rx+Math.sin(s*.4+it.ph)*.2;
      if(it.crv&&it.len>0){ it.t=(it.t+dt*90/it.len)%1; if(!(it.t>=0&&it.t<1))it.t=0; try{ it.ball.position.copy(it.crv.getPointAt(Math.min(.9999,it.t))); }catch(e){} } });
    groups[2].rotation.y=ry+Math.sin(s*.5)*.5; groups[2].rotation.x=rx*.6;
    if(step===2){ paint.value=Math.min(1.06,el/3200); const g=Math.min(1,Math.max(0,(el-3300)/700)); [s1,s2].forEach((m,i)=>{ const q=Math.min(1,Math.max(0,g*1.6-i*.6)); m.scale.set(q>0?1:0.001,Math.max(.001,eB(q)),q>0?1:0.001); }); }
    camZ(false); R.render(S,cam); })(performance.now());
  api={go};
}
let hideT=0;
const fitW=()=>{ if(!card)return; const L=card.getBoundingClientRect().left; strip.style.width=Math.max(360,Math.min(innerWidth-24,L-24))+'px'; };
addEventListener('resize',()=>{ if(strip.classList.contains('open'))fitW(); });
function open(){ clearTimeout(hideT); fitW(); strip.classList.add('open'); strip.setAttribute('aria-hidden','false'); if(card)card.setAttribute('aria-expanded','true');
  if(!api&&gl){ api='loading'; init().then(()=>api.go&&api.go(0)).catch(e=>console.warn('piezas 3D',e)); } else if(api&&api.go) api.go(0); }
function close(){ strip.classList.remove('open'); strip.setAttribute('aria-hidden','true'); if(card)card.setAttribute('aria-expanded','false'); }
if(strip&&card){ card.addEventListener('click',open);
  const later=()=>{ clearTimeout(hideT); hideT=setTimeout(close,450); };
  card.addEventListener('mouseenter',open); card.addEventListener('mouseleave',later); strip.addEventListener('mouseenter',()=>clearTimeout(hideT)); strip.addEventListener('mouseleave',later); card.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();open();} });
  strip.querySelector('.arg-x').addEventListener('click',close); addEventListener('keydown',e=>{ if(e.key==='Escape')close(); }); }
