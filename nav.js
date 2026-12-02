'use strict';
// App menu like an Apple app (Jacob 12/1/26): a sidebar on a wide screen, a tab bar at the bottom on the phone.
// On the Reglas page it also shows ONE topic at a time (the #hash), with ← → buttons, instead of one long page.
(function(){
 const TEMAS=[["se","SE","#f0915a","Pronombres"],["pron","Lo / le","#e0b44a","Pronombres"],["gustar","Gustar","#5cc8d0","Pronombres"],["serestar","Ser / estar","#6aa8e0","Verbos"],["pasado","Pasado","#b597e0","Verbos"],["subj","Subjuntivo","#e07a7a","Verbos"],["verbos","Verbos","#5cc8d0","Verbos"],["vos","Tú / usted / vos","#8f9fe0","Tú, usted y vos"],["voseo","Voseo","#8f9fe0","Tú, usted y vos"],["genero","Género","#f07aae","Palabras"],["concordancia","Concordancia","#b597e0","Palabras"],["acentos","Acentos","#a7b4bf","Palabras"],["falsos","Falsos amigos","#e07a7a","Palabras"],["porpara","Por / para","#6cc070","Palabras que unen"],["prep","Preposiciones","#6cc070","Palabras que unen"],["conectores","Conectores","#e0b44a","Palabras que unen"],["errores","Errores comunes","#f0915a","Repaso"]]; // [anchor, name, color, group] in daily order (Jacob 12/2/26: grouped)
 const GROUPS=[
  ['Inicio',[['index.html','📅','Hoy'],['index.html#howto-t','🎙️','Hablar'],['index.html#temas-t','📋','Temas para hablar'],['index.html#calma-t','💚','Antes de hablar']]],
  ['Gramática',[['gramatica.html','📖','Todas las reglas']]],
  ...[...new Set(TEMAS.map(t=>t[3]))].map(g=>[g,TEMAS.map((t,i)=>[t,i]).filter(([t])=>t[3]===g).map(([[a,n,c],i])=>['gramatica.html#'+a,c,(i+1)+'. '+n]),'sub']),
  ['Práctica',[['gramatica.html#practicas','📝','Todas las prácticas']]],
  ['Vocabulario',[['gramatica.html#vocab','📚','Vocabulario'],['gramatica.html#verguenza','💚','Sin vergüenza']]]];
 const TABS=[['index.html','📅','Hoy'],['gramatica.html','📖','Reglas'],['gramatica.html#practicas','📝','Práctica'],['gramatica.html#vocab','📚','Vocab']];
 const page=()=>location.pathname.split('/').pop()||'index.html';
 const here=()=>page()+(page()==='practica.html'?location.search:location.hash);
 function isOn(href){
  const h=here(), p=page();
  if(p==='practica.html') return href==='gramatica.html#practicas'&&!/t=todo/.test(h) || href===h;
  if(p==='index.html') return href===(location.hash?'index.html'+location.hash:'index.html');
  return href===(h==='gramatica.html#reglas'?'gramatica.html':h);
 }
 function tabOn(href){
  const p=page(), h=location.hash;
  if(p==='index.html') return href==='index.html';
  if(p==='practica.html') return href==='gramatica.html#practicas';
  if(h==='#practicas'||h==='#vocab') return href==='gramatica.html'+h;
  return href==='gramatica.html';
 }
 const css=`
.side{display:none}
.tabs{display:none}
@media (min-width:900px){
 body{padding-left:calc(260px + 24px)!important}
 .side{display:flex;flex-direction:column;position:fixed;inset:0 auto 0 0;width:260px;overflow-y:auto;background:var(--card);border-right:1px solid var(--line);padding:max(18px,env(safe-area-inset-top)) 10px 28px;z-index:50;font:15px/1.3 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;box-sizing:border-box}
 .side .brand{font:800 19px/1.2 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:var(--fg);padding:4px 10px 6px;text-decoration:none}
 .side h6{font:700 11px/1 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin:18px 10px 6px}
 .side a.it{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:8px;color:var(--fg);text-decoration:none;font-weight:600}
 .side a.it:hover{background:rgba(127,127,127,.14)}
 .side a.it.on{background:#396ed0;color:#fff}
 .side .ic{width:20px;text-align:center;flex:none}
 .side h6.sub{font:700 12px/1 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;letter-spacing:0;text-transform:none;margin:12px 10px 4px 12px;opacity:.85}
 .side .dot{width:9px;height:9px;border-radius:50%;margin:0 5px;flex:none}
}
@media (max-width:899px){
 body{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}
 .tabs{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:50;background:var(--card);border-top:1px solid var(--line);padding:6px 4px max(8px,env(safe-area-inset-bottom))}
 .tabs a{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:48px;justify-content:center;color:var(--muted);text-decoration:none;font:600 11px/1.1 -apple-system,BlinkMacSystemFont,system-ui,sans-serif}
 .tabs a .ic{font-size:22px;line-height:1;filter:grayscale(1);opacity:.7}
 .tabs a.on{color:#6f9cf0}
 .tabs a.on .ic{filter:none;opacity:1}
}
@media (min-width:900px){.wrap>header .toc{display:none}} /* the sidebar already lists the topics */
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
  let h='<a class="brand" href="index.html">🇪🇸 Spanish</a>';
  GROUPS.forEach(([g,items,sub])=>{h+='<h6'+(sub?' class="sub"':'')+'>'+g+'</h6>';items.forEach(([href,ic,name])=>{
   const icon=ic.startsWith('#')?'<span class="dot" style="background:'+ic+'"></span>':'<span class="ic">'+ic+'</span>';
   h+='<a class="it'+(isOn(href)?' on':'')+'" href="'+href+'"'+(isOn(href)?' aria-current="page"':'')+'>'+icon+'<span>'+name+'</span></a>'})});
  side.innerHTML=h;
  tabs.innerHTML=TABS.map(([href,ic,name])=>'<a class="'+(tabOn(href)?'on':'')+'" href="'+href+'"><span class="ic">'+ic+'</span>'+name+'</a>').join('');
 }
 build(); document.body.append(side,tabs);
 // New version (Jacob 12/2/26: "where is it"): when the updated app takes over, reload once so he sees it right away.
 if('serviceWorker' in navigator&&navigator.serviceWorker.controller){let done=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!done){done=1;location.reload()}})}
 // Reglas page: one topic at a time.
 if(page()==='gramatica.html'){
  const secs=[...document.querySelectorAll('.wrap>section[id]')], ids=secs.map(s=>s.id);
  const label=id=>{const t=TEMAS.findIndex(x=>x[0]===id);if(t>=0)return (t+1)+'. '+TEMAS[t][1];return {reglas:'Todas las reglas',vocab:'Vocabulario',verguenza:'Sin vergüenza',practicas:'Todas las prácticas'}[id]||id};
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
 } else addEventListener('hashchange',build);
})();
