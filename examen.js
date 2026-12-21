'use strict';
// Examen de intérprete (Jacob 12/21/26). Investigación: ~/Documents/Research/2026-12-21-legal-interpreter-test.md
// Una práctica = hacerla como en el examen → ver las unidades de puntaje → tocar las que falló → resultado contra 70%.
// El tiempo corre solo (una barra, sin números) y la app cambia de paso sola. La grabación nunca sale del aparato.
(function(){
const PARTES=[
 {k:'vista',n:'A la vista',d:'Lee y tradúcelo en voz alta',min:10},
 {k:'consecutiva',n:'Consecutiva',d:'Testigo: pregunta y respuesta',min:12},
 {k:'simultanea',n:'Simultánea',d:'Oír inglés y hablar español a la vez',min:10}];
const META=70, LOG='examen-log', LEER=120, HABLAR=240, REPETICIONES=2;
const byId=id=>document.getElementById(id), app=byId('app'), P=new URLSearchParams(location.search);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const log=()=>{try{const x=JSON.parse(localStorage.getItem(LOG));return Array.isArray(x)?x:[]}catch(e){return[]}};
const IDIOMA={en:'inglés',es:'español'}, otro=l=>l==='en'?'es':'en';
const de=(k,L)=>L.filter(x=>x.p===k);
// La que sigue en cada parte va en orden; hoy toca la parte que menos ha hecho.
const sigue=(k,L)=>EXAMEN[k][de(k,L).length%EXAMEN[k].length];

function menu(){
 document.body.classList.add('home-p');
 const L=log(), hoy=PARTES.slice().sort((a,b)=>de(a.k,L).length-de(b.k,L).length)[0], x=sigue(hoy.k,L);
 byId('hoy-p').textContent=hoy.n; byId('hoy-s').textContent=x.t+' · '+hoy.min+' minutos'; byId('hoy-go').href='?p='+hoy.k;
 PARTES.forEach(p=>{const u=de(p.k,L).pop(), a=el('a'), t=el('span',null,p.n);a.href='?p='+p.k;t.append(el('em',null,p.d));
  a.append(t,el('small',u&&u.pct<META?'baja':'',u?u.pct+'%':'Nueva'));byId('partes').append(a)});
 byId('rol').onclick=()=>{copyText(juegoDeRoles(L.length),{closest:()=>({}),focus(){},select(){}},byId('rol-s'),byId('rol'));openChat()};
}

const CASOS=['Un accidente de trabajo en una construcción','Una audiencia de custodia de dos niños','El robo de un carro frente a una casa','Una pelea entre vecinos que terminó en golpes','Un cliente que se cayó en un supermercado mojado','Una deuda por la reparación de una camioneta','Una parada de tráfico que terminó en arresto','Un testamento que un hermano dice que es falso'];
function juegoDeRoles(n){return [
 'Vamos a practicar interpretación consecutiva para el examen oral de intérprete de la corte. Es por voz.',
 `EL CASO: ${CASOS[(n+new Date().getDate())%CASOS.length]}. Inventa los nombres y los datos.`,
 'LOS PAPELES: Tú haces dos papeles. La ABOGADA habla SOLO en inglés. La TESTIGO habla SOLO en español de México, natural, con modismos. Yo soy el INTÉRPRETE: lo que dice la abogada lo digo en español, y lo que dice la testigo lo digo en inglés.',
 ['CÓMO VA:',
 '- Un segmento a la vez. Di «Attorney:» o «Testigo:», di el segmento y cállate. Espera mi interpretación. Luego sigue con el próximo, sin comentar nada.',
 '- Son 14 segmentos, unos 10 minutos. Tú los cuentas. A la mitad di «Vamos a la mitad» y antes del último di «Último segmento».',
 '- Empieza con unas 12 palabras y sube poco a poco hasta 40. Nunca más de 45.',
 '- En cada segmento mete algo difícil: un número, una fecha, un nombre deletreado, una palabra legal, un modismo o un falso amigo.',
 '- Si digo «El intérprete solicita una repetición», repite el segmento ENTERO, igual. Solo tengo 2 en toda la escena, como en el examen.',
 '- No me ayudes, no traduzcas y no termines mis frases.'].join('\n'),
 'AL TERMINAR: primero dime en una frase cuántos segmentos salieron completos. Luego haz «MIS 3 ERRORES». Aquí un error grave también es: algo que dejé fuera, un número o nombre mal, algo que agregué, traducir palabra por palabra, o cambiar el tono del testigo. Para esos, en «Lección» di cuál de esos fue.',
 FIX,
 'EMPIEZA AHORA: di el caso en una frase y luego el primer segmento de la abogada.'].join('\n\n')}

// ---------- Piezas ----------
const caja=el('div','scr');
function pantalla(...x){const c=el('div','q');c.append(...x);caja.replaceChildren(c);window.scrollTo(0,0);return c}
function boton(t,f,g){const b=el('button','btn'+(g?' ghost':''),t);b.type='button';b.onclick=f;return b}
const barra=x=>{byId('prog').style.width=Math.min(100,100*x)+'%'};
let reloj=0;
function correr(seg,fin){clearInterval(reloj);const t0=Date.now();barra(0);
 reloj=setInterval(()=>{const x=(Date.now()-t0)/1000/seg;barra(x);if(x>=1){clearInterval(reloj);fin()}},250)}
let luz=null;const despierto=()=>{try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(x=>{luz=x},()=>{})}catch(e){}};
// Grabarse es opcional: si no hay micrófono o permiso, todo sigue igual.
async function grabar(){try{
 const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false}}), r=new MediaRecorder(s), partes=[];
 r.ondataavailable=e=>partes.push(e.data);r.start();
 return ()=>new Promise(ok=>{r.onstop=()=>{s.getTracks().forEach(t=>t.stop());ok(URL.createObjectURL(new Blob(partes,{type:r.mimeType})))};r.stop()});
}catch(e){return async()=>null}}
const parrafos=(a,cls)=>{const d=el('div',cls);a.forEach(x=>d.append(el('p',null,x)));return d};

