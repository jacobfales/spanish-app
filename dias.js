'use strict';
// Calendario de práctica (Jacob 12/1/26). Cada día tiene 3 checks: 🗣️ Hablar, 📘 Gramática, 🃏 Anki.
// Hablar = tocaste un botón para empezar en voz. Gramática = terminaste la mini lección de hoy (practica.html).
// Anki = estudiaste un mazo Spanish (anki_days.json, lo sube la Mac cada 15 min).
// Gramática va EN ORDEN: 1 → 17 → 1. Un tema por día. Si un día no lo terminas, mañana sigue el mismo.
// Se guarda en este teléfono (localStorage 'dias-log').
(function(){
 const K='dias-log';
 const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}};
 const save=l=>{try{localStorage.setItem(K,JSON.stringify(l))}catch(e){}};
 const TEMAS=[{"k":"se","name":"1. SE","anchor":"se"},{"k":"pro","name":"2. Lo / le","anchor":"pron"},{"k":"gus","name":"3. Gustar","anchor":"gustar"},{"k":"ser","name":"4. Ser / estar","anchor":"serestar"},{"k":"pas","name":"5. Pretérito / imperfecto","anchor":"pasado"},{"k":"sub","name":"6. Subjuntivo","anchor":"subj"},{"k":"verbos","name":"7. Verbos que se confunden","anchor":"verbos"},{"k":"vos","name":"8. Tú, usted y vos","anchor":"vos"},{"k":"voseo","name":"9. Voseo","anchor":"voseo"},{"k":"gen","name":"10. Género","anchor":"genero"},{"k":"conc","name":"11. Concordancia","anchor":"concordancia"},{"k":"ace","name":"12. Acentos","anchor":"acentos"},{"k":"falsos","name":"13. Falsos amigos","anchor":"falsos"},{"k":"por","name":"14. Por / para","anchor":"porpara"},{"k":"prep","name":"15. Preposiciones","anchor":"prep"},{"k":"con","name":"16. Conectores","anchor":"conectores"},{"k":"errores","name":"17. Errores comunes","anchor":"errores"}]; // mismo orden que preguntas.js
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
 // Temas ya hechos en esta vuelta (1 → 17). Al empezar otra vuelta, empieza de cero.
 function cycle(){const l=load(),ks=Object.keys(l).filter(d=>l[d].g).sort().map(d=>l[d].g),s=new Set();ks.forEach(k=>{if(k===TEMAS[0].k)s.clear();s.add(k)});return s}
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
   const t=got(hoy), row=(ok,txt)=>'<li class="'+(ok?'si':'')+'"><span class="ck" role="img" aria-label="'+(ok?'Hecho':'Falta')+'">✓</span><span>'+txt+'</span></li>';
   const checks=document.getElementById('hoy-checks'); if(checks)checks.innerHTML=row(t.h,'Hablar')
    +row(t.g,'Gramática'+(tp?': <a href="practica.html?t='+tp.t.k+'">'+tp.t.name.replace(/^\d+\.\s*/,'')+'</a> <small>5 min</small>':''))
    +row(t.a,'Anki');
   box.innerHTML='<div class="cal-top"><button type="button" class="cal-nav" data-m="-1" aria-label="Mes anterior">‹</button><b>'+MES[m]+' '+y+'</b><button type="button" class="cal-nav" data-m="1" aria-label="Mes siguiente">›</button></div>'
    +'<div class="cal-grid"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>'+h+'</div>'
    +'<p class="cal-sum">Puntos: hablar · gramática · anki. Verde = los 3. '+full+(full===1?' día completo':' días completos')+' este mes.</p>';
   box.querySelectorAll('.cal-nav').forEach(b=>b.onclick=()=>{m+=+b.dataset.m;if(m<0){m=11;y--}if(m>11){m=0;y++}draw()});
  };
  draw();
 }
 window.DIAS={mark,finished,topic,cycle,render};
 render(document.getElementById('cal'));
})();
