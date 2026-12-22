/**
 * eBot — un agente de inteligencia artificial que conoce el negocio y responde por
 * WhatsApp, Instagram, Messenger y Telegram, con panel, montado en la cuenta del cliente.
 *
 * «Agente» y no «bot», a propósito (decisión de la dueña, 8-nov-2026): un bot
 * repite respuestas sueltas; esto conoce el negocio —lo que le cargamos— y además
 * actúa: apunta a quien pregunta, agenda citas, te pasa la conversación cuando toca.
 *
 * Es el único producto del catálogo que NO es un sitio web, y por eso vive en su
 * propio archivo en vez de colarse en `plans.ts` o en `modules.ts`: no se entrega
 * en días de diseño, no lleva rondas de revisión y su precio no se compone como
 * el de una web. Mezclarlo con los planes obligaría a poner asteriscos en los
 * cuatro.
 *
 * REGLA DE ESCRITURA (la misma que `services.ts`): el dolor antes que la
 * herramienta. Aquí hay dos nombres técnicos que NO se pueden evitar —Cloudflare
 * y la llave de IA— porque el cliente los va a pagar de su bolsillo y tiene
 * derecho a saber a quién. Los dos se explican en la misma frase donde aparecen,
 * y ninguno se usa como argumento de venta.
 *
 * REGLA DE PRECIOS: los importes de aquí son la única fuente. Los usan esta
 * página, el `<select>` de /contacto y la base del chat (`kb.json.ts`), que
 * además los mete en su lista blanca para no dejar que el bot invente cifras.
 */
import { routes } from './links';

/**
 * El precio, como constante y no como literal repetido.
 *
 * Lo nombran la frase de resumen, la lista de propiedad y una de las preguntas,
 * y en las tres estaba escrito a mano: subirlo de $70 a $499 dejaba media
 * página anunciando la cifra vieja sin que nada avisara. Ahora hay un solo
 * sitio donde cambiarlo, que es la regla 10 del proyecto aplicada dentro del
 * propio archivo.
 */
const PRECIO = '$499';

/**
 * El plazo, y por qué es un rango.
 *
 * Estuvo en «48 horas» y era una promesa que no dependía solo de nosotros. Lo
 * que tarda de verdad no lo decide el montaje —eso es lo mismo en todos— sino
 * el negocio: cuánto material tiene ya escrito, cuántos de los cuatro canales
 * conecta y si entre ellos está WhatsApp, que pasa por Meta. Un rango con la
 * razón al lado se cumple; una cifra redonda sin ella solo se incumple.
 */
const ENTREGA = '3–5 días';

/**
 * Cuánto dura el periodo de ajustes, y por qué es un plazo y no un número de
 * rondas.
 *
 * Los planes web cuentan rondas (Launch 2, Corporate 3, Commerce 4) porque una
 * web se revisa de una sentada: se mira, se apunta todo y se manda. Un bot no —
 * sus fallos aparecen de uno en uno, cuando un cliente real pregunta algo que
 * nadie previó. Obligar a juntarlos en dos tandas sería pedirle al cliente que
 * adivine hoy lo que va a descubrir el jueves.
 *
 * Y esto tiene que estar PUBLICADO. A $70 nadie preguntaba qué pasaba después
 * de entregar; a $499 es la primera pregunta, y el silencio en esa pregunta
 * siempre se resuelve a favor de quien pagó — «yo pensé que estaba incluido».
 */
const AJUSTES = 'catorce días';

/**
 * El tope de la carga inicial.
 *
 * Era la única línea del catálogo sin ningún límite: «le cargamos lo que tu
 * negocio sabe», y ahí cabe tanto una página de preguntas frecuentes como un
 * manual de ochenta. Los dos casos no cuestan lo mismo, así que o hay un número
 * o la diferencia se la come quien monta.
 */
const TOPE_PREGUNTAS = 30;

