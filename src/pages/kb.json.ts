import type { APIRoute } from 'astro';

import { site, contact, formDestination } from '../data/site';
import { metaPixelId, ga4MeasurementId } from '../data/analytics';
import { plans, diagnostico } from '../data/plans';
import { modules } from '../data/modules';
import {
  ebot,
  ebotCanales,
  ebotCapacidades,
  ebotCostos,
  ebotIncluye,
  ebotNoIncluye,
  ebotFaq,
} from '../data/ebot';
import {
  seguridad,
  securityPlans,
  seguridadNoIncluye,
  seguridadFaq,
  precioCompleto,
  revision,
  protegida,
} from '../data/seguridad';
import { carePlans, careNote } from '../data/care';
import {
  sistema,
  sistemaIncluye,
  sistemaNoIncluye,
  sistemaPrueba,
  sistemaDiagnostico,
  sistemaFaq,
} from '../data/sistema';
import { faqGroups } from '../data/faq';
import { services, procesoSteps } from '../data/services';
import { projects } from '../data/projects';

/**
 * Base de conocimiento del chatbot, generada en el build desde los MISMOS
 * archivos de datos que renderizan el sitio.
 *
 * Por qué generada y no escrita a mano: una base copiada a mano se desincroniza
 * el primer día que alguien cambia un precio. Aquí no puede pasar — si cambias
 * $850 en plans.ts, cambia en /planes, en el cotizador y en lo que responde el
 * bot, en el mismo build.
 *
 * Diseño pensado para modelos pequeños (Groq, Haiku). Tres decisiones:
 *
 *  1. Hechos ATÓMICOS y autocontenidos. Cada entrada se entiende sola, sin
 *     necesitar otra. Un modelo pequeño no tiene que reconstruir nada.
 *  2. Cada hecho trae sus propias `q` (formas en que la gente pregunta eso).
 *     La recuperación es léxica, así que las variantes las ponemos nosotros en
 *     vez de esperar que el modelo las infiera.
 *  3. `prices` es la lista blanca de cifras. La función la usa para BLOQUEAR
 *     cualquier importe que el modelo se invente. Es la única defensa que no
 *     depende de que el modelo se porte bien.
 */

export interface KbFact {
  id: string;
  topic: string;
  /** Formas naturales de preguntar por esto. Alimentan la recuperación. */
  q: string[];
  /** La respuesta, ya redactada. El modelo la parafrasea, no la deduce. */
  text: string;
  /**
   * Página del sitio donde vive este hecho, absoluta y lista para pegar en un
   * chat. La rellena `add()`; no se escribe a mano en ningún hecho.
   *
   * Existe porque quien consume esta base no siempre está DENTRO del sitio. El
   * chat de la web puede decir «mira abajo»; el bot que contesta por WhatsApp,
   * no —ahí un enlace es la única forma de enseñar algo—. Y es justo donde un
   * modelo improvisa una URL que no existe si no se la damos hecha.
   */
  url: string;
}

/**
 * A qué página pertenece cada tema.
 *
 * Se deriva del `topic` en vez de escribirse hecho por hecho: son 80 hechos y
 * un enlace copiado a mano en cada uno es un enlace roto esperando su turno.
 * Un hecho puede pasar su propia ruta a `add()` cuando el tema no basta —el
 * cotizador es de tema «contacto» pero vive en su propia página—.
 */
const PAGINA_POR_TEMA: Record<string, string> = {
  planes: 'planes/',
  capacidades: 'planes/',
  ebot: 'ebot/',
  sistema: 'sistema/',
  seguridad: 'seguridad/',
  mantenimiento: 'servicios/',
  servicios: 'servicios/',
  proceso: 'proceso/',
  proyectos: 'proyectos/',
  faq: 'ayuda/',
  contacto: 'contacto/',
  legal: 'privacidad/',
};

/**
 * Qué herramientas de medición hay activas, derivado de `data/analytics.ts`.
 * Vive aquí y no dentro del hecho para que se lea de un vistazo qué gobierna la
 * respuesta sobre privacidad, que es la única del bot con consecuencias legales.
 */
const medicionNombres = [
  metaPixelId && 'el píxel de Meta',
  ga4MeasurementId && 'Google Analytics',
]
  .filter(Boolean)
  .join(' y ');
const medicionActiva = medicionNombres.length > 0;

