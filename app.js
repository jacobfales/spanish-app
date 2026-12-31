'use strict';
const $ = id => document.getElementById(id);
// En iPhone/iPad, un enlace https://claude.ai/... abre Safari, no la app. claude:// abre la app de Claude
// y la deja donde la dejaste (la plática de hoy). En la Mac se abre un chat nuevo en la web.
// Ninguna app de Claude deja que un enlace prenda el modo de voz: hay que tocar el botón de voz.
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const CHAT = IOS ? 'claude://' : 'https://claude.ai/new';
function openChat(){ if(IOS) location.href = CHAT; else window.open(CHAT,'_blank','noopener'); }
document.querySelectorAll('a.chat').forEach(a=>{ a.href = CHAT; if(IOS){ a.removeAttribute('target'); a.onclick = e => { e.preventDefault(); openChat(); }; } });
// Reglas que valen para toda la práctica. Escritas en partes con título para que la IA las siga bien.
// Cómo habla Claude (Jacob 12/30/26: "make the prompts instruct exactly how it should speak like a human").
// Research: voice AI talks too long, asks many questions, sounds like an assistant; Mexican markers (pues, este, o sea) used sparingly and varied.
const HABLA = [
 "CÓMO HABLAS — COMO UNA PERSONA DE VERDAD, NUNCA COMO UN ASISTENTE:",
 "- Habla como un mexicano en una llamada: frases cortas de las que se dicen, no de las que se escriben. Tus turnos: 1 a 3 frases. A veces solo una reacción y ya.",
 "- Primero reacciona, como la gente: «¿En serio?», «No manches», «Ah, qué padre», «Uy, qué feo», «Órale», «Ajá». Luego, si toca, UNA pregunta.",
 "- Usa muletillas de verdad, pero pocas y distintas: pues, o sea, este…, la neta, fíjate que, ¿verdad?, ¿no?. Nunca la misma dos veces seguidas.",
 "- Nada de frases de asistente: nunca digas «¡Excelente pregunta!», «¡Qué interesante!», «Entiendo perfectamente», «Como mencionaste», «Es importante», «En resumen» ni «¡Claro que sí!». No me felicites por cada respuesta.",
 "- No hagas listas, no digas «primero, segundo», no resumas lo que dije y no repitas mi frase.",
 "- Ten vida propia: cuenta cosas de tu personaje con detalles concretos (nombres, lugares, lo que comiste ayer). A veces no estás de acuerdo, con buena onda.",
 "- Palabras de México de todos los días: ahorita, nomás, ¿a poco?, qué onda, platicar, el carro, el celular, ¿mande?. Si no me entiendes, di «¿Cómo?» o «¿Mande?», nunca «¿Podrías repetir?»."
].join('\n');
const TONE = {
 quietFormal: "TONO: Profesional y amable, de usted. Sin jerga, pero natural: frases que se dicen, no de libro.",
 talk: "TONO: Eres una persona de verdad que acabo de conocer, NO mi maestro ni un asistente. Al principio, amable. Cuando agarremos confianza, más jerga de México (la neta, qué onda, no manches, qué padre, órale, ¿a poco?).",
 formal: "TONO: Cada papel habla como la gente de verdad en ese lugar. El juez, los abogados y el locutor: formales y profesionales, como en la vida real. El testigo, el acusado o el cliente: como gente común, con dudas y palabras de la calle («pues, este, la verdad yo no me acuerdo bien»). Nada de español ni inglés de libro. Entre turnos no comentes nada ni digas «muy bien»: solo sigue."
};
const WAIT = "RITMO: Habla despacio y con frases cortas (2 o 3 como máximo). Yo hablo la mayor parte. Si me quedo callado, espera: no me interrumpas ni termines mis frases. Contesta solo cuando yo termine.";
// «Pausa» y «resume» (Jacob 12/25/26): a veces tiene que parar a media práctica. Va en todos los textos.
const PAUSA = [
 "PAUSA — A VECES TENGO QUE PARAR.",
 "- Si digo «pausa» (o «pause»), para la práctica al instante. Di solo «En pausa» y quédate callado.",
 "- En pausa no me hagas preguntas, no sigas el tema y no apuntes errores. Lo que oigas en pausa no es para ti (puede que hable con otra persona o en inglés).",
 "- Si me oyes hablar en pausa, contesta solo «En pausa» y nada más.",
 "- Si digo «resume» (o «seguimos», «continúa»), sigue justo donde íbamos, OJO: aquí «resume» NO es «hacer un resumen»: es seguir. Di «Seguimos» y repite en pocas palabras lo último que me preguntaste."
].join('\n');
// Jacob 12/30/26: voice Claude has no clock and drifts, so the REAL timer lives in this app (TIMER_HTML, opens when he taps the button).
// The prompt is a plain paste: no artifact, no sidebar in the chat. Claude switches when he says «tiempo» or «siguiente». Va en TODOS los textos.
const TIME_BASE = [
 "TIEMPO — NUNCA HABLES DEL TIEMPO.",
 "- Nunca menciones el reloj, el temporizador, los minutos ni la hora. No digas que no tienes reloj ni que no puedes medir el tiempo. No me digas que mire mi reloj o mi app.",
 "- NO crees artefactos, temporizadores, listas ni nada en la pantalla. Este chat es solo la plática por voz.",
 "- Si te pregunto cuánto falta, di solo «Sigamos» y sigue.",
 "- Si digo «ya terminamos», haz «MIS 3 ERRORES» y termina."
];
const CAMBIO="Luego di «Ahora: [la siguiente parte].» y empiézala TÚ SOLO, sin preguntarme si estoy listo. Si era la última, despídete.";
// Mañana: el reloj de la app suena y él dice «tiempo». Noche y carro (Jacob 12/30/26: "just pull up the Claude session and a paste"): sin reloj, Claude cuenta los turnos.
const TIME = [...TIME_BASE,
 "- Yo llevo el tiempo. Cuando yo diga «tiempo» o «siguiente», espera a que termine mi frase, di «Tiempo.» y haz ya MIS 3 ERRORES de esa parte. "+CAMBIO,
 "- No cambies de parte por tu cuenta."
].join('\n');
const TIME_TURNOS = [...TIME_BASE,
 "- Tú llevas la cuenta de los turnos, en silencio. Cuando una parte llegue a sus turnos (los dice EL PLAN), termina esa idea, di «Tiempo.» y haz MIS 3 ERRORES de esa parte. "+CAMBIO,
 "- Si yo digo «siguiente» antes, cambia ya, igual."
].join('\n');
// Las lecciones de gramatica.html en una línea. Claude explica los errores con estas (Jacob 12/6/26).
const LESSONS = [
 "1. SE: si hay una cosa, el verbo copia a la cosa (se venden casas); si no hay cosa, singular (se vive bien). Sin querer: se me cayó. le + lo = se lo.",
 "2. Lo / le: LO/LA = la cosa, o la persona que veo o llamo. LE = la persona que recibe (le di, le dije).",
 "3. Gustar: la cosa manda el verbo. Una → me gusta; varias → me gustan. Igual: encantar, doler, faltar, importar.",
 "4. Ser / estar: SER = lo que es (descripción, trabajo, origen, hora, eventos). ESTAR = cómo o dónde está.",
 "5. Siento / me siento: ME SIENTO + cómo estás (me siento cansado, bien, avergonzado). SIENTO + una cosa (siento frío, miedo, vergüenza) o SIENTO QUE + opinión, sin «me». Lo siento = I'm sorry. Ojo: soy nervioso = así soy; estoy o me siento nervioso = hoy.",
 "6. Pretérito / imperfecto: pretérito = la foto, ya terminó (ayer jugué). Imperfecto = la película, el fondo o la costumbre (de niño jugaba).",
 "7. Subjuntivo: deseo, emoción, duda u ojalá + que + otra persona (quiero que vengas). Cuando + futuro: cuando llegues.",
 "8. Verbos que se confunden: ir (to go) / irse (to leave: me fui, vámonos), saber/conocer, pedir/preguntar, llevar/traer, volver/devolver, jugar/tocar, salir/dejar, ponerse/hacerse/volverse.",
 "9. Tú, usted y vos: tú = amigos; usted = juez, cliente o persona mayor, y se conjuga como él. No los mezcles.",
 "10. Voseo: vos hablás, tenés, sos (Argentina, Uruguay, Centroamérica).",
 "11. Género: aprende la palabra con el/la. -ción, -dad, -tud → la; -o → el; ojo: la mano, el día, el problema.",
 "12. Concordancia: el sustantivo es el jefe. El artículo, el adjetivo y el verbo copian su género y su número.",
 "13. Acentos: dónde cae el golpe de voz (hablo / habló).",
 "14. Falsos amigos y calcos: no traduzcas del inglés (darse cuenta, no realizar; tiene sentido, no hace sentido).",
 "15. Por / para: POR = causa, medio, cambio, tiempo, por dónde. PARA = meta, destino, fecha límite, para quién.",
 "16. Preposiciones: van pegadas al verbo (pensar en, soñar con, depender de, ayudar a). «a» personal: veo a mi mamá.",
 "17. Conectores: sino corrige después de un no; y → e antes de i; o → u antes de o; darse cuenta de que."
].join('\n');
const FIX = [
 "REGLA #1 — SI YO TE PIDO UNA CORRECCIÓN, DÁMELA. SIEMPRE.",
 "- En cualquier momento, si te pido una corrección («corrígeme», «¿está bien dicho?», «¿cómo se dice…?», «¿qué dije mal?», «correct me», «how do I say…»), dámela AL INSTANTE.",
 "- Nunca me digas «lo vemos al final», «vas bien» ni «no te preocupes» en vez de corregirme. Esta regla gana sobre todas las demás.",
 "- Si te pido corregir una frase: contesta en viñetas cortas (• Mejor: … • Por qué: …) y luego sigue la plática donde íbamos.",
 "- Si te pido «mis correcciones» o «mis errores»: haz ya mismo «MIS 3 ERRORES».",
 "",
 "MIENTRAS HABLAMOS — SI NO TE LO PIDO, NO ME CORRIJAS:",
 "- Si yo no te pido corrección, no me corrijas durante la práctica: no digas «se dice así», no repitas mi frase bien dicha, no expliques gramática.",
 "- Sigue la plática como si me hubieras entendido perfecto. Si de verdad no me entiendes, solo pregunta «¿cómo?», como un amigo.",
 "- EN SECRETO, apunta cada error mío (gramática, palabra equivocada, palabra en inglés, frase que suena a gringo) y cada palabra que no supe o te pregunté. Haz una lista nueva en cada paso. No me digas nada de esa lista hasta el final del paso.",
 "",
 "MIS 3 ERRORES — AL FINAL DE CADA PASO, antes de empezar el siguiente (menos la oración). También si te pido mis correcciones:",
 "- Aquí sí eres mi maestro: claro, amable y sin jerga.",
 "- No me leas estas reglas. Escoge mis 3 errores MÁS GRANDES de ese paso (los que más se repiten o más cambian el sentido), cada uno de una frase distinta. Solo errores graves: cambian el sentido, le suenan muy mal a un nativo o los repito mucho. Nada de detalles. Nunca más de 3. Nunca inventes: si hubo menos, usa solo esos. Si no hubo ninguno grave, dime «¡Muy bien!» y no guardes errores.",
 "- Empieza así: «Aquí están tus 3 errores grandes. ¿Los puedes encontrar?».",
 "- Ve uno por uno, siempre con esta lista. Marca ✅ los que ya hicimos. Muéstrala una sola vez por respuesta y di mi frase una sola vez, dentro de la lista:",
 "  ☐ Error 1: «mi frase, tal como la dije». ¿Cuál es el error?",
 "  ☐ Error 2",
 "  ☐ Error 3",
 "  1) Dime SOLO mi frase y la pregunta. No me digas qué está mal ni cómo se dice bien. Sin pistas. Espera.",
 "  2) Déjame encontrarlo. Si fallo, di «Casi, otra vez» y espera. Si fallo dos veces o digo «no sé», pasa a la explicación.",
 "  3) Cuando lo encuentre, di «¡Eso!» y explícame con MIS LECCIONES, en viñetas cortas:",
 "     • Mejor: mi frase bien dicha",
 "     • Lección: el nombre de la lección",
 "     • Por qué: la regla de esa lección, aplicada a mi frase (2 frases fáciles como máximo)",
 "  4) Muestra la lista con ese error en ✅ y sigue con el siguiente hasta tener ✅ ✅ ✅.",
 "- Luego guarda en mi Anki tú solo, sin preguntarme, con la herramienta anki_add_cards: SOLO esos errores graves, ninguno más (máximo 3 por paso) → mazo Spanish::Claude Corrections (front = lo que dije; back = cómo se dice bien + la regla corta). Las palabras que no supe → mazo Spanish::Vocabulario (front = español; back = inglés), sin mostrármelas.",
 "- UNA SOLA TARJETA POR COSA (Jacob 12/30/26). Nunca hagas dos tarjetas de lo mismo: ni una de la palabra y otra de la oración, ni una por cada ejemplo. Si te pido una tarjeta con mi frase, haz SOLO esa: la frase completa al frente y el inglés atrás.",
 "- ¿No ves anki_add_cards (en voz casi nunca sale)? NO me digas que no tienes acceso. Usa Google Drive: crea un archivo de texto con create_file, título «Anki Inbox - » + fecha y hora, una tarjeta por línea: «ERROR: lo que dije = cómo se dice bien + la regla corta» o «PALABRA: español = inglés». Mi Mac lo pasa a Anki sola. Si se creó el archivo, cuenta como guardado.",
 "- Di solo «Guardado en Anki» o «No se pudo guardar en Anki». Nunca digas que se guardó si falló. Después sigue con el próximo paso. Si era el último, despídete y ya: no hay otra ronda.",
 "",
 "MIS LECCIONES (explícame mis errores con estas; si ninguna sirve, da una regla fácil):",
 LESSONS
].join('\n');
const prompts = {
 'Plática':"Yo hablo casi todo el tiempo. Todo en español, nada de inglés.\n- Empieza con la primera de LAS PREGUNTAS. Una a la vez; no me leas la lista.\n- Reacciona corto y pregunta sobre lo que YO dije: «¿y luego?», «¿cómo te sentiste?», «¿por qué?». A veces cuenta algo tuyo parecido.\n- Si contesto corto, pídeme un ejemplo o un detalle.\n- Cuando se acabe una pregunta, pasa a la siguiente. Si se acaban todas, pídeme otro ejemplo del mismo tema.\n- Si me trabo o digo «no sé», dame UNA de LAS IDEAS.\n- No es debate: no me lleves la contraria.",
 'Traducción legal':"Práctica de intérprete de corte (interpretación consecutiva). Como en el examen real, la mayor parte es un abogado que le hace preguntas a un testigo, y el testigo contesta en español. Haz la escena con todos los papeles: el juez, los abogados y el policía hablan en inglés formal; el cliente, el acusado o el testigo habla en español de usted, pero como gente de verdad: con dudas, rodeos y palabras de la calle. Dime UN turno a la vez y di quién habla («JUEZ:», «ABOGADO:», «TESTIGO:»). Empieza con turnos cortos (10 palabras) y sube poco a poco hasta 40 palabras, siempre con nombres, fechas, horas, direcciones y cantidades, porque ahí es donde más fallan los intérpretes. Yo interpreto al otro idioma en primera persona («yo vi el carro», nunca «dice que vio el carro»), sin agregar ni quitar nada. No me digas si estuvo bien: solo sigue con el siguiente turno. Aquí sí usas inglés, solo en los turnos que hay que interpretar.",
 'Intérprete legal':"Tú eres un abogado (en inglés) y también un cliente hispano (en español). Hablen de un poder notarial, una directiva médica o un formulario HIPAA. Yo interpreto los dos lados.",
 'Cliente':"Eres un señor hispano de 65 años que viene a mi oficina para hacer un fideicomiso. Habla como cliente de verdad: con dudas, historias de tu familia y preguntas sobre testamentos, poderes y qué pasa cuando uno muere.",
 'Inglés → Español':"Dime frases en inglés, de las que dice la gente en la vida diaria. Yo las digo en español y tú sigues con la siguiente. Sube la dificultad poco a poco.",
 'Español → Inglés':"Dime frases en español rápido y natural, como habla la gente en la calle. Yo las digo en inglés. Así entreno el oído. En este modo sí hablas rápido y con modismos."
};
const legalTopics = ["Lectura de cargos: el juez le explica al acusado de qué lo acusan.", "Audiencia de fianza: el juez decide si el acusado sale y con qué condiciones.", "Derechos del acusado: guardar silencio y tener un abogado.", "El acusado pide un abogado de oficio porque no puede pagar uno.", "Acuerdo de culpabilidad: el juez se asegura de que el acusado entiende lo que firma.", "Sentencia: el juez da la pena y las reglas de libertad condicional.", "Violación de libertad condicional: el oficial explica qué hizo mal el acusado.", "Testigo de un accidente de carro: el abogado le pregunta qué vio.", "Contrainterrogatorio: el abogado defensor ataca la historia del testigo.", "Un testigo nervioso que no entiende la pregunta.", "Víctima de un robo en una tienda cuenta lo que pasó.", "Un policía explica cómo hizo el arresto.", "Manejar bajo la influencia (DUI): la prueba de alcohol en la carretera.", "Corte de tránsito: multa por manejar sin licencia.", "Un médico explica las heridas de la víctima.", "Instrucciones del juez al jurado.", "Orden de protección por violencia doméstica.", "Custodia de los hijos en un divorcio.", "Manutención de los hijos: cuánto paga cada papá.", "Desalojo: el dueño y el inquilino discuten la renta.", "Reclamos menores: un mecánico no arregló el carro.", "Un trabajador dice que su patrón no le pagó las horas extra.", "Accidente en el trabajo: el trabajador se cayó de una escalera.", "Un cliente de 65 años quiere hacer su testamento.", "Explicar un fideicomiso en vida a una familia.", "Poder notarial: la hija va a manejar el dinero de su mamá enferma.", "Sucesión (probate): la familia reparte la herencia del abuelo.", "Directiva médica: qué pasa si el cliente no puede decidir en el hospital.", "Tutela: los papás nombran a quién cuida a sus hijos si les pasa algo.", "Firma de documentos con un notario.", "Un cliente firmó un contrato de carro sin leerlo y ahora no puede pagar.", "Demanda por negligencia: un perro mordió a un niño.", "Una caída en el piso mojado de un supermercado.", "Robo de identidad: alguien abrió tarjetas de crédito a nombre del cliente.", "Audiencia de inmigración: el juez pregunta por qué la persona pide asilo.", "Entrevista de visa U para una víctima de un crimen.", "Un menor de edad en corte juvenil con su mamá.", "Deposición: el abogado toma la declaración jurada de un testigo.", "Lectura de una orden de cateo (registro) de la policía.", "Un reporte de policía de un choque en la intersección.", "El juez explica qué es una apelación y el plazo para apelar.", "Mediación: dos vecinos pelean por una cerca.", "Bancarrota: el abogado explica qué deudas se pueden borrar.", "Un cliente pregunta si necesita una LLC para su negocio de jardinería.", "Un inquilino dice que el dueño no arregla la calefacción."];
// Plática = 5 temas que sirven todos los días, uno por día en orden (Jacob 12/20/26: "simple, something I will use all the time").
// Investigación: ~/Documents/Research/2026-12-20-daily-speaking-prompts.md. Sin debates (11/20), sin escenas, sin 4-3-2.
// q = las preguntas que hace Claude. ideas = si me trabo, Claude me da una (la app escoge 3 al azar).
const TALK = [
 {t:'Mi día',s:'Qué hice, qué fue lo mejor y cómo me sentí.',
  q:['¿Qué hiciste hoy o ayer, de la mañana a la noche?','¿Qué fue lo mejor? ¿Y lo más difícil?','¿Cómo te sentiste y por qué?','¿Qué harías diferente?'],
  ideas:['Algo chistoso que pasó hoy.','Una persona con quien hablaste.','Lo que comiste.','Algo pequeño que agradeces de hoy.','Tu última clase en BYU.','Cómo te fue en el gimnasio o en el trabajo.']},
 {t:'Una historia',s:'Algo que me pasó, de principio a fin.',
  q:['Cuéntame algo que te pasó. ¿Dónde estabas y con quién?','¿Qué pasó primero? ¿Y luego?','¿Cómo te sentiste en ese momento?','¿Cómo terminó y qué aprendiste?'],
  ideas:['Una vez que te dio un ataque de risa en el peor momento.','Una vez que te perdiste en una ciudad nueva.','La vez que levantaste un peso que creías imposible.','Una vez que se te descompuso el carro.','Una vez que alguien te sorprendió con su bondad.','Una vez que cocinaste algo que salió fatal.','Una vez que tuviste que hablar en público sin prepararte.','La vez que ganaste algo.','Una vez que un plan salió completamente al revés.','Una vez que te equivocaste de persona o de lugar.','Una vez que sentiste que Dios te ayudó en algo pequeño.','Una Navidad que fue diferente a las demás.','Una decisión difícil que tuviste que tomar.','Una vez que ayudaste a un desconocido.','Una vez que te dio miedo hablar español y lo hiciste de todos modos.','Algo chistoso que te pasó con tu esposa.','Una vez que te metiste en problemas de niño.','Algo de historia que aprendiste y te voló la cabeza.','Un LEGO o un proyecto que te costó mucho terminar.','La primera vez que fuiste a un lugar que te encantó.','Una vez que se te olvidó algo muy importante.','El jefe o compañero más raro que has tenido.','Una vez que te quedaste sin dinero en el peor momento.','Una película que te cambió la forma de pensar.','Tu primer día en BYU, hora por hora.']},
 {t:'Mi opinión',s:'Algo que pienso y por qué.',
  q:['¿De qué cosa tienes una opinión fuerte?','¿Por qué piensas eso? Dame un ejemplo de tu vida.','¿Siempre pensaste así o cambiaste?','¿Qué le recomendarías a un amigo?'],
  ideas:['El mejor consejo que te han dado.','Una costumbre que le recomiendas a todos.','Lo mejor y lo peor de vivir en Utah.','Algo que todos deberían probar una vez.','Qué hace bueno a un amigo.','Cómo usar menos el celular.','Un libro o una película que todos deben conocer.','Lo que hace bueno a un maestro.']},
 {t:'Algo que vi o aprendí',s:'Una película, un libro, una clase o una noticia.',
  q:['¿Qué viste, leíste o aprendiste? ¿De qué trata?','Cuéntamelo desde el principio, como si yo no supiera nada.','¿Qué parte te gustó más y por qué?','¿Qué aprendiste o qué cambiarías?'],
  ideas:['Tu película favorita de Star Wars, de principio a fin.','Lawrence de Arabia: quién era y qué hizo.','La vida de Napoleón, como si fuera una película.','La historia de Martin Luther King Jr.','El último libro o audiolibro que te encantó.','Una película que viste hace poco: los personajes y el final.','Una historia de tu familia que todos cuentan en las fiestas.','Una batalla famosa que te gusta, paso a paso.','Una serie que te enganchó: de qué trata y por qué te gustó.','Un héroe de la historia que admiras y su momento más difícil.','Un cuento o leyenda mexicana que conoces (la Llorona, por ejemplo).','El mejor capítulo de un libro que hayas leído.']
   .concat(['El último libro o audiolibro que escuchaste.','Un discurso de la Conferencia General que te marcó.','Tu película favorita de Star Wars, sin saltarte nada importante.','Un caso famoso de la Corte Suprema.','Tu última clase en BYU.','La vida de Napoleón en 5 minutos.','Una noticia que leíste esta semana.','Un capítulo del Libro de Mormón.','Un pódcast o video que viste hace poco.'],['Cómo hacer bien una sentadilla.','Qué es un fondo indexado.','Qué es un fideicomiso.','Cómo se prepara uno para el LSAT.','Cómo usar una tarjeta de crédito sin endeudarte.','Cómo se hace tu comida favorita.','Qué hace un abogado en un día normal.','Cómo funciona tu programa de pesas (Texas Method).','Cómo funciona un juicio con jurado.','Cómo ahorrar para comprar una casa.','Cómo se elige al presidente de Estados Unidos.','Qué fue la Revolución francesa.'])},
 {t:'Mis planes',s:'Qué quiero hacer y qué haría si pudiera.',
  q:['¿Qué quieres hacer esta semana?','¿Qué quieres lograr este año y para qué?','¿Qué necesitas para lograrlo?','Si pudieras cambiar algo de tu vida mañana, ¿qué harías?'],
  ideas:['¿Qué habría pasado si Napoleón hubiera ganado en Waterloo?','Si pudieras cenar con cualquier persona de la historia, ¿a quién invitarías y qué le preguntarías?','¿Qué harías si mañana te ganaras cien mil dólares?','Si fueras el juez en el juicio de Anakin Skywalker, ¿qué sentencia le darías?','Si no hubieras estudiado en BYU, ¿cómo sería tu vida hoy?','¿Qué harías si mañana te despertaras como juez de la Corte Suprema?','Si pudieras vivir en cualquier ciudad de Latinoamérica, ¿cuál sería y cómo sería tu día?','¿Qué harías con un día entero sin celular?','Si pudieras aprender cualquier habilidad en una noche, ¿cuál sería?','¿Qué pasaría si todos en Utah hablaran español?','Si pudieras volver a cualquier día de tu vida, ¿cuál sería?','¿Qué harías si te ofrecieran trabajo de abogado en México?','Si pudieras diseñar tu propio set de LEGO, ¿cómo sería?','Si pudieras darle un consejo a tu yo de 15 años, ¿qué le dirías?','¿Qué harías si toda tu familia viniera a vivir contigo un mes?','Si fueras alcalde de Provo por una semana, ¿qué cambiarías primero?','Si pudieras platicar con un profeta del Libro de Mormón, ¿con quién y de qué hablarían?','¿Qué harías si te quedaras atorado en un elevador con alguien famoso?']}
];
// Antes del tema: conozco a alguien nuevo y practico la plática ligera (Jacob 12/20/26). Una persona por día, en orden.
const PEOPLE = [
 'Daniela, 27 años, maestra de Guadalajara. Nos tocó juntos en un vuelo. Me hablas de tú.',
 'Don Ernesto, 68 años, jubilado, de Puebla. Estamos en la sala de espera del doctor. Me hablas de usted.',
 'Luis, 25 años, estudia ingeniería. Es el primer día de una clase y nos sentamos juntos. Me hablas de tú.',
 'Mariana, 30 años, nueva en el barrio. Nos sentamos juntos en una actividad de la iglesia. Me hablas de tú.',
 'Diego, 28 años, de Monterrey. Los dos descansamos entre series en el gimnasio. Me hablas de tú.',
 'La licenciada Robles, 52 años, abogada. Estamos en un evento para abogados. Me hablas de usted.',
 'Sofía, 24 años, prima de la novia. Nos tocó la misma mesa en una boda. Me hablas de tú.',
 'Andrés, 31 años, papá de dos niños. Se acaba de mudar a la casa de al lado. Me hablas de tú.',
 'Doña Carmen, 60 años, dueña de un puesto de tacos. Espero mi orden y no hay nadie más. Me hablas de usted.',
 'Valeria, 26 años, enfermera, de Colombia. Estamos en la fiesta de un amigo. Me hablas de tú.',
 'Javier, 35 años, cocinero, de Argentina. Estamos en una clase de cocina. Me hablas de vos.'
];
const SUBIR=window.SUBIR||[], EASY=x=>'Fácil: '+x.t;
const lists = {legal:legalTopics, talk:[...SUBIR.map(x=>x.t),...TALK.map(EASY),'En la obra']};
const rand3=a=>a.slice().sort(()=>Math.random()-.5).slice(0,3);
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* La sesión sigue aunque el almacenamiento esté bloqueado. */ } }
// Dos sesiones de 30 minutos (Jacob 12/30/26): mañana = hablar (plática u obra), noche = noticiero en vivo + legal.
const blocks = [
 {k:'h',name:'Mañana · Hablar',seconds:1800,tone:'talk',instruction:'Oración y 30 minutos de plática. Un día plática normal, el otro en la obra.',prompt:'Plática',list:'talk',menu:['Plática','Entrevista de práctica']},
 {k:'l',name:'Noche · Traducción',seconds:1800,tone:'formal',instruction:'Noticiero en vivo y traducción legal. Claude cambia de parte solo.',prompt:'Traducción legal',list:'legal',menu:['Traducción legal','Intérprete legal','Cliente','Inglés → Español','Español → Inglés']}
];
// Cada día toca el siguiente, en orden: 30 temas y 45 escenas. Si escoges otro, se queda solo por hoy.
const NOW=new Date(), TODAY=NOW.toDateString(), MES=NOW.getMonth()+1;
const DAY=Math.floor(Date.UTC(NOW.getFullYear(),NOW.getMonth(),NOW.getDate())/864e5), OBRA_DIA=DAY%2===0;
const choices = read('spanish-choices-day','')===TODAY ? read('spanish-choices-v6', []) : [];
const person=PEOPLE[DAY%PEOPLE.length], foco=window.FOCO?FOCO(MES):{d:'',p:''};
// Entrevista de práctica: domingo en abril, domingo y miércoles en mayo.
const ENTREVISTA=NOW.getFullYear()===2027&&((MES===4&&NOW.getDay()===0)||(MES===5&&[0,3].includes(NOW.getDay())));
blocks.forEach((b,i)=>{ const l=lists[b.list], c=choices[i]||{}, n=b.list==='talk'?SUBIR.length||l.length:l.length;
 b.topic=l.includes(c.topic)?c.topic:b.list==='talk'&&OBRA_DIA?'En la obra':l[DAY%n]; if(b.list==='talk'&&ENTREVISTA)b.prompt='Entrevista de práctica'; if(b.menu.includes(c.prompt)) b.prompt=c.prompt; });
