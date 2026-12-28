/**
 * PanaClaw Sistema Comercio — la oferta insignia de sistema completo.
 *
 * No entra en `plans.ts`: no es un plan de sitio. Un plan se entrega en días de
 * diseño y se cobra una vez. Esto instala tienda, inventario, ventas y un bot
 * de WhatsApp, y después se mantiene mes a mes. Mezclarlo con los cuatro planes
 * obligaría a poner asteriscos en todos.
 *
 * REGLA DE ESCRITURA (la misma que `services.ts`): el dolor antes que la
 * herramienta. Cloudflare, Yappy y Tilopay se nombran porque el cliente ya los
 * reconoce o los va a pagar; ninguno se usa como argumento de venta.
 *
 * REGLA DE PRECIOS: los importes de aquí son la única fuente. Los usan esta
 * página, el catálogo, el `<select>` de /contacto y la base del chat.
 *
 * Versión anónima: la prueba social describe tres comercios por rubro y
 * tamaño. Ningún nombre de cliente entra en este archivo.
 */
import { routes } from './links';

const INSTALACION = '$2,400';
const CUOTA = '$1,200';
const CARE_MES = '$195';
const CARE_ANIO = '$1,950';

export const sistema = {
  name: 'PanaClaw Sistema Comercio',
  slug: 'sistema-comercio',
  tagline: 'Tu tienda, tu inventario y tus ventas por WhatsApp en un solo sistema. Código tuyo.',
  dolor:
    'Vendes por WhatsApp, anotas pedidos en hojas sueltas y pierdes ventas cada noche cuando nadie responde. Un sitio bonito no arregla eso. Lo arregla un sistema que cobra, descuenta inventario y atiende clientes aunque no estés mirando el teléfono.',
  price: INSTALACION,
  priceKicker: 'Instalación y puesta en marcha · pago único · sin ITBMS',
  cuota: CUOTA,
  careName: 'PanaClaw Care Sistema',
  carePrice: CARE_MES,
  careSuffix: '/mes',
  careAnual: CARE_ANIO,
  summary:
    `Tu tienda, tu inventario y tus ventas por WhatsApp en un solo sistema. Código tuyo. La instalación cuesta ${INSTALACION} sin ITBMS. El mantenimiento es ${CARE_MES} al mes o ${CARE_ANIO} al año.`,
} as const;

export const sistemaIncluye: string[] = [
  'Instalación del sistema completo con 39 módulos base probados en producción: tienda web, inventario en tiempo real, ventas, caja, facturación interna, pedidos, envíos y pagos locales con Yappy y Tilopay.',
  'Personalización completa con tu marca, colores, catálogo inicial y estructura de tu negocio.',
  'Configuración de dominio propio y despliegue en infraestructura Cloudflare con respaldos automáticos.',
  'Bot de WhatsApp con inteligencia artificial conectado a tu catálogo para responder preguntas, cotizar y filtrar compradores 24/7.',
  'Entrega operativa con equipo capacitado y propiedad total del código y los datos.',
];

export const sistemaNoIncluye: string[] = [
  'Consumo directo de API de IA o cuotas de WhatsApp Business: se pagan directo, a nombre del cliente.',
  'Módulos a la medida fuera de los 39 base.',
  'Pauta publicitaria o fotografía de catálogo.',
];

export const sistemaPrueba =
  'Tres comercios panameños ya operan hoy sobre esta misma base en Cloudflare y Odoo 19: una mueblería con 42 módulos y 185 herramientas activas, una distribuidora con 56 módulos y una tienda retail con 40 módulos y 232 herramientas automatizadas.';

export const sistemaDiagnostico: string[] = [
  '¿Cuántas consultas o pedidos recibes hoy por WhatsApp a la semana?',
  'Cuando te escriben fuera de horario o con el local lleno, ¿quién responde y cuánto tarda?',
  '¿Hoy sabes en segundos cuántas unidades te quedan de cada producto o tienes que revisar manualmente?',
  '¿Qué métodos de pago usas hoy (Yappy, tarjeta, transferencia) y cómo coordinas tus envíos?',
  `Si el sistema queda listo para trabajar por ti este mes, ¿eres quien aprueba la inversión de ${INSTALACION} de instalación y ${CARE_MES} mensuales?`,
];

export interface SistemaFaq {
  q: string;
  a: string;
}

export const sistemaFaq: SistemaFaq[] = [
  {
    q: `¿Por qué ${INSTALACION} si un sitio Commerce cuesta $1,800?`,
    a: `Porque no es el mismo trabajo. Commerce te deja vender en línea. ${sistema.name} instala la tienda, el inventario, la caja, los pedidos y un bot de WhatsApp conectado a tu catálogo. El código y los datos quedan a tu nombre.`,
  },
  {
    q: '¿Los precios llevan ITBMS?',
    a: `No. ${INSTALACION} de instalación, ${CARE_MES} al mes y ${CARE_ANIO} al año se publican sin ITBMS.`,
  },
  {
    q: '¿Puedo pagar la instalación en dos partes?',
    a: `Sí. ${CUOTA} al iniciar y ${CUOTA} al entregar. El total sigue siendo ${INSTALACION}.`,
  },
  {
    q: `¿Qué cubre ${sistema.careName}?`,
    a: `Hosting en Cloudflare, respaldos automáticos, monitoreo del bot de WhatsApp, actualizaciones de seguridad y soporte técnico. ${CARE_MES} al mes, o ${CARE_ANIO} al año con dos meses gratis.`,
  },
  {
    q: '¿Qué no está incluido?',
    a: sistemaNoIncluye.join(' '),
  },
  {
    q: 'Si solo quiero una página, ¿esto me sirve?',
    a: 'Si buscas presencia básica, sin inventario ni bot, el camino es PanaClaw Start ($295) o PanaClaw Launch ($450). El precio publicado es el mismo para todos.',
  },
];

export const sistemaContactHref = `${routes.contacto}?plan=${sistema.slug}`;
