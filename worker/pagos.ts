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

import {
  bancoPanama,
  bancoUsa,
  comprobante,
  cripto,
  paypal,
  sepa,
  serviciosFijos,
  spei,
  stripeLibre,
  yappy,
} from './pagos-datos.ts';
import { qrSvg } from './qr.ts';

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

function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

function css(): string {
  return `
:root{--bg:#f4f6f8;--card:#fff;--text:#1b2430;--muted:#5c6b7a;--line:#d7dee6;--accent:#1f4e79;--accent-2:#163a5a;--ok:#1f7a4d;--warn:#8a3b12;--warn-bg:#fff4ec}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font:16px/1.45 "Segoe UI",system-ui,-apple-system,sans-serif}
body{min-height:100svh}
a{color:var(--accent)}
.wrap{width:min(720px,calc(100% - 32px));margin:0 auto;padding:28px 0 48px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:22px}
.brand{display:flex;align-items:center;gap:10px;font-weight:650;letter-spacing:.01em}
.lock{width:36px;height:36px;border-radius:10px;background:var(--accent);color:#fff;display:grid;place-items:center}
.lock svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8}
.secure{font-size:13px;color:var(--muted)}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px;box-shadow:0 10px 30px rgba(27,36,48,.05)}
h1{margin:0 0 8px;font-size:28px;line-height:1.2;font-weight:650}
h2{margin:0 0 10px;font-size:18px;font-weight:650}
p{margin:0 0 12px;color:var(--muted)}
.lead{color:var(--text)}
label{display:block;font-size:14px;font-weight:600;margin:16px 0 6px}
input[type=password]{width:100%;min-height:48px;border:1px solid var(--line);border-radius:10px;padding:0 14px;font-size:16px}
input[type=password]:focus{outline:2px solid var(--accent);outline-offset:1px}
.btn,button.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 16px;border-radius:10px;border:1px solid var(--accent);background:var(--accent);color:#fff;font:600 16px/1 "Segoe UI",system-ui,sans-serif;text-decoration:none;cursor:pointer;width:100%}
.btn:hover{background:var(--accent-2);border-color:var(--accent-2)}
.btn.sec{background:#fff;color:var(--accent)}
.btn.sec:hover{background:#eef3f8}
.btn.ghost{background:transparent;border-color:var(--line);color:var(--text);width:auto;min-height:40px;font-size:14px}
.stack{display:grid;gap:10px}
.note{font-size:14px}
.err{color:#9b1c1c;background:#fdecec;border:1px solid #f3c4c4;border-radius:10px;padding:10px 12px;margin:0 0 12px}
.ok{color:var(--ok)}
.tabs{display:flex;flex-wrap:wrap;gap:8px;padding:2px 0 12px;margin:0 0 8px}
.tabs button{flex:0 0 auto;min-height:40px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:0 14px;font:600 14px/1 "Segoe UI",system-ui,sans-serif;color:var(--text);cursor:pointer}
.tabs button[aria-selected=true]{background:var(--accent);border-color:var(--accent);color:#fff}
.panel[hidden]{display:none}
.svc{display:grid;gap:10px}
.svc a{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:14px;border:1px solid var(--line);border-radius:12px;text-decoration:none;color:var(--text);background:#fff}
.svc a:hover{border-color:var(--accent)}
.svc strong{font-size:15px}
.svc span{color:var(--accent);font-weight:700;white-space:nowrap}
.row{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.row:last-child{border-bottom:0}
.k{display:block;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
.v{display:block;font-size:16px;word-break:break-all;color:var(--text);font-weight:600}
.copy{min-width:92px;min-height:40px;border:1px solid var(--line);background:#fff;border-radius:8px;font:600 13px/1 "Segoe UI",system-ui,sans-serif;cursor:pointer}
.copy[data-ok="1"]{border-color:var(--ok);color:var(--ok)}
.warn{background:var(--warn-bg);border:1px solid #f0d2be;color:var(--warn);border-radius:12px;padding:12px;margin:0 0 14px}
.qrbox{display:grid;gap:10px;justify-items:start;margin-top:12px}
.qr{width:168px;height:168px;border:1px solid var(--line);border-radius:8px;background:#fff}
.foot{margin-top:18px;font-size:13px;color:var(--muted)}
@media (max-width:520px){.wrap{width:min(720px,calc(100% - 24px));padding-top:18px}h1{font-size:24px}.card{padding:16px}.row{grid-template-columns:1fr}.copy{width:100%}}
`.trim();
}

function lockSvg(): string {
  return `<span class="lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>`;
}

