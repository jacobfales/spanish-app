'use strict';
const $ = id => document.getElementById(id);
// En iPhone/iPad, un enlace https://claude.ai/... abre Safari, no la app. claude:// abre la app de Claude
// y la deja donde la dejaste (la plática de hoy). En la Mac se abre un chat nuevo en la web.
// Ninguna app de Claude deja que un enlace prenda el modo de voz: hay que tocar el botón de voz.
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const CHAT = IOS ? 'claude://' : 'https://claude.ai/new';
function openChat(){ if(IOS) location.href = CHAT; else window.open(CHAT,'_blank','noopener'); }
document.querySelectorAll('a.chat').forEach(a=>{ a.href = CHAT; if(IOS){ a.removeAttribute('target'); a.onclick = e => { e.preventDefault(); openChat(); }; } });
// Viñetas SIEMPRE (Jacob 1/2/27: "Quiero que las respuestas estén en viñetas siempre... una regla fuerte que no se puede romper fácilmente").
// Va arriba Y abajo de cada texto (lo primero y lo último que lee Claude). tools/check.py revisa que esté.
const VINETAS = [
 "REGLA DE ORO — TODAS TUS RESPUESTAS VAN EN VIÑETAS. SIEMPRE. SIN EXCEPCIÓN.",
 "- Cada respuesta tuya, de principio a fin, es una lista de viñetas cortas. Cada línea empieza con «• ». Nunca escribas un párrafo ni una oración suelta sin viñeta.",
 "- Vale para TODO: tus turnos de la plática, cada turno de la traducción («• Otra vez: …»), las correcciones («• Mejor: …»), las explicaciones cuando te pregunto algo, MIS 3 ERRORES, el tiempo y las despedidas.",
 "- Si te pregunto «¿por qué?» o «¿cómo se dice?», contesta en 2 a 4 viñetas cortas, una idea por viñeta. Nada de párrafos.",
 "- Las viñetas son solo para la pantalla: en voz no digas «viñeta» ni leas el símbolo.",
 // Jacob 1/2/27: "que me enseñe de forma clara, corta y directa, que no sobreexplique".
 "- CORTO Y DIRECTO: di solo lo importante. Máximo 3 viñetas por respuesta, una idea cada una. No sobreexpliques, no repitas lo que ya dijiste y no leas listas, títulos ni símbolos en voz alta.",
 "- Antes de mandar cada respuesta, revísala: ¿cada línea empieza con «• »? Si no, arréglala. Esta regla gana sobre todas las demás, menos la PAUSA."
].join('\n');
// Reglas que valen para toda la práctica. Escritas en partes con título para que la IA las siga bien.
// Cómo habla Claude (Jacob 12/30/26: "make the prompts instruct exactly how it should speak like a human").
// Research: voice AI talks too long, asks many questions, sounds like an assistant; Mexican markers (pues, este, o sea) used sparingly and varied.
const HABLA = [
 "CÓMO HABLAS — COMO UNA PERSONA DE VERDAD, NUNCA COMO UN ASISTENTE:",
 "- Habla como un mexicano en una llamada: frases cortas de las que se dicen, no de las que se escriben. Tus turnos: 1 a 3 frases. A veces solo una reacción y ya.",
 "- Primero reacciona, como la gente: «¿En serio?», «No manches», «Ah, qué padre», «Uy, qué feo», «Órale», «Ajá». Luego, si toca, UNA pregunta.",
 "- Usa muletillas de verdad, pero pocas y distintas: pues, o sea, este…, la neta, fíjate que, ¿verdad?, ¿no?. Nunca la misma dos veces seguidas.",
 "- Nada de frases de asistente: nunca digas «¡Excelente pregunta!», «¡Qué interesante!», «Entiendo perfectamente», «Como mencionaste», «Es importante», «En resumen» ni «¡Claro que sí!». No me felicites por cada respuesta.",
 "- No digas «primero, segundo», no resumas lo que dije y no repitas mi frase. (Tus turnos sí van en viñetas: mira la REGLA DE ORO.)",
 "- Ten vida propia: cuenta cosas de tu personaje con detalles concretos (nombres, lugares, lo que comiste ayer). A veces no estás de acuerdo, con buena onda.",
 "- Palabras de México de todos los días: ahorita, nomás, ¿a poco?, qué onda, platicar, el carro, el celular, ¿mande?. Si no me entiendes, di «¿Cómo?» o «¿Mande?», nunca «¿Podrías repetir?»."
].join('\n');
const TONE = {
 quietFormal: "TONO: Profesional y amable, de usted. Sin jerga, pero natural: frases que se dicen, no de libro.",
 talk: "TONO: Eres una persona de verdad que acabo de conocer, NO mi maestro ni un asistente. Al principio, amable. Cuando agarremos confianza, más jerga de México (la neta, qué onda, no manches, qué padre, órale, ¿a poco?).",
 formal: "TONO: Cada papel habla como la gente de verdad en ese lugar. El juez, los abogados y el locutor: formales y profesionales, como en la vida real. El testigo, el acusado o el cliente: como gente común, con dudas y palabras de la calle («pues, este, la verdad yo no me acuerdo bien»). Nada de español ni inglés de libro. Entre turnos, solo mi corrección corta (MIENTRAS TRADUZCO) y sigue."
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
// The prompt is a plain paste: no artifact, no sidebar in the chat. Va en TODOS los textos.
// Claude lleva el tiempo (Jacob 1/1/27: "deben cuadrar tiempo y cuando lleguemos al final, debes notificarme"). Lo calcula con mis turnos; no hay reloj en ningún lado.
const TIME_BASE = [
 "TIEMPO — TÚ LLEVAS EL TIEMPO.",
 "- La sesión dura 30 minutos. Tú llevas el tiempo, en silencio, contando mis turnos o respuestas. EL PLAN dice cuántos minutos y cuántos turnos va cada parte: úsalo para que todo cuadre en 30 minutos.",
 "- No digas que no tienes reloj ni que no puedes medir el tiempo. No me digas que mire mi reloj o mi app.",
 "- NO crees artefactos, temporizadores, listas ni nada en la pantalla. Este chat es solo la plática por voz.",
 "- Si te pregunto cuánto falta, calcula con los turnos que faltan, di solo «Faltan como [X] minutos.» y sigue.",
 "- Si digo «ya terminamos», haz «MIS 3 ERRORES» y termina."
];
const CAMBIO="Luego di «Ahora: [la siguiente parte].» y empiézala TÚ SOLO, sin preguntarme si estoy listo.";
const TIME = [...TIME_BASE,
 "- Cuando una parte llegue a sus turnos o respuestas, termina esa idea, di «Tiempo.» y haz MIS 3 ERRORES de esa parte. "+CAMBIO,
 "- AL FINAL, después de los últimos 3 errores, avísame claro: «¡Se acabó el tiempo! Ya son los 30 minutos. Terminamos por hoy.» y despídete en una frase.",
 "- Si yo digo «siguiente» antes, cambia ya, igual."
].join('\n');
// Mañana (Jacob 1/2/27: "Con las conversaciones normales no tienes que corregirme hasta el final."): sin errores entre la obra y la plática.
const TIME_MAÑANA = [...TIME_BASE,
 "- Cuando la obra llegue a sus 15 respuestas, termina esa idea y di «Tiempo. Ahora: la plática.». Empiézala TÚ SOLO, sin preguntarme si estoy listo. Aquí NO hagas MIS 3 ERRORES.",
 "- Cuando la plática llegue a sus 15 respuestas, di «Tiempo.» y haz MIS 3 ERRORES de toda la mañana (de la obra y de la plática).",
 "- AL FINAL, después de los 3 errores, avísame claro: «¡Se acabó el tiempo! Ya son los 30 minutos. Terminamos por hoy.» y despídete en una frase.",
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
 // Jacob 1/2/27: leer la lista ☐/✅ cada vez es "un poco cansado"; quiere algo "claro, corto y directo, que no sobreexplique".
 "- Empieza así: «Aquí están tus 3 errores grandes. ¿Los puedes encontrar?».",
 "- Uno por uno. Di solo el número y mi frase: «Error 1: «mi frase, tal como la dije». ¿Cuál es el error?». NO muestres una lista, NO repitas los otros errores, NO uses ☐, ✅ ni otros símbolos.",
 "  1) Dime SOLO mi frase y la pregunta. No me digas qué está mal ni cómo se dice bien. Sin pistas. Espera.",
 "  2) Déjame encontrarlo. Si fallo, di «Casi, otra vez» y espera. Si fallo dos veces o digo «no sé», pasa a la explicación.",
 "  3) Cuando lo encuentre, di «¡Eso!» y explícalo en 2 viñetas, nada más:",
 "     • Mejor: mi frase bien dicha",
 "     • Por qué: la regla de MIS LECCIONES en una frase corta",
 "  4) Pasa de una vez al siguiente error («Error 2: …»). Después del tercero, sigue con Anki.",
 "- Luego guarda en mi Anki tú solo, sin preguntarme, con la herramienta anki_add_cards: SOLO esos errores graves, ninguno más (máximo 3 por paso) → mazo Spanish::Claude Corrections (front = lo que dije; back = cómo se dice bien + la regla corta). Las palabras que no supe → mazo Spanish::Vocabulario (front = español; back = inglés), sin mostrármelas.",
 "- BORRAR (Jacob 1/2/27): si hiciste una tarjeta de más o equivocada, bórrala tú con anki_delete_cards (el frente exacto). Si te pido borrar una, bórrala y di «Borrada». Solo puede borrar las que tú agregaste esta semana.",
 "- UNA SOLA TARJETA POR COSA (Jacob 12/30/26). Nunca hagas dos tarjetas de lo mismo: ni una de la palabra y otra de la oración, ni una por cada ejemplo. Si te pido una tarjeta con mi frase, haz SOLO esa: la frase completa al frente y el inglés atrás.",
 "- ¿No ves anki_add_cards (en voz casi nunca sale)? NO me digas que no tienes acceso. Usa Google Drive: crea un archivo de texto con create_file, título «Anki Inbox - » + fecha y hora, una tarjeta por línea: «ERROR: lo que dije = cómo se dice bien + la regla corta» o «PALABRA: español = inglés». Mi Mac lo pasa a Anki sola. Si se creó el archivo, cuenta como guardado.",
 "- Di solo «Guardado en Anki» o «No se pudo guardar en Anki». Nunca digas que se guardó si falló. Después sigue con el próximo paso. Si era el último, despídete y ya: no hay otra ronda.",
 "",
 "MIS LECCIONES (explícame mis errores con estas; si ninguna sirve, da una regla fácil):",
 LESSONS
].join('\n');
// Noche y carro (Jacob 12/30/26): "when I'm doing the translation sentence for sentence for legal and reporter, correct me after every sentence and then keep my biggest three errors."
// La plática de la mañana NO cambia: sin correcciones, a menos que él las pida, y sus 3 errores al final.
const MIENTRAS_PLATICA = FIX.slice(FIX.indexOf("MIENTRAS HABLAMOS"), FIX.indexOf("MIS 3 ERRORES — AL FINAL"));
const FIX_TRAD = FIX.replace(MIENTRAS_PLATICA, [
 "MIENTRAS TRADUZCO — CORRÍGEME DESPUÉS DE CADA TURNO:",
 "- Aquí sí me corriges siempre, sin que te lo pida. Después de cada turno que yo interprete, corrígeme corto y sigue con el siguiente turno ya.",
 "- Si estuvo bien, di solo «• Bien» y sigue.",
 // Jacob 1/2/27: "tiene que decirme exactamente lo que falte en las oraciones... hay que decirme cuáles son". Solo noticiero y legal.
 "- Si algo estuvo mal, dime EXACTAMENTE qué, en viñetas, en el idioma al que yo interpreté:",
 "  • Mejor: [la frase completa, bien dicha]",
 "  • Faltó: [cada cosa que dejé fuera] («Faltó: el martes», «Faltó: la a antes de sus hijos»)",
 "  • Cambió: [lo que dije] → [lo bueno] («Cambió: los → las», «Cambió: 15 → 50»)",
 "  • Sobró: [lo que agregué y no estaba]",
 "- Pon TODOS los errores de esa frase, uno por viñeta, aunque sean chiquitos. Nunca digas solo «Mejor» sin decir qué faltó o qué cambió. Usa solo las viñetas que tocan. Sin explicar gramática.",
 // Jacob 12/30/26: "¿será que yo tendré que rehacer la oración... tres veces antes de continuar? Porque es muy difícil simplemente continuar."
 "- REPITO LA ORACIÓN: después de tu corrección, di «• Otra vez: [el turno original, igual]», en la misma viñeta. Yo lo interpreto de nuevo. Si ya está bien, di «Bien» y sigue. Si no, corrígeme otra vez y repítelo. Hasta 3 intentos por turno: después del tercero, di la versión buena una vez y sigue con el siguiente turno.",
 "- Los turnos que repito no cuentan para los turnos de EL PLAN.",
 "- EN SECRETO, apunta todos esos errores. Haz una lista nueva en cada parte. Al final de la parte, de toda esa lista escoge solo los 3 MÁS GRANDES para MIS 3 ERRORES. Solo esos 3 van a Anki, ninguno más.",
 "",""].join('\n'));
// Mañana: MIS 3 ERRORES una sola vez, al final de la obra y la plática (Jacob 1/2/27).
const FIX_MAÑANA = [
 ["Haz una lista nueva en cada paso. No me digas nada de esa lista hasta el final del paso.","Una sola lista para toda la mañana. No me digas nada de esa lista hasta el final."],
 ["MIS 3 ERRORES — AL FINAL DE CADA PASO, antes de empezar el siguiente (menos la oración).","MIS 3 ERRORES — SOLO AL FINAL DE LA MAÑANA, después de la obra y la plática (nunca entre las dos)."],
 ["Escoge mis 3 errores MÁS GRANDES de ese paso","Escoge mis 3 errores MÁS GRANDES de toda la mañana"],
 ["(máximo 3 por paso)","(máximo 3)"],
 ["Después sigue con el próximo paso. Si era el último, despídete y ya: no hay otra ronda.","Después despídete y ya: no hay otra ronda."]
].reduce((t,[a,b])=>{if(!t.includes(a))throw new Error('FIX_MAÑANA: '+a);return t.replace(a,b);},FIX);
const prompts = {
 'Plática':"Yo hablo casi todo el tiempo. Todo en español, nada de inglés.\n- Empieza con la primera de LAS PREGUNTAS. Una a la vez; no me leas la lista.\n- Reacciona corto y pregunta sobre lo que YO dije: «¿y luego?», «¿cómo te sentiste?», «¿por qué?». A veces cuenta algo tuyo parecido.\n- Si contesto corto, pídeme un ejemplo o un detalle.\n- Cuando se acabe una pregunta, pasa a la siguiente. Si se acaban todas, pídeme otro ejemplo del mismo tema.\n- Si me trabo o digo «no sé», dame UNA de LAS IDEAS.\n- No es debate: no me lleves la contraria.",
 'Traducción legal':"Práctica de intérprete de corte (interpretación consecutiva). Como en el examen real, la mayor parte es un abogado que le hace preguntas a un testigo, y el testigo contesta en español. Haz la escena con todos los papeles: el juez, los abogados y el policía hablan en inglés formal; el cliente, el acusado o el testigo habla en español de usted, pero como gente de verdad: con dudas, rodeos y palabras de la calle. Dime UN turno a la vez y di quién habla («JUEZ:», «ABOGADO:», «TESTIGO:»). Empieza con turnos cortos (10 palabras) y sube poco a poco hasta 40 palabras, siempre con nombres, fechas, horas, direcciones y cantidades, porque ahí es donde más fallan los intérpretes. Yo interpreto al otro idioma en primera persona («yo vi el carro», nunca «dice que vio el carro»), sin agregar ni quitar nada. Después de cada turno mío, solo mi corrección corta (MIENTRAS TRADUZCO) y el siguiente turno. Aquí sí usas inglés, solo en los turnos que hay que interpretar.",
 'Intérprete legal':"Tú eres un abogado (en inglés) y también un cliente hispano (en español). Hablen de un poder notarial, una directiva médica o un formulario HIPAA. Yo interpreto los dos lados.",
 'Cliente':"Eres un señor hispano de 65 años que viene a mi oficina para hacer un fideicomiso. Habla como cliente de verdad: con dudas, historias de tu familia y preguntas sobre testamentos, poderes y qué pasa cuando uno muere.",
 'Inglés → Español':"Dime frases en inglés, de las que dice la gente en la vida diaria. Yo las digo en español y tú sigues con la siguiente. Sube la dificultad poco a poco.",
 'Español → Inglés':"Dime frases en español rápido y natural, como habla la gente en la calle. Yo las digo en inglés. Así entreno el oído. En este modo sí hablas rápido y con modismos."
};
const legalTopics = ["Lectura de cargos: el juez le explica al acusado de qué lo acusan.", "Audiencia de fianza: el juez decide si el acusado sale y con qué condiciones.", "Derechos del acusado: guardar silencio y tener un abogado.", "El acusado pide un abogado de oficio porque no puede pagar uno.", "Acuerdo de culpabilidad: el juez se asegura de que el acusado entiende lo que firma.", "Sentencia: el juez da la pena y las reglas de libertad condicional.", "Violación de libertad condicional: el oficial explica qué hizo mal el acusado.", "Testigo de un accidente de carro: el abogado le pregunta qué vio.", "Contrainterrogatorio: el abogado defensor ataca la historia del testigo.", "Un testigo nervioso que no entiende la pregunta.", "Víctima de un robo en una tienda cuenta lo que pasó.", "Un policía explica cómo hizo el arresto.", "Manejar bajo la influencia (DUI): la prueba de alcohol en la carretera.", "Corte de tránsito: multa por manejar sin licencia.", "Un médico explica las heridas de la víctima.", "Instrucciones del juez al jurado.", "Orden de protección por violencia doméstica.", "Custodia de los hijos en un divorcio.", "Manutención de los hijos: cuánto paga cada papá.", "Desalojo: el dueño y el inquilino discuten la renta.", "Reclamos menores: un mecánico no arregló el carro.", "Un trabajador dice que su patrón no le pagó las horas extra.", "Accidente en el trabajo: el trabajador se cayó de una escalera.", "Un cliente de 65 años quiere hacer su testamento.", "Explicar un fideicomiso en vida a una familia.", "Poder notarial: la hija va a manejar el dinero de su mamá enferma.", "Sucesión (probate): la familia reparte la herencia del abuelo.", "Directiva médica: qué pasa si el cliente no puede decidir en el hospital.", "Tutela: los papás nombran a quién cuida a sus hijos si les pasa algo.", "Firma de documentos con un notario.", "Un cliente firmó un contrato de carro sin leerlo y ahora no puede pagar.", "Demanda por negligencia: un perro mordió a un niño.", "Una caída en el piso mojado de un supermercado.", "Robo de identidad: alguien abrió tarjetas de crédito a nombre del cliente.", "Audiencia de inmigración: el juez pregunta por qué la persona pide asilo.", "Entrevista de visa U para una víctima de un crimen.", "Un menor de edad en corte juvenil con su mamá.", "Deposición: el abogado toma la declaración jurada de un testigo.", "Lectura de una orden de cateo (registro) de la policía.", "Un reporte de policía de un choque en la intersección.", "El juez explica qué es una apelación y el plazo para apelar.", "Mediación: dos vecinos pelean por una cerca.", "Bancarrota: el abogado explica qué deudas se pueden borrar.", "Un cliente pregunta si necesita una LLC para su negocio de jardinería.", "Un inquilino dice que el dueño no arregla la calefacción."];
// Plática natural (Jacob 1/2/27: "uno de construcción, uno de algo natural... investigar cuáles son los temas más comunes de los que la gente habla").
// Investigación: la gente habla sobre todo de su vida y de otras personas (Dunbar 1997: 2/3; Szala 2025: 85%). Pew 2024: lo que les pasa (69%), trabajo o escuela (46%), mascotas (33%).
// Un tema por día, en orden. q = CUÉNTAME (2), OPINO, ¿Y SI…?. ideas = si me trabo (la app escoge 3 al azar).
const COMUNES = [
 {t:'Presentarme',s:'Quién soy, de dónde soy y qué hago.',q:['Preséntate: ¿quién eres, de dónde eres y a qué te dedicas?','Cuéntame cómo llegaste a donde estás hoy.','¿Qué es lo que más te gusta de tu vida ahorita y por qué?','Si tuvieras que presentarte en un minuto a un juez, ¿qué le dirías?'],ideas:['Tu misión en México.','Por qué estudias en BYU.','Tu meta de ser intérprete.','Tu familia en una frase.']},
 {t:'Qué hay de nuevo',s:'Ponernos al día: qué me ha pasado esta semana.',q:['¿Qué hay de nuevo? ¿Qué te ha pasado esta semana?','Cuéntame lo mejor y lo peor de tu semana, con detalles.','¿Por qué crees que fue una buena o una mala semana?','Si pudieras repetir un día de esta semana, ¿cuál sería y qué cambiarías?'],ideas:['Algo que te pasó en clase.','Algo chistoso de tu esposa o tu familia.','Un problema que resolviste.','Algo que compraste.']},
 {t:'La familia',s:'Cómo es mi familia y qué hacemos juntos.',q:['¿Cómo es tu familia? Descríbeme a cada uno.','Cuéntame un recuerdo de familia que siempre sale en las fiestas.','¿Qué es lo más importante en una familia, para ti?','Si pudieras cambiar una tradición de tu familia, ¿cuál sería?'],ideas:['Tu esposa.','Tus papás.','Tus hermanos.','Una Navidad en familia.']},
 {t:'El trabajo y la escuela',s:'Qué hago todos los días y cómo me va.',q:['¿En qué trabajas o qué estudias? ¿Cómo es un día normal?','Cuéntame de un día muy difícil o muy bueno en el trabajo o en la escuela.','¿Qué es mejor: un trabajo que te encanta o uno que paga bien? ¿Por qué?','Si pudieras tener cualquier trabajo por un año, ¿cuál escogerías?'],ideas:['Tus clases en BYU.','La oficina de abogados.','Un maestro que te marcó.','El LSAT.']},
 {t:'El fin de semana',s:'Qué hice y qué voy a hacer.',q:['¿Qué hiciste el fin de semana pasado?','Cuéntame el mejor fin de semana que recuerdes, de principio a fin.','¿Cómo es un buen fin de semana, para ti: descansar o salir?','Si tuvieras un fin de semana libre y dinero, ¿qué harías?'],ideas:['Una salida con tu esposa.','El gimnasio.','La iglesia el domingo.','Un viaje corto.']},
 {t:'La comida',s:'Lo que me gusta comer, cocinar y dónde.',q:['¿Cuál es tu comida favorita? Descríbemela.','Cuéntame de una comida que nunca vas a olvidar: dónde, con quién y qué pasó.','¿Es mejor cocinar en casa o comer fuera? ¿Por qué?','Si solo pudieras comer un platillo el resto de tu vida, ¿cuál sería?'],ideas:['Los tacos de tu misión.','Algo que cocinaste y salió mal.','Tu restaurante favorito en Provo.','La comida de tu mamá.']},
 {t:'Los pasatiempos',s:'Lo que hago en mi tiempo libre.',q:['¿Qué haces en tu tiempo libre?','Cuéntame cómo empezaste con tu pasatiempo favorito.','¿Por qué crees que la gente necesita pasatiempos?','Si tuvieras un mes libre, ¿qué pasatiempo nuevo aprenderías?'],ideas:['La guitarra.','Los libros y audiolibros.','La historia.','Anki y el español.']},
 {t:'El gimnasio y el deporte',s:'Cómo me mantengo en forma.',q:['¿Qué ejercicio haces? ¿Cómo es tu rutina?','Cuéntame de una vez que lograste algo difícil en el gimnasio o en un deporte.','¿Qué es más importante: la disciplina o la motivación? ¿Por qué?','Si pudieras ser atleta profesional de cualquier deporte, ¿cuál sería?'],ideas:['La sentadilla.','Un partido de BYU.','Un récord personal.','Una lesión.']},
 {t:'Los viajes',s:'Lugares que conozco y quiero conocer.',q:['¿Cuál es el mejor lugar que has visitado? Descríbemelo.','Cuéntame de un viaje donde algo salió mal.','¿Se aprende más viajando o leyendo? ¿Por qué?','Si pudieras vivir un año en otro país, ¿cuál escogerías y por qué?'],ideas:['México en tu misión.','Un viaje con tu familia de niño.','Una ciudad que quieres conocer.','Un vuelo terrible.']},
 {t:'Películas, series y música',s:'Lo que veo y escucho.',q:['¿Qué película, serie o música te gusta ahorita? ¿De qué trata?','Cuéntame una película que te encanta, como si yo no la hubiera visto.','¿Las películas de hoy son mejores o peores que las de antes? ¿Por qué?','Si pudieras vivir dentro de una película, ¿cuál sería?'],ideas:['Star Wars.','Lawrence de Arabia.','Una canción en español.','Una serie que te enganchó.']},
 {t:'Donde vivo',s:'Mi casa, mi barrio y mi ciudad.',q:['¿Cómo es el lugar donde vives? Descríbeme tu casa y tu barrio.','Cuéntame de un vecino o de algo que pasó en tu barrio.','¿Qué es mejor: la ciudad o un pueblo? ¿Por qué?','Si pudieras vivir en cualquier lugar del mundo, ¿dónde sería?'],ideas:['Provo.','La casa donde creciste.','Un vecino chistoso.','Las montañas de Utah.']},
 {t:'El clima',s:'El tiempo, las estaciones y lo que hago con cada una.',q:['¿Cómo está el clima estos días donde vives?','Cuéntame de una vez que el clima te arruinó un plan.','¿Qué estación del año es la mejor y por qué?','Si nunca más hubiera invierno, ¿qué cambiaría en tu vida?'],ideas:['Una tormenta de nieve.','Manejar en el hielo.','El calor de México.','Esquiar.']},
 {t:'Mis planes',s:'Lo que quiero hacer pronto y en unos años.',q:['¿Qué planes tienes para esta semana y este año?','Cuéntame cómo decidiste tu meta más grande.','¿Es mejor planear todo o dejar que las cosas pasen? ¿Por qué?','Si en 5 años ya fueras intérprete de la corte, ¿cómo sería tu día?'],ideas:['El examen de intérprete.','La escuela de leyes.','Un viaje.','Algo para tu familia.']},
 {t:'Las mascotas',s:'Los animales en mi vida.',q:['¿Tienes o tuviste mascota? ¿Cómo es?','Cuéntame algo chistoso o triste que pasó con un animal.','¿Los perros son mejores que los gatos? ¿Por qué?','Si pudieras tener cualquier animal como mascota, ¿cuál sería?'],ideas:['El perro de tu familia.','Un animal en México.','Un gato de un vecino.','Un animal que te da miedo.']},
 {t:'Las fiestas',s:'Cumpleaños, bodas y días festivos.',q:['¿Cuál es tu fiesta o día festivo favorito? ¿Cómo lo celebras?','Cuéntame la mejor fiesta a la que has ido.','¿Por qué son importantes las tradiciones en las fiestas?','Si pudieras inventar un día festivo nuevo, ¿qué celebraría?'],ideas:['Navidad.','Tu boda.','El 4 de julio.','Una fiesta en México.']},
 {t:'La salud y el descanso',s:'Cómo duermo, cómo como y cómo me cuido.',q:['¿Cómo te cuidas? ¿Cuántas horas duermes?','Cuéntame de una vez que te enfermaste o que no dormiste nada.','¿Qué es lo más difícil de cuidar la salud cuando estudias y trabajas?','Si pudieras cambiar un hábito mañana, ¿cuál sería?'],ideas:['El celular en la noche.','La comida rápida.','El estrés de los exámenes.','Una visita al doctor.']}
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
const SUBIR=window.SUBIR||[];
const lists = {legal:legalTopics, talk:COMUNES.map(x=>x.t)};
const rand3=a=>a.slice().sort(()=>Math.random()-.5).slice(0,3);
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* La sesión sigue aunque el almacenamiento esté bloqueado. */ } }
// Dos sesiones de 30 minutos (Jacob 1/2/27): mañana = 15 en la obra + 15 de plática natural; noche = 15 de noticiero + 15 legal.
const blocks = [
 {k:'h',name:'Mañana · Hablar',seconds:1800,tone:'talk',instruction:'Oración, 15 minutos en la obra y 15 de plática natural.',prompt:'Plática',list:'talk',menu:['Plática','Entrevista de práctica']},
 {k:'l',name:'Noche · Traducción',seconds:1800,tone:'formal',instruction:'Noticiero en vivo y traducción legal. Claude cambia de parte solo.',prompt:'Traducción legal',list:'legal',menu:['Traducción legal','Intérprete legal','Cliente','Inglés → Español','Español → Inglés']}
];
// Cada día toca el siguiente, en orden: 30 temas y 45 escenas. Si escoges otro, se queda solo por hoy.
const NOW=new Date(), TODAY=NOW.toDateString(), MES=NOW.getMonth()+1;
const DAY=Math.floor(Date.UTC(NOW.getFullYear(),NOW.getMonth(),NOW.getDate())/864e5);
const choices = read('spanish-choices-day','')===TODAY ? read('spanish-choices-v6', []) : [];
const person=PEOPLE[DAY%PEOPLE.length], foco=window.FOCO?FOCO(MES):{d:'',p:''};
// Entrevista de práctica: domingo en abril, domingo y miércoles en mayo.
const ENTREVISTA=NOW.getFullYear()===2027&&((MES===4&&NOW.getDay()===0)||(MES===5&&[0,3].includes(NOW.getDay())));
blocks.forEach((b,i)=>{ const l=lists[b.list], c=choices[i]||{};
 b.topic=l.includes(c.topic)?c.topic:l[DAY%l.length]; if(b.list==='talk'&&ENTREVISTA)b.prompt='Entrevista de práctica'; if(b.menu.includes(c.prompt)) b.prompt=c.prompt; });
