'use strict';
// Calendario de práctica (Jacob 12/1/26): un día cuenta si contestas una pregunta o empiezas una sesión en voz.
// Se guarda en este teléfono (localStorage 'dias-practica'). 12/1 ya contado: ese día practicó SE.
(function(){
 const K='dias-practica', SEED=['2026-12-01'];
 const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const load=()=>{let a=[];try{a=JSON.parse(localStorage.getItem(K))||[]}catch(e){}return new Set(SEED.concat(a))};
 function mark(){try{const s=load();s.add(key(new Date()));localStorage.setItem(K,JSON.stringify([...s].sort()))}catch(e){}}
 function streak(s){let n=0;const d=new Date();if(!s.has(key(d)))d.setDate(d.getDate()-1);while(s.has(key(d))){n++;d.setDate(d.getDate()-1)}return n}
 const MES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
 function render(box){
  if(!box)return; const s=load(), hoy=key(new Date()); let y=new Date().getFullYear(), m=new Date().getMonth();
  const draw=()=>{
   const first=new Date(y,m,1), pad=(first.getDay()+6)%7, days=new Date(y,m+1,0).getDate(); let n=0, h='';
   for(let i=0;i<pad;i++)h+='<span></span>';
   for(let d=1;d<=days;d++){const k=key(new Date(y,m,d)), on=s.has(k); if(on)n++;
    h+='<span class="d'+(on?' on':'')+(k===hoy?' hoy':'')+'">'+d+'</span>'}
   const r=streak(s);
   box.innerHTML='<div class="cal-top"><button type="button" class="cal-nav" data-m="-1" aria-label="Mes anterior">‹</button><b>'+MES[m]+' '+y+'</b><button type="button" class="cal-nav" data-m="1" aria-label="Mes siguiente">›</button></div>'
    +'<div class="cal-grid"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>'+h+'</div>'
    +'<p class="cal-sum">'+(r?'🔥 '+r+(r===1?' día seguido · ':' días seguidos · '):'')+n+(n===1?' día':' días')+' de práctica este mes</p>';
   box.querySelectorAll('.cal-nav').forEach(b=>b.onclick=()=>{m+=+b.dataset.m;if(m<0){m=11;y--}if(m>11){m=0;y++}draw()});
  };
  draw();
 }
 window.DIAS={mark,render};
 render(document.getElementById('cal'));
})();
