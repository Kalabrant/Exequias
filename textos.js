"use strict";

/*
 * Textos del ritual de exequias (celebración en la casa o en la funeraria).
 * construirRito(ctx) devuelve el rito completo como lista de secciones.
 *
 * ctx = {
 *   sexo:   'M' | 'F'
 *   edad:   'nino' | 'joven' | 'adulto' | 'anciano'
 *   lugar:  'casa' | 'funeraria'
 *   circ:   Set con cualquiera de: 'subita', 'tragica', 'enfermedad',
 *           'madre', 'padre', 'afligida', 'alejado'
 *   nombre: string (puede estar vacío)
 * }
 *
 * Tipos de parte:
 *   rub → rúbrica (indicación en rojo, no se lee en voz alta)
 *   p   → texto del ministro
 *   r   → respuesta del pueblo
 *   ant → antífona destacada
 *   ev  → cuerpo del Evangelio
 */

const EVANGELIOS = {
  nino: {
    evangelista: "san Marcos",
    cita: "Marcos 10, 13-16",
    texto:
      "En aquel tiempo, le presentaban a Jesús unos niños para que los tocara, " +
      "pero los discípulos los reprendían. Al verlo, Jesús se indignó y les dijo: " +
      "«Dejen que los niños vengan a mí y no se lo impidan, porque de los que son " +
      "como ellos es el Reino de Dios. Les aseguro que el que no reciba el Reino de " +
      "Dios como un niño, no entrará en él». Y tomándolos en brazos, los bendecía " +
      "imponiéndoles las manos."
  },
  joven: {
    evangelista: "san Juan",
    cita: "Juan 11, 17-27",
    texto:
      "En aquel tiempo, cuando llegó Jesús, Lázaro llevaba ya cuatro días en el " +
      "sepulcro. Betania distaba poco de Jerusalén, unos tres kilómetros, y muchos " +
      "judíos habían ido a ver a Marta y a María para consolarlas por la muerte de " +
      "su hermano. Cuando Marta supo que Jesús llegaba, salió a su encuentro, " +
      "mientras María permanecía en casa. Marta dijo a Jesús: «Señor, si hubieras " +
      "estado aquí, mi hermano no habría muerto. Pero sé que aun ahora Dios te " +
      "concederá todo lo que le pidas». Jesús le dijo: «Tu hermano resucitará». " +
      "Marta respondió: «Sé que resucitará en la resurrección del último día». " +
      "Jesús le dijo: «Yo soy la resurrección y la vida. El que cree en mí, aunque " +
      "haya muerto, vivirá; y todo el que vive y cree en mí, no morirá para " +
      "siempre. ¿Crees esto?». Ella le contestó: «Sí, Señor: yo creo que tú eres " +
      "el Cristo, el Hijo de Dios, el que tenía que venir al mundo»."
  },
  adulto: {
    evangelista: "san Juan",
    cita: "Juan 14, 1-6",
    texto:
      "En aquel tiempo, Jesús dijo a sus discípulos: «No se turbe su corazón. " +
      "Crean en Dios y crean también en mí. En la casa de mi Padre hay muchas " +
      "moradas; si no fuera así, ¿les habría dicho que voy a prepararles un lugar? " +
      "Cuando vaya y les prepare un lugar, volveré y los llevaré conmigo, para que " +
      "donde yo estoy estén también ustedes. Y adonde yo voy, ya saben el camino». " +
      "Tomás le dijo: «Señor, no sabemos adónde vas, ¿cómo podemos saber el " +
      "camino?». Jesús le respondió: «Yo soy el camino, la verdad y la vida. Nadie " +
      "va al Padre sino por mí»."
  },
  anciano: {
    evangelista: "san Juan",
    cita: "Juan 6, 37-40",
    texto:
      "En aquel tiempo, Jesús dijo a la multitud: «Todo lo que me da el Padre " +
      "vendrá a mí, y al que venga a mí yo no lo echaré fuera, porque he bajado " +
      "del cielo no para hacer mi voluntad, sino la voluntad del que me envió. Y " +
      "esta es la voluntad del que me envió: que yo no pierda nada de lo que él me " +
      "ha dado, sino que lo resucite en el último día. Esta es la voluntad de mi " +
      "Padre: que todo el que ve al Hijo y cree en él tenga vida eterna, y yo lo " +
      "resucitaré en el último día»."
  }
};

