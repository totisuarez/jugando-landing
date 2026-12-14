/* jugando · crayón, calle y juegos en acción (v31: en el camino un crayón barre y va revelando cada juego) */
(function(){
const NS='http://www.w3.org/2000/svg';
const COL={F:'#FFC721',E:'#FF3D00',I:'#00C4FF',S:'#6E44FF',R:'#FF004F',P:'#003E55'};
const TN={F:'Físico',E:'Exploración',I:'Ingenio',S:'Sensorial'};
const ICO={F:'fisico',E:'exploracion',I:'ingenio',S:'sensorial'};
const AR={'01':1100/392,'02':1100/744,'03':1100/700,'04':1100/300,'05':1100/435,'06':1100/380,'07':1100/869,'08':1100/388,'10':1100/614,'12':1100/424,'13':1100/251,'14':1100/548,'15':1100/469,'18':1100/344,'11':900/140,'16':900/192,'17':629/658,'20':789/643};
const el=(tag,at={},par)=>{const n=document.createElementNS(NS,tag);for(const k in at)n.setAttribute(k,at[k]);if(par)par.appendChild(n);return n;};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const J=(a)=>(rnd()-.5)*a;

/* trazo de crayón REAL: los trazos escaneados (img/cy/l_*.png) se estiran a lo largo del recorrido
   y se revelan con una máscara que se "pinta" (pathLength=1 + dashoffset) */
const CK={'#FF004F':'rosa','#FFC721':'amarillo','#FF3D00':'naranja','#00C4FF':'celeste','#6E44FF':'violeta','#003E55':'petroleo'};
const TEX={}; const texLoad=k=>TEX[k]||(TEX[k]=new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src='img/cy/l_'+k+'.png';}));
let hid=null, mid=0;
function measure(d){ if(!hid){hid=document.createElementNS(NS,'svg');hid.setAttribute('aria-hidden','true');hid.style.cssText='position:absolute;width:0;height:0;overflow:hidden';document.body.appendChild(hid);}
  const p=el('path',{d},hid); const L=p.getTotalLength(); return {p,L};}
