// Reglas page: question counts on writing buttons, connectors, vocab by topic.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
if(window.CONECTORES&&$('con-groups')){
  CONECTORES.forEach(([name,concept,words])=>{const b=el('div','box con-g');b.append(el('h4',null,name),el('p','ex',concept));const ul=el('ul');
    words.forEach(([w,m,ex])=>{const li=el('li');li.append(el('b',null,w),document.createTextNode(' · '+m+' '),el('i',null,ex));ul.append(li)});b.append(ul);$('con-groups').append(b)});
}
const box=$('vocab-temas');
if(box) fetch('vocab.json').then(r=>r.json()).then(words=>{
  box.replaceChildren();
  const groups=[['Natural','Palabras naturales','#5cc8d0'],['Legal','Palabras legales','#e0b44a'],['Correcciones','Mis correcciones (de Claude)','#f08a8a']];
  groups.forEach(([top,title,color])=>{
    const mine=words.filter(w=>w.top===top);if(!mine.length)return;
    const wrap=el('div','vgroup');wrap.append(el('h3',null,title));const grid=el('div','vtemas');
    [...new Set(mine.map(w=>w.tema))].forEach(t=>{
      const list=mine.filter(w=>w.tema===t), c=el('div','vt');c.style.setProperty('--k',color);
      c.append(el('b','n',t+' · '+list.length));
      const d=el('details'),sm=el('summary',null,'Ver las palabras');d.append(sm);const ul=el('ul');
      list.forEach(w=>{const li=el('li');li.append(el('span',null,top==='Correcciones'?'Dije: '+w.es:w.es),el('span',null,top==='Correcciones'?'Mejor: '+w.en:w.en));ul.append(li)});
      d.append(ul);c.append(d);
      if(list.length>=2){const a=el('a','plink');a.href='practica.html?v='+encodeURIComponent(top)+'&tema='+encodeURIComponent(t);
        const sp=el('span',null,'Practicar');sp.append(el('small',null,top==='Correcciones'?'Ves lo que dijiste, escoges cómo se dice bien':'Ves el inglés, escoges el español'));a.append(sp,el('span','go2','→'));c.append(a);}
      grid.append(c);
    });
    wrap.append(grid);box.append(wrap);
  });
}).catch(()=>{box.textContent='No se pudo cargar el vocabulario.';});
})();
if(window.LIBRO)document.querySelectorAll('.plink[data-l]').forEach(a=>{const sets=LIBRO[a.dataset.l];if(!sets){a.remove();return}const n=sets.reduce((x,s)=>x+s.items.length,0);a.querySelector('.lc').textContent=n+' frases para escribir · como el libro';});