function shell(titulo: string, cuerpo: string, extraHead = ''): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(titulo)}</title>
<meta name="description" content="Portal de pagos. Acceso con PIN.">
<meta name="theme-color" content="#1f4e79">
<meta name="color-scheme" content="light">
${extraHead}
<style>${css()}</style>
</head>
<body>
<main class="wrap">
${cuerpo}
</main>
</body>
</html>`;
}

function paginaAviso(titulo: string, texto: string): string {
  return shell(
    titulo,
    `<header class="top"><div class="brand">${lockSvg()} Portal de pagos</div><div class="secure">Conexión cifrada</div></header>
<section class="card">
<h1>${escapeHtml(titulo)}</h1>
<p class="lead">${escapeHtml(texto)}</p>
</section>`,
  );
}

function paginaPin(base: string, error = ''): string {
  const action = `${base}/entrar`;
  return shell(
    'Pagos',
    `<header class="top"><div class="brand">${lockSvg()} Portal de pagos</div><div class="secure">Conexión cifrada</div></header>
<section class="card">
<h1>Pagos</h1>
<p class="lead">Ingrese el PIN para ver los métodos de pago.</p>
${error ? `<p class="err" role="alert">${escapeHtml(error)}</p>` : ''}
<form method="post" action="${escapeHtml(action)}" autocomplete="off">
<label for="pin">PIN</label>
<input id="pin" name="pin" type="password" inputmode="numeric" autocomplete="one-time-code" required>
<p class="note" style="margin-top:14px">El acceso dura 12 horas en este navegador.</p>
<button class="btn" type="submit">Continuar</button>
</form>
</section>
<p class="foot">Los datos de cobro se muestran solo después de validar el PIN.</p>`,
  );
}

function botonCopiar(valor: string, id: string): string {
  return `<button class="copy" type="button" data-copy="${escapeHtml(valor)}" data-id="${escapeHtml(id)}">Copiar</button>`;
}

function fila(etiqueta: string, valor: string, copia: string, id: string): string {
  return `<div class="row"><div><span class="k">${escapeHtml(etiqueta)}</span><span class="v">${escapeHtml(valor)}</span></div>${botonCopiar(copia, id)}</div>`;
}

function paginaDatos(base: string): string {
  const servicios = serviciosFijos
    .map(
      (s) =>
        `<a href="${escapeHtml(s.href)}" rel="noopener"><strong>${escapeHtml(s.nombre)}</strong><span>${escapeHtml(s.precio)}</span></a>`,
    )
    .join('');
  const mailto = `mailto:${comprobante.correo}?subject=${encodeURIComponent(comprobante.asunto)}`;
  const qrEvm = qrSvg(cripto.evm, 'Código QR de la dirección EVM');
  const qrSol = qrSvg(cripto.solana, 'Código QR de la dirección Solana');

  return shell(
    'Pagos',
    `<header class="top"><div class="brand">${lockSvg()} Portal de pagos</div>
<form method="post" action="${escapeHtml(`${base}/salir`)}"><button class="btn ghost" type="submit">Salir</button></form></header>
<section class="card">
<h1>Pagos</h1>
<p class="lead">Elija un método. Los precios no incluyen ITBMS.</p>
<div class="tabs" role="tablist" aria-label="Métodos de pago">
<button type="button" role="tab" aria-selected="true" data-tab="tarjeta">Tarjeta</button>
<button type="button" role="tab" aria-selected="false" data-tab="servicios">Servicios</button>
<button type="button" role="tab" aria-selected="false" data-tab="yappy">Yappy</button>
<button type="button" role="tab" aria-selected="false" data-tab="paypal">PayPal</button>
<button type="button" role="tab" aria-selected="false" data-tab="pa">Panamá</button>
<button type="button" role="tab" aria-selected="false" data-tab="us">EE.UU.</button>
<button type="button" role="tab" aria-selected="false" data-tab="sepa">SEPA</button>
<button type="button" role="tab" aria-selected="false" data-tab="mx">México</button>
<button type="button" role="tab" aria-selected="false" data-tab="cripto">Cripto</button>
<button type="button" role="tab" aria-selected="false" data-tab="recibo">Comprobante</button>
</div>

<section class="panel" data-panel="tarjeta">
<h2>Pagar con tarjeta</h2>
<p>Monto libre. Acepta Apple Pay y Google Pay.</p>
<a class="btn" href="${escapeHtml(stripeLibre)}" rel="noopener">Pagar con tarjeta</a>
</section>

<section class="panel" data-panel="servicios" hidden>
<h2>Servicios con precio fijo</h2>
<div class="svc">${servicios}</div>
</section>