export const ebot = {
  /** Nombre de producto. Se escribe así en todas partes: e minúscula y B alta. */
  name: 'eBot',
  slug: 'ebot',
  tagline: 'Todos tus mensajes, en un solo lugar.',
  /**
   * Qué se paga a PanaClaw. Es pago único: no hay mensualidad nuestra, y esa es
   * justamente la diferencia contra el software de mensajería que se alquila.
   */
  price: PRECIO,
  priceKicker: `Pago único · Entrega en ${ENTREGA}`,
  /** El plazo suelto, para quien lo necesite sin el «Pago único» delante. */
  entrega: ENTREGA,
  /**
   * El periodo de ajustes. Lo publican la lista de alcance de `/ebot`, una de
   * las preguntas y el apartado de revisiones de `/terminos`, que es donde el
   * cliente va a buscarlo cuando haya una discusión.
   */
  ajustes: AJUSTES,
  /**
   * La frase de una línea. Se usa en el `<title>`, en la tarjeta social y en lo
   * que el chat responde: si cambia, cambia en los tres a la vez.
   */
  summary:
    `Un agente de inteligencia artificial que conoce tu negocio y contesta por WhatsApp, Instagram, Messenger y Telegram las 24 horas, con un panel donde ves cada conversación y cada cliente nuevo. Lo montamos por ${PRECIO} y queda en tu cuenta, no en la nuestra.`,
} as const;

/* ------------------------------------------------------------------ *
 * Canales
 * ------------------------------------------------------------------ */

export interface EbotCanal {
  name: string;
  /** Qué cambia para el cliente al conectarlo, no cómo se conecta. */
  desc: string;
  /**
   * Trámite que NO depende de nosotros. Se publica porque es la única sorpresa
   * posible en la entrega: quien conecta Telegram lo tiene en minutos y quien
   * quiere WhatsApp oficial pasa antes por Meta. Callarlo convertiría un trámite
   * normal en una promesa incumplida.
   */
  nota?: string;
}

export const ebotCanales: EbotCanal[] = [
  {
    name: 'WhatsApp',
    desc: 'Donde de verdad te escriben. El agente contesta con tu número de siempre.',
    nota: 'Meta pide verificar tu negocio antes de dar el número oficial. El trámite es tuyo; te acompañamos.',
  },
  {
    name: 'Instagram',
    desc: 'Los mensajes directos dejan de acumularse sin respuesta el fin de semana.',
  },
  {
    name: 'Messenger',
    desc: 'Lo que llega por tu página de Facebook entra a la misma bandeja.',
  },
  {
    name: 'Telegram',
    desc: 'El más rápido de conectar: queda funcionando el mismo día, sin trámites.',
  },
];

/* ------------------------------------------------------------------ *
 * Qué hace
 * ------------------------------------------------------------------ */

export interface EbotCapacidad {
  title: string;
  desc: string;
}

export const ebotCapacidades: EbotCapacidad[] = [
  {
    title: 'Contesta a cualquier hora',
    desc: 'A las once de la noche y en domingo. La mayoría de los mensajes de un negocio son las mismas cinco preguntas —precio, horario, dónde están, si hay disponibilidad, cómo se paga— y esas ya no te despiertan.',
  },
  {
    title: 'Conoce tu negocio y responde con lo tuyo',
    desc: 'Le cargamos tus precios, tus horarios, tus políticas y tus preguntas frecuentes. Busca ahí antes de contestar, así que dice lo que tu negocio dice, no lo que suena bien: no se imagina nada.',
  },
  {
    title: 'Entiende las notas de voz',
    desc: 'El audio que te mandan lo escucha y lo entiende igual que un mensaje escrito. No se queda esperándote.',
  },
  {
    title: 'Te pasa la conversación cuando toca',
    desc: 'Si el cliente se molesta, pide hablar con una persona o pregunta algo delicado, deja de contestar y te avisa a ti. Prefiere callarse antes que inventar.',
  },
  {
    title: 'Apunta a quien pregunta',
    desc: 'Cada persona que escribe queda con su nombre, su canal y lo que buscaba. Dejas de perder clientes entre conversaciones viejas.',
  },
  {
    title: 'Agenda citas solo',
    desc: 'Si tu negocio trabaja con cita, la propone, la confirma y la deja anotada sin que tú entres.',
  },
  {
    title: 'Se aparta cuando entras tú',
    desc: 'En cuanto respondes en una conversación, el agente se calla en esa y no te pisa. Vuelve cuando tú lo dices.',
  },
];