// Las unidades: toca las que fallaste. Devuelve la lista; cada una guarda .mal
function unidades(textos){
 const U=textos.flatMap(examenUnidades), ul=el('div','ex-u');
 U.forEach(u=>{const b=el('button');b.type='button';b.setAttribute('aria-pressed','false');b.append(el('small',null,u.s),el('b',null,u.a));
  b.onclick=()=>{u.mal=!u.mal;b.setAttribute('aria-pressed',String(u.mal))};ul.append(b)});
 return {U,ul};
}
const AYUDA='Toca las que fallaste. Si lo dijiste de otra forma y significa lo mismo, cuenta.';

function revisar(parte,x,url){
 clearInterval(reloj);barra(1);
 const {U,ul}=unidades(x.texto), c=[el('h1',null,'¿Qué dijiste?')];
 if(url){const a=el('audio');a.controls=true;a.src=url;c.push(a)}
 const t=el('details','more');t.append(el('summary',null,'Texto y traducción completa'));
 x.texto.forEach((p,i)=>t.append(el('p','ex-o',examenPlano(p)),el('p',null,x.modelo[i])));
 c.push(el('p','inst',AYUDA),ul,t,boton('Ver resultado',()=>resultado(parte,x,U)));
 pantalla(...c);
}
const faltan=n=>(n===1?'Te falta ':'Te faltan ')+n;
function resultado(parte,x,U){
 const mal=U.filter(u=>u.mal), pct=Math.round(100*(U.length-mal.length)/U.length), L=log();
 L.push({p:parte.k,id:x.id,d:new Date().toLocaleDateString('en-CA'),pct});try{localStorage.setItem(LOG,JSON.stringify(L))}catch(e){}
 if(luz)luz.release().catch(()=>{});
 const c=[el('div','big',pct+'%'),el('p',null,pct>=META?'Pasas esta parte. El mínimo es '+META+'%.':'El mínimo es '+META+'%. '+faltan(Math.ceil(META/100*U.length)-(U.length-mal.length))+' de '+U.length+'.')];
 if(mal.length){
  const n={};mal.forEach(u=>{n[u.t]=(n[u.t]||0)+1});const peor=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];
  c.push(el('p',null,'Lo que más fallaste: '+EXAMEN_TIPOS[peor]+'.'),el('h2',null,'Dilas en voz alta'));
  const l=el('ul','ex-m');mal.forEach(u=>{const li=el('li');li.append(el('small',null,u.s),el('b',null,u.a));l.append(li)});c.push(l)}
 const fin=el('a','btn','Terminar');fin.href='examen.html';
 const otra=el('a','btn ghost','Hacerla otra vez');otra.href='?p='+parte.k+'&id='+x.id;c.push(fin,otra);
 pantalla(...c).classList.add('done');
}