function ribbon(d,key,w,cb){
  texLoad(key).then(img=>{ if(!img)return; const {p,L}=measure(d); const step=Math.max(1.5,w*.12);
    const n=Math.max(2,Math.ceil(L/step)); const pts=[]; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(let i=0;i<=n;i++){const q=p.getPointAtLength(L*i/n); pts.push(q); x0=Math.min(x0,q.x);y0=Math.min(y0,q.y);x1=Math.max(x1,q.x);y1=Math.max(y1,q.y);}
    p.remove(); const hh=w*1.75, pad=hh; x0-=pad;y0-=pad;x1+=pad;y1+=pad; const bw=x1-x0,bh=y1-y0;
    const k=Math.min(1.6,4096/bw,4096/bh,Math.sqrt(9e6/(bw*bh)));
    const cv=document.createElement('canvas'); cv.width=Math.ceil(bw*k); cv.height=Math.ceil(bh*k); const c=cv.getContext('2d');
    c.scale(k,k); c.translate(-x0,-y0);
    const U=img.width, H=img.height, s=hh/H; const seg=L/n, du=seg/s; const tail=Math.min(U*.18,L/s*.3);
    const total=L/s; const A=U*.2, B=U*.9-tail, span=B-A;
    for(let i=0;i<n;i++){ const a=pts[i], b=pts[i+1]; const ang=Math.atan2(b.y-a.y,b.x-a.x); const tu=i*du; let u, back=false, sw=du;
      if(total<=U){ u=tu/total*U*.999; sw=du*U/total; }
      else if(total-tu<tail) u=U-(total-tu);
      else if(tu<B) u=tu;
      else { const t=(tu-B)%(2*span); if(t<span){ back=true; u=B-t-du; } else u=A+(t-span); }
      u=Math.max(0,Math.min(U-sw-.5,u)); if(sw<=0)continue;
      c.save(); c.translate(a.x,a.y); c.rotate(ang); if(back){c.translate(seg+.9,0);c.scale(-1,1);} c.drawImage(img,u,0,sw,H,0,-hh/2,seg+.9,hh); c.restore(); }
    cv.toBlob(bl=>cb(URL.createObjectURL(bl),x0,y0,bw,bh),'image/png');
  });
}
function crayon(par,d,color,w,o={}){
  const parts=d.trim().split(/(?=M)/); if(parts.length>1){const g=el('g',{class:'cy'+(o.cls?' '+o.cls:'')},par); parts.forEach(pp=>crayon(g,pp,color,w,Object.assign({},o,{cls:null}))); if(o.delay!=null)g.style.setProperty('--d',o.delay+'s'); return g;}
  const key=CK[(color||'').toUpperCase()]||'rosa';
  const g=el('g',{class:'cy'+(o.cls?' '+o.cls:'')},par); const id='cym'+(++mid);
  const m=el('mask',{id,maskUnits:'userSpaceOnUse',x:-1e5,y:-1e5,width:2e5,height:2e5},g);
  el('path',{d,fill:'none',stroke:'#fff','stroke-width':w*(o.reveal||2.3),'stroke-linecap':'round','stroke-linejoin':'round',pathLength:1,class:'cy-p'},m);
  ribbon(d,key,w*(o.scale||1.15),(url,x,y,bw,bh)=>{el('image',{href:url,x,y,width:bw,height:bh,mask:`url(#${id})`,preserveAspectRatio:'none'},g);});
  if(o.delay!=null)g.style.setProperty('--d',o.delay+'s');
  return g;
}
/* relleno de crayón: zigzag que cubre un rectángulo */
function scribble(x,y,w,h,step){
  let d=`M${x+J(4)},${y+h+J(6)}`;let up=true;
  for(let cx=x;cx<=x+w+step;cx+=step){d+=` L${cx+J(step*.3)},${(up?y:y+h)+J(step*.4)}`;up=!up;}
  return d;
}
function wig(x0,x1,y,amp,n){let d=`M${x0},${y}`;const st=(x1-x0)/n;for(let i=1;i<=n;i++){const x=x0+i*st;d+=` Q${x-st/2},${y+(i%2?amp:-amp)+J(amp*.6)} ${x},${y+J(amp*.4)}`;}return d;}

