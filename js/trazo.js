/* jugando · un crayón rosa va dibujando un camino suelto por los márgenes mientras se baja;
   en los tramos donde la página queda fija (secciones que se animan con el scroll) el crayón se queda quieto,
   y en la portada escribe la bajada */
(function(){
const NS='http://www.w3.org/2000/svg';
const el=(t,a={},p)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);if(p)p.appendChild(n);return n;};

/* crayón de cera: la punta en (0,0) y el cuerpo hacia +x */
function crayonGfx(par,s=1){
  const g=el('g',{class:'cyn'},par); const r=el('g',{transform:`scale(${s})`},g);
  el('path',{d:'M0,-2.6 Q-1.2,0 0,2.6 L15,9.5 L15,-9.5 Z',fill:'#E6003F'},r);           // punta gastada
  el('path',{d:'M3,-1 L15,-6 L15,-3 Z',fill:'#fff',opacity:.28},r);
  el('rect',{x:14,y:-9.5,width:96,height:19,rx:2.5,fill:'#FF004F'},r);                    // cera
  el('rect',{x:14,y:-7.6,width:96,height:3,fill:'#fff',opacity:.22},r);
  el('rect',{x:14,y:4.5,width:96,height:3.4,fill:'#B8003A',opacity:.35},r);
  const pw=el('g',{},r);                                                                  // papel
  el('path',{d:'M30,-10.4 h70 l-2.5,2.6 2.5,2.6 -2.5,2.6 2.5,2.6 -2.5,2.6 2.5,2.6 -2.5,2.6 2.5,2.6 h-70 l2.5,-2.6 -2.5,-2.6 2.5,-2.6 -2.5,-2.6 2.5,-2.6 -2.5,-2.6 2.5,-2.6 z',fill:'#003E55'},pw);
  el('rect',{x:30,y:-8,width:70,height:2.2,fill:'#fff',opacity:.15},pw);
  const t=el('text',{x:65,y:4,'text-anchor':'middle','font-family':'Calistoga, serif','font-size':11.5,fill:'#FEF7EC'},pw); t.textContent='jugando';
  el('rect',{x:108,y:-9.5,width:3,height:19,rx:1.2,fill:'#C8003F'},r);
  return g;
}
window.JG_CRAYON=crayonGfx;

/* ---------- portada: el crayón escribe la bajada ---------- */
(function(){
  const tag=document.querySelector('.hero-logo .tag'); if(!tag) return;
  tag.classList.add('writing');
  const pen=document.createElementNS(NS,'svg'); pen.setAttribute('class','tag-pen'); pen.setAttribute('viewBox','-6 -130 140 140'); pen.setAttribute('aria-hidden','true');
  const g=crayonGfx(pen,1); g.setAttribute('transform','rotate(-62)'); tag.appendChild(pen);
  const tw=()=>{const t=tag.querySelector('.tag-t'); if(t) pen.style.setProperty('--tw',t.offsetWidth+'px');}; tw(); addEventListener('resize',tw); if(document.fonts) document.fonts.ready.then(tw);
  const done=()=>{tag.classList.add('written'); const mk=document.getElementById('heroMk'); if(mk) mk.classList.add('in');};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ done(); return; }
  setTimeout(done,3900);
})();

/* ---------- el camino de crayón al bajar ---------- */
const main=document.querySelector('main'); if(!main||!window.JG) return;
const lite=()=>innerWidth<=900||matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg=el('svg',{id:'trazo','aria-hidden':'true'}); main.prepend(svg);
let pieces=[], head=null, lastKey='', G=null, PINS=[];
// tramos en que la página no baja: [inicio, fin] en scrollY
const E=s=>{let e=s; for(const [a,b] of PINS) e-=Math.max(0,Math.min(s,b)-a); return e;};
const C=y=>{let c=y; for(const [a,b] of PINS) c-=Math.max(0,Math.min(y,b)-a); return c;};
const IDS=['problema','juegos3d','propuesta','usuarios','sistema','escalas','camino-ch','plaza','senal','kit','video','fin','links'];
let sd=11; const rnd=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};

