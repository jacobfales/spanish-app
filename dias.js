'use strict';
// Calendario de práctica (Jacob 12/1/26). Desde el 22 de diciembre de 2026 cada día tiene 4 checks (Jacob 12/21/26):
// h = Sesión 1 Hablar (tocó el botón), l = Sesión 2 Legal (hizo los 3 pasos de examen.html, o la del carro),
// g = Gramática (terminó la mini lección), Anki (anki_days.json, lo sube la Mac cada 15 min). Antes eran 3 (sin l).
// w, x, c = los 3 pasos de la Sesión 2: palabras, parte del examen, escena. n = habló con un nativo (meta: 2 por semana).
// Gramática va EN ORDEN: 1 → 18 → 1. Un tema por día. Si un día no lo terminas, mañana sigue el mismo.
// Se guarda en este teléfono (localStorage 'dias-log').
(function(){
 const K='dias-log';
 const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return {}}};
 const save=l=>{try{localStorage.setItem(K,JSON.stringify(l))}catch(e){}};
 const TEMAS=[{"k":"se","name":"1. SE","anchor":"se"},{"k":"pro","name":"2. Lo / le","anchor":"pron"},{"k":"gus","name":"3. Gustar","anchor":"gustar"},{"k":"ser","name":"4. Ser / estar","anchor":"serestar"},{"k":"sentir","name":"5. Siento / me siento","anchor":"sentir"},{"k":"pas","name":"6. Pretérito / imperfecto","anchor":"pasado"},{"k":"sub","name":"7. Subjuntivo","anchor":"subj"},{"k":"verbos","name":"8. Verbos que se confunden","anchor":"verbos"},{"k":"vos","name":"9. Tú, usted y vos","anchor":"vos"},{"k":"voseo","name":"10. Voseo","anchor":"voseo"},{"k":"gen","name":"11. Género","anchor":"genero"},{"k":"conc","name":"12. Concordancia","anchor":"concordancia"},{"k":"ace","name":"13. Acentos","anchor":"acentos"},{"k":"falsos","name":"14. Falsos amigos","anchor":"falsos"},{"k":"por","name":"15. Por / para","anchor":"porpara"},{"k":"prep","name":"16. Preposiciones","anchor":"prep"},{"k":"con","name":"17. Conectores","anchor":"conectores"},{"k":"errores","name":"18. Errores comunes","anchor":"errores"}]; // mismo orden que preguntas.js
 const T=()=>TEMAS;
 function topic(){ // el tema de gramática de hoy, en orden
  const l=load(), hoy=key(new Date()), t=T(); if(!t.length)return null;
  if(l[hoy]&&l[hoy].g) return {t:t.find(x=>x.k===l[hoy].g)||t[0],done:true};
  const last=Object.keys(l).filter(d=>d<hoy&&l[d].g).sort().pop();
  const i=last?(t.findIndex(x=>x.k===l[last].g)+1)%t.length:0;
  return {t:t[i],done:false};
 }
 const CUATRO='2026-12-22', NATIVO=2;
 function mark(what,val){const l=load(),d=key(new Date()),x=l[d]=Object.assign(l[d]||{},{[what]:val||1});if(x.w&&x.x&&x.c)x.l=1;save(l);refresh()}
 const today=()=>load()[key(new Date())]||{};
 // Cuántos días ANTES de hoy hizo algo: así el tema de hoy no cambia aunque ya lo termine.
 const cuenta=what=>{const l=load(),hoy=key(new Date());return Object.keys(l).filter(d=>d<hoy&&(l[d][what]||(what==='w'&&l[d].l))).length};
 const semana=()=>{const l=load(),d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);let n=0;for(let i=0;i<7;i++){if((l[key(d)]||{}).n)n++;d.setDate(d.getDate()+1)}return n};
 let refresh=()=>{}, vuelve=()=>{};
 const HOY=new Date().toDateString();
 function finished(k){const tp=topic(); if(tp&&!tp.done&&tp.t.k===k){mark('g',k);return true}return false}
 // Temas ya hechos en esta vuelta (1 → 18). Al empezar otra vuelta, empieza de cero.
 function cycle(){const l=load(),ks=Object.keys(l).filter(d=>l[d].g).sort().map(d=>l[d].g),s=new Set();ks.forEach(k=>{if(k===TEMAS[0].k)s.clear();s.add(k)});return s}
 const MES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
 async function render(box){
  if(!box)return; let A=new Set(), y=new Date().getFullYear(), m=new Date().getMonth();
  const draw=()=>{
   const l=load(), hoy=key(new Date()), tp=topic(), got=k=>{const x=l[k]||{};return {h:!!x.h,l:!!x.l,g:!!x.g,a:A.has(k)}};
   const first=new Date(y,m,1), pad=(first.getDay()+6)%7, days=new Date(y,m+1,0).getDate(); let full=0,h='';
   for(let i=0;i<pad;i++)h+='<span></span>';
   for(let d=1;d<=days;d++){const k=key(new Date(y,m,d)), g=got(k), all=g.h&&g.g&&g.a&&(g.l||k<CUATRO); if(all)full++;
    h+='<span class="d'+(all?' on':'')+(k===hoy?' td':'')+'"><b>'+d+'</b><i class="dots">'+(k<CUATRO?['h','g','a']:['h','l','g','a']).map(x=>'<u class="'+(g[x]?'si':'')+'"></u>').join('')+'</i></span>'}
   const t=got(hoy), row=(ok,txt)=>'<li class="'+(ok?'si':'')+'"><span class="ck" role="img" aria-label="'+(ok?'Hecho':'Falta')+'">✓</span><span>'+txt+'</span></li>';
   const checks=document.getElementById('hoy-checks'); if(checks){checks.innerHTML=row(t.h,'Sesión 1 · Hablar <small>30 min</small>')
    +row(t.l,'<a href="examen.html">Sesión 2 · Legal</a> <small>30 min</small>')
    +row(t.g,'Gramática'+(tp?': <a href="practica.html?t='+tp.t.k+'">'+tp.t.name.replace(/^\d+\.\s*/,'')+'</a> <small>5 min</small>':''))
    +row(t.a,'Anki <small>solo el Catch-up, 50 tarjetas</small>');
    const n=semana(), hecho=!!(l[hoy]&&l[hoy].n), li=document.createElement('li');li.className='nat'+(n>=NATIVO?' si':'');
    li.innerHTML='<span class="ck" role="img" aria-label="'+(n>=NATIVO?'Hecho':'Falta')+'">✓</span><span>Con un nativo <small>'+n+' de '+NATIVO+' esta semana</small></span>';
    const b=document.createElement('button');b.type='button';b.textContent=hecho?'Quitar':'Hoy sí';b.setAttribute('aria-label',hecho?'Quitar: hoy no hablé con un nativo':'Hoy hablé con un nativo');
    b.onclick=()=>{const z=load(),d=z[hoy]=z[hoy]||{};if(d.n)delete d.n;else d.n=1;save(z);refresh();const f=document.querySelector('#hoy-checks .nat button');if(f)f.focus()};li.append(b);checks.append(li)}
   window.onDias&&onDias({h:t.h,l:t.l,g:t.g,a:t.a,tema:tp&&tp.t.k});
   box.innerHTML='<div class="cal-top"><button type="button" class="cal-nav" data-m="-1" aria-label="Mes anterior">‹</button><b>'+MES[m]+' '+y+'</b><button type="button" class="cal-nav" data-m="1" aria-label="Mes siguiente">›</button></div>'
    +'<div class="cal-grid"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>'+h+'</div>'
    +'<p class="cal-sum">Puntos: hablar · legal · gramática · anki. Verde = todo. '+full+(full===1?' día completo':' días completos')+' este mes.</p>';
   box.querySelectorAll('.cal-nav').forEach(b=>b.onclick=()=>{m+=+b.dataset.m;if(m<0){m=11;y--}if(m>11){m=0;y++}draw()});
  };
  const anki=async()=>{try{A=new Set(await (await fetch('anki_days.json',{cache:'no-store'})).json());draw()}catch(e){}};
  refresh=draw; draw(); vuelve=()=>{draw();anki()}; await anki(); // primero la pantalla, luego Anki (con mala señal el botón sirve igual)
 }
 window.DIAS={mark,finished,topic,cycle,render,today,cuenta,refresh:()=>refresh()};
 // Al volver de Claude, el botón ya muestra lo que sigue. Si ya es otro día, la página de Hoy se carga de nuevo.
 document.addEventListener('visibilitychange',()=>{if(document.hidden||!document.getElementById('cal'))return;if(new Date().toDateString()!==HOY)location.reload();else vuelve()});
 render(document.getElementById('cal'));
})();
