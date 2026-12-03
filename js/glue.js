/* jugando · armado de la calle del hero y del camino */
(function(){
const $=s=>document.querySelector(s);
const JGv=window.JG;
window.JG_HERO=JGv.street($('#heroStreet'),{seed:5,start:30,gap:110,tgap:150,walker:true,tramos:[
  {name:'pared',kind:'pared',j:[{id:'18',t:'E',h:180,lift:220,act:'slide'},{id:'10',t:'S',h:204,lift:170,act:'wave'}]},
  {name:'reja',kind:'reja',j:[{id:'06',t:'E',h:252,act:'spin'}]},
  {name:'vereda',kind:'arboles',j:[{id:'17',t:'E',h:300,act:'spin'},{id:'08',t:'F',h:156,act:'hop'},{id:'20',t:'S',h:360,act:'shine'}]}]});
$('#heroStreet').setAttribute('preserveAspectRatio','xMidYMax meet');
const SAY={spin:'¡A girar!',hop:'¡Saltá!',wave:'¡Escuchá!',shine:'¡Mirá!',slide:'¡Deslizá la bolita!',xo:'¡Tres en línea!'};
const tr=$('#camTramos'); let tramoEls=[];
window.JG_CAM=JGv.street($('#camSvg'),{seed:21,start:40,gap:200,tgap:420,casa:true,escuela:true,walker:true,names:true,tramoLabels:false,branch:{after:6},tramos:[
  {name:'Pared',kind:'pared',j:[{id:'18',t:'E',h:180,lift:220,act:'slide',n:'Por acá pasa',ctx:'pared'},{id:'10',t:'S',h:204,lift:170,act:'wave',n:'Toca toca',ctx:'pared'},{id:'03',t:'F',h:396,act:'hop',n:'A ver si llego',ctx:'pared'},{id:'16',t:'E',h:190,lift:120,act:'spin',n:'Dale color',ctx:'pared'}]},
  {name:'Reja',kind:'reja',j:[{id:'06',t:'E',h:264,act:'spin',n:'Gira gira',ctx:'reja'},{id:'05',t:'E',h:300,act:'spin',n:'Dalo vuelta',ctx:'reja'}]},
  {name:'Ochava',kind:'ochava',j:[{id:'04',t:'S',h:180,lift:120,act:'wave',n:'¿Me escuchás?',ctx:'ochava'},{id:'15',t:'F',h:264,act:'hop',n:'Trepa trepa',ctx:'ochava'}]},
  {name:'Piso',kind:'arboles',j:[{id:'08',t:'F',h:168,act:'hop',n:'Paso a paso',ctx:'piso'},{id:'17',t:'E',h:312,act:'spin',n:'Vuelta y vuelta',ctx:'piso'},{id:'01',t:'E',h:250,act:'slide',n:'Va y viene',ctx:'piso'},{id:'13',t:'F',h:180,act:'hop',n:'Arriba y abajo',ctx:'piso'},{id:'14',t:'F',h:210,act:'hop',n:'Paso a nivel',ctx:'piso'},{id:'12',t:'E',h:360,act:'slide',n:'Banco loco',ctx:'piso'},{id:'11',t:'F',h:160,act:'hop',n:'Seguí que llegás',ctx:'piso'},{id:'20',t:'S',h:396,act:'shine',n:'¿Qué ves?',ctx:'piso'},{id:'07',t:'I',h:336,act:'xo',n:'Ta te tú',ctx:'piso'},{id:'02',t:'I',h:360,lift:40,act:'spin',n:'¿Dónde está?',ctx:'pared'}]}],
  onCount:(n,t)=>{const N=$('#camN'); if(N)N.textContent=n; const T=$('#camT'); if(T)T.textContent=t; const d=$('#camDice'); if(d&&n>0){const j=window.JG_CAM?window.JG_CAM.items[n-1]:null; d.textContent=j?SAY[j.act]:'¡Vamos!'; d.classList.add('pop'); setTimeout(()=>d.classList.remove('pop'),280);}},
  onTramo:(i,ts)=>{ if(!tramoEls.length){tr.innerHTML=ts.map(t=>`<span>${t.name}</span>`).join('');tramoEls=[...tr.children];} tramoEls.forEach((e,k)=>e.classList.toggle('on',k===i)); }
});
window.JG_CAM.update(0);
/* tipologías pintadas */
let tsvg=null;
window.JG_TIPO=(idx,color)=>{const st=$('#tStage'); if(!tsvg){tsvg=document.createElementNS('http://www.w3.org/2000/svg','svg');tsvg.setAttribute('class','t-paint');tsvg.setAttribute('aria-hidden','true');st.prepend(tsvg);}
  const r=st.getBoundingClientRect(); tsvg.setAttribute('viewBox',`0 0 ${Math.round(r.width)} ${Math.round(r.height)}`); tsvg.setAttribute('preserveAspectRatio','none');
  JGv.paintBlock(tsvg,color,r.width,r.height); while(tsvg.children.length>2)tsvg.firstChild.remove(); const keep=tsvg.lastChild; setTimeout(()=>{[...tsvg.children].forEach(c=>{if(c!==keep&&tsvg.lastChild===keep)c.remove();});},1500);};
})();