/* ------------------------------------------------------------------ *
 * El panel
 * ------------------------------------------------------------------ */

export interface EbotPanelGroup {
  title: string;
  /** Los nombres son los mismos que se leen dentro del panel. */
  items: { name: string; desc: string }[];
}

/**
 * Las tres zonas del panel, en el mismo orden en que aparecen dentro.
 *
 * Se publican con el nombre real de cada pantalla a propósito: es lo que la
 * persona va a ver el día que entre, y una lista de nombres inventados para la
 * página de ventas convierte la primera sesión en una búsqueda del tesoro.
 */
export const ebotPanel: EbotPanelGroup[] = [
  {
    title: 'Tu bandeja',
    items: [
      { name: 'Conversaciones', desc: 'Todo lo que se habló, por canal y en vivo.' },
      { name: 'Leads', desc: 'Quién preguntó, qué quería y por dónde entró.' },
      { name: 'Tickets', desc: 'Lo que quedó pendiente de que tú lo resuelvas.' },
      { name: 'Campañas', desc: 'Escribirle de vuelta a quien ya te escribió.' },
    ],
  },
  {
    title: 'Tu agente',
    items: [
      { name: 'Flujo', desc: 'Qué contesta, con qué tono y qué no toca.' },
      { name: 'Conocimiento', desc: 'Tus documentos: precios, políticas, preguntas frecuentes.' },
      { name: 'Mejoras', desc: 'Lo que no supo responder, para que se lo enseñes.' },
      { name: 'Conexiones', desc: 'Tus canales: conectarlos, probarlos y apagarlos.' },
      { name: 'Configuración', desc: 'Horarios, avisos y cuándo te pasa la conversación.' },
    ],
  },
  {
    title: 'Tus números',
    items: [
      { name: 'Resumen', desc: 'Cómo va el día de un vistazo, nada más entrar.' },
      { name: 'Insights', desc: 'Qué te preguntan más y qué se te está escapando.' },
      { name: 'Estadísticas', desc: 'Cuántos mensajes, de qué canal y a qué hora.' },
      { name: 'Costos', desc: 'Cuánto llevas gastado de tu llave este mes, al centavo.' },
    ],
  },
];

/* ------------------------------------------------------------------ *
 * Qué se paga, y a quién
 * ------------------------------------------------------------------ */

export interface EbotCosto {
  concepto: string;
  /**
   * El mismo gasto dicho en dos palabras, con su artículo. Lo usa el desglose
   * del cotizador, donde no cabe «La nube donde vive» y donde una frase
   * compuesta a la brava («de el cerebro que piensa») delata que la escribió
   * una máquina.
   */
  corto: string;
  price: string;
  /** A quién se le paga. Es el dato que evita la sorpresa, no el importe. */
  aQuien: string;
  desc: string;
}

/**
 * Los gastos que NO son nuestros.
 *
 * Van publicados con el mismo tamaño que el precio de la implementación porque
 * son parte del precio real. Un producto que anuncia un pago único y calla las
 * cuentas mensuales es exactamente la letra chica que el resto del sitio dice
 * no tener.
 *
 * Solo la nube lleva cifra: es la única fija. La IA y WhatsApp se cobran por
 * mensaje (WhatsApp, desde el 2026-10-01), así que un número «para un negocio
 * normal» se queda corto en cuanto el negocio tiene movimiento. Decisión del
 * dueño, 2026-12-22: se calcula con cada cliente antes de vender.
 */