/* anotaciones de acción, como un dibujo de chico sobre el render */
function action(par,act,b,c){
  const {x,y,w,h}=b, cx=x+w/2, cy=y+h/2, g=el('g',{class:'act'},par); let k=0; const nxt=()=>.15+(k++)*.18;
  const arrow=(px,py,ang,s)=>{const a1=ang+2.5,a2=ang-2.5;return `M${px+Math.cos(a1)*s},${py+Math.sin(a1)*s} L${px},${py} L${px+Math.cos(a2)*s},${py+Math.sin(a2)*s}`;};
  if(act==='spin'){const rx=w*.5+40, ry=h*.5+50;
    const arc=(a0,a1)=>{const p0=[cx+Math.cos(a0)*rx,cy+Math.sin(a0)*ry],p1=[cx+Math.cos(a1)*rx,cy+Math.sin(a1)*ry];return [`M${p0[0]},${p0[1]} A${rx},${ry} 0 0 1 ${p1[0]},${p1[1]}`,p1,a1];};
    const [d1,p1,a1]=arc(-2.7,-1.0), [d2,p2,a2]=arc(.45,2.1);
    crayon(g,d1,c,14,{delay:nxt()}); crayon(g,arrow(p1[0],p1[1],a1+Math.PI*.5+Math.PI,34),c,14,{delay:nxt()});
    crayon(g,d2,c,14,{delay:nxt()}); crayon(g,arrow(p2[0],p2[1],a2+Math.PI*.5+Math.PI,34),c,14,{delay:nxt()});
  } else if(act==='hop'){
    for(let i=0;i<2;i++){const x0=x+w*(.12+i*.4), x1=x0+w*.38;crayon(g,`M${x0},${y-6} Q${(x0+x1)/2},${y-h*.55-70-i*30} ${x1},${y-6}`,c,13,{delay:nxt()});}
    for(let i=0;i<3;i++)crayon(g,`M${x+w*.9+i*6},${y-40-i*34} l${50},${-12}`,c,12,{delay:nxt()});
  } else if(act==='wave'){
    const ox=x+w+20, oy=y+h*.35;
    for(let i=0;i<3;i++){const r=40+i*38;crayon(g,`M${ox+r*.2},${oy-r} Q${ox+r*1.15},${oy} ${ox+r*.2},${oy+r}`,c,13,{delay:nxt()});}
  } else if(act==='shine'){
    for(let i=0;i<7;i++){const a=-Math.PI+(i+.5)*Math.PI/7, r0=h*.62+10, r1=r0+50;crayon(g,`M${cx+Math.cos(a)*(r0+w*.15)},${cy+Math.sin(a)*r0} L${cx+Math.cos(a)*(r1+w*.15)},${cy+Math.sin(a)*r1}`,c,13,{delay:.1+i*.08});}
  } else if(act==='slide'){
    const yy=y-46; crayon(g,wig(x+10,x+w-30,yy,22,5),c,13,{delay:nxt()}); crayon(g,arrow(x+w-30,yy,0,34),c,13,{delay:nxt()});
    const dot=el('circle',{cx:x+10,cy:yy,r:15,fill:COL.R,class:'act-dot'},g); dot.style.setProperty('--dx',(w-40)+'px');
  } else if(act==='xo'){
    const ox=x+w+30, oy=y+10;
    crayon(g,`M${ox},${oy} l70,70 M${ox+70},${oy} l-70,70`,c,14,{delay:nxt()});
    crayon(g,`M${ox+150},${oy+35} a36,36 0 1 1 0,0.1`,COL.R,14,{delay:nxt()});
  }
  return g;
}