<section class="panel" data-panel="yappy" hidden>
<h2>Yappy</h2>
${fila('Número', yappy.numero, yappy.copia, 'yappy')}
</section>

<section class="panel" data-panel="paypal" hidden>
<h2>PayPal</h2>
${fila('Correo', paypal.correo, paypal.correo, 'paypal')}
<p style="margin-top:14px"><a class="btn" href="${escapeHtml(paypal.pagar)}" rel="noopener">Abrir PayPal</a></p>
</section>

<section class="panel" data-panel="pa" hidden>
<h2>Transferencia en Panamá</h2>
${fila('Banco', bancoPanama.banco, bancoPanama.banco, 'pa-banco')}
${fila('Tipo', bancoPanama.tipo, bancoPanama.tipo, 'pa-tipo')}
${fila('Cuenta', bancoPanama.cuenta, bancoPanama.cuenta, 'pa-cuenta')}
${fila('Titular', bancoPanama.titular, bancoPanama.titular, 'pa-titular')}
</section>

<section class="panel" data-panel="us" hidden>
<h2>ACH o Wire desde EE.UU.</h2>
${fila('Banco', bancoUsa.banco, bancoUsa.banco, 'us-banco')}
${fila('Tipo', bancoUsa.tipo, bancoUsa.tipo, 'us-tipo')}
${fila('Cuenta', bancoUsa.cuenta, bancoUsa.cuenta, 'us-cuenta')}
${fila('Routing ACH y Wire', bancoUsa.routing, bancoUsa.routing, 'us-routing')}
${fila('Titular', bancoUsa.titular, bancoUsa.titular, 'us-titular')}
</section>

<section class="panel" data-panel="sepa" hidden>
<h2>SEPA</h2>
<p>${escapeHtml(sepa.nota)}. Europa.</p>
${fila('Banco', sepa.banco, sepa.banco, 'sepa-banco')}
${fila('IBAN', sepa.iban, sepa.iban, 'sepa-iban')}
${fila('BIC', sepa.bic, sepa.bic, 'sepa-bic')}
</section>

<section class="panel" data-panel="mx" hidden>
<h2>SPEI</h2>
<p>México. Mínimo ${escapeHtml(spei.minimo)}.</p>
${fila('Institución', spei.institucion, spei.institucion, 'mx-inst')}
${fila('CLABE', spei.clabe, spei.clabe, 'mx-clabe')}
</section>

<section class="panel" data-panel="cripto" hidden>
<h2>Cripto</h2>
<p class="warn">No envíe Bitcoin nativo. BTCB solo en BEP20.</p>
<p>USDT en BEP20, ERC-20 y Polygon. USDC en BEP20, ERC-20 y Base. ETH en ERC-20, BEP20 y Base. BTCB solo en BEP20.</p>
${fila('Dirección EVM', cripto.evm, cripto.evm, 'evm')}
<div class="qrbox">${qrEvm}</div>
<p style="margin-top:16px">Solana. SOL, USDC y USDT en SPL.</p>
${fila('Dirección Solana', cripto.solana, cripto.solana, 'sol')}
<div class="qrbox">${qrSol}</div>
</section>

<section class="panel" data-panel="recibo" hidden>
<h2>Después de transferir</h2>
<p>Envíe el comprobante por correo.</p>
<a class="btn" href="${escapeHtml(mailto)}">Enviar comprobante</a>
</section>
</section>
<p class="foot">Sesión válida por 12 horas. Cierre la pestaña al terminar si usa un equipo compartido.</p>
<script>
(function(){
  var tabs=[].slice.call(document.querySelectorAll('[data-tab]'));
  var panels=[].slice.call(document.querySelectorAll('[data-panel]'));
  function show(id){
    tabs.forEach(function(t){t.setAttribute('aria-selected', t.getAttribute('data-tab')===id?'true':'false');});
    panels.forEach(function(p){p.hidden=p.getAttribute('data-panel')!==id;});
  }
  tabs.forEach(function(t){t.addEventListener('click',function(){show(t.getAttribute('data-tab'));});});
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var v=btn.getAttribute('data-copy')||'';
      var done=function(){btn.textContent='Copiado';btn.setAttribute('data-ok','1');setTimeout(function(){btn.textContent='Copiar';btn.removeAttribute('data-ok');},1400);};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(done).catch(function(){});}
      else{var i=document.createElement('textarea');i.value=v;document.body.appendChild(i);i.select();try{document.execCommand('copy');done();}catch(e){}document.body.removeChild(i);}
    });
  });
})();
</script>`,
  );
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
