/* jugando · los 4 símbolos de tipología en 3D (se arrastran para girarlos) */
import * as THREE from './three/three.module.min.js';
import {RoomEnvironment} from './three/RoomEnvironment.js';

const COL={fisico:'#FFC721',exploracion:'#FF3D00',ingenio:'#00C4FF',sensorial:'#6E44FF'};
let ok=false; try{ ok=!!(document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl')); }catch(e){}

function tubeWithCaps(pts,r,mat){
  const curve=new THREE.CatmullRomCurve3(pts); const g=new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,220,r,28,false),mat));
  [0,1].forEach(t=>{const s=new THREE.Mesh(new THREE.SphereGeometry(r,28,20),mat); s.position.copy(curve.getPoint(t)); g.add(s);});
  return g;
}
function build(k){
  const mat=new THREE.MeshStandardMaterial({color:new THREE.Color(COL[k]).convertSRGBToLinear(),roughness:.48,metalness:0});
  const g=new THREE.Group(); let flat=.62;
  if(k==='fisico'){ // onda
    const pts=[]; for(let i=0;i<=60;i++){const t=i/60; pts.push(new THREE.Vector3(-1.2+2.4*t,.34*Math.sin(t*Math.PI*3.2),0));}
    g.add(tubeWithCaps(pts,.19,mat));
  } else if(k==='sensorial'){ // espiral
    const pts=[]; const N=140, turns=2.35; for(let i=0;i<=N;i++){const t=i/N; const a=t*turns*Math.PI*2; const r=.16+.86*t; pts.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0));}
    g.add(tubeWithCaps(pts,.15,mat));
  } else if(k==='ingenio'){ // asterisco
    for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.CapsuleGeometry(.15,1.9,10,24),mat); c.rotation.z=i*Math.PI/4; g.add(c);}
  } else { // triángulo
    const R=1.15, rc=.22, sh=new THREE.Shape(); const V=[0,1,2].map(i=>{const a=Math.PI/2+i*2*Math.PI/3; return new THREE.Vector2(Math.cos(a)*R,Math.sin(a)*R);});
    V.forEach((v,i)=>{const p=V[(i+2)%3], n=V[(i+1)%3]; const a=v.clone().lerp(p,rc), b=v.clone().lerp(n,rc); if(!i)sh.moveTo(a.x,a.y); else sh.lineTo(a.x,a.y); sh.quadraticCurveTo(v.x,v.y,b.x,b.y);});
    sh.closePath();
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.34,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments:8,curveSegments:24}); geo.center();
    g.add(new THREE.Mesh(geo,mat)); g.rotation.z=-Math.PI/2; flat=1;
  }
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;}});
  const wrap=new THREE.Group(); wrap.add(g); g.scale.z=flat;
  const box=new THREE.Box3().setFromObject(wrap); const c=box.getCenter(new THREE.Vector3()); const sz=box.getSize(new THREE.Vector3());
  g.position.sub(c); const s=2/Math.max(sz.x,sz.y); const outer=new THREE.Group(); outer.add(wrap); wrap.scale.setScalar(s);
  return outer;
}
function cell(el){
  const k=el.dataset.k, cv=el.querySelector('canvas');
  const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio)); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.shadowMap.enabled=true;
  const scene=new THREE.Scene(); const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture; scene.environmentIntensity=.6;
  scene.add(new THREE.HemisphereLight(0xfffaf0,0xd9c9b0,.8));
  const sun=new THREE.DirectionalLight(0xffffff,1.6); sun.position.set(2,3,4); scene.add(sun);
  const cam=new THREE.PerspectiveCamera(28,1,.1,50); cam.position.set(0,0,5.6);
  const obj=build(k); scene.add(obj);
  let rx=-.45, ry=0, vx=0, vy=.006, down=null, seen=false, t0=performance.now()+Math.random()*2000;
  const resize=()=>{const r=cv.getBoundingClientRect(); if(!r.width)return; renderer.setSize(r.width,r.height,false); cam.aspect=r.width/r.height; cam.updateProjectionMatrix();};
  new ResizeObserver(resize).observe(cv); resize();
  cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]; cv.setPointerCapture(e.pointerId); cv.classList.add('grab');});
  cv.addEventListener('pointermove',e=>{if(!down)return; vy=(e.clientX-down[0])*.012; vx=(e.clientY-down[1])*.008; ry+=vy; rx+=vx; down=[e.clientX,e.clientY];});
  const up=()=>{down=null; cv.classList.remove('grab');}; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  new IntersectionObserver(es=>{seen=es[0].isIntersecting;}).observe(cv);
  (function loop(now){ requestAnimationFrame(loop); if(!seen)return;
    if(!down){ vy+=(.006-vy)*.03; vx*=.9; ry+=vy; rx+=(-.45-rx)*.02; }
    obj.rotation.set(rx,ry,0); obj.position.y=Math.sin((now-t0)/700)*.06;
    renderer.render(scene,cam); })(performance.now());
  el.classList.add('live');
}
if(ok) document.querySelectorAll('.sym-cell').forEach(el=>{try{cell(el);}catch(e){console.warn('símbolo 3D',e);}});
