'use strict';
// App menu like an Apple app (Jacob 12/1/26): a sidebar on a wide screen, a tab bar at the bottom on the phone.
// On the Reglas page it also shows ONE topic at a time (the #hash), with ← → buttons, instead of one long page.
(function(){
 const TEMAS=[["se","SE","#f0915a","Pronombres"],["pron","Lo / le","#e0b44a","Pronombres"],["gustar","Gustar","#5cc8d0","Pronombres"],["serestar","Ser / estar","#6aa8e0","Verbos"],["sentir","Siento / me siento","#6aa8e0","Verbos"],["pasado","Pasado","#b597e0","Verbos"],["subj","Subjuntivo","#e07a7a","Verbos"],["verbos","Verbos","#5cc8d0","Verbos"],["vos","Tú / usted / vos","#8f9fe0","Tú, usted y vos"],["voseo","Voseo","#8f9fe0","Tú, usted y vos"],["genero","Género","#f07aae","Palabras"],["concordancia","Concordancia","#b597e0","Palabras"],["acentos","Acentos","#a7b4bf","Palabras"],["falsos","Falsos amigos","#e07a7a","Palabras"],["porpara","Por / para","#6cc070","Palabras que unen"],["prep","Preposiciones","#6cc070","Palabras que unen"],["conectores","Conectores","#e0b44a","Palabras que unen"],["errores","Errores comunes","#f0915a","Repaso"]]; // [anchor, name, color, group] in daily order (Jacob 12/2/26: grouped)
 // 3 places, same on the Mac and the phone (Jacob 12/20/26: "too much in the sidebar"; vocab lives in Anki, so no tab). Topics are listed on the Reglas page.
 const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
 const TABS=[
  ['index.html',svg('<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>'),'Hoy'],
  ['practica.html',svg('<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/><path d="M13 20h7"/>'),'Práctica'],
  ['gramatica.html',svg('<path d="M12 6.5C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20"/>'),'Reglas']]; // Jacob 12/22/26: Hoy, Práctica, then Reglas last
 const page=()=>location.pathname.split('/').pop()||'index.html';
 function tabOn(href){
  const p=page(), h=location.hash;
  if(p==='index.html') return href==='index.html';
  if(p==='examen.html') return href==='index.html'; // se abre desde Hoy
  if(p==='practica.html') return href==='practica.html';
  if(h==='#vocab') return href==='practica.html';
  return href==='gramatica.html';
 }
 const css=`
.side{display:none}
.tabs{display:none}
.side svg,.tabs svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
@media (min-width:900px){
 body{padding-left:calc(208px + 40px)!important;padding-right:40px!important;padding-top:44px!important}
 .side{display:block;position:fixed;inset:0 auto 0 0;width:208px;border-right:1px solid var(--line);padding:40px 12px;z-index:50;font:500 16px/1.3 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;box-sizing:border-box}
 .side .brand{display:block;font:600 20px/1.2 ui-serif,"New York",Georgia,serif;color:var(--fg);padding:0 12px 20px;text-decoration:none}
 .side a.it{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 12px;border-radius:10px;color:var(--muted);text-decoration:none}
 .side a.it:hover{color:var(--fg)}
 .side a.it.on{background:var(--card);color:var(--fg)}
}
@media (max-width:899px){
 body{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}
 .tabs{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:50;background:var(--bg);border-top:1px solid var(--line);padding:6px 4px max(8px,env(safe-area-inset-bottom))}
 .tabs a{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:48px;justify-content:center;color:var(--muted);text-decoration:none;font:500 11px/1.1 -apple-system,BlinkMacSystemFont,system-ui,sans-serif}
 .tabs a.on{color:var(--fg);font-weight:700}
}
body.one .wrap>section{display:none}
body.one .wrap>section.show{display:flex}
body.one.topic .wrap>header{display:none}
.pager{display:flex;gap:10px;justify-content:space-between;margin-top:8px}
.pager a{flex:1;max-width:48%;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;color:var(--fg);text-decoration:none;font-weight:700}
.pager a small{display:block;color:var(--muted);font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.05em}
.pager a.next{text-align:right;margin-left:auto}`;
 const st=document.createElement('style');st.textContent=css;document.head.append(st);
 const side=document.createElement('div');side.className='side';side.setAttribute('role','navigation');side.setAttribute('aria-label','Menú');
 const tabs=document.createElement('div');tabs.className='tabs';tabs.setAttribute('role','navigation');tabs.setAttribute('aria-label','Pestañas');
 function build(){
  const items=cls=>TABS.map(([href,ic,name])=>{const on=tabOn(href);return '<a class="'+cls+(on?' on':'')+'" href="'+href+'"'+(on?' aria-current="page"':'')+'>'+ic+'<span>'+name+'</span></a>'}).join('');
  side.innerHTML='<a class="brand" href="index.html">Spanish</a>'+items('it');
  tabs.innerHTML=items('');
 }
 build(); document.body.append(side,tabs);
 // New version (Jacob 12/2/26: "where is it"): when the updated app takes over, reload once so he sees it right away.
 if('serviceWorker' in navigator&&navigator.serviceWorker.controller){let done=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!done){done=1;location.reload()}})}
 // Reglas page: one topic at a time.
 if(page()==='gramatica.html'){
  if(location.hash==='#practicas'){location.replace('practica.html');return}
  const secs=[...document.querySelectorAll('.wrap>section[id]')], ids=secs.map(s=>s.id);
  const label=id=>{const t=TEMAS.findIndex(x=>x[0]===id);if(t>=0)return (t+1)+'. '+TEMAS[t][1];return {reglas:'Todas las reglas',vocab:'Vocabulario',verguenza:'Sin vergüenza',mexicano:'Más mexicano'}[id]||id};
  secs.forEach((s,i)=>{if(s.id==='reglas')return;const p=document.createElement('div');p.className='pager';
   const prev=ids[i-1], next=ids[i+1];
   p.innerHTML=(prev?'<a class="prev" href="#'+prev+'"><small>← Anterior</small>'+label(prev)+'</a>':'')+(next?'<a class="next" href="#'+next+'"><small>Siguiente →</small>'+label(next)+'</a>':'');
   s.append(p)});
  const show=()=>{
   const id=location.hash.slice(1), topic=ids.includes(id)&&id!=='reglas';
   document.body.classList.add('one'); document.body.classList.toggle('topic',topic);
   secs.forEach(s=>s.classList.toggle('show',topic?s.id===id:s.id==='reglas'));
   window.scrollTo(0,0); build();
  };
  show(); addEventListener('hashchange',show);
 } else {
  // index.html#temas-t and friends: open that folded row.
  const open=()=>{const d=location.hash&&document.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS'){d.open=true;d.scrollIntoView()}};
  open(); addEventListener('hashchange',()=>{build();open()});
 }
})();
