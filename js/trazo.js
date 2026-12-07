/* jugando · un crayón rosa va pintando el camino a lo largo de la página mientras se baja */
(function(){
const NS='http://www.w3.org/2000/svg';
const main=document.querySelector('main'); if(!main||!window.JG) return;
const lite=()=>innerWidth<=900||matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(t,a={},p)=>{const n=document.createElementNS(NS,t);for(const k in a)n.setAttribute(k,a[k]);if(p)p.appendChild(n);return n;};
const svg=el('svg',{id:'trazo','aria-hidden':'true'}); main.prepend(svg);
let pieces=[], head=null, lastKey='';
const IDS=['problema','juegos3d','propuesta','usuarios','sistema','escalas','camino-ch','plaza','senal','kit','video','links'];

function crayonHead(par){
  const g=el('g',{class:'tz-head'},par); const r=el('g',{class:'tz-r'},g);
  el('path',{d:'M0,0 L20,-7.5 L20,7.5 Z',fill:'#FF004F'},r);
  el('path',{d:'M0,0 L8,-3 L8,3 Z',fill:'#C9003E'},r);
  el('rect',{x:20,y:-9,width:104,height:18,rx:4,fill:'#FF004F'},r);
  el('rect',{x:36,y:-9.5,width:70,height:19,fill:'#FEF7EC'},r);
  el('path',{d:'M36,-9.5 l4,3 -4,3 4,3 -4,3 4,3 -4,3.5 M106,-9.5 l-4,3 4,3 -4,3 4,3 -4,3 4,3.5',fill:'none',stroke:'#FF004F','stroke-width':1.6},r);
  el('rect',{x:44,y:-4,width:54,height:2.2,fill:'#003E55',opacity:.8},r); el('rect',{x:44,y:2,width:40,height:2.2,fill:'#003E55',opacity:.8},r);
  return g;
}
function build(){
  if(lite()){ svg.style.display='none'; return; } svg.style.display='';
  const W=main.clientWidth, H=main.scrollHeight; const key=W+'x'+Math.round(H/40); if(key===lastKey) return; lastKey=key;
  svg.innerHTML=''; pieces=[];
  svg.setAttribute('width',W); svg.setAttribute('height',H); svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const mr=parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingLeft)||80;
  const xs=[mr*.46, W-mr*.46]; const mtop=main.getBoundingClientRect().top+scrollY;
  const secs=IDS.map(id=>document.getElementById(id)).filter(Boolean).map(s=>{const r=s.getBoundingClientRect();return {t:r.top+scrollY-mtop,b:r.bottom+scrollY-mtop};});
  const hero=document.getElementById('hero'); const hb=hero?hero.getBoundingClientRect().bottom+scrollY-mtop:0;
  const P=[]; // trozos [d]
  let side=0, x=xs[0], y=hb-10;
  // arranque: baja desde la vereda de la portada hacia el margen
  P.push(`M${W*.5},${y} C${W*.5},${y+90} ${x+60},${y+60} ${x},${y+170}`); y+=170;
  const run=(y1)=>{ // tramo vertical con ondas suaves, cortado en partes de ~1600px
    while(y1-y>40){ const yy=Math.min(y1,y+1600); let d=`M${x},${y}`; let cy=y; let k=0;
      while(cy<yy-1){ const st=Math.min(420,yy-cy); const a=(k++%2?1:-1)*mr*.16; d+=` C${x+a},${cy+st*.33} ${x+a},${cy+st*.66} ${x},${cy+st}`; cy+=st; }
      P.push(d); y=yy; } };
  secs.forEach((s,i)=>{
    const nx=secs[i+1]; if(!nx){ run(s.b-60); return; }
    const y0=nx.t+30, y1=nx.t+Math.min(200,(nx.b-nx.t)*.3); run(y0);
    const x2=xs[1-side], dir=x2>x?1:-1, mx=(x+x2)/2, ym=(y0+y1)/2;
    let d=`M${x},${y0} C${x},${y0+50} ${mx-dir*W*.18},${ym} ${mx},${ym}`;
    if(i%2===0){ // rulo
      d+=` c${dir*70},0 ${dir*112},-60 ${dir*70},-96 c${-dir*44},-34 ${-dir*100},20 ${-dir*40},70 c${dir*30},28 ${dir*80},26 ${dir*120},26`;
      d+=` C${x2-dir*W*.16},${ym+26} ${x2},${y1-60} ${x2},${y1}`;
    } else d+=` C${mx+dir*W*.18},${ym} ${x2},${y1-50} ${x2},${y1}`;
    P.push(d); side=1-side; x=x2; y=y1; });
  const meas=el('path',{},svg); meas.style.visibility='hidden';
  P.forEach(d=>{ meas.setAttribute('d',d); const L=meas.getTotalLength(); const S=[]; const n=Math.max(12,Math.ceil(L/40));
    for(let i=0;i<=n;i++){const q=meas.getPointAtLength(L*i/n); S.push([q.x,q.y]);}
    const g=JG.crayon(svg,d,'#FF004F',9,{cls:'road tz'}); pieces.push({g,S,f:-1}); });
  meas.remove(); head=crayonHead(svg); update();
}
function update(){
  if(!pieces.length||lite()) return;
  const mtop=main.getBoundingClientRect().top; const Y=-mtop+innerHeight*.62;
  let hx=null,hy=null;
  for(const p of pieces){ const S=p.S; let i=0; while(i<S.length&&S[i][1]<=Y)i++;
    let f; if(i>=S.length) f=1; else if(i===0) f=0; else { const a=S[i-1],b=S[i]; const t=(Y-a[1])/Math.max(1e-3,b[1]-a[1]); f=(i-1+Math.max(0,Math.min(1,t)))/(S.length-1); }
    if(f!==p.f){ p.f=f; const m=p.g.querySelector('.cy-p'); if(m) m.style.strokeDashoffset=1-f; }
    if(f>0&&f<1){ const k=f*(S.length-1), j=Math.min(S.length-2,Math.floor(k)), t=k-j; hx=S[j][0]+(S[j+1][0]-S[j][0])*t; hy=S[j][1]+(S[j+1][1]-S[j][1])*t; }
    else if(f>=1){ const e=S[S.length-1]; hx=e[0]; hy=e[1]; } }
  if(head){ if(hx==null){head.style.opacity=0;} else { head.style.opacity=1; head.setAttribute('transform',`translate(${hx.toFixed(1)},${hy.toFixed(1)})`); head.firstChild.setAttribute('transform',`rotate(${hx<main.clientWidth/2?-125:-55})`); } }
}
let t=null; const later=()=>{clearTimeout(t);t=setTimeout(build,350);};
addEventListener('scroll',()=>requestAnimationFrame(update),{passive:true});
addEventListener('resize',later); addEventListener('load',later);
if(document.fonts) document.fonts.ready.then(later);
new ResizeObserver(later).observe(main);
later();
})();