export const ebotCostos: EbotCosto[] = [
  {
    concepto: 'La nube donde vive',
    corto: 'la nube',
    price: '$5 al mes',
    aQuien: 'Se paga a Cloudflare',
    desc: 'Cloudflare es la empresa donde corre el agente. La cuenta se abre a tu nombre, con tu tarjeta, y ese plan da de sobra para un negocio.',
  },
  {
    concepto: 'El cerebro que piensa',
    corto: 'tu llave de IA',
    price: 'Según tus mensajes',
    aQuien: 'Se paga a la empresa de IA que elijas',
    // Sin repetir aquí lo del gasto al día: ya lo dice la entradilla de la
    // sección, tres centímetros más arriba y en la misma pantalla.
    desc: 'Es tu propia llave de inteligencia artificial: pagas solo lo que el agente piensa, y solo mientras piensa. Lo calculamos contigo antes de que compres, con los mensajes que recibes de verdad.',
  },
  {
    concepto: 'Los mensajes de WhatsApp',
    corto: 'WhatsApp',
    price: 'Según tus mensajes',
    aQuien: 'Se paga a Meta',
    desc: 'Meta, la dueña de WhatsApp, regala las primeras 1,000 respuestas de cada mes y cobra las que pasen de ahí. Entra en el mismo cálculo, antes de que compres.',
  },
];

/** Lo que sí hacemos por ese pago único. */
export const ebotIncluye: string[] = [
  'Lo montamos en tu cuenta y te entregamos tu panel con tu contraseña',
  'Conectamos los canales que uses de los cuatro',
  `Le cargamos lo que tu negocio sabe: tus precios, horarios y políticas, y hasta ${TOPE_PREGUNTAS} preguntas frecuentes`,
  'Le damos la voz de tu negocio y le decimos cuándo callarse y avisarte',
  'Lo probamos contigo en vivo, con un mensaje real desde tu teléfono, antes de entregarlo',
  `${AJUSTES[0]!.toUpperCase()}${AJUSTES.slice(1)} de ajustes desde que lo entregamos: lo que conteste mal, lo corregimos nosotros`,
];

/**
 * Lo que no. Va publicado y no en la propuesta privada por la misma razón que
 * los planes publican su lista de exclusiones: lo que sale caro no es cobrar
 * aparte, es que el cliente se entere después.
 */
export const ebotNoIncluye: string[] = [
  'Las cuentas de cada mes: se pagan a Cloudflare, a la empresa de IA y a Meta, no a nosotros',
  'Escribir desde cero los documentos de tu negocio, si todavía no existen',
  `Cargarle más material del de la carga inicial, o los cambios que pidas pasados los ${AJUSTES} de ajustes: se cotizan aparte`,
  'Atender las conversaciones a diario por ti — eso sigue siendo tuyo',
  'El trámite de verificación de WhatsApp con Meta, que solo tú puedes firmar',
  'Una página web: eBot atiende tus mensajes, no reemplaza tu sitio',
];

/* ------------------------------------------------------------------ *
 * Propiedad
 * ------------------------------------------------------------------ */

export interface EbotHecho {
  k: string;
  desc: string;
}

/**
 * El argumento entero del producto, y el mismo del resto del sitio: lo que
 * pagas queda a tu nombre. Cambiar cualquiera de estas tres frases es cambiar
 * lo que se está vendiendo, no la redacción.
 */
export const ebotPropiedad: EbotHecho[] = [
  {
    k: 'Vive en tu cuenta',
    desc: 'El agente y el panel corren en tu propia cuenta de Cloudflare, con tu llave. Nosotros no tenemos que estar en medio para que funcione, y el día que quieras seguir solo, sigues solo.',
  },
  {
    k: 'Las conversaciones son tuyas',
    desc: 'Lo que hablan tus clientes se guarda en tu base de datos y no se envía a nadie más. Los mensajes se borran solos a los 90 días; los clientes y lo pendiente se quedan hasta que tú los borres.',
  },
  {
    k: 'Sin mensualidad nuestra',
    desc: `Pagas los ${PRECIO} una vez. No hay cuota de plataforma, ni un tope de mensajes puesto por nosotros, ni un precio que suba el año que viene porque a nosotros nos convenga.`,
  },
];