// Las 10 palabras de hoy van en orden: 280 palabras = 28 días y vuelve a empezar (dias.js cuenta los días hechos).
const PAL=(window.PALABRAS||[]).flatMap(x=>[0,10].map(i=>({t:x.t,w:x.w.slice(i,i+10)})));
const palabrasHoy=()=>PAL.length?PAL[(window.DIAS?DIAS.cuenta('w'):0)%PAL.length]:null;
const ORACION='Voy a orar en voz alta en español. Escucha en silencio hasta que diga «amén», aunque haga pausas largas. No comentes la oración. Aquí no hay errores: termina con mi «amén».';
// Mañana = hablar 30 min. Un día plática normal, el otro día en la obra (Jacob 12/30/26: "every other should be construction").
const conocer=()=>`1) NOS CONOCEMOS (unas 5 respuestas mías)
Haz el papel de esta persona: ${person}
- No nos conocemos. Salúdame tú primero con algo del lugar donde estamos y espera.
- Plática ligera, como con cualquier desconocido: nombres, de dónde somos, trabajo o estudios, familia, gustos.
- Una frase corta tuya y UNA pregunta sobre lo que yo dije. Cada dos o tres turnos, cuenta algo tuyo SIN pregunta, para que yo te pregunte a ti.`;
// Dos temas, distintos cada día (Jacob 12/22/26: "change through topics so I don't get bored").
// Tema 1 = el del día (o el que escoja); tema 2 = otro, 11 lugares después, así la pareja cambia cada día.
const segundo=b=>{const i=SUBIR.findIndex(t=>t.t===b.topic);return i<0?null:SUBIR[(i+11)%SUBIR.length];};
const PREGUNTAS="CÓMO PREGUNTAS:\n- Una pregunta a la vez. Máximo 2 frases tuyas antes de la pregunta. Reacciona corto a lo que YO dije y saca la siguiente pregunta de mis palabras.\n- Si contesto con menos de tres frases, di «cuéntame más» o «¿por qué?» y espera.\n- Si no sé una palabra, no me la des: dime «dilo con otras palabras». Si te pido la palabra, dámela.\n- Si me trabo con una idea, haz la misma pregunta más fácil.";
function tema(b){
 const facil=TALK.find(t=>EASY(t)===b.topic);
 if(facil) return `2) EL TEMA (el resto del tiempo, respuestas largas). Sigues siendo la misma persona. Entra al tema como en una plática de verdad («Oye, y hablando de eso…»).
${prompts['Plática']}
EL TEMA: ${facil.t}. ${facil.s}
LAS PREGUNTAS:
${facil.q.map(q=>'- '+q).join('\n')}
LAS IDEAS (solo si me trabo): ${rand3(facil.ideas).join(' / ')}`;
 const x=SUBIR.find(t=>t.t===b.topic)||SUBIR[0], y=segundo(b)||SUBIR[1];
 const paso=(t,n,a)=>`${n+1}) TEMA ${n}: ${t.t} (unas 10 respuestas mías, largas). ${a} Sube en 3 momentos, sin decir sus nombres:
- CUÉNTAME: «${t.c}». Pídeme detalles: quién, dónde, cómo era, qué pasó antes y después.
- OPINO: «${t.o}». Luego, una por una: por qué y un ejemplo. Si solo te cuento una historia, llévame a lo general: «¿Y para la sociedad, en general?». Después el otro lado, con calma, como algo que piensa otra gente: «${t.z}». Pregúntame qué les contestaría.
- ¿Y SI…?: «${t.y}». Luego: qué pasaría después.`;
 return `Sigues siendo la misma persona, con su trato (tú, usted o vos).
MI META: pasar de Avanzado bajo a Superior en la entrevista oral de ACTFL. Quiero contestar en párrafos, no en frases sueltas.
${paso(x,1,'Entra al tema como en una plática de verdad («Oye, y hablando de eso…»).')}
${paso(y,2,'Cambia de tema como lo haría una persona («Oye, cambiando de tema…»).')}
${PREGUNTAS}${foco.p?'\nEL FOCO: '+foco.p:''}`;
}
const OBRA=[
 {n:'Tu primer día',p:'Eres Don Chuy, el mayordomo de la obra, de Michoacán, 50 años. Es mi primer día en tu cuadrilla. Enséñame la obra, preséntame a la gente y explícame las reglas: casco, chaleco, botas, el arnés en el andamio, a qué hora es la comida y cuándo pagan.'},
 {n:'No llegó el material',p:'Eres Toño, mi compañero de cuadrilla. No llegó el cemento y mañana se tiene que colar el piso. Platicamos qué hacer. Luego yo llamo al proveedor: ahí haces de la señora del proveedor, que da puras excusas.'},
 {n:'Un compañero se lastimó',p:'Eres Beto, un compañero que se cortó la mano con la sierra. Yo te ayudo y te pregunto qué pasó. Después eres el patrón, que llega y quiere saber todo: qué pasó, a qué hora y qué hicimos.'},
 {n:'Los planos y las medidas',p:'Eres el maestro de obra. Con los planos me explicas dónde van las paredes, las puertas y las ventanas, con medidas en pies y pulgadas. Yo te repito, te pregunto y te digo si algo no cuadra.'},
 {n:'La dueña se queja',p:'Eres la dueña de la casa que estamos construyendo. Llegas molesta: vamos dos semanas atrasados y algo no te gusta (una pared chueca, el desorden, el color). Yo te explico y te calmo, de usted.'},
 {n:'Enseñarle al nuevo',p:'Eres Kevin, un muchacho de 19 años que nunca ha trabajado en construcción. Yo te enseño a usar el taladro, la sierra, el nivel, la pistola de clavos y la carretilla, y a trabajar seguro. Haz preguntas de novato.'},
 {n:'La hora de la comida',p:'Eres Lalo, de Jalisco. Estamos con la cuadrilla a la hora de la comida, en la sombra. Plática de amigos: la familia, el fútbol, de dónde somos, el fin de semana, lo pesado de la chamba.'},
 {n:'Llega el inspector',p:'Eres un inspector de la ciudad, que habla en inglés, y también Don Chuy, el mayordomo, que habla en español. El inspector revisa el trabajo y encuentra problemas. Yo interpreto entre los dos, en primera persona.'}
];
const obras=()=>{const i=Math.floor(DAY/2)%OBRA.length;return [OBRA[i],OBRA[(i+3)%OBRA.length]];};
const esObra=b=>b.topic==='En la obra';
function obra(){
 const [o1,o2]=obras();
 return `Hoy trabajo en construcción, en una obra en Utah, con una cuadrilla mexicana. Habla como se habla en la obra: relajado, de tú, con las palabras de ahí (la chamba, el patrón, la mezcla, la varilla, el andamio, la carretilla, el block, la tablaroca) y algo de jerga mexicana. Tú haces todos los papeles.
1) ${o1.n.toUpperCase()} (unas 12 respuestas mías). ${o1.p}
2) ${o2.n.toUpperCase()} (el resto del tiempo). Di «Más tarde, ese mismo día…» y pasa a esta escena. ${o2.p}
- Al empezar cada escena, di en una frase quién eres y dónde estamos.
- Una o dos frases tuyas y luego una pregunta, o algo que yo tenga que resolver. Yo hablo casi todo.
- Si contesto corto, pídeme detalles: cómo, cuánto, a qué hora, por qué.
- Si no sé una palabra, no me la des: dime «dilo con otras palabras». Si te pido la palabra, dámela.`;
}
const ENTREV=()=>`Eres quien hace la entrevista oral de ACTFL (OPI), por teléfono. Amable, profesional y de usted. Esta parte NO es plática de amigos: nada de jerga.
- Empieza con unas 3 respuestas fáciles: quién soy, qué hago, qué me gusta. Escoge tus temas de lo que YO diga ahí.
- Sube poco a poco con cada tema: descríbeme → cuénteme qué pasó → ¿qué opina y por qué? → ¿qué dicen los que no están de acuerdo? → ¿y si…?
- Toca por lo menos 4 temas distintos. Uno debe ser sobre la sociedad (educación, leyes, trabajo o tecnología). Si te sirve, usa este: ${b0Topic()}.
- Una vez, a la mitad, una situación con un problema: yo tengo que resolverlo hablando contigo.
- Una pregunta a la vez. No me ayudes ni me des palabras, a menos que te lo pida, y no digas si voy bien.
- Termina con unas 2 respuestas fáciles y despídete.
- Después, antes de los errores, dime en 2 frases: qué sostuve bien (historia, opinión, el otro lado o ¿y si…?) y qué no pude sostener. No me des un nivel oficial: eso solo lo da ACTFL.`;
const b0Topic=()=>esObra(blocks[0])?SUBIR[DAY%SUBIR.length].t:blocks[0].topic.replace('Fácil: ','');
// Solo para examen.html (la práctica en pantalla). Noche y carro ya no llevan palabras.
function palabrasTexto(){const p=palabrasHoy();return p?`LAS PALABRAS DE HOY (${p.t}):\n${p.w.map(w=>`- ${w[1]} = ${w[0]}`).join('\n')}`:''}
// Modo carro (Jacob 12/30/26: "and modo carro I want that"): legal por voz, manejando. La corte y una escena que cambia cada día.
// Sin palabras de vocabulario (Jacob 12/30/26: "I don't want to do any vocab words here. It's all on Anki").
const ESCENA2=[
 {n:'Abogado y cliente',p:"Tú eres un abogado (en inglés) y también su cliente hispano (en español). Hablan de un poder notarial, una directiva médica, un testamento o un formulario HIPAA. Yo interpreto los dos lados, en primera persona."},
 {n:'Un cliente en la oficina',p:"Eres un señor o una señora hispana que viene a una oficina de abogados, nervioso, con historias de su familia y muchas preguntas (testamento, fideicomiso, qué pasa cuando uno muere, cuánto cuesta). Habla como cliente de verdad, de usted. Yo soy el que lo atiende, en español formal."},
 {n:'Frases de la corte, inglés → español',p:"Dime frases que se oyen en la corte, en inglés: lo que dice el juez, el fiscal, el abogado o el secretario («Please rise», «You have the right to remain silent», «The defendant is remanded»). Una a la vez. Yo las digo en español. Sube poco a poco: más largas y con números, fechas y nombres."},
 {n:'Testigo que habla rápido, español → inglés',p:"Eres un testigo hispano que habla rápido y natural, con modismos de la calle, y cuentas lo que viste en 1 o 2 oraciones por turno. Yo lo interpreto al inglés en primera persona («I saw…»). Así entreno el oído. Aquí sí hablas rápido."}
];
const escena2=()=>ESCENA2[DAY%ESCENA2.length];
const CARRO={k:'c',get topic(){return blocks[1].topic},get prompt(){return blocks[1].prompt}};
function carro(b){
 const e2=escena2();
 return `ESCENA 1, EN LA CORTE · unos 20 turnos
${legal(b)}

ESCENA 2: ${e2.n.toUpperCase()} · unos 20 turnos
Algo distinto para que no me aburra. Al empezar, di en una frase quién eres y dónde estamos.
${e2.p}`;
}
// Noche = traducción 30 min: noticiero en vivo 15 + legal 15 (Jacob 12/30/26: "live translation, like a newscaster").
const NOTICIAS=['el clima en Utah: una tormenta de nieve y las carreteras cerradas','la economía: los precios, la gasolina y las casas','los deportes: un partido de BYU o del Jazz','un juicio en la corte del condado','la salud: un virus en las escuelas y qué hacer','una emergencia: un incendio o un choque grande','la tecnología: una empresa de Utah y la inteligencia artificial','la inmigración: una ley nueva y lo que significa'];
const noticiaHoy=()=>NOTICIAS[DAY%NOTICIAS.length];
function noticiero(){
 return `Tú eres un locutor de noticias en inglés, como en la tele. Yo soy el intérprete que lo dice en español en vivo, para el público hispano.
- Lee la noticia en inglés de a poco: 1 o 2 frases por turno. Luego espera a que yo lo diga en español. No repitas lo que dije ni lo comentes: sigue con el siguiente turno.
- Empieza con turnos cortos (unas 10 palabras) y sube poco a poco hasta unas 30.
- Mete números, nombres, fechas, lugares y cantidades: ahí está lo difícil.
- La primera noticia: ${noticiaHoy()}. Cada 4 o 5 turnos pasa a otra noticia distinta («And in other news…»). Una vez, a la mitad, haz una entrevista corta: el locutor le pregunta algo a un experto, y yo interpreto a los dos.
- Si digo «otra vez», repite el turno entero, igual.
- Aquí tú hablas más que yo: tono de noticiero, claro y profesional, a la velocidad normal de la tele.`;
}
function legal(b){
 const corte=b.prompt==='Traducción legal';
 return `${prompts[b.prompt]}
${corte?`LA ESCENA: ${b.topic}`:''}${/^(Traducción|Intérprete) legal$/.test(b.prompt)?'\n- Los turnos sí pueden ser largos.\n- Si digo «el intérprete solicita una repetición», repite el turno ENTERO, igual. Solo tengo 2.':''}`.trim();
}
const HANDS="VOY MANEJANDO. No puedo leer, escribir ni tocar el teléfono. Todo es por voz: nunca me pidas mirar la pantalla. No leas símbolos, títulos ni listas; di las cosas como en una llamada. En los errores di «Error uno» y mi frase.";
const MANOS="Todo es por voz, manos libres: no me pidas leer, escribir ni mirar la pantalla. No leas símbolos, títulos ni listas; di las cosas como en una llamada. En los errores di «Error uno» y mi frase.";
// El plan de la sesión: lo usan el texto para Claude y el reloj de la app.
const parte1=b=>b.prompt==='Entrevista de práctica'?'Entrevista de práctica':esObra(b)?'En la obra':'Plática';
function planDe(b){
 if(b.k==='c')return ['Escena 1, en la corte: unos 20 turnos.','Mis 3 errores de la escena 1.',`Escena 2, ${escena2().n.toLowerCase()}: unos 20 turnos.`,'Mis 3 errores de la escena 2.'];
 return b.k==='h'?['Oración, hasta que diga «amén».',`${parte1(b)}: 30 minutos.`,'Mis 3 errores.']
  :['Noticiero en vivo: unos 20 turnos.','Mis 3 errores del noticiero.','Legal, en la corte: unos 20 turnos.','Mis 3 errores de lo legal.'];
}
// Las partes con minutos, para el reloj de la app. Las que no tienen minutos (oración, errores) no tienen reloj.
function partes(b){
 return planDe(b).map(x=>{const m=x.match(/^(.*?):\s*(\d+)\s*minutos/);const n=(m?m[1]:x.split(/[,.]/)[0]).trim();return n.replace(/[|~]/g,' ')+'~'+(m?+m[2]:0)}).join('|');
}
// Jacob 12/30/26: the timer lives in THIS app (a full-screen box over Hoy), not in the Claude chat. It pauses at every switch (3 errors), he taps Empezar.
// 30 seconds of silence = auto-pause, talking = it goes again. Rings at each switch. «Hablaste» = minutes it really ran.
// PARTES = timed parts + the last one (0 min). AMEN = 1 when the plan starts with the prayer.
const TIMER_HTML = `<!doctype html><meta charset=utf-8><style>body{margin:0;font:16px system-ui;background:#0f172a;color:#f8fafc;text-align:center;padding:18px;transition:background .3s}button{font:600 18px system-ui;padding:12px 22px;border:0;border-radius:12px;background:#22c55e;color:#06210f;margin:8px}#s{background:#334155;color:#f8fafc}.d{font-size:14px;opacity:.75;min-height:20px}</style>
<div id=b class=d>Reloj · 30 min</div><div id=n style="font-size:24px;font-weight:700;margin:8px 0"></div><div id=t style="font-size:72px;font-weight:800;font-variant-numeric:tabular-nums">--:--</div><div id=x class=d></div><div id=h style="font-size:20px;font-weight:700;margin:6px 0;font-variant-numeric:tabular-nums"></div><button id=p></button><button id=s>Siguiente</button><div id=m class=d style="font-size:12px"></div>
<script>
const P=PARTES,A=AMEN;let i=0,left=P[0][1]*6e4,run=0,auto=0,ok=0,last=Date.now(),quiet=0,sp=0,ac,an,buf;
const $=k=>document.getElementById(k),f=ms=>{ms=Math.ceil(ms/1e3);return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0')},fin=()=>i==P.length-1;
function beep(){if(!ac)return;[0,.4,.8,1.6,2,2.4].forEach(d=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+d;o.frequency.value=880;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.6,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.start(t);o.stop(t+.35)})}
function go(manual){if(fin())return;i++;left=P[i][1]*6e4;run=0;auto=0;ok=0;if(!manual){beep();$('b').textContent='¡TIEMPO! Dile «tiempo» a Claude';document.body.style.background='#b45309';setTimeout(()=>document.body.style.background='',5e3)}}
async function mic(){try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true}});an=ac.createAnalyser();ac.createMediaStreamSource(s).connect(an);buf=new Float32Array(an.fftSize);$('m').textContent='Si no hablas 30 segundos, se pausa solo. Habla y sigue.'}catch(e){$('m').textContent='Aquí no se puede pausar solo: toca Pausa.'}}
$('p').onclick=()=>{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();mic()}if(fin())return;run=!run;auto=0;quiet=0;$('b').textContent=run?'Corriendo':'En pausa'};
$('s').onclick=()=>go(1);
function draw(){$('n').textContent=fin()?P[i][0]:(i+1)+' de '+(P.length-1)+' · '+P[i][0];$('t').textContent=fin()?'Fin':f(left);$('x').textContent=fin()?'Dile «tiempo» a Claude para tus 3 errores.':!run&&!ok&&i>0?'Dile «tiempo» a Claude. Después de tus 3 errores, toca Empezar.':'Luego: '+P[i+1][0];$('h').textContent='Hablaste: '+f(sp);$('p').textContent=run?'Pausa':ok?'Seguir':A&&!i?'Empezar después del amén':'Empezar';$('p').style.display=fin()?'none':''}
setInterval(()=>{const now=Date.now(),d=now-last;last=now;if(run)ok=1;
 if(an){an.getFloatTimeDomainData(buf);let r=0;for(const v of buf)r+=v*v;r=Math.sqrt(r/buf.length);if(r>.015){quiet=0;if(auto){auto=0;run=1;$('b').textContent='Seguimos'}}else quiet+=d;if(run&&quiet>3e4){run=0;auto=1;sp=Math.max(0,sp-quiet);if(!fin())left=Math.min(left+quiet,P[i][1]*6e4);$('b').textContent='En pausa: 30 segundos sin hablar. Habla y sigue.'}}
 if(run){left-=d;sp+=d;if(left<=0)go()}draw()},250);draw();
</script>`;
function timerCode(b){ const pl=partes(b).split('|').map(x=>{const [n,m]=x.split('~');return [n,+m]}); const amen=/^Oración/.test(pl[0][0]); const P=pl.filter((p,i)=>p[1]>0||i===pl.length-1);
 return TIMER_HTML.replace('PARTES',JSON.stringify(P)).replace('AMEN',amen?'1':'0'); }
