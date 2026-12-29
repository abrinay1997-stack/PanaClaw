/**
 * Portal de pagos.
 *
 * Worker aparte de `panaclaw-sitio` para que el sitio comercial siga saliendo
 * del borde sin despertar código, y para que `PAGOS_PIN` viva en un solo
 * Worker. Atiende `pagos.panaclaw.com` y `panaclaw.com/pagar/`.
 *
 * El HTML previo al PIN no lleva cuentas, enlaces de Stripe ni cripto.
 * Esos datos salen de `pagos-datos.ts` solo con cookie válida.
 */

import { paginaAviso, paginaDatos, paginaPin } from './pagos-ui.ts';

interface Env {
  PAGOS_PIN?: string;
  PAGOS_IP?: { limit(opciones: { key: string }): Promise<{ success: boolean }> };
}

const COOKIE = 'pagos_sesion';
const SESION_S = 12 * 60 * 60;
const RETRASO_FALLO_MS = 700;

const htmlHeaders = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy':
    "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
};

function pagina(cuerpo: string, estado = 200, extra: HeadersInit = {}): Response {
  return new Response(cuerpo, { status: estado, headers: { ...htmlHeaders, ...extra } });
}

function enRutaPagar(pathname: string): boolean {
  return pathname === '/pagar' || pathname.startsWith('/pagar/');
}

function basePath(url: URL): string {
  // En panaclaw.com la página vive bajo /pagar/. En el subdominio, en /.
  // Se mira la ruta además del host: en local Wrangler puede reescribir el host
  // al custom domain y, si solo se mirara el host, /pagar/ quedaría en 404.
  if (enRutaPagar(url.pathname)) return '/pagar';
  return url.hostname === 'pagos.panaclaw.com' ? '' : '/pagar';
}

function rutaInterna(url: URL): string {
  let path = url.pathname;
  if (enRutaPagar(path)) path = path.slice('/pagar'.length) || '/';
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return path || '/';
}

async function sha256(texto: string): Promise<ArrayBuffer> {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
}

function bytesIguales(a: ArrayBuffer, b: ArrayBuffer): boolean {
  const aa = new Uint8Array(a);
  const bb = new Uint8Array(b);
  let diff = aa.length ^ bb.length;
  const n = Math.max(aa.length, bb.length);
  for (let i = 0; i < n; i++) diff |= (aa[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

async function pinesIguales(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([sha256(a), sha256(b)]);
  return bytesIguales(ha, hb);
}

async function claveHmac(pin: string): Promise<CryptoKey> {
  const material = await sha256(`pagos-cookie|${pin}`);
  return crypto.subtle.importKey('raw', material, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

function b64url(bytes: ArrayBuffer): string {
  const arr = new Uint8Array(bytes);
  let s = '';
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function b64urlABytes(texto: string): ArrayBuffer {
  const pad = texto.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(pad + '==='.slice((pad.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

async function firmarSesion(pin: string, exp: number): Promise<string> {
  const key = await claveHmac(pin);
  const payload = `v1.${exp}`;
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return `${payload}.${b64url(sig)}`;
}

async function sesionValida(pin: string, cookie: string | undefined): Promise<boolean> {
  if (!cookie) return false;
  const partes = cookie.split('.');
  if (partes.length !== 3 || partes[0] !== 'v1') return false;
  const exp = Number(partes[1]);
  if (!Number.isFinite(exp) || exp * 1000 < Date.now()) return false;
  try {
    const key = await claveHmac(pin);
    const payload = `v1.${partes[1]}`;
    return crypto.subtle.verify(
      'HMAC',
      key,
      b64urlABytes(partes[2]),
      new TextEncoder().encode(payload),
    );
  } catch {
    return false;
  }
}

function leerCookie(peticion: Request): string | undefined {
  const raw = peticion.headers.get('cookie') ?? '';
  for (const parte of raw.split(';')) {
    const [k, ...rest] = parte.trim().split('=');
    if (k === COOKIE) return rest.join('=');
  }
  return undefined;
}

function cookieSesion(valor: string, maxAge: number, base: string, https: boolean): string {
  const path = base || '/';
  const secure = https ? '; Secure' : '';
  return `${COOKIE}=${valor}; Path=${path}; HttpOnly${secure}; SameSite=Lax; Max-Age=${maxAge}`;
}

function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function leerPin(peticion: Request): Promise<string> {
  const tipo = peticion.headers.get('content-type') ?? '';
  if (tipo.includes('application/x-www-form-urlencoded') || tipo.includes('multipart/form-data')) {
    const form = await peticion.formData();
    return String(form.get('pin') ?? '').trim();
  }
  return '';
}

export default {
  async fetch(peticion: Request, env: Env): Promise<Response> {
    const url = new URL(peticion.url);
    const base = basePath(url);
    const path = rutaInterna(url);
    const pinCfg = (env.PAGOS_PIN ?? '').trim();

    if (url.pathname === '/pagar') {
      return Response.redirect(`${url.origin}/pagar/`, 301);
    }
    if (
      peticion.method === 'GET' &&
      url.hostname === 'pagos.panaclaw.com' &&
      enRutaPagar(url.pathname)
    ) {
      const dest = rutaInterna(url);
      return Response.redirect(`${url.origin}${dest === '/' ? '/' : dest}`, 301);
    }

    if (!pinCfg) {
      return pagina(
        paginaAviso(
          'Portal no disponible',
          'El portal de pagos no está configurado. Intente más tarde o escriba a contacto@panaclaw.com.',
        ),
        503,
      );
    }

    if (peticion.method === 'POST' && path === '/salir') {
      return new Response(null, {
        status: 303,
        headers: {
          location: `${base}/` || '/',
          'set-cookie': cookieSesion('', 0, base, url.protocol === 'https:'),
          'cache-control': 'no-store',
        },
      });
    }

    if (peticion.method === 'POST' && path === '/entrar') {
      const ip = peticion.headers.get('cf-connecting-ip') || 'anon';
      try {
        const limite = await env.PAGOS_IP?.limit({ key: ip });
        if (limite && !limite.success) {
          await esperar(RETRASO_FALLO_MS);
          return pagina(paginaPin(base, 'Demasiados intentos. Espere un minuto.'), 429);
        }
      } catch {
        // Si el límite no responde, sigue el retraso y la comprobación del PIN.
      }

      const pin = await leerPin(peticion);
      const ok = pin.length > 0 && (await pinesIguales(pin, pinCfg));
      if (!ok) {
        await esperar(RETRASO_FALLO_MS);
        return pagina(paginaPin(base, 'El PIN no es correcto.'), 401);
      }

      const exp = Math.floor(Date.now() / 1000) + SESION_S;
      const token = await firmarSesion(pinCfg, exp);
      return new Response(null, {
        status: 303,
        headers: {
          location: `${base}/` || '/',
          'set-cookie': cookieSesion(token, SESION_S, base, url.protocol === 'https:'),
          'cache-control': 'no-store',
        },
      });
    }

    if (peticion.method !== 'GET' && peticion.method !== 'HEAD') {
      return pagina(paginaAviso('Método no permitido', 'Use el formulario de acceso.'), 405);
    }

    if (path !== '/') {
      return pagina(paginaAviso('Página no encontrada', 'Vuelva al portal de pagos.'), 404);
    }

    const abierta = await sesionValida(pinCfg, leerCookie(peticion));
    const cuerpo = abierta ? paginaDatos(base) : paginaPin(base);
    if (peticion.method === 'HEAD') {
      return new Response(null, { status: 200, headers: htmlHeaders });
    }
    return pagina(cuerpo);
  },
};
