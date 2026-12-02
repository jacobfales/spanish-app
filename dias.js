'use strict';
// Calendario de práctica (Jacob 12/1/26). Cada día tiene 3 checks: 🗣️ Hablar, 📘 Gramática, 🃏 Anki.
// Hablar = tocaste un botón para empezar en voz. Gramática = llegaste al FINAL del quiz del tema de hoy.
// Anki = estudiaste un mazo Spanish (anki_days.json, lo sube la Mac cada 15 min).
// Gramática va EN ORDEN: 1 → 15 → 1. Un tema por día. Si un día no lo terminas, mañana sigue el mismo.
// Se guarda en este teléfono (localStorage 'dias-log').
(function(){
 const K='dias-log';
 const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}};
 const save=l=>{try{localStorage.setItem(K,JSON.stringify(l))}catch(e){}};
 const TEMAS=[{"k":"se","name":"1. SE","anchor":"se"}, {"k":"ser","name":"2. Ser / estar","anchor":"serestar"}, {"k":"por","name":"3. Por / para","anchor":"porpara"}, {"k":"pas","name":"4. Pretérito / imperfecto","anchor":"pasado"}, {"k":"sub","name":"5. Subjuntivo","anchor":"subj"}, {"k":"pro","name":"6. Lo / le","anchor":"pron"}, {"k":"gus","name":"7. Gustar","anchor":"gustar"}, {"k":"gen","name":"8. Género","anchor":"genero"}, {"k":"ace","name":"9. Acentos","anchor":"acentos"}, {"k":"vos","name":"10. Tú, usted y vos","anchor":"vos"}, {"k":"con","name":"11. Conectores","anchor":"conectores"}, {"k":"prep","name":"12. Preposiciones","anchor":"prep"}, {"k":"verbos","name":"13. Verbos que se confunden","anchor":"verbos"}, {"k":"falsos","name":"14. Falsos amigos","anchor":"falsos"}, {"k":"errores","name":"15. Errores comunes","anchor":"errores"},{"k":"conc","name":"16. Concordancia","anchor":"concordancia"},{"k":"voseo","name":"17. Voseo","anchor":"voseo"}]; // mismo orden que preguntas.js
 const T=()=>TEMAS;
 function topic(){ // el tema de gramática de hoy, en orden
  const l=load(), hoy=key(new Date()), t=T(); if(!t.length)return null;
  if(l[hoy]&&l[hoy].g) return {t:t.find(x=>x.k===l[hoy].g)||t[0],done:true};
  const last=Object.keys(l).filter(d=>d<hoy&&l[d].g).sort().pop();
  const i=last?(t.findIndex(x=>x.k===l[last].g)+1)%t.length:0;
  return {t:t[i],done:false};
 }
 function mark(what,val){const l=load(),d=key(new Date());l[d]=Object.assign(l[d]||{},{[what]:val||1});save(l)}
 function finished(k){const tp=topic(); if(tp&&!tp.done&&tp.t.k===k){mark('g',k);return true}return false}
 const MES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
 async function render(box){
  if(!box)return; let anki=[];
  try{anki=await (await fetch('anki_days.json',{cache:'no-store'})).json()}catch(e){}
  const A=new Set(anki), l=load(), hoy=key(new Date()), tp=topic(); let y=new Date().getFullYear(), m=new Date().getMonth();
  const got=k=>({h:!!(l[k]&&l[k].h),g:!!(l[k]&&l[k].g),a:A.has(k)});
  const draw=()=>{
   const first=new Date(y,m,1), pad=(first.getDay()+6)%7, days=new Date(y,m+1,0).getDate(); let full=0,h='';
   for(let i=0;i<pad;i++)h+='<span></span>';
   for(let d=1;d<=days;d++){const k=key(new Date(y,m,d)), g=got(k), all=g.h&&g.g&&g.a; if(all)full++;
    h+='<span class="d'+(all?' on':'')+(k===hoy?' td':'')+'"><b>'+d+'</b><i class="dots">'+['h','g','a'].map(x=>'<u class="'+(g[x]?'si':'')+'"></u>').join('')+'</i></span>'}
   const t=got(hoy), row=(ok,txt)=>'<li class="'+(ok?'si':'')+'">'+(ok?'✅':'⬜')+' '+txt+'</li>';
   box.innerHTML='<b class="cal-h">Hoy</b><ul class="cal-hoy">'
    +row(t.h,'🗣️ Hablar')
    +row(t.g,'📘 Gramática'+(tp?': <a href="practica.html?t='+tp.t.k+'">'+tp.t.name.replace(/^\d+\.\s*/,'')+'</a> <small>(hasta el final)</small>':''))
    +row(t.a,'🃏 Anki')+'</ul>'
    +'<div class="cal-top"><button type="button" class="cal-nav" data-m="-1" aria-label="Mes anterior">‹</button><b>'+MES[m]+' '+y+'</b><button type="button" class="cal-nav" data-m="1" aria-label="Mes siguiente">›</button></div>'
    +'<div class="cal-grid"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>'+h+'</div>'
    +'<p class="cal-sum">Puntos: hablar · gramática · anki. Verde = los 3. '+full+(full===1?' día completo':' días completos')+' este mes.</p>';
   box.querySelectorAll('.cal-nav').forEach(b=>b.onclick=()=>{m+=+b.dataset.m;if(m<0){m=11;y--}if(m>11){m=0;y++}draw()});
  };
  draw();
 }
 window.DIAS={mark,finished,topic,render};
 render(document.getElementById('cal'));
})();