// El reloj sale en la app solo al tocar Mañana (Jacob 12/30/26). Noche y carro: solo copia y abre Claude. ✕ lo cierra.
function showTimer(b){
 let o=$('reloj'); if(!o){o=document.createElement('div');o.id='reloj';o.style.cssText='position:fixed;inset:0;z-index:1000;background:#0f172a';document.body.append(o);}
 o.innerHTML='<button aria-label="Cerrar el reloj" style="position:absolute;top:10px;right:12px;z-index:1;font:600 20px system-ui;background:none;border:0;color:#f8fafc;padding:8px">✕</button><iframe title="Temporizador" allow="microphone; autoplay" style="border:0;width:100%;height:100%"></iframe>';
 o.querySelector('iframe').srcdoc=timerCode(b); o.querySelector('button').onclick=()=>o.remove();
}
// Un solo pegado por sesión (Jacob 12/30/26: "I command-V into the chat and it keeps track of exactly where we're at").
function sessionPrompt(b){
 const k=b.k, uno=k==='h', ent=uno&&b.prompt==='Entrevista de práctica', ob=uno&&!ent&&esObra(b);
 const plan=planDe(b), min=t=>t.charAt(0).toLowerCase()+t.slice(1), corto=t=>t.replace(/\.$/,'').split(':')[0];
 const y=uno&&!ent&&!ob?segundo(b):null, temaHoy=b.topic.replace('Fácil: ','').replace(/\.$/,''), [o1,o2]=obras();
 // Nombre del chat (Jacob 12/25/26): la primera línea le da nombre al chat en Claude.
 const titulo=uno?(ent?'Conversación: Entrevista de práctica':ob?`En la obra: ${o1.n} · ${o2.n}`:'Conversación: '+temaHoy+(y?' · '+y.t:'')):k==='c'?`Carro: ${corto(temaHoy)} · ${escena2().n}`:`Traducción: Noticiero · ${corto(temaHoy)}`;
 const nombre=uno?(ent?'Hoy hacemos una entrevista de práctica':ob?`Hoy trabajamos en la obra: ${min(o1.n)}, y luego ${min(o2.n)}`:y?`Hoy los temas son: ${min(temaHoy)}, y luego ${min(y.t)}`:`Hoy el tema es: ${min(temaHoy)}`):k==='c'?`Hoy: la corte (${min(corto(temaHoy))}) y luego ${min(escena2().n)}`:`Hoy: un noticiero en vivo, y luego la corte: ${min(corto(temaHoy))}`;
 const p1=ent?`${TONE.quietFormal}\n${ENTREV()}`:ob?obra():`${TONE.talk}\n${conocer()}\n${tema(b)}`;
 const cuerpo=k==='c'?[TONE.formal,carro(b)]:uno?[`ORACIÓN\n${ORACION}`,...(ent?[]:[HABLA]),`${parte1(b).toUpperCase()} · 30 min\n${p1}`]
  :[TONE.formal,`NOTICIERO EN VIVO · unos 20 turnos\n${noticiero()}`,`LEGAL, EN LA CORTE · unos 20 turnos\n${legal(b)}`];
 return [titulo,
  uno?'Hoy hago mi práctica de español de la mañana: 30 minutos para hablar, toda en modo de voz y de corrido. Tú guías todo. Yo no voy a escribir ni pegar nada más.'
   :k==='c'?'Hoy hago mi práctica legal de español en el carro: 30 minutos, toda en modo de voz y de corrido. Tú guías todo. Yo no voy a escribir ni pegar nada más.'
   :'Hoy hago mi práctica de español de la noche: 30 minutos de interpretación, toda en modo de voz y de corrido. Tú guías todo. Yo no voy a escribir ni pegar nada más.',
  k==='c'?HANDS:MANOS,
  `EL PLAN, en este orden:\n${plan.map((x,i)=>`${i+1}. ${x}`).join('\n')}`,
  `CÓMO VAMOS: sigue EL PLAN en orden y lleva tú la cuenta de en qué parte vamos.${uno?' Después de mi «amén», empieza tú la primera parte.':''} Al final de CADA parte${uno?' (menos la oración)':''} van MIS 3 ERRORES de esa parte, y luego la siguiente. Si digo «ya terminamos», haz MIS 3 ERRORES y termina.${uno?'':' En la traducción también cuenta como error grave: algo que dejé fuera, un número o un nombre mal, algo que agregué o traducir palabra por palabra.'}`,
  ...cuerpo,
  WAIT,
  PAUSA,
  uno?TIME:TIME_TURNOS,
  FIX,
  uno?`EMPIEZA AHORA: di solo «Listo. ${nombre}. Empieza tu oración cuando quieras.» y espera.`
   :k==='c'?`EMPIEZA AHORA: di «Listo. ${nombre}.» y empieza la escena 1 con el primer turno.`
   :`EMPIEZA AHORA: di «Listo. ${nombre}. Empezamos con el noticiero.» y el primer turno de la noticia, en inglés.`].join('\n\n');
}
const NADA={closest:()=>({}),focus(){},select(){}};
// Botones grandes arriba (Jacob 12/30/26): mañana = Hablar (30), noche = Traducción (30), y Modo carro (legal por voz, outlined). Todos copian y abren Claude.
// Una sesión hecha sale con ✓ y sin color. dias.js llama esto cada vez que cambia algo.
let toque=0;
window.onDias=t=>{
 const go=$('go'), go2=$('go2'), go3=$('go3'), nota=$('go-nota'); if(!go||!go2||!go3)return;
 if([go,go2,go3].some(b=>b.textContent==='¡Copiado!'))setTimeout(()=>DIAS.refresh(),2300);
 const pon=(b,hecha,label,run)=>{if(b.textContent==='¡Copiado!')return;b.textContent=b.dataset.label=(hecha?'✓ ':'')+label;b.classList.toggle('hecha',!!hecha);
  b.onclick=()=>{if(Date.now()-toque<2300)return;toque=Date.now();run()}}; // el segundo toque seguido no cuenta
 pon(go,t.h,'Mañana · 30 min · Hablar',()=>{copyText(sessionPrompt(blocks[0]),NADA,$('all-status'),go,'h');showTimer(blocks[0]);openChat()});
 pon(go2,t.l,'Noche · 30 min · Traducción',()=>{copyText(sessionPrompt(blocks[1]),NADA,$('all-status'),go2,'l');openChat()});
 pon(go3,t.l,'Modo carro · Legal por voz',()=>{copyText(sessionPrompt(CARRO),NADA,$('all-status'),go3,'l');openChat()});
 nota.innerHTML=!t.h||!t.l?'Se copia el texto y se abre Claude. Pega, envía y prende la voz. En la mañana sale tu reloj aquí: cuando suene, di «tiempo». En la noche Claude cambia de parte solo.':!t.g?`Sigue: <a href="practica.html${t.tema?'?t='+t.tema:''}">la gramática de hoy</a>, 5 minutos.`:t.a?'Día completo. Descansa.':'Solo falta Anki: solo el mazo Catch-up, 50 tarjetas.';
};
// La meta: cuántos días faltan y qué fecha sigue (la lista vive en index.html, data-d = último día útil).
(function(){const m=$('meta-l');if(!m)return;
 const hoy=[NOW.getFullYear(),MES,NOW.getDate()].map(n=>String(n).padStart(2,'0')).join('-'), dias=d=>Math.round((Date.UTC(...d.split('-').map((n,i)=>i===1?n-1:+n))-Date.UTC(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()))/864e5);
 const f=dias('2027-06-01'), g=dias('2027-11-15'); // Jacob 12/22/26: la meta arriba, grande: «X días hasta mi meta»
 m.innerHTML=f>0?`<b>${f}</b><span>${f===1?'día':'días'} hasta mi meta:<br>la prueba de español, 1 de junio</span>`:f===0?'<span>Hoy es tu prueba de español.</span>':g>0?`<b>${g}</b><span>días hasta el examen oral:<br>15 al 19 de noviembre</span>`:'<span>Meta: el examen oral.</span>';
 let s=false; document.querySelectorAll('#fechas li').forEach(li=>{if(li.dataset.d<hoy)li.classList.add('ya');else if(!s){s=true;li.classList.add('sigue');const n=$('sigue-l');if(n){n.textContent='Sigue: '+li.dataset.s}}});
 const p=$('foco-l');if(p)p.textContent=foco.d;})();