// ---------- Las 3 partes ----------
function vista(parte,x){
 const a=IDIOMA[otro(x.de)], texto=()=>parrafos(x.texto.map(examenPlano),'ex-t'); let parar=null;
 const hablar=async()=>{clearInterval(reloj);
  let listo=false;const fin=async()=>{if(listo)return;listo=true;clearInterval(reloj);revisar(parte,x,await parar())};
  parar=await grabar();
  pantalla(el('span','count','Ahora dilo en '+a),texto(),boton('Terminé',fin));correr(HABLAR,fin)};
 pantalla(el('span','count','A la vista · '+x.t),el('h1',null,'Del '+IDIOMA[x.de]+' al '+a),
  el('p',null,'Primero lee en silencio 2 minutos. Busca los números y las palabras difíciles.'),el('p',null,'Luego dilo todo en voz alta en 4 minutos.'),
  boton('Empezar',()=>{despierto();pantalla(el('span','count','Lee en silencio'),texto(),boton('Ya lo leí',hablar));correr(LEER,hablar)}));
}

function consecutiva(parte,x){
 const A=new Audio(), todas=[]; let i=0, rep=REPETICIONES;
 function escuchar(){
  if(i>=x.seg.length)return resultado(parte,x,todas);
  barra(i/x.seg.length);
  const s=x.seg[i], h=el('h1',null,'Escucha'), listo=boton('Ya lo dije',()=>{A.pause();ver(s)}), r=boton('',()=>{rep--;tocar()},true);
  const tocar=()=>{h.textContent='Escucha';r.hidden=true;listo.hidden=true;A.currentTime=0;A.play().catch(()=>{h.textContent='Toca Repetir para oír';r.hidden=false;r.textContent='Repetir';rep++})};
  const turno=()=>{h.textContent='Dilo en '+IDIOMA[otro(s.l)];listo.hidden=false;r.hidden=!rep;r.textContent=rep===1?'Repetir (queda 1)':'Repetir (quedan '+rep+')'};
  A.onended=turno;
  A.onerror=()=>{h.textContent='No se oye. Revisa tu internet.';r.hidden=false;r.textContent='Probar otra vez';r.onclick=()=>{r.onclick=()=>{rep--;tocar()};A.load();tocar()}};
  A.src='audio/'+x.id+'-'+(i+1)+'.m4a';
  pantalla(el('span','count',s.q+' · '+(i+1)+' de '+x.seg.length),h,listo,r);tocar();
 }
 function ver(s){const {U,ul}=unidades([s.s]);todas.push(...U);i++;
  pantalla(el('span','count',s.q+' · '+i+' de '+x.seg.length),el('p','ex-o',examenPlano(s.s)),el('p','ex-d',s.m),el('p','inst',i===1?AYUDA:'Toca las que fallaste.'),ul,boton(i<x.seg.length?'Siguiente':'Ver resultado',escuchar))}
 pantalla(el('span','count','Consecutiva · '+x.t),el('h1',null,'Eres el intérprete'),
  el('p',null,'La abogada habla inglés: dilo en español. La testigo habla español: dilo en inglés.'),
  el('p',null,'Ten papel para tomar notas. Hay 2 repeticiones para toda la escena.'),
  boton('Empezar',()=>{despierto();escuchar()}));
}

function simultanea(parte,x){
 pantalla(el('span','count','Simultánea · '+x.t),el('h1',null,'Oye inglés, habla español'),
  el('p',null,'Ponte audífonos y deja un oído libre para oírte.'),el('p',null,'No pares. Si se te va una frase, déjala y agarra la siguiente.'),el('p','inst',x.nota+' · '+x.ppm+' palabras por minuto'),
  boton('Empezar',async()=>{despierto();
   const A=new Audio(), parar=await grabar(); let listo=false;
   const fin=async()=>{if(listo)return;listo=true;A.pause();revisar(parte,x,await parar())};
   const h=el('h1',null,'Habla en español');
   const c=pantalla(el('span','count',x.t),h,el('p','inst','Un poco atrás de la voz, no encima.'),boton('Parar',fin,true));
   A.ontimeupdate=()=>{if(A.duration)barra(A.currentTime/A.duration)};A.onended=fin;
   A.onerror=()=>{h.textContent='No se oye. Revisa tu internet.'};
   A.src='audio/'+x.id+'.m4a';
   A.play().catch(()=>{const b=boton('Tocar para oír',()=>{b.remove();if(A.error){A.load();h.textContent='Habla en español'}A.play().catch(()=>{})});c.append(b)});
  }));
}

const parte=PARTES.find(p=>p.k===P.get('p'));
if(!parte)return menu();
document.body.classList.add('run');byId('bar').hidden=false;app.replaceChildren(caja);document.title=parte.n+' · Examen';
const x=EXAMEN[parte.k].find(e=>e.id===P.get('id'))||sigue(parte.k,log());
({vista,consecutiva,simultanea})[parte.k](parte,x);
})();
