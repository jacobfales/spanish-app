'use strict';
// Mover mis días (Jacob 12/21/26). El iPhone no cambia el ícono de una app ya puesta en la pantalla de inicio, y cada ícono
// guarda sus propios días. Aquí se copian en la app vieja y se pegan en la nueva. Se SUMAN: nunca borra lo que ya hay.
(function(){
 const box=document.getElementById('mover'); if(!box)return;
 const $=id=>document.getElementById(id), HEAD='SPANISH-DIAS ', OK=/^(dias-log|practica-mem|examen-log|practica-miss-[\w-]+|reglas[\w-]*)$/;
 const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}, obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 const nDays=l=>obj(l)?Object.keys(l).filter(d=>l[d]&&Object.keys(l[d]).length).length:0, dias=n=>n===1?'1 día':n+' días';
 const say=t=>{$('mover-s').textContent=t};
 function pack(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),v=OK.test(k)?get(k):null;if(v)o[k]=v}return HEAD+JSON.stringify(o)}
 function join(k,a,b){ // a = lo de aquí, b = lo que llega
  if(Array.isArray(b)){const v=new Set();return [...(Array.isArray(a)?a:[]),...b].filter(x=>{const k=JSON.stringify(x);return !v.has(k)&&v.add(k)})}
  if(!obj(b))return a; const r=Object.assign({},obj(a)?a:{});
  for(const x of Object.keys(b)){if(!obj(b[x]))continue;
   if(k==='dias-log'){if(/^\d{4}-\d\d-\d\d$/.test(x)){const d=r[x]=Object.assign({},b[x],r[x]);if(d.w&&d.x&&d.c)d.l=1}}
   else if(!r[x]||(b[x].n||0)>(r[x].n||0))r[x]=b[x]}
  return r}
 function unpack(t){
  const i=String(t).indexOf(HEAD); if(i<0)throw 0; const o=JSON.parse(String(t).slice(i+HEAD.length).trim()); if(!obj(o))throw 0;
  for(const k of Object.keys(o))if(OK.test(k)){const v=join(k,get(k),o[k]);if(v)localStorage.setItem(k,JSON.stringify(v))}
  return [nDays(o['dias-log']),nDays(get('dias-log'))]}
 function done(t){
  try{const [n,all]=unpack(t);$('mover-t').hidden=true;say('Listo. Llegaron '+dias(n)+'. Ahora tienes '+dias(all)+' aquí.');window.DIAS&&DIAS.render(document.getElementById('cal'))}
  catch(e){say('Eso no son tus días. Primero toca «Copiar» en la app vieja.')}}
 $('mover-c').onclick=async()=>{
  const n=nDays(get('dias-log')),t=pack(); let ok=false;
  try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=$('mover-t');a.hidden=false;a.value=t;a.focus();a.select();a.setSelectionRange(0,t.length);try{ok=document.execCommand('copy')}catch(e){}if(ok){a.hidden=true;a.value=''}}
  say(ok?'Copiado: '+dias(n)+'. Ahora abre la app nueva y toca «Pegar».':'Mantén pulsado el texto y elige Copiar.')};
 $('mover-p').onclick=async()=>{
  let t=null; try{t=await navigator.clipboard.readText()}catch(e){}
  if(t){done(t);return} const a=$('mover-t');a.hidden=false;a.value='';a.focus();say('Pega aquí: mantén pulsado y elige Pegar.')};
 $('mover-t').oninput=e=>{if(e.target.value.indexOf(HEAD)>=0)done(e.target.value)};
})();