export const GET: APIRoute = ({ site: origen }) => {
  /*
   * El dominio sale de `site` en astro.config.mjs, igual que el canonical y el
   * sitemap. No hay una segunda copia aquí que se pueda quedar en el subdominio
   * viejo el día que cambie el dominio.
   *
   * Si faltara, cada enlace saldría relativo y el bot mandaría «/planes/» por
   * WhatsApp, que no lleva a ninguna parte. Preferimos romper el build.
   */
  if (!origen) {
    throw new Error('kb.json: falta `site` en astro.config.mjs; sin dominio no hay enlaces.');
  }

  const facts: KbFact[] = [];
  const add = (f: Omit<KbFact, 'url'> & { ruta?: string }) => {
    const { ruta, ...hecho } = f;
    const path = ruta ?? PAGINA_POR_TEMA[f.topic] ?? '';
    facts.push({ ...hecho, url: new URL(path, origen).href });
  };

  /* ---------------- Planes ---------------- */

  /**
   * Vocabulario de intención por plan.
   *
   * La recuperación es léxica: solo encuentra lo que está escrito. Nadie
   * pregunta "cuánto cuesta PanaClaw Commerce", preguntan "quiero vender en
   * línea". Estas frases son el puente entre cómo habla la gente y cómo se
   * llaman los productos, y es aquí donde se arregla un fallo de recuperación
   * — no tocando el prompt ni cambiando de modelo.
   */
  const intencionPorPlan: Record<string, string[]> = {
    start: [
      'una sola pagina',
      'algo sencillo y rapido',
      'para un evento',
      'para una campaña',
      'lo mas barato',
      'presupuesto ajustado',
      'soy emprendedor',
    ],
    launch: [
      'landing page',
      'pagina de aterrizaje',
      'hago publicidad y necesito donde caer',
      'pauta en redes',
      'quiero que convierta',
      'una pagina a medida',
    ],
    corporate: [
      'sitio corporativo',
      'varias paginas',
      'quiero un blog',
      'poder editarlo yo mismo',
      'necesito seo',
      'pagina de empresa',
      'reemplazar mi wordpress',
    ],
    commerce: [
      'vender en linea',
      'tienda en linea',
      'ecommerce',
      'comercio electronico',
      'vender productos',
      'catalogo con carrito',
      'cobrar con tarjeta',
      'yappy',
      'quiero vender',
    ],
  };

  for (const p of plans) {
    add({
      id: `plan-${p.slug}`,
      topic: 'planes',
      q: [
        `cuanto cuesta ${p.name}`,
        `precio ${p.name}`,
        `que incluye ${p.name}`,
        `${p.slug}`,
        p.name,
        ...(intencionPorPlan[p.slug] ?? []),
      ],
      text:
        `${p.name} cuesta ${p.price}. ${p.delivery}. ${p.desc} ` +
        `Incluye: ${p.features.join('; ')}.`,
    });
  }

  add({
    id: 'planes-rango',
    topic: 'planes',
    q: [
      'cuanto cuestan los sitios',
      'que precios manejan',
      'cuanto vale una pagina web',
      'presupuesto',
      'tarifas',
      'es caro',
      'cual es el mas barato',
      // "¿Qué planes tienen?" es de las tres preguntas más frecuentes y no
      // recuperaba este hecho: ninguna de las frases de arriba lleva la palabra
      // "planes", así que ganaban preguntas frecuentes sueltas y la respuesta
      // salía sin una sola cifra. Justo el fallo que docs/chat.md dice arreglar
      // aquí y no en el prompt.
      'que planes tienen',
      'cuales son sus planes',
      'que planes manejan',
      'planes',
      'paquetes',
      'que ofrecen',
      'que opciones hay',
      'lista de planes',
    ],
    text:
      `Nuestros sitios van de ${plans.find((p) => p.slug === 'start')!.price} a ` +
      `${plans.find((p) => p.slug === 'commerce')!.price}: ` +
      plans.map((p) => `${p.name} ${p.price}`).join(', ') +
      `. Todos los precios son fijos y públicos. Para una cifra exacta según lo que necesitas, ` +
      `el cotizador la calcula en cuatro preguntas.`,
  });

  add({
    id: 'diagnostico',
    topic: 'planes',
    q: [
      'diagnostico',
      'diagnostico de ventas',
      'por que mi sitio no vende',
      'revisar mi sitio actual',
      'que tan lento esta mi sitio',
      'algo mas barato para empezar',
    ],
    text: `${diagnostico.name} cuesta ${diagnostico.price}. ${diagnostico.desc}`,
  });

  /* ---------------- Capacidades ---------------- */
  for (const m of modules) {
    add({
      id: `modulo-${m.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      topic: 'capacidades',
      q: [`cuanto cuesta ${m.name}`, `precio ${m.name}`, m.name, `quiero ${m.name}`],
      text: `"${m.name}" cuesta ${m.price}. ${m.stack} Se suma a cualquier plan.`,
    });
  }

  add({
    id: 'capacidades-que-son',
    topic: 'capacidades',
    q: [
      'que capacidades tienen',
      'hacen sistemas',
      'hacen aplicaciones a medida',
      'se puede agregar despues',
      'modulos',
    ],
    text:
      'Además de los planes, le enchufamos capacidades a lo que ya tengas, con precio cerrado y sin rehacer el sitio: ' +
      modules.map((m) => `${m.name} (${m.price})`).join(', ') +
      '. Puedes empezar con una y sumar el resto más adelante.',
  });

  /* ---------------- Sistema Comercio ---------------- */

  const sistemaIntencion = [
    'sistema comercio',
    'panaclaw sistema comercio',
    'sistema completo',
    'tienda inventario y whatsapp',
    'quiero un sistema para mi comercio',
    'inventario en tiempo real',
    'caja y facturacion',
    'vendo por whatsapp y pierdo ventas',
    'anoto pedidos en hojas',
    'sistema que cobra y descuenta inventario',
  ];

  add({
    id: 'sistema-que-es',
    topic: 'sistema',
    q: [
      ...sistemaIntencion,
      'que es sistema comercio',
      'que es el sistema comercio',
      'que es panaclaw sistema comercio',
    ],
    text: `${sistema.name}. ${sistema.tagline}`,
  });

  add({
    id: 'sistema-precio',
    topic: 'sistema',
    q: [
      `cuanto cuesta ${sistema.name}`,
      'cuanto cuesta el sistema',
      'precio del sistema',
      'instalacion del sistema',
      'care sistema',
      '195 al mes',
      '2400',
    ],
    text:
      `${sistema.name} cuesta ${sistema.price} de instalación, sin ITBMS. Cuotas de ${sistema.cuota}. Care ${sistema.carePrice}/mes o ${sistema.careAnual}/año.`,
  });

  add({
    id: 'sistema-care',
    topic: 'sistema',
    q: [
      'que incluye care sistema',
      'care sistema que cubre',
      '195 al mes que incluye',
    ],
    text:
      `${sistema.careName} cuesta ${sistema.carePrice}${sistema.careSuffix} o ${sistema.careAnual} al año, con dos meses gratis. ` +
      `Cubre hosting en Cloudflare, respaldos automáticos, monitoreo del bot de WhatsApp, actualizaciones de seguridad y soporte técnico.`,
  });

  add({
    id: 'sistema-incluye',
    topic: 'sistema',
    q: [
      `que incluye ${sistema.name}`,
      'que incluye el sistema',
      'que no incluye el sistema',
      '39 modulos',
      'yappy y tilopay',
      'el sistema incluye pauta',
      'el sistema incluye fotos',
      'api de ia del sistema',
    ],
    text:
      `Qué incluye ${sistema.name}: ${sistemaIncluye.join(' ')} ` +
      `No incluye: ${sistemaNoIncluye.join(' ')}`,
  });

  add({
    id: 'sistema-prueba',
    topic: 'sistema',
    q: [
      'quien usa el sistema comercio',
      'casos del sistema',
      'comercios que ya operan',
      'odoo 19',
    ],
    text: sistemaPrueba,
  });

  add({
    id: 'sistema-diagnostico',
    topic: 'sistema',
    q: [
      'diagnostico del sistema comercio',
      'preguntas para calificar el sistema',
      'me sirve el sistema comercio',
      'como se si el sistema es para mi',
    ],
    text:
      `Diagnóstico de ${sistema.name}, cinco preguntas: ${sistemaDiagnostico.join(' ')} ` +
      `Si ya vende y califica, el siguiente paso es una reunión de arranque. ` +
      `Si busca solo presencia básica, sin inventario ni bot, se orienta a PanaClaw Start ($295) o PanaClaw Launch ($450), sin regatear.`,
  });

  add({
    id: 'sistema-vs-planes',
    topic: 'sistema',
    q: [
      'sistema o commerce',
      'diferencia entre commerce y sistema comercio',
      'quiero solo una pagina',
      'solo presencia basica',
    ],
    text:
      `${sistema.name} (${sistema.price} de instalación y ${sistema.carePrice}${sistema.careSuffix}) es el sistema completo: tienda, inventario, caja y bot de WhatsApp. ` +
      `PanaClaw Commerce ($1,800) es una tienda en línea. ` +
      `Si solo busca presencia básica, sin inventario ni bot, el camino es PanaClaw Start ($295) o PanaClaw Launch ($450). El precio publicado no se regatea.`,
  });

  for (const [i, item] of sistemaFaq.entries()) {
    add({ id: `sistema-faq-${i}`, topic: 'sistema', q: [item.q], text: item.a });
  }

  /* ---------------- eBot ---------------- */

  /**
   * eBot es el único producto que no es una web, y por eso es el que más riesgo
   * de recuperación falsa tiene: casi nadie va a escribir su nombre. Preguntan
   * «¿tienen algo para contestar WhatsApp solo?». Sin estas frases de intención,
   * esa pregunta recupera el módulo "Respuestas automáticas con IA" —comparten
   * media frase— y el bot contesta $250–$900 por algo que tiene precio cerrado.
   */
  const ebotIntencion = [
    'ebot',
    'que es ebot',
    'bot',
    'chatbot',
    'tienen chatbot',
    'quiero un bot',
    'bot para whatsapp',
    'contestar whatsapp automatico',
    'responder mensajes solo',
    'atencion automatica',
    'atender clientes 24 horas',
    'contestar de noche',
    'no doy abasto con los mensajes',
    'se me acumulan los mensajes',
    'responder instagram automatico',
    'bot de telegram',
    'bot multicanal',
    'agente de ia',
    'agente de inteligencia artificial',
    'ia para whatsapp',
    'que es un agente de ia',
    'panel de mensajes',
    'bandeja unica',
    'juntar whatsapp instagram y messenger',
    'crm',
    'inteligencia artificial para mi negocio',
  ];

  add({
    id: 'ebot-que-es',
    topic: 'ebot',
    q: ebotIntencion,
    text:
      `${ebot.summary} ` +
      `Contesta por ${ebotCanales.map((c) => c.name).join(', ')}, ` +
      `y además: ${ebotCapacidades.map((c) => c.title.toLowerCase()).join('; ')}. ` +
      `Todo está en la página de ${ebot.name}.`,
  });

  add({
    id: 'ebot-costos',
    topic: 'ebot',
    q: [
      `cuanto cuesta ${ebot.name}`,
      `precio de ${ebot.name}`,
      'cuanto cuesta el bot',
      'el bot tiene mensualidad',
      'hay que pagar todos los meses por el bot',
      'que mas pago aparte del bot',
      'cuanto cuesta la inteligencia artificial',
      'cloudflare',
      'llave de ia',
      'cuanto gasta el bot al mes',
    ],
    text:
      `La implementación de ${ebot.name} cuesta ${ebot.price} una sola vez y no lleva mensualidad nuestra. ` +
      `Aparte pagas por tu cuenta, y directo a esas empresas: ` +
      // Sin `toLowerCase()`: "Cloudflare" es un nombre propio y en minúscula el
      // modelo lo copiaba tal cual, escribiendo mal la única empresa a la que el
      // cliente le va a pasar la tarjeta.
      ebotCostos.map((c) => `${c.concepto} — ${c.price}, ${c.aQuien}`).join('; ') +
      `. Lo que depende de tus mensajes lo calculamos contigo antes de que compres, y el panel te muestra el gasto al día.`,
  });

  add({
    id: 'ebot-incluye',
    topic: 'ebot',
    q: [
      `que incluye ${ebot.name}`,
      'que hacen ustedes con el bot',
      'que me entregan con el bot',
      'quien monta el bot',
      'cuanto tardan en montar el bot',
      'que no incluye el bot',
      'el bot necesita mi pagina web',
    ],
    text:
      `Por los ${ebot.price} de ${ebot.name}: ${ebotIncluye.join('; ')}. ${ebot.priceKicker.replace(' · ', '. ')}. ` +
      `No incluye: ${ebotNoIncluye.join('; ')}.`,
  });

  add({
    id: 'ebot-de-quien-es',
    topic: 'ebot',
    q: [
      'de quien son las conversaciones del bot',
      'donde se guardan los mensajes del bot',
      'el bot es suyo o mio',
      'puedo quedarme con el bot',
      'ustedes ven mis conversaciones',
      'el bot dice que es un bot',
      'puedo apagar el bot',
    ],
    text:
      `${ebot.name} corre en tu propia cuenta, con tu llave, así que las conversaciones son tuyas y no pasan por nosotros. ` +
      'Los mensajes se borran solos a los 90 días; los clientes y lo pendiente se quedan hasta que tú los borres. ' +
      'Si le preguntan si es un bot, lo admite, y puedes apagarlo entero desde el panel en un clic.',
  });

  // Las preguntas de la página de eBot entran una por una: cada una ya trae
  // redactada la respuesta que se lee en el sitio, así que el bot no tiene que
  // deducir nada — solo parafrasear lo que está publicado.
  for (const [i, item] of ebotFaq.entries()) {
    add({ id: `ebot-faq-${i}`, topic: 'ebot', q: [item.q], text: item.a });
  }

  /* ---------------- Seguridad ---------------- */

  /**
   * Igual que con eBot: casi nadie va a escribir «Auditoría de Seguridad».
   * Preguntan «me hackearon la página» o «mi WordPress está lleno de virus», y
   * sin estas frases de intención esas preguntas recuperan el pilar 02 de
   * servicios —comparten la palabra «hackeen»— y el bot contesta con un
   * argumento de venta de sitios nuevos a alguien que tiene una urgencia.
   */
  const seguridadIntencion = [
    'seguridad',
    'ciberseguridad',
    'seguridad de mi web',
    'proteger mi sitio',
    'me hackearon',
    'me hackearon la pagina',
    'mi sitio esta hackeado',
    'wordpress hackeado',
    'tengo virus en mi web',
    'mi web redirige a otra pagina',
    'me pidieron un rescate',
    'auditoria de seguridad',
    'escaneo de vulnerabilidades',
    'pentest',
    'mi sitio se cae',
    'mi sitio sale como no seguro',
    'certificado ssl',
    'candado del navegador',
    'copias de seguridad',
    'backups',
    'doble factor',
    'verificacion en dos pasos',
    'aviso de cookies',
    'ley de datos personales',
    'revisan sitios que no hicieron ustedes',
  ];

  add({
    id: 'seguridad-que-es',
    topic: 'seguridad',
    q: seguridadIntencion,
    text:
      `${seguridad.summary} Es para el sitio que YA tienes, lo hayamos hecho nosotros o no. ` +
      `Hay tres planes: ` +
      securityPlans.map((p) => `${p.name} ${precioCompleto(p)} (${p.kicker})`).join(', ') +
      `. Todo está en la página de ${seguridad.name}.`,
  });

  for (const p of securityPlans) {
    add({
      id: `seguridad-${p.slug}`,
      topic: 'seguridad',
      q: [p.name, `cuanto cuesta ${p.name}`, `que incluye ${p.name}`, `precio ${p.name}`],
      text: `${p.name} cuesta ${precioCompleto(p)}. ${p.kicker}. ${p.desc} Incluye: ${p.features.join('; ')}.`,
    });
  }

  /**
   * El hecho que evita la respuesta más cara del bot.
   *
   * A un cliente al que acaban de hackear, un bot que conteste «claro, nosotros
   * te protegemos» le está prometiendo algo que no es: limpiar un sitio
   * infectado es otro trabajo y no está publicado. Y una garantía de que no lo
   * vuelvan a hackear no la puede dar nadie. Las dos cosas van escritas para
   * que el modelo tenga qué decir en vez de improvisar.
   */
  add({
    id: 'seguridad-limites',
    topic: 'seguridad',
    q: [
      'garantizan que no me hackeen',
      'me aseguran que no entren',
      'que pasa si me hackean estando con ustedes',
      'limpian un sitio hackeado',
      'pueden recuperar mi sitio',
      'que no incluye la seguridad',
      'se puede cancelar el plan de seguridad',
      'hay permanencia en seguridad',
    ],
    text:
      `Lo que ${seguridad.name} no cubre, dicho claro: ${seguridadNoIncluye.join('; ')}. ` +
      'Los planes mensuales se cancelan cuando quieras, sin permanencia, y los informes y la ' +
      'configuración se quedan contigo.',
  });

  /*
   * Las dos fronteras del catálogo, palabra por palabra desde `seguridad.ts`.
   *
   * Son la respuesta a la confusión más cara que tiene el sitio: tres productos
   * que en la forma se parecen —«te revisamos el sitio»— y en el fondo no se
   * parecen en nada. Si el bot las improvisa, improvisa justo donde el cliente
   * está decidiendo entre pagar una cosa o dos.
   */
  add({
    id: 'seguridad-vs-care',
    topic: 'seguridad',
    q: [
      'diferencia entre care y seguridad',
      'care incluye seguridad',
      'necesito care y seguridad',
      'estoy pagando dos veces',
      'ya tengo care',
      'el plan de seguridad actualiza mi sitio',
      'la seguridad hace copias de seguridad',
    ],
    text:
      `${seguridad.fronteras.care} Puedes tener una sin la otra: ningún plan de ${seguridad.name} ` +
      `incluye actualizaciones, copias ni vigilancia de caídas, y ningún plan de Care escanea ` +
      `vulnerabilidades ni pone un filtro contra ataques. Si ya tienes Care, escríbenos antes de ` +
      `contratar seguridad: te decimos qué te falta de verdad y qué estarías pagando dos veces.`,
  });

  add({
    id: 'seguridad-vs-diagnostico',
    topic: 'seguridad',
    q: [
      'diferencia entre diagnostico y auditoria',
      'cual me conviene diagnostico o auditoria',
      'el diagnostico revisa la seguridad',
      'la auditoria me dice si mi sitio vende',
      'quiero que revisen mi sitio',
    ],
    text:
      `${seguridad.fronteras.diagnostico} El ${diagnostico.name} cuesta ${diagnostico.price}; la ` +
      `${revision.name}, ${revision.price}. Si te preocupa que tu sitio no te traiga clientes, empieza ` +
      `por el diagnóstico. Si te preocupa que te lo tumben o te lo roben, empieza por la auditoría.`,
  });

  add({
    id: 'seguridad-revision-obligatoria',
    topic: 'seguridad',
    q: [
      'la auditoria es obligatoria',
      'puedo contratar el plan mensual sin auditoria',
      'la auditoria viene incluida en el plan',
      'por que pago la auditoria aparte',
      'me cobran dos veces la auditoria',
    ],
    text:
      `La ${revision.name} (${revision.price}) se paga una sola vez y aparte: no viene incluida en ` +
      `ningún plan mensual, y hay que pasar por ella antes de contratar uno. Son dos trabajos ` +
      `distintos —mirar tu sitio entero una vez, y protegerlo cada mes— y proteger sin haber ` +
      `revisado es proteger a ciegas. El informe es tuyo aunque después no contrates nada.`,
  });

  add({
    id: 'seguridad-cotizador',
    topic: 'seguridad',
    ruta: 'cotizador/',
    q: [
      'puedo cotizar seguridad',
      'me sale en el cotizador la seguridad',
      'sitio nuevo con seguridad',
      'cuanto sale la web con proteccion',
    ],
    text:
      `Sí, por dos caminos. Si estás haciendo un sitio nuevo, la opción "Que no te lo hackeen" ` +
      `del paso 3 suma la ${revision.name} (${revision.price}, pago único al entregar) y ` +
      `${protegida.name} (${precioCompleto(protegida)}). Si ya tienes sitio y solo quieres ` +
      `revisarlo, la primera pregunta tiene "Revisar el que ya tengo": ese camino cotiza la ` +
      `auditoría según el tamaño de tu sitio y te deja añadir protección mensual. Las cifras ` +
      `salen separadas —una de una vez y otra al mes— porque no se pueden sumar en el mismo número.`,
  });

  // Las preguntas de la página entran una por una, igual que las de eBot: cada
  // una ya trae redactada la respuesta que se lee en el sitio.
  for (const [i, item] of seguridadFaq.entries()) {
    add({ id: `seguridad-faq-${i}`, topic: 'seguridad', q: [item.q], text: item.a });
  }

  /* ---------------- Care ---------------- */
  for (const c of carePlans) {
    add({
      id: `care-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      topic: 'mantenimiento',
      q: [`${c.name}`, `cuanto cuesta ${c.name}`, 'mantenimiento mensual', 'soporte'],
      text: `${c.name} cuesta ${c.price}${c.suffix}. Incluye: ${c.features.join('; ')}.`,
    });
  }

  add({
    id: 'care-general',
    topic: 'mantenimiento',
    q: [
      'hay mantenimiento',
      'quien mantiene el sitio despues',
      'soporte mensual',
      'que pasa despues de la entrega',
      'permanencia',
    ],
    text:
      'PanaClaw Care es nuestro mantenimiento mensual: ' +
      carePlans.map((c) => `${c.name} ${c.price}${c.suffix}`).join(', ') +
      `. ${careNote} Sin plan Care activo no monitorizamos el sitio ni respondemos incidencias.`,
  });

  /* ---------------- Servicios y proceso ---------------- */
  for (const s of services) {
    add({
      id: `pilar-${s.idx}`,
      topic: 'servicios',
      q: [s.title, `por que ${s.title}`, 'que los diferencia', 'por que ustedes'],
      text: `${s.title}: ${s.desc}`,
    });
  }

  for (const step of procesoSteps) {
    add({
      id: `proceso-${step.num}`,
      topic: 'proceso',
      q: [step.title, 'como trabajan', 'como es el proceso', 'que necesito para empezar'],
      text: `${step.title}: ${step.desc}`,
    });
  }

  /* ---------------- Proyectos ---------------- */
  /**
   * "¿Tienen ejemplos?" es de las primeras preguntas de cualquiera que dude, y
   * hasta ahora el bot no tenía con qué responderla. Se genera desde el mismo
   * projects.ts que dibuja la página, así que un caso nuevo aparece en los dos
   * sitios a la vez.
   */
  add({
    id: 'proyectos',
    topic: 'proyectos',
    q: [
      'tienen ejemplos',
      'puedo ver trabajos',
      'portafolio',
      'portfolio',
      'que han hecho',
      'muestrame sitios que hayan hecho',
      'tienen casos',
      'trabajos anteriores',
      'referencias',
      'con quien han trabajado',
      'como se que saben hacerlo',
    ],
    text:
      'Sí. Tenemos sitios publicados y funcionando que puedes abrir ahora mismo: ' +
      projects.map((p) => `${p.name} (${p.domain})`).join(', ') +
      '. Están todos en la página de Proyectos, cada uno con enlace directo a su dominio ' +
      'para que compruebes tú mismo cómo carga.',
  });

  /**
   * Prueba social: lo que hay, dicho sin adornos.
   *
   * "¿Tienen testimonios?" recuperaba el módulo "Portal de clientes" —comparten
   * la palabra "clientes"— y esa clase de acierto falso es peor que no
   * encontrar nada: con un hecho plausible delante, el modelo responde en vez
   * de admitir que no lo sabe. Mientras no haya testimonios publicados, la
   * respuesta honesta es que no los hay y que en su lugar están los sitios
   * funcionando, que es una prueba más fuerte y comprobable en un clic.
   */
  add({
    id: 'prueba-social',
    topic: 'proyectos',
    q: [
      'tienen testimonios',
      'opiniones de clientes',
      'reseñas',
      'comentarios de clientes',
      'que dicen sus clientes',
      'hay reviews',
      'clientes satisfechos',
    ],
    text:
      'Todavía no publicamos testimonios escritos. Lo que sí puedes comprobar tú mismo son los sitios ' +
      'que ya están funcionando: ' +
      projects.map((p) => `${p.name} (${p.domain})`).join(', ') +
      '. Ábrelos y mira cómo cargan; nos parece mejor prueba que una cita en una página.',
  });

  /* ---------------- FAQ ---------------- */
  /*
   * Cada pregunta del centro de ayuda entra con SUS alias (data/faq.ts), no
   * solo con su título. La recuperación es léxica: una respuesta que existe
   * pero está escrita en formal ("¿Usan inteligencia artificial...?") no se
   * encontraba con lo que de verdad llega por WhatsApp ("usan ia para crear
   * páginas web?"), y un hecho que no se recupera es, para el bot, un hecho
   * que no existe — con la diferencia de que ahí sí improvisa.
   */
  for (const group of faqGroups) {
    for (const [i, item] of group.items.entries()) {
      add({
        id: `faq-${group.id}-${i}`,
        topic: 'faq',
        q: [item.q, ...(item.alias ?? [])],
        text: item.a,
      });
    }
  }

  /* ---------------- Negocio y contacto ---------------- */
  add({
    id: 'contacto',
    topic: 'contacto',
    q: [
      'como los contacto',
      'telefono',
      'whatsapp',
      'horario',
      'donde estan',
      'atienden fuera de panama',
      'quiero hablar con alguien',
      // "¿Tienen oficina?" no recuperaba nada: este hecho ya la respondía —se
      // opera en remoto— pero ninguna de sus frases llevaba esa palabra. La
      // recuperación es léxica: solo encuentra lo que está escrito.
      'tienen oficina',
      'oficina fisica',
      'donde queda su local',
      'podemos vernos en persona',
      'reuniones presenciales',
    ],
    text:
      // Deliberadamente sin el número: la respuesta del chat lleva al chat,
      // no a memorizar un teléfono. El widget además ofrece el botón directo.
      `Hablas directo con quien programa tu sitio, por WhatsApp, ` +
      `en horario ${contact.horario} (${contact.timezone}). ` +
      `Operamos desde ${site.location}, 100 % en remoto para todo el país.`,
  });

  add({
    id: 'cotizador',
    topic: 'contacto',
    // Su tema es «contacto», pero la página es otra: sin esta ruta el bot
    // mandaría a /contacto/ a alguien que pide precio.
    ruta: 'cotizador/',
    q: [
      'como cotizo',
      'quiero un presupuesto',
      'cuanto me saldria lo mio',
      'necesito una cotizacion',
      'cotizador',
    ],
    text:
      'Nuestro cotizador te da un precio en cuatro preguntas, sin que dejes tus datos primero: ' +
      'qué necesitas, de qué tamaño, qué tiene que hacer y para cuándo. Al final muestra el desglose, ' +
      'el total y la fecha de entrega en el calendario. Si lo que tienes ya está en línea y solo ' +
      'quieres que lo revisemos, la primera pregunta tiene "Revisar el que ya tengo" y el cotizador ' +
      'cambia a las preguntas de la auditoría de seguridad.',
  });

  add({
    id: 'wordpress',
    topic: 'servicios',
    q: [
      'usan wordpress',
      'por que no wordpress',
      'es mejor que wordpress',
      'me ofrecen uno de 199',
      'por que tan caro comparado',
      'que es jamstack',
    ],
    text:
      'No usamos WordPress. Construimos de otra forma: sin complementos que actualizar y sin panel público ' +
      'por el que puedan entrar. Un WordPress barato suele abrir en cinco segundos y hay que mantenerlo cada ' +
      'semana; los nuestros abren en menos de uno y puedes dejarlos solos un año.',
  });

  add({
    id: 'propiedad',
    topic: 'proceso',
    q: [
      'de quien es el codigo',
      'me dan el codigo',
      'puedo irme con otra agencia',
      'quien es dueño del dominio',
      'me quedo atrapado',
    ],
    text:
      'El código es tuyo. Al pago final te transferimos el repositorio a tu cuenta de GitHub y el dominio queda ' +
      'a tu nombre. Si mañana quieres irte con otra agencia, te llevas todo.',
  });

  add({
    id: 'pagos',
    topic: 'proceso',
    q: [
      'como se paga',
      'formas de pago',
      'hay que pagar por adelantado',
      'se puede pagar en cuotas',
      'anticipo',
    ],
    text:
      'Cobramos el 50 % por adelantado para reservar tu cupo y arrancar, y el 50 % restante a la entrega, ' +
      'antes de publicar y de transferirte el repositorio. Los precios están en dólares. ' +
      `El ${diagnostico.name} se paga íntegro por adelantado.`,
  });

  add({
    id: 'revisiones',
    topic: 'proceso',
    q: [
      'cuantos cambios puedo pedir',
      'revisiones incluidas',
      'y si no me gusta',
      'cuanto cuesta un cambio extra',
    ],
    text:
      'Cada plan incluye un número definido de rondas de revisión, especificado en la propuesta. ' +
      'Agotadas las incluidas, te cobramos $40 por cada ronda adicional.',
  });

  add({
    id: 'plazos',
    topic: 'proceso',
    q: [
      'cuanto tardan',
      'en cuanto tiempo esta listo',
      'lo necesito urgente',
      'para cuando lo tienen',
    ],
    text:
      plans.map((p) => `${p.name}: ${p.delivery.replace('Entrega ', '')}`).join('; ') +
      '. Los plazos cuentan desde que recibimos el contenido final y el 50 % del pago.',
  });

  add({
    id: 'privacidad',
    topic: 'legal',
    q: ['que hacen con mis datos', 'privacidad', 'usan cookies', 'me van a spamear'],
    text:
      // Se compone del mismo dato que decide qué se carga, igual que hace
      // /privacidad. Escribirlo a mano fue justo lo que estuvo a punto de dejar
      // al chat afirmando que no había analítica el día que se instaló el píxel.
      (medicionActiva
        ? 'No guardamos nada en servidores nuestros, pero el sitio usa herramientas de medición de terceros (' +
          medicionNombres +
          ') que registran la visita con cookies. Puedes bloquearlas con cualquier bloqueador de rastreadores y el sitio funciona igual. '
        : 'No usamos cookies propias ni tenemos analítica instalada en el sitio. ') +
      (formDestination === 'whatsapp'
        ? 'Los formularios no envían nada a ningún servidor: redactan un mensaje de WhatsApp en tu navegador que tú decides enviar. '
        : 'El formulario de contacto se envía al servicio de formularios del alojamiento y lo leemos desde ahí; el cotizador no envía nada, redacta un mensaje de WhatsApp en tu navegador que tú decides enviar. ') +
      'Los datos solo se usan para responderte y preparar tu propuesta.',
  });

  add({
    id: 'no-incluye',
    topic: 'faq',
    q: [
      'que no incluye',
      'incluye contenido',
      'hacen las fotos',
      'escriben los textos',
      'incluye logo',
    ],
    text:
      'El precio del paquete cubre diseño, desarrollo, despliegue y las revisiones del plan. No cubrimos la redacción ' +
      'de contenido, sesión de fotografía ni licencias de imágenes premium: eso se cotiza aparte solo si lo necesitas.',
  });

  /* ---------------- Lista blanca de importes ---------------- */
  // Toda cifra que el modelo escriba y no esté aquí se considera inventada.
  const prices = [
    ...plans.map((p) => p.price),
    diagnostico.price,
    ebot.price,
    sistema.price,
    sistema.cuota,
    sistema.carePrice,
    sistema.careAnual,
    // Los gastos mensuales de eBot no los cobramos nosotros, pero el bot
    // los dice igual — y si no están en la lista blanca, la respuesta correcta
    // se bloquea como si fuera inventada. Los que van sin cifra («Según tus
    // mensajes») se caen solos en el filtro del final.
    ...ebotCostos.flatMap((c) => c.price.split(/[–-]/).map((s) => s.trim())),
    // Los tres de seguridad son todos rangos, así que se parten igual que los
    // de módulos y Care: sin esto, la mitad de cada horquilla se bloquearía
    // como cifra inventada y el bot no podría decir su propio precio.
    ...securityPlans.flatMap((p) => p.price.split(/[–-]/).map((s) => s.trim())),
    ...modules.flatMap((m) => m.price.split(/[–-]/).map((s) => s.trim())),
    ...carePlans.flatMap((c) => c.price.split(/[–-]/).map((s) => s.trim())),
    // La referencia del mercado que cita Corporate («el WordPress de $1,200 de
    // las agencias»). Antes entraba sola porque Commerce costaba lo mismo.
    '$1,200',
    '$40',
    '$15',
  ]
    .map((p) => p.replace(/[^0-9,]/g, ''))
    .filter(Boolean);

  return new Response(
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        /*
         * La cabecera que necesita quien consume esta base desde FUERA del
         * sitio (el bot de WhatsApp, un panel). El chat de la web ya sabe en
         * qué dominio vive y a qué hora se atiende; un bot en otro servidor no,
         * y si no se lo damos aquí acaba con esos datos copiados a mano en su
         * propia configuración — que es exactamente como se desincronizan.
         */
        site: {
          name: site.name,
          location: site.location,
          whatsapp: contact.whatsapp,
          url: origen.href,
          horario: contact.horario,
          timezone: contact.timezone,
        },
        prices: [...new Set(prices)],
        facts,
      },
      null,
      0
    ),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } }
  );
};
