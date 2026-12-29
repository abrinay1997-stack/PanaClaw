/**
 * Datos del portal de pagos.
 *
 * Viven SOLO en el Worker. No se importan desde Astro ni se copian a `dist/`:
 * el HTML estático del sitio no puede llevar cuentas, CLABE, IBAN ni
 * direcciones de cripto. El Worker los entrega después de aceptar el PIN.
 *
 * Los precios coinciden con `src/data/` (sistema, planes, eBot, diagnóstico).
 * Ninguno incluye ITBMS.
 */

export const stripeLibre = 'https://buy.stripe.com/7sY5kF0QgbzWawhbQj2VG0a';

export const serviciosFijos = [
  {
    nombre: 'Instalación completa de sistema',
    precio: '$2,400',
    href: 'https://buy.stripe.com/9B6aEZ7eEfQc9sd3jN2VG00',
  },
  {
    nombre: 'Instalación de sistema, cuota 1 de 2',
    precio: '$1,200',
    href: 'https://buy.stripe.com/eVqbJ39mMdI49sd5rV2VG01',
  },
  {
    nombre: 'Mantenimiento mensual',
    precio: '$195/mes',
    href: 'https://buy.stripe.com/bJe4gB2Yo33qcEpcUn2VG02',
  },
  {
    nombre: 'Mantenimiento anual',
    precio: '$1,950/año',
    href: 'https://buy.stripe.com/aFadRb2Yo8nK1ZL5rV2VG03',
  },
  {
    nombre: 'Sitio web Start',
    precio: '$295',
    href: 'https://buy.stripe.com/bJeeVf0Qg7jGgUFcUn2VG04',
  },
  {
    nombre: 'Sitio web Launch',
    precio: '$450',
    href: 'https://buy.stripe.com/bJe3cxgPe1Zmawh8E72VG05',
  },
  {
    nombre: 'Sitio web Corporate',
    precio: '$850',
    href: 'https://buy.stripe.com/dRm14p56w33qawh5rV2VG06',
  },
  {
    nombre: 'Tienda en línea Commerce',
    precio: '$1,800',
    href: 'https://buy.stripe.com/9B6eVf56w33q0VHbQj2VG07',
  },
  {
    nombre: 'Asistente virtual eBot',
    precio: '$499',
    href: 'https://buy.stripe.com/7sY14peH67jG33PaMf2VG08',
  },
  {
    nombre: 'Diagnóstico de ventas',
    precio: '$49',
    href: 'https://buy.stripe.com/4gM6oJ0QggUg1ZL6vZ2VG09',
  },
] as const;

export const yappy = {
  numero: '6227-2025',
  copia: '62272025',
  /** Contenido del QR de «Recibir» de Yappy: un código suyo, no un enlace. */
  qr: 'sa4Ty7/E1ksWLYI7bTD9tAg8iS/vH260GlHFTTlUkywjRmXd7mHExHdc0tS/foJJ',
  nombre: 'Brian Carvajal',
} as const;

export const paypal = {
  pagar: 'https://paypal.me/BrianCarvajalMahecha',
  /** Nombre que PayPal le muestra al cliente en ese enlace. */
  nombre: 'BUKOFLOW LLC',
} as const;

export const airtm = {
  pagar: 'https://airtm.me/brianea587e2b',
  nombre: 'Brian Joel Carvajal Mahecha',
} as const;

/** Enlace que lleva el QR de «Recibir» de Binance; en el celular abre la app. */
export const binance = {
  pagar: 'https://app.binance.com/uni-qr/VNyQrmHr',
  nombre: 'Abrinay',
} as const;

export const bancoPanama = {
  banco: 'Banco General',
  tipo: 'Cuenta de ahorros',
  cuenta: '0439983633021',
  titular: 'Brian Joel Carvajal Mahecha',
} as const;

export const bancoUsa = {
  banco: 'Lead Bank',
  tipo: 'Checking',
  cuenta: '210008705791',
  routing: '101019644',
  direccion: '1801 Main St., Kansas City, MO 64108',
  titular: 'Brian Joel Carvajal Mahecha',
} as const;

export const sepa = {
  banco: 'Banking Circle S.A.',
  iban: 'LU484080000041422241',
  bic: 'BCIRLULL',
  nota: 'Solo SEPA',
  titular: 'Brian Joel Carvajal Mahecha',
} as const;

export const spei = {
  institucion: 'TESORED',
  clabe: '703010520079023937',
  minimo: '50 MXN',
  titular: 'Brian Joel Carvajal Mahecha',
} as const;

export const cripto = {
  evm: '0x88519a18546797310cA272b9d5C80cD635203f8A',
  solana: '6GQZ656DugBh1LMfkdq6cPykXD6DsHTAjcfccLZt9bs7',
} as const;

export const comprobante = {
  correo: 'contacto@panaclaw.com',
  asunto: 'Comprobante de pago',
} as const;

/** Cadenas que no pueden aparecer en `dist/` ni en el HTML previo al PIN. */
export const secretosDePago = [
  yappy.numero,
  yappy.copia,
  yappy.qr,
  paypal.pagar,
  airtm.pagar,
  binance.pagar,
  bancoPanama.cuenta,
  bancoUsa.cuenta,
  bancoUsa.routing,
  sepa.iban,
  spei.clabe,
  cripto.evm,
  cripto.solana,
  stripeLibre,
  ...serviciosFijos.map((s) => s.href),
] as const;