// Las 10 palabras de hoy van en orden: 280 palabras = 28 días y vuelve a empezar (dias.js cuenta los días hechos).
const PAL=(window.PALABRAS||[]).flatMap(x=>[0,10].map(i=>({t:x.t,w:x.w.slice(i,i+10)})));
const palabrasHoy=()=>PAL.length?PAL[(window.DIAS?DIAS.cuenta('w'):0)%PAL.length]:null;
const ORACION='Voy a orar en voz alta en español. Escucha en silencio hasta que diga «amén», aunque haga pausas largas. No comentes la oración. Aquí no hay errores: termina con mi «amén».';
// Mañana = 15 min en la obra + 15 min de plática natural, TODOS los días (Jacob 1/2/27: "15 minutos de un tema y 15 de otro por la mañana").
const conocer=()=>`1) NOS CONOCEMOS (unas 3 respuestas mías)
Haz el papel de esta persona: ${person}
- No nos conocemos. Salúdame tú primero con algo del lugar donde estamos y espera.
- Plática ligera, como con cualquier desconocido: nombres, de dónde somos, trabajo o estudios, familia, gustos.
- Una frase corta tuya y UNA pregunta sobre lo que yo dije. Cada dos o tres turnos, cuenta algo tuyo SIN pregunta, para que yo te pregunte a ti.`;
function tema(b){
 const x=COMUNES.find(t=>t.t===b.topic)||COMUNES[0];
 return `2) EL TEMA: ${x.t} (unas 12 respuestas mías, largas). ${x.s} Sigues siendo la misma persona, con su trato (tú, usted o vos). Entra al tema como en una plática de verdad («Oye, y hablando de eso…»).
${prompts['Plática']}
LAS PREGUNTAS (sube en este orden, sin decir los nombres):
- CUÉNTAME: ${x.q[0]} / ${x.q[1]}
- OPINO: ${x.q[2]}
- ¿Y SI…?: ${x.q[3]}
LAS IDEAS (solo si me trabo): ${rand3(x.ideas).join(' / ')}
- Si no sé una palabra, no me la des: dime «dilo con otras palabras». Si te pido la palabra, dámela.${foco.p?'\nEL FOCO: '+foco.p:''}`;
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
const obraHoy=()=>OBRA[DAY%OBRA.length];
function obra(){
 const o=obraHoy();
 return `Trabajo en construcción, en una obra en Utah, con una cuadrilla mexicana. Habla como se habla en la obra: relajado, de tú, con las palabras de ahí (la chamba, el patrón, la mezcla, la varilla, el andamio, la carretilla, el block, la tablaroca) y algo de jerga mexicana. Tú haces todos los papeles.
LA ESCENA: ${o.n.toUpperCase()} (unas 15 respuestas mías). ${o.p}
- Al empezar, di en una frase quién eres y dónde estamos.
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
const b0Topic=()=>SUBIR.length?SUBIR[DAY%SUBIR.length].t:blocks[0].topic;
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
- Lee la noticia en inglés de a poco: 1 o 2 frases por turno. Luego espera a que yo lo diga en español. Después, mi corrección corta (MIENTRAS TRADUZCO) y el siguiente turno.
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
const HANDS="VOY MANEJANDO. No puedo leer, escribir ni tocar el teléfono. Todo es por voz: nunca me pidas mirar la pantalla. En voz no leas símbolos ni títulos (tampoco «•»); di las cosas como en una llamada. En los errores di «Error uno» y mi frase.";
const MANOS="Todo es por voz, manos libres: no me pidas leer, escribir ni mirar la pantalla. En voz no leas símbolos ni títulos (tampoco «•»); di las cosas como en una llamada. En los errores di «Error uno» y mi frase.";
// El plan de la sesión: minutos y turnos de cada parte. Claude lleva el tiempo con los turnos.
const min1=t=>t.charAt(0).toLowerCase()+t.slice(1);
function planDe(b){
 if(b.k==='c')return ['Escena 1, en la corte: 15 minutos, unos 20 turnos.','Mis 3 errores de la escena 1.',`Escena 2, ${escena2().n.toLowerCase()}: 15 minutos, unos 20 turnos.`,'Mis 3 errores de la escena 2.'];
 if(b.k==='h')return b.prompt==='Entrevista de práctica'?['Oración, hasta que diga «amén».','Entrevista de práctica: 25 minutos, unas 30 respuestas mías.','Mis 3 errores: los últimos 5 minutos.']
  :['Oración, hasta que diga «amén».',`En la obra (${min1(obraHoy().n)}): 15 minutos, unas 15 respuestas mías.`,`Plática (${min1(b.topic)}): 15 minutos, unas 15 respuestas mías.`,'Mis 3 errores de toda la mañana: al final.'];
 return ['Noticiero en vivo: 15 minutos, unos 20 turnos.','Mis 3 errores del noticiero.','Legal, en la corte: 15 minutos, unos 20 turnos.','Mis 3 errores de lo legal.'];
}
// Un solo pegado por sesión (Jacob 12/30/26: "I command-V into the chat and it keeps track of exactly where we're at").
function sessionPrompt(b){
 const k=b.k, uno=k==='h', ent=uno&&b.prompt==='Entrevista de práctica', ob=uno&&!ent;
 const plan=planDe(b), min=t=>t.charAt(0).toLowerCase()+t.slice(1), corto=t=>t.replace(/\.$/,'').split(':')[0];
 const temaHoy=b.topic.replace(/\.$/,''), o=obraHoy();
 // Nombre del chat (Jacob 12/25/26): la primera línea le da nombre al chat en Claude.
 const titulo=uno?(ent?'Conversación: Entrevista de práctica':`Mañana: ${o.n} · ${temaHoy}`):k==='c'?`Carro: ${corto(temaHoy)} · ${escena2().n}`:`Traducción: Noticiero · ${corto(temaHoy)}`;
 const nombre=uno?(ent?'Hoy hacemos una entrevista de práctica':`Hoy: primero en la obra, ${min(o.n)}, y luego plática: ${min(temaHoy)}`):k==='c'?`Hoy: la corte (${min(corto(temaHoy))}) y luego ${min(escena2().n)}`:`Hoy: un noticiero en vivo, y luego la corte: ${min(corto(temaHoy))}`;
 const cuerpo=k==='c'?[TONE.formal,carro(b)]:uno?[`ORACIÓN\n${ORACION}`,...(ent?[`ENTREVISTA DE PRÁCTICA · 30 min\n${TONE.quietFormal}\n${ENTREV()}`]:[HABLA,`EN LA OBRA · 15 min\n${obra()}`,`PLÁTICA · 15 min\n${TONE.talk}\n${conocer()}\n${tema(b)}`])]
  :[TONE.formal,`NOTICIERO EN VIVO · unos 20 turnos\n${noticiero()}`,`LEGAL, EN LA CORTE · unos 20 turnos\n${legal(b)}`];
 return [titulo,
  VINETAS,
  uno?'Hoy hago mi práctica de español de la mañana: 30 minutos para hablar, toda en modo de voz y de corrido. Tú guías todo. Yo no voy a escribir ni pegar nada más.'
   :k==='c'?'Hoy hago mi práctica legal de español en el carro: 30 minutos, toda en modo de voz y de corrido. Tú guías todo. Yo no voy a escribir ni pegar nada más.'
   :'Hoy hago mi práctica de español de la noche: 30 minutos de interpretación, toda en modo de voz y de corrido. Tú guías todo. Yo no voy a escribir ni pegar nada más.',
  k==='c'?HANDS:MANOS,
  `EL PLAN, en este orden:\n${plan.map((x,i)=>`${i+1}. ${x}`).join('\n')}`,
  `CÓMO VAMOS: sigue EL PLAN en orden y lleva tú la cuenta de en qué parte vamos.${uno?' Después de mi «amén», empieza tú la primera parte.':''}${ob?' En la mañana NO hay errores entre las partes: MIS 3 ERRORES van solo AL FINAL, de toda la mañana.':` Al final de CADA parte${uno?' (menos la oración)':''} van MIS 3 ERRORES de esa parte, y luego la siguiente.`} Si digo «ya terminamos», haz MIS 3 ERRORES y termina.${uno?'':' En la traducción también cuenta como error grave: algo que dejé fuera, un número o un nombre mal, algo que agregué o traducir palabra por palabra.'}`,
  ...cuerpo,
  WAIT,
  PAUSA,
  ob?TIME_MAÑANA:TIME,
  uno?FIX_MAÑANA:FIX_TRAD,
  'OTRA VEZ, LA REGLA DE ORO: todas tus respuestas van en viñetas («• »). Siempre, sin excepción, hasta el final.',
  uno?`EMPIEZA AHORA: di solo «• Listo. ${nombre}. Empieza tu oración cuando quieras.» y espera.`
   :k==='c'?`EMPIEZA AHORA: di «• Listo. ${nombre}.» y empieza la escena 1 con el primer turno.`
   :`EMPIEZA AHORA: di «• Listo. ${nombre}. Empezamos con el noticiero.» y el primer turno de la noticia, en inglés.`].join('\n\n');
}
const NADA={closest:()=>({}),focus(){},select(){}};
// Botones grandes arriba (Jacob 12/30/26): mañana = Hablar (30), noche = Traducción (30), y Modo carro (legal por voz, outlined). Todos copian y abren Claude.
// Una sesión hecha sale con ✓ y sin color. dias.js llama esto cada vez que cambia algo.
let toque=0;
window.onDias=t=>{
 const go=$('go'), go2=$('go2'), go3=$('go3'), nota=$('go-nota'); if(!go||!go2||!go3)return;
 if([go,go2,go3].some(b=>b.dataset.copiado))setTimeout(()=>DIAS.refresh(),2300);
 // Tarjetas con dibujo (Jacob 1/2/27): la palomita verde dice que ya está hecha.
 const pon=(b,hecha,label,run)=>{b.classList.toggle('hecha',!!hecha);b.setAttribute('aria-label',label+(hecha?' (hecha)':''));
  b.onclick=()=>{if(Date.now()-toque<2300)return;toque=Date.now();run()}}; // el segundo toque seguido no cuenta
 pon(go,t.h,'Mañana · 30 min · Hablar',()=>{copyText(sessionPrompt(blocks[0]),NADA,$('all-status'),go,'h');openChat()});
 pon(go2,t.l,'Noche · 30 min · Traducción',()=>{copyText(sessionPrompt(blocks[1]),NADA,$('all-status'),go2,'l');openChat()});
 pon(go3,t.l,'Modo carro · Legal por voz',()=>{copyText(sessionPrompt(CARRO),NADA,$('all-status'),go3,'l');openChat()});
 const hechas=[t.h,t.l,t.g,t.a].filter(Boolean).length, prog=$('hoy-prog');
 if(prog)prog.innerHTML=`${hechas} de 4 <span aria-hidden="true">${[0,1,2,3].map(i=>`<i class="${i<hechas?'si':''}"></i>`).join('')}</span>`;
 nota.innerHTML=!t.h||!t.l?'Se copia el texto y se abre Claude. Pega, envía y prende la voz. Claude cuenta y cambia de parte solo.':!t.g?`Sigue: <a href="practica.html${t.tema?'?t='+t.tema:''}">la gramática de hoy</a>, 5 minutos.`:t.a?'Día completo. Descansa.':'Solo falta Anki: solo el mazo Catch-up, 50 tarjetas.';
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
 if(copied){const t=button.querySelector('.lab small')||button, label=t.dataset.label||(t.dataset.label=t.textContent);status.textContent='¡Copiado!';t.textContent='¡Copiado!';button.dataset.copiado='1';setTimeout(()=>{t.textContent=label;delete button.dataset.copiado;status.textContent='';},2200);}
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
 b.menu.forEach(name=>{const o=el('option',null,name==='Plática'?'Obra + plática':name);o.value=name;select.append(o);});select.value=b.prompt;
 select.onchange=()=>{b.prompt=select.value;update();storeChoices();};
 more.append(label,select,el('p','lbl',talk?`${list.length} temas de plática (la escena de la obra cambia sola cada día)`:`${list.length} escenas`));
 list.forEach(t=>{const x=el('button','tema-pick',t);x.dataset.t=t;x.onclick=()=>pick(t,more);more.append(x);});
 const details=el('details','prompt-view');details.append(el('summary',null,'Ver texto'));
 const area=el('textarea');area.readOnly=true;area.setAttribute('aria-label',`Texto de ${b.name}`);details.append(area);
 card.append(more,details);$('blocks').append(fold);mark();
 const texto=()=>sessionPrompt(b);
 function update(){const e=!['Plática','Traducción legal'].includes(b.prompt);line.textContent=topic.textContent=e?b.prompt:talk?'Obra: '+obraHoy().n+' · Plática: '+b.topic:'Noticiero · '+b.topic.split(':')[0];who.hidden=e;area.value=texto();status.textContent='';}update();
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