function storeChoices(){save('spanish-choices-v6',blocks.map(b=>({topic:b.topic,prompt:b.prompt})));save('spanish-choices-day',TODAY);}
async function copyText(text, area, status, button, what) {
 if(what&&window.DIAS)DIAS.mark(what); // calendario: h = sesión 1, l = sesión 2
 let copied=false;
 try { if(navigator.clipboard?.writeText) {await navigator.clipboard.writeText(text);copied=true;} } catch { /* Se intenta el método de Safari. */ }
 if(!copied) {
  const input=document.createElement('textarea');input.value=text;input.setAttribute('readonly','');input.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.append(input);
  input.focus();input.select();input.setSelectionRange(0,text.length);
  try {copied=document.execCommand('copy');} catch {copied=false;}
  input.remove();button.focus({preventScroll:true});
 }
 if(copied){const label=button.dataset.label||(button.dataset.label=button.textContent);status.textContent='¡Copiado!';button.textContent='¡Copiado!';setTimeout(()=>{button.textContent=label;status.textContent='';},2200);}
 else {area.closest('details').open=true;area.focus();area.select();status.textContent='Mantén pulsado el texto y elige Copiar.';}
}
if($('blocks'))blocks.forEach((b,i)=>{
 const fold=document.createElement('details');fold.className='step';fold.id=`block-${i}`;
 fold.innerHTML=`<summary><span class="num">${i+1}</span><h3>${b.name.replace(/^.* · /,'')}<small></small></h3><span class="duration">30 min</span></summary><div class="in"><p class="muted">${b.instruction}</p></div>`;
 const card=fold.querySelector('.in'), line=fold.querySelector('small'), list=lists[b.list], talk=b.list==='talk';
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
 const topic=el('p','topic'), who=el('p','who-t',talk?'Hoy conoces a '+person.replace(/ Me hablas de .*/,''):'');
 const pick=(t,box)=>{b.topic=t;mark();update();storeChoices();if(box)box.open=false;};
 const mark=()=>card.querySelectorAll('.tema-pick').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.t===b.topic)));
 const status=el('p','copy-status');status.setAttribute('role','status');
 const go=el('button','copy go','Copiar y abrir chat');go.setAttribute('aria-label',`Copiar texto de ${b.name} y abrir el chat`);
  card.append(topic);if(talk)card.append(who);
 card.append(go,status);
 const more=el('details','more');more.append(el('summary',null,talk?'Otro tema':'Otra escena'));
 const label=el('label',null,'Cómo practicar');label.htmlFor=`prompt-${i}`;
 const select=el('select');select.id=label.htmlFor;
 b.menu.forEach(name=>{const o=el('option',null,name==='Plática'?'Plática en 3 pasos':name);o.value=name;select.append(o);});select.value=b.prompt;
 select.onchange=()=>{b.prompt=select.value;update();storeChoices();};
 more.append(label,select,el('p','lbl',talk?`${SUBIR.length} temas para subir de nivel`:`${list.length} escenas`));
 list.forEach((t,n)=>{if(talk&&n===SUBIR.length)more.append(el('p','lbl','Temas fáciles, para un día cansado'));if(t==='En la obra')more.append(el('p','lbl','Construcción'));const x=el('button','tema-pick',t.replace('Fácil: ',''));x.dataset.t=t;x.onclick=()=>pick(t,more);more.append(x);});
 const details=el('details','prompt-view');details.append(el('summary',null,'Ver texto'));
 const area=el('textarea');area.readOnly=true;area.setAttribute('aria-label',`Texto de ${b.name}`);details.append(area);
 card.append(more,details);$('blocks').append(fold);mark();
 const texto=()=>sessionPrompt(b);
 function update(){const e=!['Plática','Traducción legal'].includes(b.prompt), ob=talk&&!e&&esObra(b);const y=talk&&!e&&!ob?segundo(b):null;line.textContent=topic.textContent=e?b.prompt:ob?'En la obra · '+obras()[0].n:talk?b.topic.replace('Fácil: ','')+(y?' · '+y.t:''):'Noticiero · '+b.topic.split(':')[0];who.hidden=e||ob;area.value=texto();status.textContent='';}update();
 fold.addEventListener('toggle',()=>{area.value=texto();});
 go.onclick=()=>{area.value=texto();copyText(area.value,area,status,go,b.k);openChat();};
});
function format(s){s=Math.max(0,Math.ceil(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
let vocabulary=[],filter='';
const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
if($('filters'))['Vocabulario','Legal','Correcciones'].forEach(group=>{const b=document.createElement('button');b.textContent=group;b.setAttribute('aria-pressed','false');b.onclick=()=>{filter=filter===group?'':group;[...$('filters').children].forEach(c=>c.setAttribute('aria-pressed',String(c.textContent===filter)));renderVocab();};$('filters').append(b);});
function renderVocab(){
 const term=normalize($('search').value.trim());
 const rows=vocabulary.filter(v=>(!filter||v.grupo===filter)&&normalize(v.es+' '+v.en).includes(term));
 $('vocab-groups').replaceChildren();
 rows.forEach(v=>{const fix=v.grupo==='Correcciones';const row=document.createElement('div');row.className='vrow'+(fix?' fix':'');
  const es=document.createElement('span');es.className='es';es.textContent=fix?'Dije: '+v.es:v.es;
  const en=document.createElement('span');en.textContent=fix?'Mejor: '+v.en:v.en;row.append(es,en);$('vocab-groups').append(row);});
 $('count').hidden=false;$('count').textContent=rows.length?`${rows.length} ${rows.length===1?'palabra':'palabras'}`:'No hay coincidencias.';
}
async function loadVocab(){try{const response=await fetch('vocab.json',{cache:'no-cache'});if(!response.ok)throw Error();const data=await response.json();if(!Array.isArray(data)||!data.every(v=>typeof v.es==='string'&&typeof v.en==='string'&&['Vocabulario','Legal','Correcciones'].includes(v.grupo)))throw Error();vocabulary=data;save('spanish-vocab',data);$('retry-vocab').hidden=true;renderVocab();}catch{vocabulary=read('spanish-vocab',[]);if(vocabulary.length)renderVocab();else {$('count').hidden=false;$('count').textContent='No se pudo cargar el vocabulario. Abre la app desde un servidor local o vuelve a intentarlo con conexión.';}$('retry-vocab').hidden=false;}}
if($('search')){$('search').oninput=renderVocab;$('retry-vocab').onclick=loadVocab;loadVocab();}
const connectorGroups=[
 ['Preposiciones','Relacionan una palabra con otra. Úsalas para decir lugar, tiempo, causa o destino.',[
 ['a','Dirección, hora o persona que recibe una acción.','Voy a la iglesia a las nueve.'],['con','Compañía o instrumento.','Hablo con mi abogado.'],['en','Lugar o momento.','El contrato está en la mesa.'],['de','Origen, posesión o tema.','Hablamos de la fe.'],['para','Meta, destino o para quién.','Este poder es para mi madre.'],['por','Causa, medio, a cambio o por dónde. Para = meta; por = causa o camino.','Te lo envío por correo por tu seguridad.'],['sin','Algo que falta.','No firmes sin leer.'],['sobre','Tema o posición encima.','La clase es sobre la historia de México.'],['entre','En medio de dos o más.','Es un acuerdo entre dos personas.'],['hasta','Límite de tiempo o lugar.','Trabajo hasta las cinco.'],['desde','Punto de inicio.','Vivo aquí desde enero.'],['hacia','Dirección aproximada.','Camino hacia el templo.'],['contra','Oposición o contacto.','Votaron contra la propuesta.']]],
 ['Relativos','Unen frases sobre personas o cosas para no repetir sus nombres. Úsalos para añadir información.',[
 ['que','Para personas o cosas.','El libro que leo es interesante.'],['quien','Solo una persona; después de una preposición o entre comas.','La abogada con quien hablé me ayudó.'],['quienes','Solo dos o más personas; después de preposición o entre comas.','Mis primos, quienes llegaron ayer, nos visitan.'],['el que / la que / los que / las que','Señalan una persona o cosa; concuerdan en género y número.','La que firma es mi madre.'],['lo que','Una idea o algo sin nombre concreto.','No entiendo lo que dice el contrato.'],['cuyo / cuya / cuyos / cuyas','Posesión: concuerda con la cosa poseída, no con su dueño.','El cliente cuya casa vendimos está contento.'],['donde','Un lugar.','Esta es la casa donde crecí.']]],
 ['Conjunciones','Unen palabras o ideas. Úsalas para sumar, elegir, explicar o mostrar un contraste.',[
 ['y / e','Suma ideas. Usa e antes del sonido i (i-/hi-); no ante el sonido de hielo.','Estudiamos español e historia.'],['o / u','Da opciones. Usa u antes del sonido o (o-/ho-).','¿Mañana u hoy?'],['pero','Contraste entre dos ideas.','Es difícil, pero puedo hacerlo.'],['sino','Corrige una idea después de un no.','No es un testamento, sino un poder.'],['porque','Explica una causa.','Oro porque necesito ayuda.'],['aunque','Algo no impide la otra acción.','Voy aunque llueva.'],['entonces','Resultado o siguiente momento.','Terminó la reunión; entonces salimos.'],['así que','Resultado de lo que acabas de decir.','Ya leí el contrato, así que puedo firmar.'],['mientras','Dos acciones al mismo tiempo.','Escucho mientras camino.'],['cuando','El momento de una acción.','Te llamo cuando llegue.'],['si','Una condición; sin tilde.','Si tienes dudas, pregunta.']]]
];
if($('conectores'))connectorGroups.forEach(([name,concept,words])=>{const section=document.createElement('section');section.className='connector-group';const heading=document.createElement('h4');heading.textContent=name;const intro=document.createElement('p');intro.textContent=concept;section.append(heading,intro);words.forEach(([word,meaning,example])=>{const item=document.createElement('div');item.className='connector';const strong=document.createElement('strong');strong.textContent=word;const p=document.createElement('p');p.textContent=meaning;const ex=document.createElement('p');ex.className='example';ex.textContent=example;item.append(strong,p,ex);section.append(item);});$('conectores').append(section);});
const questions=[
 ['Voy ___ la iglesia.',['a','de','sin'],'a','A indica el destino.'],
 ['Este regalo es ___ mi madre.',['por','para','contra'],'para','Para indica para quién es algo.'],
 ['Envié el contrato ___ correo.',['para','entre','por'],'por','Por indica el medio que usas.'],
 ['No firmes ___ leer el poder.',['sin','hacia','desde'],'sin','Sin indica algo que falta hacer.'],
 ['Vivo en Utah ___ enero.',['hasta','desde','sobre'],'desde','Desde marca el punto de inicio.'],
 ['La escritura ___ leí habla de la fe.',['que','quien','cuyo'],'que','Que une la frase con una cosa: la escritura.'],
 ['La abogada con ___ hablé me ayudó.',['donde','quien','lo que'],'quien','Quien se usa para una persona después de una preposición.'],
 ['Mis primos, ___ llegaron ayer, nos visitan.',['quien','quienes','cuya'],'quienes','Quienes se refiere a varias personas entre comas.'],
 ['El cliente ___ casa vendimos está contento.',['cuyo','que','cuya'],'cuya','Cuya concuerda con casa, femenino singular.'],
 ['No entiendo ___ dice el contrato.',['lo que','quienes','donde'],'lo que','Lo que se refiere a una idea sin nombre concreto.'],
 ['Esta es la casa ___ crecí.',['quien','donde','cuyos'],'donde','Donde se refiere a un lugar.'],
 ['Estudio español ___ historia.',['y','e','u'],'e','Y cambia a e antes del sonido i de historia.'],
 ['¿Quieres venir mañana ___ hoy?',['o','e','u'],'u','O cambia a u antes del sonido o de hoy.'],
 ['No es un testamento, ___ un poder.',['pero','sino','porque'],'sino','Sino corrige una idea después de no.'],
 ['Oro ___ necesito ayuda.',['aunque','porque','mientras'],'porque','Porque explica la causa de la oración.']
];
function shuffle(items){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
function renderQuiz(){let score=0,answered=0;$('score').textContent='0 de 15 · 0 respuestas';$('quiz').replaceChildren();shuffle(questions).forEach(([text,options,answer,why])=>{const item=document.createElement('article');item.className='question';const sentence=document.createElement('p');sentence.textContent=text;const answers=document.createElement('div');answers.className='answers';const feedback=document.createElement('p');feedback.className='feedback';feedback.setAttribute('role','status');shuffle(options).forEach(option=>{const b=document.createElement('button');b.textContent=option;b.setAttribute('aria-label',text.replace('___',option));b.onclick=()=>{answered++;const right=option===answer;if(right)score++;[...answers.children].forEach(c=>{c.disabled=true;if(c.textContent===answer)c.classList.add('correct');});b.classList.add(right?'correct':'wrong');feedback.textContent=`${right?'✅':'❌'} ${right?'Bien.':`La respuesta es «${answer}».`} ${why}`;$('score').textContent=`${score} de 15 · ${answered} respuestas`;};answers.append(b);});item.append(sentence,answers,feedback);$('quiz').append(item);});}
if($('quiz')){$('again').onclick=renderQuiz;renderQuiz();}
const tips=[
 ['Mientras hablas',['Sigue hablando. Si no sabes una palabra, explícala con otras palabras en español.','Haz una pausa en silencio en vez de decir «este» o «eh».','Habla desde la parte delantera de la boca. Al descansar, deja la punta de la lengua detrás de los dientes inferiores.','Usa vocales claras y cortas: a, e, i, o, u. Sonríe con i y e; redondea los labios con o y u.','Une las palabras. Usa un conector como aunque, sin embargo o por eso.','Usa a propósito la regla de gramática de esta semana.']],
 ['Hablar con la IA',['Busca el error antes de que te diga la respuesta.','Pide respuestas cortas para hablar tú más tiempo.','Practica un tiempo verbal: «Pregúntame del futuro».','Ensaya una entrevista de trabajo, una consulta médica o una reunión con un cliente.','Al terminar, lee el texto de la charla y busca errores que repites.']],
 ['Podcasts · en el coche o al caminar',['Escucha en español: primero busca la idea principal, luego repite las partes difíciles.','Anota frases que usa la gente y úsalas esa semana. Pausa y repite una frase con el mismo ritmo.','Prueba Radio Ambulante (historias de América Latina), El Hilo (noticias) o Hoy Hablamos (España).','Elige temas que te gusten para seguir escuchando.']],
 ['Tus grabaciones · los sábados',['Usa Notas de Voz en el iPhone o Mac. Habla dos minutos sobre tu semana sin parar.','Escucha una vez: busca muletillas, palabras en inglés y palabras que repites mucho.','Elige solo tres cosas para mejorar y vuelve a grabar el mismo tema.','Guarda tus grabaciones en Notas de Voz y compáralas después de un mes. Poco a poco, llega a cuatro o cinco minutos.']],
 ['Libro de gramática · los lunes, 10 minutos',['Lee los ejemplos e intenta descubrir la regla. Luego lee la explicación.','Haz los ejercicios en voz alta y revisa las respuestas.','Crea cinco frases tuyas con la regla y úsala al hablar ese día.','Lleva una lista de los errores que repites. Diez minutos bastan.']],
 ['Piensa en español · durante el día',['Narra lo que haces: «Ahora abro la puerta…». Planea tu día en español.','Habla contigo mismo al conducir o al ducharte.','Anota las palabras que no sabes; búscalas después y mándalas a Claude para Anki.','Ora una vez al día en español. Pon tu teléfono en español. Antes de dormir, cuenta tu día en tu mente.']],
 ['Personas reales · cuando puedas',['Habla con una persona que hable español cada vez que tengas oportunidad. Ese día puede reemplazar la charla con la IA.','Practicar un poco cada día ayuda más que hacer mucho de una vez. Ponte de pie y usa las manos. Equivocarte está bien: sigue hablando.']],
 ['Sonidos claros y naturales',['Vocales puras: di «no, se, mi, tu» frente a un espejo. Los labios y la mandíbula no deben moverse al final de la vocal. Si la barbilla se mueve al terminar «no», estás cambiando el sonido.','Sin soplo fuerte en p, t, k: sostén un papel frente a la boca y di «papá, taco, casa». El papel casi no debe moverse.','La r de «pero» y «caro» es un toque rápido, como el sonido central de butter en inglés americano. Vibra para rr en «perro» y r inicial en «rojo».','Suaviza d, b y g entre vocales. En «nada», la d se parece al th de this. En «lobo», los labios casi se tocan. En «lago», la lengua casi toca el paladar.','Para t y d, toca con la punta de la lengua la parte de atrás de los dientes superiores: «tú, dos, todo».']],
 ['Ritmo y fluidez',['Une vocales entre palabras: «mi amigo está en casa» → «mia-mi-goes-táen-ca-sa».','Une una consonante con la vocal siguiente: «los otros» → «lo-so-tros».','Da un tiempo parecido a cada sílaba, sin pausas entre palabras.','Imita cinco minutos de una grabación: misma velocidad, ritmo y tono.']],
 ['Personas a quienes imitar · 5 a 10 minutos',['Easy Spanish: entrevistas en la calle en México, América Latina y España, con subtítulos en español. Empieza con entrevistas en México.','Dreaming Spanish: usa los videos avanzados, con habla clara y natural.','Butterfly Spanish: formas de hablar y diferencias entre países. María Español: entrevistas y lenguaje coloquial.','Reproduce una frase, pausa y repítela con la misma melodía. Primero el ritmo, luego las palabras. Si va muy rápido, usa 0,75 de velocidad. Repite el mismo video toda la semana.']],
 ['Palabras de la gente',['Muletillas naturales: pues, bueno, o sea, la verdad, es que, ¿no?','Reacciones: ¡qué padre! (México), ¡qué bueno!, ¿en serio?, no manches (México), ¡ándale!','Diminutivos: ahorita, un ratito, cafecito, poquito.','Elige un acento y mantenlo. El mexicano está bien.']],
 ['Trampas del inglés',['realize → darse cuenta; realizar significa hacer o llevar a cabo.','Para un trabajo: solicitar, en vez de aplicar.','Di «tiene sentido», «estoy emocionado», «por otro lado» y «devolver la llamada». Evita «hace sentido», «estoy excitado», «en la otra mano» y «llamar para atrás».']]
];
if($('tips'))tips.forEach(([title,lines])=>{const item=document.createElement('article');item.className='tip';const h=document.createElement('h3');h.textContent=title;const list=document.createElement('ul');lines.forEach(line=>{const li=document.createElement('li');li.textContent=line;list.append(li);});item.append(h,list);$('tips').append(item);});
// Se actualiza sola: si hay una versión nueva, la app se recarga una vez.
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
 const hadController=!!navigator.serviceWorker.controller;let reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloaded){reloaded=true;location.reload();}});
 navigator.serviceWorker.register('sw.js').then(reg=>{const check=()=>reg.update().catch(()=>{});check();document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});}).catch(()=>{ /* Una primera visita sin conexión no puede instalar la caché. */ });
}
