/**
 * Presentación del portal de pagos.
 * No decide el PIN ni guarda la sesión: solo pinta lo que el Worker ya autorizó.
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
import { genericos, iconos } from './pagos-iconos.ts';
import { qrSvg } from './qr.ts';

function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function css(): string {
  return `
:root{
  --bg:#0c0908;--bg-2:#14100e;--card:#1a1411;--card-2:#221a16;
  --text:#f7f1ea;--muted:#b5a79c;--line:rgba(255,214,186,.12);
  --accent:#f08a3c;--accent-2:#ffb15a;--accent-ink:#2a1406;
  --ok:#f0b27a;--warn:#f0c7a0;--danger:#ffb4b4;
  --shadow:0 24px 60px rgba(0,0,0,.42);
  --s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:24px;--s6:32px;--s7:48px;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font:16px/1.45 "Segoe UI",ui-sans-serif,system-ui,-apple-system,sans-serif}
body{min-height:100svh;background:
  radial-gradient(720px 380px at 12% -8%, rgba(240,138,60,.28), transparent 58%),
  radial-gradient(640px 320px at 100% 0%, rgba(255,177,90,.12), transparent 52%),
  linear-gradient(180deg,#120e0c 0%, var(--bg) 42%)}
body:before{content:"";position:fixed;inset:0;pointer-events:none;opacity:.18;background-image:
  linear-gradient(rgba(255,214,186,.07) 1px, transparent 1px),
  linear-gradient(90deg, rgba(255,214,186,.07) 1px, transparent 1px);
  background-size:28px 28px;mask-image:linear-gradient(180deg,#000,transparent 70%)}
a{color:var(--accent-2)}
button,input{font:inherit}
[hidden]{display:none !important}
.wrap{width:min(1080px,calc(100% - 28px));margin:0 auto;padding:20px 0 56px;position:relative}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:var(--s5)}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;letter-spacing:.01em}
.mark{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;color:var(--accent-ink);background:linear-gradient(180deg,var(--accent-2),var(--accent));box-shadow:0 0 0 1px rgba(255,177,90,.35),0 8px 24px rgba(240,138,60,.28)}
.mark svg{width:16px;height:16px}
.badge{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(240,138,60,.35);background:rgba(240,138,60,.1);color:var(--accent-2);border-radius:999px;padding:6px 10px;font-size:12px;font-weight:650}
.badge svg{width:13px;height:13px}
.hero,.card{background:linear-gradient(180deg, rgba(255,255,255,.04), transparent 36%), var(--card);border:1px solid var(--line);border-radius:22px;box-shadow:var(--shadow)}
.hero{padding:28px 26px 24px;position:relative;overflow:hidden}
.hero:after{content:"";position:absolute;right:-40px;top:-50px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle, rgba(240,138,60,.28), transparent 68%);pointer-events:none}
.kicker{margin:0 0 8px;color:var(--accent-2);font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
h1{margin:0 0 8px;font-size:34px;line-height:1.08;font-weight:720;letter-spacing:-.04em}
h2{margin:0;font-size:18px;font-weight:680}
h3{margin:0;font-size:16px;font-weight:680}
p{margin:0 0 12px;color:var(--muted)}
.lead{color:#efe6dc;max-width:46ch}
label{display:block;font-size:13px;font-weight:650;margin:18px 0 8px;color:var(--muted)}
input[type=password]{width:100%;min-height:52px;border:1px solid var(--line);border-radius:14px;padding:0 14px;font-size:16px;background:#100c0a;color:var(--text)}
input[type=password]:focus{outline:2px solid var(--accent);outline-offset:2px}
.btn,button.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 18px;border-radius:14px;border:1px solid transparent;background:linear-gradient(180deg,var(--accent-2),var(--accent));color:var(--accent-ink);font-weight:750;text-decoration:none;cursor:pointer;width:100%;box-shadow:0 10px 24px rgba(240,138,60,.22);transition:transform .16s ease, filter .16s ease, box-shadow .16s ease}
.btn:hover{filter:brightness(1.06);box-shadow:0 12px 28px rgba(240,138,60,.32)}
.btn:active{transform:translateY(1px)}
.btn.ghost{background:transparent;border-color:var(--line);color:var(--text);width:auto;min-height:40px;font-size:14px;font-weight:650;box-shadow:none}
.btn.ghost:hover{border-color:rgba(240,138,60,.45);filter:none}
.note{font-size:14px}
.err{color:var(--danger);background:rgba(255,120,120,.08);border:1px solid rgba(255,140,140,.25);border-radius:12px;padding:10px 12px;margin:0 0 12px}
.stack{display:grid;gap:var(--s4);margin-top:var(--s5)}
.sec{border:1px solid var(--line);border-radius:22px;background:linear-gradient(180deg, rgba(255,255,255,.03), transparent 28%), var(--card);overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.22)}
.sec>summary{list-style:none;display:flex;align-items:center;gap:14px;min-height:76px;padding:16px 18px;cursor:pointer;transition:background .16s ease}
.sec>summary:hover{background:rgba(240,138,60,.05)}
.sec>summary::-webkit-details-marker{display:none}
.sec>summary:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.ico{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--card-2);border:1px solid var(--line);color:var(--accent-2);flex:none}
.ico svg{width:22px;height:22px;display:block}
.sec-h{flex:1;min-width:0}
.sec-h strong{display:block;font-size:17px;letter-spacing:-.02em}
.sec-h span{display:block;color:var(--muted);font-size:13px;margin-top:3px}
.chev{width:10px;height:10px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg);transition:transform .18s ease;margin-right:6px}
.sec[open] .chev{transform:rotate(225deg);margin-top:6px}
.body{padding:4px 18px 20px}
.libre{margin-top:4px;padding:18px;border-radius:18px;border:1px solid rgba(240,138,60,.38);background:
  radial-gradient(420px 160px at 0% 0%, rgba(240,138,60,.2), transparent 60%),
  #140f0c}
.libre h3{font-size:22px;letter-spacing:-.03em;margin-bottom:6px}
.libre .amt{color:var(--accent-2);font-weight:750;font-size:14px;margin:0 0 12px}
.logos{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.logo{height:38px;min-width:58px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:#fff;display:inline-flex;align-items:center;justify-content:center}
.logo svg{height:20px;width:auto;max-width:72px;display:block}
.logo.coin{background:transparent;border:0;min-width:0;padding:0;height:28px}
.logo.coin svg{height:28px;width:28px}
.stripe{display:inline-flex;align-items:center;gap:8px;margin-top:12px;color:var(--muted);font-size:13px}
.stripe svg{width:15px;height:15px}
.paypal{margin-top:22px;padding-top:20px;border-top:1px solid var(--line)}
.group{margin-top:28px}
.group:first-of-type{margin-top:22px}
.group h3{margin:0 0 12px;color:var(--accent-2);font-size:13px;letter-spacing:.12em;text-transform:uppercase}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.tile{display:flex;flex-direction:column;gap:8px;min-height:168px;padding:14px;border:1px solid var(--line);border-radius:16px;background:#120e0c;transition:border-color .16s ease, transform .16s ease}
.tile:hover{border-color:rgba(240,138,60,.45);transform:translateY(-1px)}
.tile .tag{color:var(--muted);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.tile strong{font-size:14px;line-height:1.3;font-weight:650}
.tile .price{margin-top:auto;color:var(--text);font-size:20px;font-weight:750;letter-spacing:-.03em}
.tile .pay{display:inline-flex;align-items:center;justify-content:center;min-height:40px;border-radius:11px;background:rgba(240,138,60,.14);color:var(--accent-2);text-decoration:none;font-weight:700;font-size:14px;border:1px solid rgba(240,138,60,.28)}
.tile .pay:hover{background:rgba(240,138,60,.24)}
.block{margin-top:18px;padding:14px;border:1px solid var(--line);border-radius:16px;background:#120e0c}
.block:first-child{margin-top:0}
.block-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.block-h .who{display:flex;align-items:center;gap:10px}
.rows{display:grid}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,214,186,.08)}
.row:last-child{border-bottom:0;padding-bottom:2px}
.k{display:block;font-size:11px;color:var(--muted);letter-spacing:.04em}
.v{display:block;font-size:14px;word-break:break-all;color:var(--text);font-weight:650}
.copy,.copyall{min-height:34px;border:1px solid var(--line);background:#1a1411;color:var(--text);border-radius:9px;font-weight:650;font-size:12px;cursor:pointer;padding:0 10px;white-space:nowrap}
.block-h{flex-wrap:wrap}
.copy{min-width:72px}
.copyall{border-color:rgba(240,138,60,.35);color:var(--accent-2);background:rgba(240,138,60,.08)}
.copy:hover,.copyall:hover{border-color:rgba(240,138,60,.55)}
.copy[data-ok="1"],.copyall[data-ok="1"]{border-color:var(--accent);color:var(--accent-2)}
.warn{background:rgba(240,138,60,.08);border:1px solid rgba(240,138,60,.28);color:var(--warn);border-radius:14px;padding:12px 14px;margin:0 0 16px}
.step{margin-top:16px}
.step:first-child{margin-top:0}
.step-n{display:flex;align-items:center;gap:8px;margin:0 0 10px;color:var(--accent-2);font-size:12px;font-weight:750;letter-spacing:.12em;text-transform:uppercase}
.picks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.pick{min-height:64px;border:1px solid var(--line);background:#120e0c;color:var(--text);border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:10px;cursor:pointer;text-align:left;transition:border-color .16s ease, background .16s ease, box-shadow .16s ease}
.pick:hover{border-color:rgba(240,138,60,.4)}
.pick[aria-pressed=true]{border-color:var(--accent);background:rgba(240,138,60,.12);box-shadow:0 0 0 1px rgba(240,138,60,.35),0 8px 20px rgba(240,138,60,.12)}
.pick svg{width:28px;height:28px;flex:none}
.pick b{display:block;font-size:15px}
.pick span{display:block;color:var(--muted);font-size:12px;font-weight:500}
.summary{margin:0 0 12px;padding:12px 14px;border-radius:12px;background:rgba(240,138,60,.1);border:1px solid rgba(240,138,60,.28);color:var(--text);font-weight:650}
.addr{margin-top:8px;padding:12px;border-radius:14px;background:#100c0a;border:1px solid var(--line)}
.qrbox{display:grid;gap:10px;justify-items:start;margin-top:12px}
.qr{width:184px;height:184px;border-radius:14px;background:#fff;padding:8px}
.foot{margin-top:18px;font-size:13px;color:var(--muted)}
@media (min-width:760px){
  .grid{grid-template-columns:repeat(3,minmax(0,1fr))}
  .picks{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (min-width:1040px){
  .grid{grid-template-columns:repeat(4,minmax(0,1fr))}
}
@media (max-width:520px){
  .wrap{width:min(1080px,calc(100% - 20px));padding-top:14px}
  h1{font-size:28px}
  .hero,.body{padding-left:14px;padding-right:14px}
  .hero{padding-top:22px}
  .row{grid-template-columns:minmax(0,1fr) auto}
}
@media (prefers-reduced-motion:reduce){.btn,.chev,.tile,.pick,.sec>summary{transition:none}}
`.trim();
}

function shell(titulo: string, cuerpo: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(titulo)}</title>
<meta name="description" content="Portal de pagos. Acceso con PIN.">
<meta name="theme-color" content="#0c0908">
<meta name="color-scheme" content="dark">
<style>${css()}</style>
</head>
<body>
<main class="wrap">
${cuerpo}
</main>
</body>
</html>`;
}

function cabecera(extra = ''): string {
  return `<header class="top">
<div class="brand"><span class="mark">${genericos.candado}</span> Portal de pagos</div>
${extra || `<span class="badge">${genericos.candado} Conexión cifrada</span>`}
</header>`;
}

function marca(svg: string, clase = ''): string {
  return `<span class="logo ${clase}">${svg}</span>`;
}

function botonCopiar(valor: string, id: string, etiqueta = 'Copiar'): string {
  return `<button class="copy" type="button" data-copy="${escapeHtml(valor)}" data-id="${escapeHtml(id)}">${etiqueta}</button>`;
}

function fila(etiqueta: string, valor: string, copia: string, id: string): string {
  return `<div class="row"><div><span class="k">${escapeHtml(etiqueta)}</span><span class="v">${escapeHtml(valor)}</span></div>${botonCopiar(copia, id)}</div>`;
}

function copiarTodo(texto: string, id: string): string {
  return `<button class="copyall" type="button" data-copy="${escapeHtml(texto)}" data-id="${escapeHtml(id)}" data-label="Copiar todo">Copiar todo</button>`;
}

function seccion(id: string, icono: string, titulo: string, ayuda: string, cuerpo: string, abierta = false): string {
  return `<details class="sec" data-sec="${id}" ${abierta ? 'open' : ''}>
<summary>
<span class="ico">${icono}</span>
<span class="sec-h"><strong>${escapeHtml(titulo)}</strong><span>${escapeHtml(ayuda)}</span></span>
<span class="chev" aria-hidden="true"></span>
</summary>
<div class="body">${cuerpo}</div>
</details>`;
}

const etiquetasServicio: Record<string, string> = {
  'Instalación completa de sistema': 'Pago único',
  'Instalación de sistema, cuota 1 de 2': 'Primera cuota',
  'Mantenimiento mensual': 'Mensual',
  'Mantenimiento anual': 'Anual',
  'Sitio web Start': 'Sitio web',
  'Sitio web Launch': 'Sitio web',
  'Sitio web Corporate': 'Sitio web',
  'Tienda en línea Commerce': 'Tienda',
  'Asistente virtual eBot': 'Asistente',
  'Diagnóstico de ventas': 'Consulta',
};

function tarjetaServicio(servicio: (typeof serviciosFijos)[number]): string {
  const etiqueta = etiquetasServicio[servicio.nombre] ?? 'Servicio';
  return `<article class="tile">
<span class="tag">${escapeHtml(etiqueta)}</span>
<strong>${escapeHtml(servicio.nombre)}</strong>
<span class="price">${escapeHtml(servicio.precio)}</span>
<a class="pay" href="${escapeHtml(servicio.href)}" rel="noopener">Pagar</a>
</article>`;
}

function grupoServicios(titulo: string, nombres: string[]): string {
  const items = serviciosFijos.filter((s) => nombres.includes(s.nombre)).map(tarjetaServicio).join('');
  return `<div class="group"><h3>${escapeHtml(titulo)}</h3><div class="grid">${items}</div></div>`;
}

export function paginaAviso(titulo: string, texto: string): string {
  return shell(
    titulo,
    `${cabecera()}
<section class="hero">
<p class="kicker">Acceso</p>
<h1>${escapeHtml(titulo)}</h1>
<p class="lead">${escapeHtml(texto)}</p>
</section>`,
  );
}

export function paginaPin(base: string, error = ''): string {
  const action = `${base}/entrar`;
  return shell(
    'Pagos',
    `${cabecera()}
<section class="hero">
<p class="kicker">Portal seguro</p>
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

export function paginaDatos(base: string): string {
  const mailto = `mailto:${comprobante.correo}?subject=${encodeURIComponent(comprobante.asunto)}`;
  const qrEvm = qrSvg(cripto.evm, 'Código QR de la dirección EVM');
  const qrSol = qrSvg(cripto.solana, 'Código QR de la dirección Solana');

  const todoPa = [
    `Banco: ${bancoPanama.banco}`,
    `Tipo: ${bancoPanama.tipo}`,
    `Cuenta: ${bancoPanama.cuenta}`,
    `Titular: ${bancoPanama.titular}`,
  ].join('\n');
  const todoUs = [
    `Banco: ${bancoUsa.banco}`,
    `Tipo: ${bancoUsa.tipo}`,
    `Cuenta: ${bancoUsa.cuenta}`,
    `Routing ACH y Wire: ${bancoUsa.routing}`,
    `Titular: ${bancoUsa.titular}`,
  ].join('\n');
  const todoSepa = [
    `Banco: ${sepa.banco}`,
    `IBAN: ${sepa.iban}`,
    `BIC: ${sepa.bic}`,
    `Nota: ${sepa.nota}`,
  ].join('\n');
  const todoSpei = [
    `Institución: ${spei.institucion}`,
    `CLABE: ${spei.clabe}`,
    `Mínimo: ${spei.minimo}`,
  ].join('\n');

  const tarjeta = `
<div class="libre">
<p class="kicker">Opción principal</p>
<h3>Monto libre</h3>
<p class="amt">Pagar otro monto</p>
<p>Escriba el importe en el checkout. Acepta tarjeta, Apple Pay y Google Pay.</p>
<div class="logos" aria-label="Tarjetas y billeteras aceptadas">
${marca(iconos.visa)}
${marca(iconos.mastercard)}
${marca(iconos.amex)}
${marca(iconos.applepay)}
${marca(iconos.googlepay)}
</div>
<a class="btn" href="${escapeHtml(stripeLibre)}" rel="noopener">Pagar otro monto</a>
<p class="stripe">${iconos.stripe}<span>Procesado por Stripe</span></p>
</div>
<div class="paypal">
<div class="block-h"><div class="who"><span class="ico">${iconos.paypal}</span><h3>PayPal</h3></div></div>
<div class="rows">${fila('Correo', paypal.correo, paypal.correo, 'paypal')}</div>
<p style="margin-top:12px"><a class="btn" href="${escapeHtml(paypal.pagar)}" rel="noopener">Abrir PayPal</a></p>
</div>
${grupoServicios('Sistemas', [
  'Instalación completa de sistema',
  'Instalación de sistema, cuota 1 de 2',
  'Mantenimiento mensual',
  'Mantenimiento anual',
])}
${grupoServicios('Sitios web', [
  'Sitio web Start',
  'Sitio web Launch',
  'Sitio web Corporate',
  'Tienda en línea Commerce',
])}
${grupoServicios('Otros', ['Asistente virtual eBot', 'Diagnóstico de ventas'])}`;

  const panama = `
<div class="block">
<div class="block-h"><div class="who"><span class="ico">${genericos.yappy}</span><h3>Yappy</h3></div></div>
<div class="rows">${fila('Número', yappy.numero, yappy.copia, 'yappy')}</div>
</div>
<div class="block">
<div class="block-h"><div class="who"><span class="ico">${genericos.banco}</span><h3>Banco General</h3></div>${copiarTodo(todoPa, 'pa-todo')}</div>
<div class="rows">
${fila('Banco', bancoPanama.banco, bancoPanama.banco, 'pa-banco')}
${fila('Tipo', bancoPanama.tipo, bancoPanama.tipo, 'pa-tipo')}
${fila('Cuenta', bancoPanama.cuenta, bancoPanama.cuenta, 'pa-cuenta')}
${fila('Titular', bancoPanama.titular, bancoPanama.titular, 'pa-titular')}
</div>
</div>`;

  const internacional = `
<div class="block">
<div class="block-h"><div class="who"><span class="ico">${genericos.ach}</span><h3>ACH o Wire desde EE.UU.</h3></div>${copiarTodo(todoUs, 'us-todo')}</div>
<div class="rows">
${fila('Banco', bancoUsa.banco, bancoUsa.banco, 'us-banco')}
${fila('Tipo', bancoUsa.tipo, bancoUsa.tipo, 'us-tipo')}
${fila('Cuenta', bancoUsa.cuenta, bancoUsa.cuenta, 'us-cuenta')}
${fila('Routing ACH y Wire', bancoUsa.routing, bancoUsa.routing, 'us-routing')}
${fila('Titular', bancoUsa.titular, bancoUsa.titular, 'us-titular')}
</div>
</div>
<div class="block">
<div class="block-h"><div class="who"><span class="ico">${iconos.eu}</span><h3>SEPA</h3></div>${copiarTodo(todoSepa, 'sepa-todo')}</div>
<p>${escapeHtml(sepa.nota)}. Europa. Banking Circle S.A.</p>
<div class="rows">
${fila('Banco', sepa.banco, sepa.banco, 'sepa-banco')}
${fila('IBAN', sepa.iban, sepa.iban, 'sepa-iban')}
${fila('BIC', sepa.bic, sepa.bic, 'sepa-bic')}
</div>
</div>
<div class="block">
<div class="block-h"><div class="who"><span class="ico">${genericos.spei}</span><h3>SPEI</h3></div>${copiarTodo(todoSpei, 'mx-todo')}</div>
<p>México. TESORED. Mínimo ${escapeHtml(spei.minimo)}.</p>
<div class="rows">
${fila('Institución', spei.institucion, spei.institucion, 'mx-inst')}
${fila('CLABE', spei.clabe, spei.clabe, 'mx-clabe')}
</div>
</div>`;

  const criptoHtml = `
<p class="warn">No envíe Bitcoin nativo. BTCB solo en BEP20.</p>
<div class="step">
<p class="step-n">Paso 1. Moneda</p>
<div class="picks" role="group" aria-label="Moneda">
<button class="pick" type="button" data-coin="usdt" aria-pressed="false">${iconos.usdt}<span><b>USDT</b><span>Tether</span></span></button>
<button class="pick" type="button" data-coin="usdc" aria-pressed="false">${iconos.usdc}<span><b>USDC</b><span>USD Coin</span></span></button>
<button class="pick" type="button" data-coin="eth" aria-pressed="false">${iconos.eth}<span><b>ETH</b><span>Ethereum</span></span></button>
<button class="pick" type="button" data-coin="sol" aria-pressed="false">${iconos.sol}<span><b>SOL</b><span>Solana</span></span></button>
<button class="pick" type="button" data-coin="btcb" aria-pressed="false">${iconos.btc}<span><b>BTCB</b><span>Solo BEP20</span></span></button>
</div>
</div>
<div class="step" data-step-red hidden>
<p class="step-n">Paso 2. Red</p>
<div class="picks" data-nets role="group" aria-label="Red"></div>
</div>
<div class="step" data-crypto-out hidden>
<p class="step-n">Paso 3. Dirección y QR</p>
<p class="summary" data-summary></p>
<div class="addr">
${fila('Dirección', cripto.evm, cripto.evm, 'crypto-addr')}
</div>
<div class="qrbox" data-qr-evm>${qrEvm}</div>
<div class="qrbox" data-qr-sol hidden>${qrSol}</div>
</div>
<template id="net-usdt">
<button class="pick" type="button" data-net="BEP20" data-chain="evm" aria-pressed="false">${iconos.bnb}<span><b>BEP20</b><span>BNB Chain</span></span></button>
<button class="pick" type="button" data-net="ERC-20" data-chain="evm" aria-pressed="false">${iconos.eth}<span><b>ERC-20</b><span>Ethereum</span></span></button>
<button class="pick" type="button" data-net="Polygon" data-chain="evm" aria-pressed="false">${iconos.polygon}<span><b>Polygon</b><span>Polygon</span></span></button>
</template>
<template id="net-usdc">
<button class="pick" type="button" data-net="BEP20" data-chain="evm" aria-pressed="false">${iconos.bnb}<span><b>BEP20</b><span>BNB Chain</span></span></button>
<button class="pick" type="button" data-net="ERC-20" data-chain="evm" aria-pressed="false">${iconos.eth}<span><b>ERC-20</b><span>Ethereum</span></span></button>
<button class="pick" type="button" data-net="Base" data-chain="evm" aria-pressed="false">${genericos.base}<span><b>Base</b><span>Base</span></span></button>
</template>
<template id="net-eth">
<button class="pick" type="button" data-net="ERC-20" data-chain="evm" aria-pressed="false">${iconos.eth}<span><b>ERC-20</b><span>Ethereum</span></span></button>
<button class="pick" type="button" data-net="BEP20" data-chain="evm" aria-pressed="false">${iconos.bnb}<span><b>BEP20</b><span>BNB Chain</span></span></button>
<button class="pick" type="button" data-net="Base" data-chain="evm" aria-pressed="false">${genericos.base}<span><b>Base</b><span>Base</span></span></button>
</template>
<template id="net-sol">
<button class="pick" type="button" data-net="Solana" data-chain="sol" aria-pressed="false">${iconos.sol}<span><b>Solana</b><span>SOL, USDC y USDT</span></span></button>
</template>
<template id="net-btcb">
<button class="pick" type="button" data-net="BEP20" data-chain="evm" aria-pressed="false">${iconos.bnb}<span><b>BEP20</b><span>BNB Chain</span></span></button>
</template>
<span hidden data-evm="${escapeHtml(cripto.evm)}" data-sol="${escapeHtml(cripto.solana)}"></span>`;

  const recibo = `
<p>Envíe el comprobante por correo a ${escapeHtml(comprobante.correo)}.</p>
<div class="rows">${fila('Correo', comprobante.correo, comprobante.correo, 'recibo-mail')}</div>
<p style="margin-top:14px"><a class="btn" href="${escapeHtml(mailto)}">Enviar comprobante</a></p>`;

  return shell(
    'Pagos',
    `${cabecera(`<form method="post" action="${escapeHtml(`${base}/salir`)}"><button class="btn ghost" type="submit">Salir</button></form>`)}
<section class="hero">
<p class="kicker">Sesión abierta</p>
<h1>Pagos</h1>
<p class="lead">Elija un método. Los precios no incluyen ITBMS.</p>
</section>
<div class="stack">
${seccion('tarjeta', genericos.tarjeta, 'Pagar con tarjeta', 'Monto libre, billeteras, PayPal y servicios', tarjeta, true)}
${seccion('panama', genericos.panama, 'Panamá', 'Yappy y Banco General', panama)}
${seccion('intl', genericos.mundo, 'Transferencia internacional', 'ACH, SEPA y SPEI', internacional)}
${seccion('cripto', genericos.cripto, 'Cripto', 'Moneda, red, dirección y QR', criptoHtml)}
${seccion('recibo', genericos.correo, 'Enviar comprobante', 'Después de transferir', recibo)}
</div>
<p class="foot">Sesión válida por 12 horas. Cierre la pestaña al terminar si usa un equipo compartido.</p>
<script>
(function(){
  var evm=(document.querySelector('[data-evm]')||{}).getAttribute('data-evm')||'';
  var sol=(document.querySelector('[data-sol]')||{}).getAttribute('data-sol')||'';
  var nets=document.querySelector('[data-nets]');
  var stepRed=document.querySelector('[data-step-red]');
  var out=document.querySelector('[data-crypto-out]');
  var coinActual='';
  var nombres={usdt:'USDT',usdc:'USDC',eth:'ETH',sol:'SOL',btcb:'BTCB'};
  function setCoin(id){
    coinActual=id;
    document.querySelectorAll('[data-coin]').forEach(function(b){b.setAttribute('aria-pressed', b.getAttribute('data-coin')===id?'true':'false');});
    var tpl=document.getElementById('net-'+id);
    if(!nets||!tpl||!stepRed||!out) return;
    nets.innerHTML=tpl.innerHTML;
    stepRed.hidden=false;
    out.hidden=true;
    nets.querySelectorAll('[data-net]').forEach(function(b){b.addEventListener('click', function(){setNet(b);});});
  }
  function setNet(btn){
    nets.querySelectorAll('[data-net]').forEach(function(b){b.setAttribute('aria-pressed', b===btn?'true':'false');});
    var chain=btn.getAttribute('data-chain');
    var red=btn.getAttribute('data-net')||'';
    var addr=chain==='sol'?sol:evm;
    var row=document.querySelector('[data-crypto-out] .v');
    var copy=document.querySelector('[data-crypto-out] [data-copy]');
    var summary=document.querySelector('[data-summary]');
    if(row) row.textContent=addr;
    if(copy) copy.setAttribute('data-copy', addr);
    if(summary) summary.textContent='Enviar '+(nombres[coinActual]||'')+' por '+red+' a esta dirección';
    var qe=document.querySelector('[data-qr-evm]');
    var qs=document.querySelector('[data-qr-sol]');
    if(qe) qe.hidden=chain==='sol';
    if(qs) qs.hidden=chain!=='sol';
    if(out) out.hidden=false;
  }
  document.querySelectorAll('[data-coin]').forEach(function(b){b.addEventListener('click', function(){setCoin(b.getAttribute('data-coin'));});});
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var v=btn.getAttribute('data-copy')||'';
      var original=btn.getAttribute('data-label')||'Copiar';
      var done=function(){btn.textContent='Copiado';btn.setAttribute('data-ok','1');setTimeout(function(){btn.textContent=original;btn.removeAttribute('data-ok');},1400);};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(done).catch(function(){});}
      else{var i=document.createElement('textarea');i.value=v;document.body.appendChild(i);i.select();try{document.execCommand('copy');done();}catch(e){}document.body.removeChild(i);}
    });
  });
})();
</script>`,
  );
}