const PADRENUESTRO =
  "Padre nuestro, que estás en el cielo, santificado sea tu Nombre; " +
  "venga a nosotros tu Reino; hágase tu voluntad en la tierra como en el cielo. " +
  "Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también " +
  "nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, " +
  "y líbranos del mal. Amén.";

const ANTIFONA_RESPONSO =
  "Yo soy la Resurrección y la Vida, dice el Señor. El que cree en mí, aunque " +
  "haya muerto, vivirá; y todo el que vive y cree en mí, no morirá para siempre.";

function construirRito(ctx) {
  const M = ctx.sexo === "M";
  const esNino = ctx.edad === "nino";
  const N = (ctx.nombre || "").trim();
  const conN = (frase) => (N ? frase + " " + N : frase);

  // g('masculino', 'femenino')
  const g = (m, f) => (M ? m : f);

  // Formas frecuentes
  const lo = g("lo", "la");
  const el = g("él", "ella");
  const hermano = esNino
    ? conN(g("este niño", "esta niña"))
    : conN(g("nuestro hermano", "nuestra hermana"));
  const hermanoCorto = esNino
    ? g("este niño", "esta niña")
    : g("nuestro hermano", "nuestra hermana");
  const siervo = esNino
    ? conN(g("este niño", "esta niña"))
    : conN(g("tu siervo", "tu sierva"));
  const nombreORef =
    N || (esNino ? g("este niño", "esta niña") : g("nuestro hermano", "nuestra hermana"));
  const familiaRef = N ? "a la familia de " + N : "a esta familia";

  const c = (clave) => ctx.circ.has(clave);

  /* ---------- 1. Saludo ---------- */
  const lugarFrase =
    ctx.lugar === "casa" ? "en esta casa" : "en este lugar de velación";

  let monicion =
    "Hermanos: nos hemos reunido " + lugarFrase +
    " para acompañar con nuestro cariño y nuestra oración " + familiaRef +
    ", y para encomendar a " + hermano +
    " al Señor, que es la Resurrección y la Vida.";

  const frasesCirc = [];
  if (c("enfermedad"))
    frasesCirc.push(
      "Después de una larga enfermedad, sobrellevada con paciencia, el Señor " +
      lo + " ha llamado a su descanso."
    );
  if (c("subita"))
    frasesCirc.push(
      "Su partida repentina nos ha tomado por sorpresa; por eso, más que " +
      "nunca, ponemos nuestra confianza en Dios, que nunca nos abandona."
    );
  if (c("tragica"))
    frasesCirc.push(
      "Las circunstancias dolorosas de su muerte nos estremecen; pero ni " +
      "siquiera la muerte más dura puede separarnos del amor de Dios."
    );
  if (c("madre"))
    frasesCirc.push(
      "Despedimos a una madre que hizo de su vida una entrega constante a los suyos."
    );
  if (c("padre"))
    frasesCirc.push(
      "Despedimos a un padre que hizo de su vida una entrega constante a los suyos."
    );
  if (c("afligida"))
    frasesCirc.push(
      "El dolor de esta familia es grande; que nuestra presencia y nuestra " +
      "oración sean para ella señal del consuelo de Dios."
    );
  if (frasesCirc.length) monicion += " " + frasesCirc.join(" ");
  monicion += " Escuchemos la Palabra de Dios y oremos con fe.";

  const saludo = {
    titulo: "Saludo",
    partes: [
      { t: "rub", x: "El ministro, junto al cuerpo, hace la señal de la cruz:" },
      { t: "p", x: "En el nombre del Padre, y del Hijo, y del Espíritu Santo." },
      { t: "r", x: "Amén." },
      {
        t: "p",
        x:
          "La gracia y la paz de Dios, nuestro Padre, que resucitó a Jesús de " +
          "entre los muertos, estén con todos ustedes."
      },
      { t: "r", x: "Y con tu espíritu." },
      { t: "rub", x: "Con estas u otras palabras, introduce la celebración:" },
      { t: "p", x: monicion }
    ]
  };

  /* ---------- 2. Oración colecta ---------- */
  const colectas = {
    alejado:
      "Dios de infinita misericordia, que conoces lo íntimo de los corazones " +
      "y amas a cada uno de tus hijos más de lo que nosotros podemos " +
      "comprender: te encomendamos a " + hermano + ". Tú, que no quieres la " +
      "muerte del pecador, sino que se convierta y viva, mira con bondad el " +
      "bien que hizo, acoge lo que solo tú conoces de su corazón y recíbe" + lo +
      " en tu paz. Por Jesucristo, nuestro Señor.",
    tragica:
      "Padre de misericordia: ante el dolor de esta muerte que nos estremece " +
      "acudimos a ti, que eres nuestro refugio y nuestra fortaleza. Recibe en " +
      "tu paz a " + hermano + "; sana las heridas de quienes " + lo +
      " aman, y no permitas que el desconcierto apague nuestra esperanza, pues " +
      "tu Hijo, con su cruz y resurrección, venció para siempre a la muerte. " +
      "Él, que vive y reina por los siglos de los siglos.",
    subita:
      "Dios nuestro, Señor de la vida y de la muerte: la partida repentina de " +
      hermano + " nos ha dejado desconcertados y doloridos. Tú, que conoces " +
      "los corazones y no te dejas ganar en misericordia, recíbe" + lo +
      " en tu abrazo de Padre; y a nosotros, sorprendidos por esta pérdida, " +
      "fortalécenos en la fe de que nada ni nadie puede arrebatarnos de tu " +
      "mano. Por Jesucristo, nuestro Señor.",
    madre:
      "Dios, Padre de misericordia, que quisiste dar a " +
      conN("nuestra hermana") + " la gracia y la misión de ser madre: te " +
      "damos gracias por el amor con que cuidó de los suyos, por sus desvelos " +
      "y su entrega. Recompensa con la vida eterna todo el bien que sembró, y " +
      "consuela a sus hijos y a toda su familia con la esperanza de volver a " +
      "encontrarla en tu Reino. Por Jesucristo, nuestro Señor.",
    padre:
      "Dios, Padre de misericordia, que quisiste dar a " +
      conN("nuestro hermano") + " la gracia y la misión de ser padre: te " +
      "damos gracias por el amor con que cuidó de los suyos, por su trabajo y " +
      "su entrega. Recompensa con la vida eterna todo el bien que sembró, y " +
      "consuela a sus hijos y a toda su familia con la esperanza de volver a " +
      "encontrarlo en tu Reino. Por Jesucristo, nuestro Señor.",
    enfermedad:
      "Señor Jesús, que cargaste sobre ti nuestros dolores y enfermedades: " +
      siervo + " compartió tu cruz en su larga enfermedad; concédele ahora " +
      "compartir también tu resurrección, y recompensa la fe y la paciencia " +
      "con que sobrellevó su sufrimiento. Consuela a quienes " + lo +
      " acompañaron y cuidaron hasta el final. Tú, que vives y reinas por los " +
      "siglos de los siglos.",
    afligida:
      "Dios, Padre de todo consuelo, mira a esta familia deshecha por el " +
      "dolor; enjuga sus lágrimas, como lo prometiste; recibe junto a ti a " +
      hermano + ", y concede a quienes hoy lloran su partida la fortaleza de " +
      "la fe y la esperanza cierta del reencuentro en tu Reino. Por " +
      "Jesucristo, nuestro Señor.",
    nino:
      "Padre de bondad, tú conoces el dolor que embarga a esta familia: " +
      "escucha nuestra oración y concédenos a todos consuelo en la fe. Tú, que " +
      "quisiste llamar junto a ti a " + hermano + ", recíbe" + lo +
      " en tus brazos de Padre, y haz que un día nos reunamos todos contigo en " +
      "la alegría de tu Reino. Por Jesucristo, nuestro Señor.",
    joven:
      "Dios todopoderoso, Señor de la vida, que en tus designios, que no " +
      "alcanzamos a comprender, has querido llamar a tu presencia a " + hermano +
      " en la flor de su juventud: concédele contemplar tu rostro para " +
      "siempre; y a nosotros, que sentimos el peso de su partida, danos la " +
      "certeza de que la vida de tus hijos no termina, sino que se transforma. " +
      "Por Jesucristo, nuestro Señor.",
    adulto:
      "Escucha, Señor, la oración que te dirigimos por " + siervo + ": tú " +
      lo + " llamaste a servirte y a hacer el bien en esta vida; concédele " +
      "ahora entrar en tu descanso, perdónale sus faltas y dale parte en la " +
      "herencia de tus santos. Por Jesucristo, nuestro Señor.",
    anciano:
      "Dios de infinita bondad, que concediste a " + siervo + " una larga " +
      "vida en esta tierra: recompensa sus fatigas y sus obras buenas, " +
      "perdónale sus faltas y recíbe" + lo + " en la paz de tu Reino, donde " +
      "esperamos reunirnos con " + el + " para siempre. Por Jesucristo, " +
      "nuestro Señor."
  };

  // Prioridad para elegir la colecta cuando hay varias circunstancias
  const prioridadColecta = [
    "alejado", "tragica", "subita", "madre", "padre", "enfermedad", "afligida"
  ];
  let claveColecta = ctx.edad;
  for (const clave of prioridadColecta) {
    if (c(clave)) { claveColecta = clave; break; }
  }

  const colecta = {
    titulo: "Oración colecta",
    partes: [
      { t: "p", x: "Oremos." },
      { t: "rub", x: "Breve silencio." },
      { t: "p", x: colectas[claveColecta] },
      { t: "r", x: "Amén." }
    ]
  };

  /* ---------- 3. Evangelio ---------- */
  const ev = EVANGELIOS[ctx.edad];
  const evangelio = {
    titulo: "Evangelio",
    partes: [
      {
        t: "p",
        x: "✠ Lectura del santo Evangelio según " + ev.evangelista +
          " (" + ev.cita + ")."
      },
      { t: "r", x: "Gloria a ti, Señor." },
      { t: "ev", x: ev.texto },
      { t: "p", x: "Palabra del Señor." },
      { t: "r", x: "Gloria a ti, Señor Jesús." },
      {
        t: "rub",
        x: "Si se cree oportuno, el ministro dice unas breves palabras de consuelo y esperanza."
      }
    ]
  };

  /* ---------- 4. Peticiones ---------- */
  const peticiones = [];
  peticiones.push(
    "Por " + hermano + ", a quien Dios llamó de esta vida: para que " + lo +
    " reciba en la luz y la paz de su Reino. Oremos."
  );
  peticiones.push(
    "Por su familia y sus seres queridos: para que encuentren en la fe " +
    "consuelo, y en quienes los rodean, apoyo y cercanía. Oremos."
  );
  if (c("madre") || c("padre"))
    peticiones.push(
      "Por sus hijos: para que el amor que " + el +
      " les entregó siga vivo en sus vidas y los mantenga siempre unidos. Oremos."
    );
  if (c("enfermedad"))
    peticiones.push(
      "Por los médicos y por cuantos " + lo + " cuidaron y acompañaron " +
      "durante su enfermedad: para que Dios recompense su entrega. Oremos."
    );
  if (c("subita") || c("tragica"))
    peticiones.push(
      "Por quienes han quedado marcados por lo inesperado de esta muerte: " +
      "para que el Señor serene sus corazones y les dé su paz. Oremos."
    );
  if (c("alejado"))
    peticiones.push(
      "Por todos los que viven alejados de Dios: para que experimenten su " +
      "misericordia, que nunca abandona a sus hijos. Oremos."
    );
  if (c("afligida"))
    peticiones.push(
      "Por esta familia tan afligida: para que el Dios de todo consuelo " +
      "enjugue sus lágrimas y renueve su esperanza. Oremos."
    );
  peticiones.push(
    "Por todos nuestros difuntos, familiares y amigos: para que participen " +
    "con Cristo de la victoria sobre la muerte. Oremos."
  );
  peticiones.push(
    "Por todos nosotros: para que la certeza de la resurrección nos ayude a " +
    "vivir cada día según el Evangelio. Oremos."
  );

  const partesPeticiones = [
    {
      t: "p",
      x:
        "Oremos con fe a Dios Padre todopoderoso, que resucitó a Cristo de " +
        "entre los muertos, y digamos:"
    },
    { t: "r", x: "Te rogamos, óyenos." }
  ];
  for (const pet of peticiones) {
    partesPeticiones.push({ t: "p", x: pet });
    partesPeticiones.push({ t: "r", x: "Te rogamos, óyenos." });
  }
  partesPeticiones.push({
    t: "p",
    x:
      "Escucha, Padre, la oración de esta familia que espera en ti, y " +
      "concédenos lo que con fe te hemos pedido. Por Jesucristo, nuestro Señor."
  });
  partesPeticiones.push({ t: "r", x: "Amén." });

  const peticionesSec = { titulo: "Peticiones", partes: partesPeticiones };

  /* ---------- 5. Responso ---------- */
  const responso = {
    titulo: "Responso",
    partes: [
      { t: "rub", x: "Todos de pie, junto al cuerpo. El ministro dice o canta:" },
      { t: "ant", x: ANTIFONA_RESPONSO },
      { t: "p", x: "Oremos." },
      {
        t: "p",
        x:
          "Señor Jesús, que lloraste junto al sepulcro de tu amigo Lázaro y lo " +
          "devolviste a la vida: mira con esa misma compasión a quienes hoy " +
          "lloramos, y concede a " + hermano + " la vida que no termina. Tú, " +
          "que vives y reinas por los siglos de los siglos."
      },
      { t: "r", x: "Amén." },
      { t: "rub", x: "Todos juntos:" },
      { t: "p", x: PADRENUESTRO },
      { t: "rub", x: "El ministro asperja el cuerpo con agua bendita, diciendo:" },
      {
        t: "p",
        x:
          "Esta agua nos recuerda el Bautismo, por el que " + nombreORef +
          " fue " + g("incorporado", "incorporada") + " a Cristo. Que el " +
          "Señor, que " + lo + " hizo " + g("hijo suyo", "hija suya") +
          " por el agua y el Espíritu Santo, " + lo +
          " reciba ahora en la asamblea de los santos."
      },
      { t: "r", x: "Amén." },
      { t: "rub", x: "Se repite la antífona:" },
      { t: "ant", x: ANTIFONA_RESPONSO }
    ]
  };

  /* ---------- 6. Recomendación del alma ---------- */
  const recomendacion = {
    titulo: "Recomendación del alma",
    partes: [
      {
        t: "p",
        x:
          "A tus manos, Padre de bondad, encomendamos el alma de " + hermano +
          ", con la esperanza cierta de que resucitará en el último día con " +
          "todos los que han muerto en Cristo. Te damos gracias, Señor, por " +
          "todos los dones con que " + lo + " enriqueciste a lo largo de su " +
          "vida; en ellos reconocemos una señal de tu amor y de la comunión de " +
          "los santos."
      },
      {
        t: "p",
        x:
          "Dios de misericordia, escucha nuestra oración: abre a " + hermano +
          " las puertas del paraíso; y a nosotros, los que quedamos, " +
          "consuélanos con palabras de fe, hasta que llegue el día en que nos " +
          "reunamos con " + el + " junto a ti. Por Jesucristo, nuestro Señor."
      },
      { t: "r", x: "Amén." }
    ]
  };

  /* ---------- 7. Oración de cierre ---------- */
  const cierre = {
    titulo: "Oración de cierre",
    partes: [
      { t: "p", x: "Oremos." },
      {
        t: "p",
        x:
          "Señor, Dios nuestro, consuelo de los afligidos y vida de los que en " +
          "ti esperan: bendice a esta familia que hoy despide a su ser " +
          "querido; que la fe sea su fortaleza, la esperanza su descanso y el " +
          "amor fraterno su apoyo, hasta el día en que nos reunamos todos en " +
          "tu casa, donde no habrá ya luto ni lágrimas. Por Jesucristo, " +
          "nuestro Señor."
      },
      { t: "r", x: "Amén." }
    ]
  };

  /* ---------- 8. Bendición ---------- */
  const bendicion = {
    titulo: "Bendición",
    partes: [
      { t: "p", x: "El Señor esté con ustedes." },
      { t: "r", x: "Y con tu espíritu." },
      {
        t: "p",
        x:
          "La bendición de Dios todopoderoso, Padre, Hijo ✠ y Espíritu Santo, " +
          "descienda sobre ustedes y permanezca para siempre."
      },
      { t: "r", x: "Amén." },
      { t: "p", x: "Dale, Señor, el descanso eterno." },
      { t: "r", x: "Y brille para " + el + " la luz perpetua." },
      { t: "p", x: "Descanse en paz." },
      { t: "r", x: "Amén." },
      {
        t: "p",
        x:
          "Su alma y las almas de todos los fieles difuntos, por la " +
          "misericordia de Dios, descansen en paz."
      },
      { t: "r", x: "Amén." }
    ]
  };

  return [
    saludo,
    colecta,
    evangelio,
    peticionesSec,
    responso,
    recomendacion,
    cierre,
    bendicion
  ];
}