function build(){
  if(lite()){ svg.style.display='none'; return; } svg.style.display='';
  const W=main.clientWidth, H=main.scrollHeight; const key=W+'x'+innerHeight+'x'+Math.round(H/40); if(key===lastKey) return; lastKey=key;
  svg.innerHTML=''; pieces=[]; sd=11;
  // secciones fijas (sticky): mientras están clavadas, el scroll no avanza el dibujo
  const raw=[]; document.querySelectorAll('.scene > .sticky').forEach(st=>{ const cs=getComputedStyle(st); if(cs.position!=='sticky') return;
    const sc=st.parentElement.getBoundingClientRect(); const top=parseFloat(cs.top)||0; const a=sc.top+scrollY-top, b=sc.bottom+scrollY-top-st.offsetHeight; if(b-a>4) raw.push([a,b]); });
  raw.sort((p,q)=>p[0]-q[0]); PINS=[]; raw.forEach(p=>{const l=PINS[PINS.length-1]; if(l&&p[0]<=l[1]) l[1]=Math.max(l[1],p[1]); else PINS.push(p.slice());});
  svg.setAttribute('width',W); svg.setAttribute('height',innerHeight); svg.setAttribute('viewBox',`0 0 ${W} ${innerHeight}`);
  G=el('g',{},svg); const mtopC=C(main.getBoundingClientRect().top+scrollY);
  const m=parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingLeft)||80;
  const lo=Math.min(14,m*.12), hi=m-16; // el trazo vive en el margen, por fuera del texto
  const side=s=>s?[W-hi,W-lo]:[lo,hi];
  const mtop=main.getBoundingClientRect().top+scrollY;
  const secs=IDS.map(id=>document.getElementById(id)).filter(Boolean).sort((a,b)=>(a.compareDocumentPosition(b)&2)?1:-1).map(s=>{const r0=s.getBoundingClientRect(); const r={top:C(r0.top+scrollY)-scrollY+mtop-mtopC,bottom:C(r0.bottom+scrollY)-scrollY+mtop-mtopC};const hd=s.firstElementChild&&s.firstElementChild.querySelector&&s.firstElementChild.querySelector(':scope > header.hd');return {t:r.top+scrollY-mtop,b:r.bottom+scrollY-mtop,open:!!hd};});
  const P=[]; let sdx=0; let [a,b]=side(0); let x=(a+b)/2, y=Math.max(0,(secs[0]?secs[0].t:0)+40);
  P.push(`M${W*.47},${y-40} C${W*.3},${y-30} ${x+90},${y-10} ${x},${y+120}`); y+=120;
  // tramo suelto: curvas de período variable que se mecen de un borde al otro del margen, a veces un rulito
  const run=y1=>{ while(y1-y>60){ const yy=Math.min(y1,y+1500); let d=`M${x.toFixed(1)},${y.toFixed(1)}`; let cy=y;
      while(cy<yy-1){ const st=Math.min(yy-cy,200+rnd()*300); const [a,b]=side(sdx); const nx=a+(b-a)*(.15+rnd()*.7);
        if(rnd()<.3 && st>240 && b-a>50){ // rulito
          const r=Math.min(30,(b-a)*.4), my=cy+st*.5, dir=x<(a+b)/2?1:-1;
          d+=` C${x},${cy+st*.25} ${x+dir*r*1.6},${my-r*1.4} ${x+dir*r*1.2},${my}`;
          d+=` C${x+dir*r*.9},${my+r*1.1} ${x-dir*r*.4},${my+r*.6} ${x+dir*r*.2},${my-r*.4}`;
          d+=` C${x+dir*r*.8},${my-r*1.2} ${nx},${cy+st*.7} ${nx},${cy+st}`;
        } else { const k1=(rnd()-.5)*(b-a)*1.1, k2=(rnd()-.5)*(b-a)*1.1;
          d+=` C${(x+k1).toFixed(1)},${(cy+st*.38).toFixed(1)} ${(nx+k2).toFixed(1)},${(cy+st*.62).toFixed(1)} ${nx.toFixed(1)},${(cy+st).toFixed(1)}`; }
        x=nx; cy+=st; }
      P.push(d); y=yy; } };
  secs.forEach((s,i)=>{
    const nx=secs[i+1]; if(!nx){ run(s.b-80); return; }
    if(!nx.open){ run(nx.t+40); return; }           // cruza sólo donde arranca un capítulo con aire arriba
    const y0=nx.t+20, y1=nx.t+150; run(y0);
    const [a2,b2]=side(1-sdx); const x2=(a2+b2)/2, dir=x2>x?1:-1, ym=y0+55;
    const d=`M${x},${y0} C${x+dir*40},${y0+50} ${x+dir*W*.2},${ym+30} ${W*.5},${ym+10} S${x2-dir*W*.12},${ym-30} ${x2},${y1}`;
    P.push(d); sdx=1-sdx; x=x2; y=y1; });
  const meas=el('path',{},G); meas.style.visibility='hidden';
  P.forEach(d=>{ meas.setAttribute('d',d); const L=meas.getTotalLength(); const S=[]; const n=Math.max(16,Math.ceil(L/24));
    for(let i=0;i<=n;i++){const q=meas.getPointAtLength(L*i/n); S.push([q.x,q.y]);}
    const g=JG.crayon(G,d,'#FF004F',12,{cls:'road tz'}); pieces.push({g,S,f:-1}); });
  meas.remove(); head=el('g',{class:'tz-head'},G); G.dataset.m=mtopC; crayonGfx(head,.95); update();
}
function update(){
  if(!pieces.length||lite()) return;
  const mt=main.getBoundingClientRect().top+scrollY; const e=E(scrollY)-C(mt); G.setAttribute('transform',`translate(0,${(-e).toFixed(1)})`);
  const Y=e+innerHeight*.6;
  let hp=null;
  for(const p of pieces){ const S=p.S; let i=0; while(i<S.length&&S[i][1]<=Y)i++;
    // la parte que va "para arriba" de un rulo se dibuja junto con lo anterior: avanzo por índice monótono
    let f; if(i>=S.length) f=1; else if(i===0) f=0; else { const a=S[i-1],b=S[i]; const t=(Y-a[1])/Math.max(1e-3,b[1]-a[1]); f=(i-1+Math.max(0,Math.min(1,t)))/(S.length-1); }
    if(f!==p.f){ p.f=f; const m=p.g.querySelector('.cy-p'); if(m) m.style.strokeDashoffset=1-f; }
    if(f>0&&f<1){ const k=f*(S.length-1), j=Math.min(S.length-2,Math.floor(k)), t=k-j; const A=S[j],B=S[j+1];
      hp=[A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t, B[0]-A[0], B[1]-A[1]]; }
    else if(f>=1&&!hp){ const e=S[S.length-1],q=S[S.length-2]; hp=[e[0],e[1],e[0]-q[0],e[1]-q[1]]; } }
  if(!head) return;
  if(!hp){ head.style.opacity=0; return; }
  // el crayón queda inclinado: el cuerpo va hacia atrás del trazo y un poco hacia arriba
  let bx=-hp[2], by=-hp[3]; const L=Math.hypot(bx,by)||1; bx/=L; by/=L; by-=1.1; const ang=Math.atan2(by,bx)*180/Math.PI;
  const cm=document.getElementById('camino'); let away=false; if(cm){ const r=cm.getBoundingClientRect(); away=r.top<innerHeight*.35&&r.bottom>innerHeight*.65; }
  head.style.opacity=away?0:1; head.setAttribute('transform',`translate(${hp[0].toFixed(1)},${hp[1].toFixed(1)}) rotate(${ang.toFixed(1)})`);
}
let t=null; const later=()=>{clearTimeout(t);t=setTimeout(build,350);};
addEventListener('scroll',()=>requestAnimationFrame(update),{passive:true});
addEventListener('resize',later); addEventListener('load',later);
if(document.fonts) document.fonts.ready.then(later);
new ResizeObserver(later).observe(main);
later();
})();