// Cada regla (Jacob 1/2/27): PASO 1 lee la lección entera, PASO 2 practica aquí mismo.
// Inglés por defecto, con botón English / Español. Lo viejo (dibujos, tablas) queda doblado en «Más detalles». No se borra nada.
if(window.LECCIONES&&window.TEMAS){
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pintores=[];
const paso=(n)=>{const d=mk('div','ls-step'),h=mk('h2');d.append(mk('span','n',String(n)),h);return{d,put:(a,b)=>{h.replaceChildren(a,mk('small',null,b))}}};
TEMAS.forEach(m=>{
  const s=document.getElementById(m.anchor), bar=s&&s.querySelector('.bar'); if(!bar)return;
  s.style.setProperty('--c1',GRUPOS[m.g]);
  const mine=[...s.children].filter(x=>x.classList.contains('mine')), pl=s.querySelector('.pl2');
  const more=mk('details','fold det'), sm=mk('summary'), h=mk('h2','','Más detalles'), inn=mk('div','in');
  sm.append(h);more.append(sm,inn);
  [...s.children].forEach(x=>{if(x!==bar&&x!==pl&&!mine.includes(x))inn.append(x)});
  const sub=bar.querySelector('small'), subEs=sub?sub.textContent:'', E=(window.LEC_EN||{})[m.k];
  // Botón de idioma
  const sw=mk('div','ls-lang'), bEn=mk('button',null,'English'), bEs=mk('button',null,'Español');
  [bEn,bEs].forEach((b,i)=>{b.type='button';b.onclick=()=>{try{localStorage.setItem('spanish-lang',i?'es':'en')}catch(e){}pintores.forEach(f=>f())}});
  sw.append(bEn,bEs);
  const p1=paso(1), lec=mk('div','ls-lesson'), p2=paso(2), quiz=mk('div','ls-quiz');
  // 5 preguntas de práctica, fijas mientras la página está abierta
  const Q=mix(((window.PREGUNTAS||{})[m.k])||[]).slice(0,5).map(q=>({q,o:mix(q.o),pick:null}));
  const pintaQuiz=en=>{quiz.replaceChildren();Q.forEach((it,i)=>{const q=it.q,e=en&&window.EN&&EN[q.s],c=mk('div','ls-q'),st=mk('p');
    st.append(mk('small',null,(en?'Question ':'Pregunta ')+(i+1)+(en?' of ':' de ')+Q.length),document.createTextNode(q.s));
    const ops=mk('div','ls-opts'),exp=mk('div','ls-exp');
    const marca=()=>{const o=it.pick;if(o==null)return;const ok=o===q.a;
      [...ops.children].forEach(b=>{b.disabled=true;if(b.textContent===q.a)b.classList.add('right');else if(b.textContent===o)b.classList.add('wrong')});
      const w=(e&&e.w)||q.w, why=!ok&&((e&&e.why&&e.why[o])||(!en&&((q.x&&q.x[o])||(window.PORQUE&&PORQUE[q.s]&&PORQUE[q.s][o])))||'');
      exp.replaceChildren(mk('b',ok?'ls-ok':'ls-no',ok?(en?'Right. ':'¡Bien! '):(en?'Not quite. ':'Todavía no. ')));
      if(!ok){exp.append(document.createTextNode((en?'Answer: ':'Respuesta: ')+'«'+q.a+'». '));if(why)exp.append(mk('span','why',why+' '))}
      exp.append(document.createTextNode(w||''))};
    it.o.forEach(o=>{const b=mk('button',null,o);b.type='button';b.onclick=()=>{if(it.pick!=null)return;it.pick=o;marca()};ops.append(b)});
    c.append(st,ops,exp);quiz.append(c);marca()})};
  // Los botones de abajo (mini lección, ejercicios) también cambian de idioma
  const links=pl?[...pl.querySelectorAll('.plink')].map(a=>{const sp=a.querySelector('span'),t=sp.firstChild,sm=sp.querySelector('small');return{a,t,sm,es:[t.textContent,sm?sm.textContent:'']}}):[];
  const pintaLinks=en=>links.forEach(({a,t,sm,es})=>{
    if(!en){t.textContent=es[0];if(sm)sm.textContent=es[1];return}
    if(a.dataset.t){t.textContent='More practice: '+m.name.replace(/^\d+\.\s*/,'');if(sm)sm.textContent='Mini lesson · 5 minutes'}
    else{const sets=window.LIBRO&&LIBRO[a.dataset.l],n=sets?sets.reduce((x,z)=>x+z.items.length,0):0;t.textContent='Writing exercises';if(sm)sm.textContent=(n?n+' sentences to write · ':'')+'like the book'}});
  const pinta=()=>{const lg=langLeccion(),en=lg==='en';
    s.classList.toggle('en',en);bEn.className=en?'on':'';bEs.className=en?'':'on';
    if(sub)sub.textContent=en&&E?E.sub:subEs;
    p1.put(en?'READ THE LESSON':'LEE LA LECCIÓN',en?'Read this first, top to bottom.':'Léela primero, de arriba abajo.');
    p2.put(en?'PRACTICE':'PRACTICA',en?'Now try it. Tap an answer.':'Ahora inténtalo. Toca una respuesta.');
    h.textContent=en?'More details (in Spanish)':'Más detalles';
    lec.replaceChildren(dibujaRegla(m.k,lg));pintaQuiz(en);pintaLinks(en)};
  pintores.push(pinta);
  bar.after(sw,p1.d,lec,...mine,more,p2.d,quiz,...(pl?[pl]:[]));
  pinta();
});
}