/* calle en alzado: fachadas en línea fina petróleo */
function facade(par,x,w,h,G,kind){
  const g=el('g',{class:'fac'},par), top=G-h;
  const L=(d,o={})=>el('path',Object.assign({d,fill:'none',stroke:COL.P,'stroke-width':2.4,'stroke-linejoin':'round'},o),g);
  if(kind==='reja'){
    L(`M${x},${G-80} H${x+w} V${G} M${x},${G-80} V${G}`); L(`M${x},${G-300} H${x+w}`);
    for(let bx=x+14;bx<x+w;bx+=26)L(`M${bx},${G-300} V${G-80}`,{'stroke-width':1.6});
    L(`M${x-30},${G-560} H${x+w+30} V${G-300} M${x-30},${G-560} V${G-300}`,{opacity:.35});
    return;
  }
  el('rect',{x,y:top,width:w,height:h,fill:'#F6EBDA',stroke:COL.P,'stroke-width':2.4},g);
  L(`M${x-12},${top} H${x+w+12}`,{'stroke-width':4});
  const floors=Math.max(0,Math.floor((h-400)/150))+1;
  for(let f=0;f<floors;f++){const wy=top+40+f*150;
    for(let wx=x+50;wx+70<x+w-30;wx+=130){el('rect',{x:wx,y:wy,width:70,height:96,fill:'#FEF7EC',stroke:COL.P,'stroke-width':2},g);L(`M${wx-10},${wy+110} H${wx+80}`,{'stroke-width':2});}}
  if(kind==='casa'||kind==='escuela'){
    const dx=x+w/2-45; el('rect',{x:dx,y:G-190,width:90,height:190,fill:'#FEF7EC',stroke:COL.P,'stroke-width':2.4},g);
    el('circle',{cx:dx+72,cy:G-95,r:5,fill:COL.P},g);
  }
  if(kind==='persiana'){const px=x+w*.55;el('rect',{x:px,y:G-230,width:Math.min(220,w*.35),height:230,fill:'#FEF7EC',stroke:COL.P,'stroke-width':2},g);for(let yy=G-220;yy<G;yy+=16)L(`M${px},${yy} h${Math.min(220,w*.35)}`,{'stroke-width':1.2,opacity:.6});}
}
function tree(par,x,G){const g=el('g',{class:'tree'},par);el('path',{d:`M${x-5},${G} C${x-3},${G-120} ${x-6},${G-200} ${x},${G-300} M${x+5},${G} C${x+4},${G-120} ${x+7},${G-200} ${x+2},${G-298} M${x},${G-190} q-20,-30 -46,-62 M${x+2},${G-220} q18,-24 40,-52`,fill:'none',stroke:COL.P,'stroke-width':3},g);{const cx=x,cy=G-380,n=10,R=104;let d='';for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI*2+(i%2?.05:0),r=R*(i%3?1:.93),px=cx+Math.cos(a)*r*1.05,py=cy+Math.sin(a)*r;if(!i)d+=`M${px.toFixed(1)},${py.toFixed(1)}`;else d+=` A${(R*.36).toFixed(1)},${(R*.34).toFixed(1)} 0 0 1 ${px.toFixed(1)},${py.toFixed(1)}`;}el('path',{d,fill:'none',stroke:COL.P,'stroke-width':2.6,'stroke-linejoin':'round'},g);el('path',{d:`M${x-30},${G-330} q16,26 30,4 M${x+22},${G-410} q14,20 30,0 M${x-60},${G-420} q12,18 26,4`,fill:'none',stroke:COL.P,'stroke-width':2,'stroke-linecap':'round'},g);}el('rect',{x:x-50,y:G,width:100,height:14,fill:'none',stroke:COL.P,'stroke-width':2},g);}

