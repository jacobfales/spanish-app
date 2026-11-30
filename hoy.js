'use strict';
// REGLA (Jacob 11/30): un tema de gramática al día, en ciclo (1 → 15 → 1…). Empieza el 30/11/2026 con el 1.
(function(){
 const R=[['se','SE'],['serestar','Ser / estar'],['porpara','Por / para'],['pasado','Pasado'],['subj','Subjuntivo'],['pron','Lo / le'],['gustar','Gustar'],['genero','Género'],['acentos','Acentos'],['vos','Tú / usted / vos'],['conectores','Conectores'],['prep','Preposiciones'],['verbos','Verbos'],['falsos','Falsos amigos'],['errores','Errores comunes']];
 const now=new Date(), today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()), start=Date.UTC(2026,10,30);
 const i=(((Math.round((today-start)/864e5))%R.length)+R.length)%R.length, [id,name]=R[i], [,next]=R[(i+1)%R.length];
 const box=document.getElementById('hoy'); if(!box) return;
 const onRules=!!document.getElementById(id);
 box.innerHTML='<b>📅 Regla: un tema de gramática al día.</b><span>Hoy toca <a href="'+(onRules?'':'gramatica.html')+'#'+id+'">'+(i+1)+'. '+name+' →</a> <small>('+(i+1)+' de '+R.length+') · Mañana: '+next+'</small></span>';
 if(onRules){const a=document.querySelector('.toc a[href="#'+id+'"]'); if(a) a.classList.add('today');}
})();