/* ------------------------------------------------------------------ *
 * Preguntas
 * ------------------------------------------------------------------ */

export interface EbotFaq {
  q: string;
  a: string;
}

/**
 * Las seis que frenan la compra. No son las que la gente pregunta primero: son
 * las que se callan y por las que no vuelve a escribir.
 */
export const ebotFaq: EbotFaq[] = [
  {
    q: `¿Por qué ${PRECIO} si esto en otro lado cuesta una mensualidad?`,
    a: `Porque no te lo alquilamos. El programa es abierto y ya está hecho; los ${PRECIO} son el trabajo de montarlo en tu cuenta, conectar tus canales y enseñarle lo que tu negocio sabe, y no se repiten nunca. Lo que sigue pagando cada mes no lo cobramos nosotros: son los $5 de la nube y lo que gasten tus mensajes en IA y en WhatsApp, que va directo a esas empresas. Ese gasto depende de cuántos mensajes recibes, y te lo calculamos antes de que compres.`,
  },
  {
    q: '¿El agente va a engañar a mis clientes?',
    a: 'No, y no se puede configurar para eso. Si le preguntan si es una inteligencia artificial, lo admite. Cuando no está seguro de algo, prefiere avisarte a ti antes que inventar una respuesta. Un cliente al que le mienten a la cara es un cliente perdido, y eso cuesta más caro que cualquier mensaje sin contestar.',
  },
  {
    q: '¿Y si contesta una barbaridad?',
    a: `Los primeros ${AJUSTES} lo corregimos nosotros: es lo que dura el periodo de ajustes, y está para eso — los fallos de un agente de IA no salen todos el primer día, salen cuando un cliente real pregunta algo que nadie previó. Después lo haces tú desde el panel, que es donde queda guardada cada conversación: la pantalla de Mejoras te muestra justo lo que no supo responder para que se lo enseñes. Y puedes apagarlo entero desde ahí en un clic, sin llamarnos.`,
  },
  {
    q: '¿Cuánto tardo en tenerlo funcionando?',
    a: `Entre 3 y 5 días desde que nos das acceso a tus cuentas y el material de tu negocio. Dónde caigas dentro de ese rango depende de tu empresa y no del montaje: cuánto tienes ya escrito de precios, horarios y políticas, y cuántos de los cuatro canales conectas. Telegram queda listo el mismo día; WhatsApp depende de que Meta apruebe tu número, y ese trámite tiene sus tiempos, que no dependen de nosotros — si tu caso se atasca ahí, te lo decimos el primer día y no el quinto.`,
  },
  {
    q: 'No tengo mis precios ni mis políticas escritos. ¿Sirve igual?',
    a: 'Sirve, pero rinde la mitad. El agente es tan bueno como lo que le des de comer: sin material contesta lo básico y te pasa a ti todo lo demás. Con una hoja de precios y las diez preguntas de siempre ya cambia por completo. Si no lo tienes escrito, te ayudamos a ordenarlo en la conversación; escribirlo entero por ti es un trabajo aparte.',
  },
  {
    q: '¿Tengo que darles mis claves?',
    a: 'No las de tu banco ni las de tus redes personales. Necesitamos entrar a la cuenta de la nube que se abre a tu nombre para este agente y a las conexiones de los canales que quieras usar. La llave de la IA no la vemos: se guarda cifrada dentro de tu propia cuenta. Cuando terminamos, cambias la contraseña del panel y listo.',
  },
];

/** Enlace al formulario con eBot ya elegido en el desplegable. */
export const ebotContactHref = `${routes.contacto}?plan=${ebot.slug}`;
