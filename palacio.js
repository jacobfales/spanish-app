'use strict';
// Palacio de la memoria (Jacob 12/20/26: "instead of like the memory trick, have a memory palace, and you can leave the tricks there too").
// Igual que los de sus apps de Roma y de Religión: UN viaje, cada escena empieza donde terminó la otra, palabras de todos los días.
// 6 lugares = los 6 grupos. 17 paradas = las 17 reglas, en el orden diario.
// Parada: k = llave de preguntas.js, i = la imagen (sale en la escena), e = la escena (*así* = la regla), t = el truco que ya tenía.
window.PALACIO=[
 {g:'Pronombres',l:'🚕 La entrada',p:[
  {k:'se',i:'el café en el piso',e:['Vas a Buenos Aires. Llegas al aeropuerto con un café y ves un letrero: «*Se venden* tacos».','Corres, y *se te cae* todo. Ahora hay café en el piso.','El taxista grita: «¡Tranquilo! Aquí *se come* bien».'],t:'¿Hay cosa? El verbo copia la cosa. ¿No hay? Singular.'},
  {k:'pro',i:'el taco',e:['La señora de los tacos ve tu café y viene a limpiar. Tú *le* das dinero a ella.','Ella te da el taco. *Lo* hueles, *lo* miras, *lo* quieres.','Un niño llora de hambre. No «le lo» das. *Se lo* das.'],t:'Lo es la cosa. Le es la persona que la recibe.'},
  {k:'gus',i:'la montaña de tacos',e:['El niño muerde el taco: «¡Me *gusta*!»','La señora trae una montaña de tacos: «¡Me *gustan*!» Más tacos, más *n*.','«¡Y *a mi mamá* también le gustan!» Los tres comen hasta no poder más.'],t:'La cosa manda el verbo. Una: gusta. Varias: gustan.'}]},
 {g:'Verbos',l:'🧦 Seguridad',p:[
  {k:'ser',i:'el guardia',e:['Lleno de tacos, llegas a seguridad. El guardia te mira: «¿Quién *eres*?» «*Soy* estudiante».','«¿Y cómo *estás*?» «*Estoy* muy lleno».','«¿Dónde *está* tu maleta?» «*Está* en la mesa».'],t:'Cómo te sientes y dónde estás: siempre estar.'},
  {k:'pas',i:'la alarma',e:['El guardia mete tu maleta en la máquina. Hoy lo cuentas así:','«La gente *hacía* fila y un bebé *dormía*». Eso es la película de fondo.','«De repente *sonó* la alarma». Eso es la foto: pasó y terminó.'],t:'Imperfecto: la película. Pretérito: la foto.'},
  {k:'sub',i:'los calcetines',e:['Por la alarma, el guardia dice: «Quiero que te *quites* los zapatos».','Huele tus calcetines: «Me alegra que no *sean* míos».','Los toca con un palito: «No creo que *estén* limpios».'],t:'WEIRDO + que + otra persona.'},
  {k:'verbos',i:'el perro',e:['El olor de los calcetines trae al perro policía. *Sabe* encontrar comida y *conoce* a todos.','Te *pide* un taco y te *pregunta* la hora.','Ya no hay tacos. El perro se enoja y *se va*.'],t:'En inglés es un verbo; en español son dos.'}]},
 {g:'Tú, usted y vos',l:'🛂 Migración',p:[
  {k:'vos',i:'la corbata',e:['Sigues al perro hasta migración. Le roba la corbata al oficial.','Al perro le dices: «¡*Tú eres* un ladrón!»','Al oficial le dices: «Señor, *usted* perdió *su* corbata».'],t:'Tú con amigos. Usted en la corte y con clientes.'},
  {k:'voseo',i:'el mate',e:['El oficial se pone la corbata y se ríe. Es argentino. Saca su mate: «¡*Vení*, *probá*!»','«¿*Tenés* sed? ¡Vos *sos* mi amigo!»','Te lo regala: «Este mate es *para vos*».'],t:'Quita la -r y pon la tilde: ¡vení!'}]},
 {g:'Palabras',l:'🛍️ La tienda',p:[
  {k:'gen',i:'la caja rota',e:['Con el mate en *la mano*, entras a la tienda. Suena *la canción* de *la ciudad*.','Quieres pagar, pero la caja rota no abre.','La vendedora llora: «¡Es *el problema* del *sistema*! ¡Así todo *el día*!»'],t:'El problema del sistema es el tema.'},
  {k:'conc',i:'las camisas rojas',e:['Llega la jefa a arreglar la caja. Lleva una camis*a* roj*a*.','Detrás vienen diez empleadas con camis*as* roj*as*. Copian todo lo que hace la jefa.','*La gente mira* y *aplaude*. Son muchos, pero el verbo va en singular.'],t:'¿Te vestiste igual que tu jefe?'},
  {k:'ace',i:'el tambor',e:['Con los aplausos, la jefa saca un tambor. Un golpe por palabra: ca*mi*sa, *ha*blo.','Si no termina en vocal, n o s, pega al final: re*loj*, ciu*dad*.','Grita can*ción*. ¡Rompe la regla y rompe el tambor! El palito sale volando: es la tilde.'],t:'La regla NSV.'},
  {k:'falsos',i:'el reloj',e:['El palito pega en el reloj de la pared. *Te das cuenta* de la hora: ¡ya sale tu avión!','El reloj dice las 25:00. No *tiene sentido*, pero corres.','Estás tan *emocionado* que abrazas a la jefa antes de salir.'],t:'Se parecen al inglés, pero no significan lo mismo.'}]},
 {g:'Palabras que unen',l:'✈️ El avión',p:[
  {k:'por',i:'el pasillo',e:['Corres *por* el pasillo *para* llegar a tu asiento.','Una abuelita te guardó el lugar. «¡Gracias *por* esperarme!»','Ella se ríe: «Tranquilo, la salida es *para* las ocho». Esperan *por* dos horas.'],t:'Por: la causa, el camino. Para: la meta, el destino.'},
  {k:'prep',i:'el burro',e:['De tanto esperar, la abuelita se duerme en tu hombro. *Sueña con* un burro.','Tú también *piensas en* el burro. Miras adelante, ¡y el burro maneja el avión!','Despiertas *a* la abuelita: «¡Todo *depende de* él!»'],t:'Aprende el verbo con su palabrita: soñar con.'},
  {k:'con',i:'las orejas',e:['La abuelita se pone los lentes: «No es un burro, *sino* un piloto con orejas grandes».','Tienes miedo, *pero* te ríes.','*Aunque* llueve mucho, el piloto aterriza *e* invita a todos a comer.'],t:'Sino corrige un no.'}]},
 {g:'Repaso',l:'🧳 Las maletas',p:[
  {k:'errores',i:'la maleta',e:['Bajas del avión en Buenos Aires. *Hace* frío, y el piloto se tapa con las orejas.','Tu maleta *tarda* una hora en salir.','La abres para sacar un abrigo, ¡y sale la señora de los tacos! *Hablas con* ella. Fin.'],t:'Hace frío. Tardé una hora. Hablo con mi jefe.'}]}
];
(function(){
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const rico=(e,s)=>{s.split('*').forEach((x,i)=>{if(x)e.append(i%2?el('b',null,x):document.createTextNode(x))});return e};
const escena=p=>{const b=el('div','pc-e'),ul=el('ul');p.e.forEach(x=>ul.append(rico(el('li'),x)));const t=el('p','pc-t');t.append(el('span',null,'Truco: '),document.createTextNode(p.t));b.append(ul,t);return b};
// En cada regla: su parada del viaje.
window.dibujaParada=k=>{
 const lugar=PALACIO.find(x=>x.p.some(p=>p.k===k)), p=lugar.p.find(p=>p.k===k), b=el('div','pc-1');
 const h=el('h3',null,'En tu palacio: '+p.i), a=el('a','pc-a','Ver todo el viaje');a.href='#palacio';
 b.append(h,el('p','pc-l',lugar.l),escena(p),a);return b};
// La página del palacio: el viaje completo, y el mismo viaje sin mirar.
const box=document.getElementById('palacio-viaje'); if(!box||!window.TEMAS)return;
const btn=el('button','pc-b','Practicar sin mirar'), nota=el('p','pc-n','Di la imagen y la regla en voz alta. Luego toca para ver.');
btn.type='button';nota.hidden=true;box.append(btn,nota);let n=0;
PALACIO.forEach(L=>{const s=el('div','pc-g');s.style.setProperty('--k',GRUPOS[L.g]);const h=el('h3',null,L.l);h.append(el('small',null,L.g));s.append(h);
 L.p.forEach(p=>{n++;const d=el('div','pc-p');d.id='pc-'+p.k;const m=TEMAS.find(t=>t.k===p.k), r=el('p','pc-r');
  const nom=el('a','pc-x',m.name);nom.href='#'+m.anchor;
  const ver=el('button','pc-v','Toca para ver');ver.type='button';ver.setAttribute('aria-label','Ver la parada '+n);ver.onclick=()=>{d.classList.add('ver')};
  r.append(nom,el('span','pc-i','🔑 '+p.i),ver);d.append(r,escena(p));s.append(d)});
 box.append(s)});
btn.onclick=()=>{const on=box.classList.toggle('sin');box.querySelectorAll('.ver').forEach(x=>x.classList.remove('ver'));btn.textContent=on?'Mostrar todo':'Practicar sin mirar';nota.hidden=!on};
})();