/* arma una calle: tramos con juegos, devuelve update(tipX) */
function street(svg,cfg){
  seed=cfg.seed||11; const G=860, H=1000; const gap=cfg.gap||170, tgap=cfg.tgap||260;
  const back=el('g',{},svg), sweepL=el('g',{class:'sweeps'},svg), front=el('g',{},svg), acts=el('g',{},svg), labels=el('g',{},svg), top=el('g',{},svg);
  let x=cfg.start||60; const items=[], tramos=[];
  if(cfg.casa){facade(back,x,420,470,G,'casa');el('text',{x:x+210,y:G-500,'text-anchor':'middle',class:'st-big'},labels).textContent='casa';x+=420+tgap*.6;}
  cfg.tramos.forEach((t,ti)=>{const x0=x;
    t.j.forEach((j,i)=>{const w=j.h*AR[j.id]; const jx=x; x+=w+gap; items.push(Object.assign({x:jx,w},j));});
    x+=tgap-gap; tramos.push({name:t.name,x0,x1:x,kind:t.kind});
  });
  let x1=x;
  if(cfg.escuela){facade(back,x,620,640,G,'escuela');el('text',{x:x+310,y:G-670,'text-anchor':'middle',class:'st-big'},labels).textContent='escuela';x+=700;}
  const W=x+(cfg.end||60);
  // fondos por tramo
  tramos.forEach((t,i)=>{
    if(cfg.tramoLabels){el('text',{x:t.x0-10,y:G+118,class:'st-tramo'},top).textContent=t.name.toLowerCase();}
    if(t.kind==='reja'){facade(back,t.x0-40,t.x1-t.x0-60,0,G,'reja');return;}
    if(t.kind==='ochava'){const mid=t.x0+(t.x1-t.x0)*.18; facade(back,t.x0-40,mid-t.x0-40,600,G);
      const cz=el('g',{},back); for(let k=0;k<6;k++)el('rect',{x:mid+20+k*42,y:G+30,width:22,height:70,fill:'#003E55',opacity:.12},cz);
      facade(back,mid+300,t.x1-mid-360,560,G,'persiana'); return;}
    let bx=t.x0-40; while(bx<t.x1-80){const bw=Math.min(t.x1-bx-40,380+Math.floor(rnd()*280)); if(bw<160)break; facade(back,bx,bw,470+Math.floor(rnd()*170),G,rnd()>.6?'persiana':''); bx+=bw;}
    if(t.kind==='arboles'){items.filter(j=>j.x>=t.x0&&j.x<t.x1).forEach((j,k)=>{if(k%2===0)tree(back,j.x-gap/2,G);});}
  });
  // vereda y cordón
  el('path',{d:`M0,${G} H${W}`,stroke:COL.P,'stroke-width':3,fill:'none'},back);
  el('path',{d:`M0,${G+44} H${W}`,stroke:COL.P,'stroke-width':2,fill:'none',opacity:.5},back);
  // juegos
  items.forEach((j,i)=>{const lift=j.lift||0; const y=G-lift-j.h;
    const g=el('g',{class:'jg act-'+j.act},front);
    if(lift){el('path',{d:`M${j.x+j.w*.2},${y+j.h} V${G} M${j.x+j.w*.8},${y+j.h} V${G}`,stroke:COL.P,'stroke-width':1.2,'stroke-dasharray':'4 8',opacity:.0},g);}
    const im=el('image',{href:`img/jf37_${j.id}.webp`,x:j.x,y,width:j.w,height:j.h,class:'jg-img'},g);
    if(cfg.sweep){ g.classList.add('swp'); const cid='swc'+(++mid); const cp=el('clipPath',{id:cid,clipPathUnits:'userSpaceOnUse'},svg);
      j.cr=el('rect',{x:j.x-30,y:y-60,width:0,height:j.h+120},cp); im.setAttribute('clip-path',`url(#${cid})`);
      const st=Math.max(34,Math.min(60,j.w/9)); j.sw=crayon(sweepL,scribble(j.x-14,y-10,j.w+28,j.h+20,st),COL[j.t],Math.max(26,st*.62),{cls:'sweep',reveal:2.4});
      j.swP=[...j.sw.querySelectorAll('.cy-p')]; j.q=-1; }
    j.g=g; j.b={x:j.x,y,w:j.w,h:j.h};
    j.a=action(acts,j.act,j.b,COL[j.t]);
    if(cfg.names){const lg=el('g',{class:'jg-lab'},labels); const ly=y-(j.act==='hop'?250:190); const bg=el('rect',{x:j.x-14,y:ly-100,height:118,width:Math.max(260,j.n.length*24+110),fill:'#FEF7EC'},lg);
      el('image',{href:`img/pin_${ICO[j.t]}.png`,x:j.x,y:ly-92,height:80,width:60},lg);
      const t1=el('text',{x:j.x+70,y:ly-40,class:'st-name'},lg);t1.textContent=j.n;
      const t2=el('text',{x:j.x+72,y:ly-8,class:'st-tipo',fill:j.t==='F'?'#003E55':COL[j.t]},lg);t2.textContent=TN[j.t].toUpperCase()+' · '+j.ctx;
      j.lab=lg;}
  });
  // camino de crayón
  const pathD=wig(0,W,G+22,9,Math.round(W/120));
  const road=crayon(top,pathD,COL.R,22,{cls:'road'}); const roadPaths=[...road.querySelectorAll('path')]; if(cfg.sweep) road.style.display='none';
  let branch=null;
  if(cfg.branch){const bx=cfg.branch.after!=null?items[cfg.branch.after].x+items[cfg.branch.after].w+gap*.5:W*.5;
    const d=`M${bx},${G+22} C${bx+40},${G-200} ${bx+60},${420} ${bx+140},${300}`;
    branch={x:bx,g:crayon(top,d,COL.R,18,{cls:'branch'})};
    const bub=el('g',{class:'bub'},top); bub.style.transformOrigin=`${bx+290}px 300px`; el('ellipse',{cx:bx+290,cy:300,rx:160,ry:118,fill:'#FEF7EC'},bub);
    crayon(bub,`M${bx+140},${300} m-10,0 a150,110 0 1 1 300,0 a150,110 0 1 1 -300,0`,COL.R,16);
    el('text',{x:bx+290,y:276,'text-anchor':'middle',class:'st-name',fill:COL.R},bub).textContent='la plaza';
    el('text',{x:bx+290,y:312,'text-anchor':'middle',class:'st-tipo',fill:COL.P},bub).textContent='UNA RAMA DEL CAMINO';
    el('text',{x:bx+290,y:340,'text-anchor':'middle',class:'st-tipo',fill:COL.P},bub).textContent='LAS 4 TIPOLOGÍAS JUNTAS';
    branch.bub=bub; items.forEach(j=>{}); }
  // caminante
  let walker=null; if(cfg.walker){walker=el('image',{href:'img/b_gusano.png',width:190,height:105,x:0,y:G-96,class:'walker'},top);}
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  let last=-1, head=null;
  function update(tip){ // tip en unidades de la calle
    tip=Math.max(0,Math.min(W,tip)); const f=tip/W;
    roadPaths.forEach(p=>p.style.strokeDashoffset=1-f);
    let pen=null;
    items.forEach(j=>{let on=tip>j.x+j.w*.25;
      if(cfg.sweep){ const q=Math.max(0,Math.min(1,(tip-j.x+j.w*.04)/(j.w*1.0))); on=q>.55;
        if(q!==j.q){ j.q=q; j.cr.setAttribute('width',q*(j.w+60)); j.swP.forEach(p=>p.style.strokeDashoffset=1-q); j.sw.classList.toggle('done',q>=1);
          if(q>0&&q<1&&j.swP[0]){ const p=j.swP[0], L=p.getTotalLength(); pen=p.getPointAtLength(L*q); } } else if(q>0&&q<1&&j.swP[0]){ const p=j.swP[0]; pen=p.getPointAtLength(p.getTotalLength()*q); } }
      j.g.classList.toggle('on',on); j.a.classList.toggle('on',on); if(j.lab)j.lab.classList.toggle('on',on);});
    if(cfg.sweep&&window.JG_CRAYON){ if(!head){head=window.JG_CRAYON(top,2.6); head.classList.add('sw-pen');}
      if(pen)head.lp=pen; const vis=pen||(head.lp&&tip>0&&tip<W); head.style.opacity=vis?1:0; if(vis){const q=pen||head.lp; head.setAttribute('transform',`translate(${q.x},${q.y}) rotate(-58)`);} }
    if(branch){const on=tip>branch.x+20; branch.g.classList.toggle('on',on); branch.bub.classList.toggle('on',on);}
    if(walker){walker.setAttribute('x',tip-150); walker.style.transform=`translateY(${Math.sin(tip/38)*5}px)`;}
    const n=items.filter(j=>tip>j.x+j.w*.25).length; if(n!==last){last=n; if(cfg.onCount)cfg.onCount(n,items.length);}
    let cur=0; tramos.forEach((t,i)=>{if(tip>t.x0-80)cur=i;}); if(cfg.onTramo)cfg.onTramo(cur,tramos);
  }
  return {W,H,update,items,tramos};
}

/* pinta un bloque de color con crayón (para las tipologías) */
function paintBlock(svg,color,w,h){
  seed=Math.floor(Math.random()*9999)+1;
  const g=crayon(svg,scribble(-40,-40,w+80,h+80,52),color,74,{cls:'fillcy',reveal:2.2,scale:1.25});
  requestAnimationFrame(()=>requestAnimationFrame(()=>g.classList.add('on')));
  return g;
}

window.JG={ribbon,crayon,scribble,wig,action,street,paintBlock,COL,TN};
})();
