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

// Cada regla = el mismo formato limpio (Jacob 12/20/26): la regla en 3 filas, la trampa, tus errores, practicar.
// Todo lo demás (dibujos, tablas, listas) queda doblado en «Más detalles». No se borra nada.
if(window.LECCIONES&&window.TEMAS)TEMAS.forEach(m=>{
  const s=document.getElementById(m.anchor), bar=s&&s.querySelector('.bar'); if(!bar)return;
  s.style.setProperty('--c1',GRUPOS[m.g]);
  const mine=[...s.children].filter(x=>x.classList.contains('mine')), pl=s.querySelector('.pl2');
  const more=document.createElement('details'), sm=document.createElement('summary'), h=document.createElement('h2'), inn=document.createElement('div');
  more.className='fold det';inn.className='in';h.textContent='Más detalles';sm.append(h);more.append(sm,inn);
  [...s.children].forEach(x=>{if(x!==bar&&x!==pl&&!mine.includes(x))inn.append(x)});
  bar.after(dibujaRegla(m.k),...(window.dibujaParada?[dibujaParada(m.k)]:[]),...mine,...(pl?[pl]:[]),more);
});
