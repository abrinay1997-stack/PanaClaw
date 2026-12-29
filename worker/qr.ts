/**
 * QR inline para el portal de pagos.
 *
 * El generador es uqr (MIT), copiado en `worker/vendor/` para no añadir una
 * dependencia al sitio. El SVG sale de ahí, sin red ni servicio externo.
 */
import { renderSVG } from './vendor/uqr.mjs';

export function qrSvg(texto: string, etiqueta: string): string {
  const svg = renderSVG(texto, { ecc: 'M', border: 2 });
  const safe = etiqueta.replace(/"/g, '');
  return svg.replace('<svg ', `<svg class="qr" role="img" aria-label="${safe}" `);
}
