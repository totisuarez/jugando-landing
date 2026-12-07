/* jugando · un crayón rosa dibuja un tramo de camino cada vez que se pasa de un capítulo a otro,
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
let pieces=[], head=null, lastKey='';
const IDS=['problema','juegos3d','propuesta','usuarios','sistema','escalas','camino-ch','plaza','senal','kit','video','links'];
let sd=11; const rnd=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};

function build(){
  if(lite()){ svg.style.display='none'; return; } svg.style.display='';
  const W=main.clientWidth, H=main.scrollHeight; const key=W+'x'+Math.round(H/40); if(key===lastKey) return; lastKey=key;
  svg.innerHTML=''; pieces=[]; sd=11;
  svg.setAttribute('width',W); svg.setAttribute('height',H); svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const m=parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingLeft)||80;
  const lo=Math.min(14,m*.12), hi=m-16; // el trazo vive en el margen, por fuera del texto
  const side=s=>s?[W-hi,W-lo]:[lo,hi];
  const mtop=main.getBoundingClientRect().top+scrollY;
  const secs=IDS.map(id=>document.getElementById(id)).filter(Boolean).map(s=>{const r=s.getBoundingClientRect();const hd=s.firstElementChild&&s.firstElementChild.querySelector&&s.firstElementChild.querySelector(':scope > header.hd');return {t:r.top+scrollY-mtop,b:r.bottom+scrollY-mtop,open:!!hd};});
  // v29: el crayón sólo dibuja al pasar de un capítulo a otro; dentro de cada sección queda quieto
  const P=[]; let sdx=0;
  const cross=(y0,y1,k)=>{ const [a,b]=side(sdx), [a2,b2]=side(1-sdx); const x=(a+b)/2, x2=(a2+b2)/2, dir=x2>x?1:-1, ym=(y0+y1)/2;
    const rx=W*(.3+rnd()*.4), r=18+rnd()*8;
    let d=`M${x},${y0-12} C${x},${y0+8} ${x+dir*W*.08},${ym} ${rx-dir*r*2},${ym}`;
    d+=` C${rx},${ym} ${rx+dir*r},${ym-r*1.6} ${rx},${ym-r*1.5} C${rx-dir*r*1.2},${ym-r*1.4} ${rx-dir*r*.6},${ym+r*.2} ${rx+dir*r*1.2},${ym+r*.1}`;
    d+=` S${x2-dir*W*.1},${ym+20} ${x2},${y1+14}`;
    P.push({d,a:y0-140,b:y1+260}); sdx=1-sdx; };
  secs.forEach((s,i)=>{ const nx=secs[i+1]; if(i===0){ cross(s.t+70,s.t+165); } if(nx&&nx.open) cross(nx.t+70,nx.t+165); });
  const meas=el('path',{},svg); meas.style.visibility='hidden';
  P.forEach(({d,a,b})=>{ meas.setAttribute('d',d); const L=meas.getTotalLength(); const S=[]; const n=Math.max(16,Math.ceil(L/24));
    for(let i=0;i<=n;i++){const q=meas.getPointAtLength(L*i/n); S.push([q.x,q.y]);}
    const g=JG.crayon(svg,d,'#FF004F',12,{cls:'road tz'}); pieces.push({g,S,f:-1,a,b}); });
  meas.remove(); head=el('g',{class:'tz-head'},svg); crayonGfx(head,.95); update();
}
function update(){
  if(!pieces.length||lite()) return;
  const Y=-main.getBoundingClientRect().top+innerHeight*.6;
  let hp=null;
  for(const p of pieces){ const S=p.S; const f=Math.max(0,Math.min(1,(Y-p.a)/(p.b-p.a)));
    if(f!==p.f){ p.f=f; const m=p.g.querySelector('.cy-p'); if(m) m.style.strokeDashoffset=1-f; }
    if(f>0){ const k=f*(S.length-1), j=Math.min(S.length-2,Math.floor(k)), t=k-j; const A=S[j],B=S[j+1];
      hp=[A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t, B[0]-A[0], B[1]-A[1]]; } }
  if(!head) return;
  if(!hp){ head.style.opacity=0; return; }
  // el crayón queda inclinado: el cuerpo va hacia atrás del trazo y un poco hacia arriba
  let bx=-hp[2], by=-hp[3]; const L=Math.hypot(bx,by)||1; bx/=L; by/=L; by-=1.1; const ang=Math.atan2(by,bx)*180/Math.PI;
  head.style.opacity=1; head.setAttribute('transform',`translate(${hp[0].toFixed(1)},${hp[1].toFixed(1)}) rotate(${ang.toFixed(1)})`);
}
let t=null; const later=()=>{clearTimeout(t);t=setTimeout(build,350);};
addEventListener('scroll',()=>requestAnimationFrame(update),{passive:true});
addEventListener('resize',later); addEventListener('load',later);
if(document.fonts) document.fonts.ready.then(later);
new ResizeObserver(later).observe(main);
later();
})();
