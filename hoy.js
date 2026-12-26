'use strict';
// REGLA (Jacob 12/1): un tema de gramática al día, EN ORDEN (1 → 18 → 1). Pasa al siguiente solo cuando terminas el quiz (dias.js).
(function(){
 const box=document.getElementById('hoy'); if(!box||!window.DIAS) return;
 const tp=DIAS.topic(); if(!tp) return;
 box.innerHTML='Un tema al día, en orden. Hoy: <a href="#'+tp.t.anchor+'">'+tp.t.name.replace(/^\d+\.\s*/,'')+'</a>'+(tp.done?', ya hecho':'')+'.';
 const a=document.querySelector('.toc a[href="#'+tp.t.anchor+'"]'); if(a){a.classList.add('today');if(tp.done)a.classList.add('done');const h=document.createElement('span');h.className='hoy-tag';h.textContent=tp.done?'✓ Hoy':'Hoy';a.append(h)}
})();
