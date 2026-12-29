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
:root{--bg:#07090d;--card:#12161d;--card-2:#181d26;--text:#f3f6fa;--muted:#9aa6b5;--line:rgba(255,255,255,.08);--accent:#7ee0c3;--accent-ink:#06241c;--ok:#7ee0c3;--warn:#f0c7a0;--warn-bg:rgba(240,199,160,.08);--danger:#ffb4b4;--shadow:0 18px 50px rgba(0,0,0,.35)}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font:16px/1.45 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
body{min-height:100svh;background:
  radial-gradient(900px 420px at 50% -10%, rgba(126,224,195,.12), transparent 60%),
  var(--bg)}
a{color:var(--accent)}
button,input{font:inherit}
.wrap{width:min(760px,calc(100% - 28px));margin:0 auto;padding:22px 0 48px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.brand{font-weight:650;letter-spacing:.01em}
.secure{font-size:13px;color:var(--muted)}
.card{background:linear-gradient(180deg, rgba(255,255,255,.03), transparent 40%), var(--card);border:1px solid var(--line);border-radius:20px;padding:22px;box-shadow:var(--shadow)}
h1{margin:0 0 8px;font-size:30px;line-height:1.15;font-weight:680;letter-spacing:-.03em}
h2{margin:0;font-size:18px;font-weight:650}
p{margin:0 0 12px;color:var(--muted)}
.lead{color:var(--text)}
label{display:block;font-size:13px;font-weight:650;margin:16px 0 6px;color:var(--muted)}
input[type=password]{width:100%;min-height:50px;border:1px solid var(--line);border-radius:12px;padding:0 14px;font-size:16px;background:#0c1016;color:var(--text)}
input[type=password]:focus{outline:2px solid var(--accent);outline-offset:1px}
.btn,button.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 16px;border-radius:12px;border:1px solid var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:700;text-decoration:none;cursor:pointer;width:100%;transition:transform .16s ease, filter .16s ease}
.btn:hover{filter:brightness(1.05)}
.btn:active{transform:translateY(1px)}
.btn.ghost{background:transparent;border-color:var(--line);color:var(--text);width:auto;min-height:40px;font-size:14px;font-weight:650}
.note{font-size:14px}
.err{color:var(--danger);background:rgba(255,120,120,.08);border:1px solid rgba(255,140,140,.25);border-radius:12px;padding:10px 12px;margin:0 0 12px}
.stack{display:grid;gap:12px;margin-top:18px}
.sec{border:1px solid var(--line);border-radius:18px;background:var(--card);overflow:hidden}
.sec>summary{list-style:none;display:flex;align-items:center;gap:12px;min-height:68px;padding:14px 16px;cursor:pointer}
.sec>summary::-webkit-details-marker{display:none}
.sec>summary:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.ico{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--card-2);border:1px solid var(--line);color:var(--text);flex:none}
.ico svg{width:22px;height:22px;display:block}
.sec-h{flex:1;min-width:0}
.sec-h strong{display:block;font-size:16px}
.sec-h span{display:block;color:var(--muted);font-size:13px;margin-top:2px}
.chev{color:var(--muted);transition:transform .18s ease}
.sec[open] .chev{transform:rotate(180deg)}
.body{padding:0 16px 16px}
.logos{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
[hidden]{display:none !important}
.logo{height:36px;min-width:52px;padding:0 10px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#f4f7fb;display:inline-flex;align-items:center;justify-content:center;color:#111827}
.logo svg{height:18px;width:auto;max-width:54px;display:block}
.logo.usdc svg,.logo.color svg{height:20px;width:20px}
.stripe{display:inline-flex;align-items:center;gap:8px;margin-top:10px;color:var(--muted);font-size:13px}
.stripe svg{width:16px;height:16px}
details.servicios{margin-top:14px;border-top:1px solid var(--line);padding-top:10px}
details.servicios>summary{cursor:pointer;color:var(--text);font-weight:650;min-height:44px;display:flex;align-items:center}
.svc{display:grid;gap:8px;margin-top:8px}
.svc a{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:12px 12px;border:1px solid var(--line);border-radius:12px;text-decoration:none;color:var(--text);background:#0d1117}
.svc a:hover{border-color:rgba(126,224,195,.45)}
.svc strong{font-size:14px;font-weight:600}
.svc span{color:var(--accent);font-weight:700;white-space:nowrap}
.block{margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}
.block:first-child{margin-top:0;padding-top:0;border-top:0}
.block-h{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.block-h h3{margin:0;font-size:16px}
.row{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.row:last-child{border-bottom:0}
.k{display:block;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}
.v{display:block;font-size:15px;word-break:break-all;color:var(--text);font-weight:650}
.copy{min-width:92px;min-height:40px;border:1px solid var(--line);background:#0d1117;color:var(--text);border-radius:10px;font-weight:650;font-size:13px;cursor:pointer}
.copy[data-ok="1"]{border-color:var(--accent);color:var(--accent)}
.warn{background:var(--warn-bg);border:1px solid rgba(240,199,160,.28);color:var(--warn);border-radius:12px;padding:12px;margin:0 0 14px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}
.chip{min-height:42px;border:1px solid var(--line);background:#0d1117;color:var(--text);border-radius:999px;padding:0 12px;display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.chip[aria-pressed=true]{border-color:var(--accent);background:rgba(126,224,195,.1)}
.chip svg{width:16px;height:16px}
.qrbox{display:grid;gap:10px;justify-items:start;margin-top:12px}
.qr{width:176px;height:176px;border:1px solid var(--line);border-radius:12px;background:#fff}
.foot{margin-top:16px;font-size:13px;color:var(--muted)}
.badge{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:4px 8px;font-size:12px;color:var(--muted)}
.badge svg{width:14px;height:14px}
@media (max-width:520px){.wrap{width:min(760px,calc(100% - 20px));padding-top:16px}h1{font-size:26px}.card{padding:16px}.row{grid-template-columns:1fr}.copy{width:100%}}
@media (prefers-reduced-motion:reduce){.btn,.chev{transition:none}}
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
<meta name="theme-color" content="#07090d">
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

function marca(svg: string, clase = ''): string {
  return `<span class="logo ${clase}">${svg}</span>`;
}

function botonCopiar(valor: string, id: string): string {
  return `<button class="copy" type="button" data-copy="${escapeHtml(valor)}" data-id="${escapeHtml(id)}">Copiar</button>`;
}

function fila(etiqueta: string, valor: string, copia: string, id: string): string {
  return `<div class="row"><div><span class="k">${escapeHtml(etiqueta)}</span><span class="v">${escapeHtml(valor)}</span></div>${botonCopiar(copia, id)}</div>`;
}

function seccion(id: string, icono: string, titulo: string, ayuda: string, cuerpo: string, abierta = false): string {
  return `<details class="sec" data-sec="${id}" ${abierta ? 'open' : ''}>
<summary>
<span class="ico">${icono}</span>
<span class="sec-h"><strong>${escapeHtml(titulo)}</strong><span>${escapeHtml(ayuda)}</span></span>
<span class="chev" aria-hidden="true">▾</span>
</summary>
<div class="body">${cuerpo}</div>
</details>`;
}

export function paginaAviso(titulo: string, texto: string): string {
  return shell(
    titulo,
    `<header class="top"><div class="brand">Portal de pagos</div><div class="secure">Conexión cifrada</div></header>
<section class="card">
<h1>${escapeHtml(titulo)}</h1>
<p class="lead">${escapeHtml(texto)}</p>
</section>`,
  );
}

export function paginaPin(base: string, error = ''): string {
  const action = `${base}/entrar`;
  return shell(
    'Pagos',
    `<header class="top"><div class="brand">Portal de pagos</div><div class="secure">Conexión cifrada</div></header>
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

export function paginaDatos(base: string): string {
  const servicios = serviciosFijos
    .map(
      (s) =>
        `<a href="${escapeHtml(s.href)}" rel="noopener"><strong>${escapeHtml(s.nombre)}</strong><span>${escapeHtml(s.precio)}</span></a>`,
    )
    .join('');
  const mailto = `mailto:${comprobante.correo}?subject=${encodeURIComponent(comprobante.asunto)}`;
  const qrEvm = qrSvg(cripto.evm, 'Código QR de la dirección EVM');
  const qrSol = qrSvg(cripto.solana, 'Código QR de la dirección Solana');

  const tarjeta = `
<p>Monto libre. Acepta Apple Pay y Google Pay.</p>
<div class="logos" aria-label="Tarjetas y billeteras aceptadas">
${marca(iconos.visa)}
${marca(iconos.mastercard)}
${marca(iconos.amex)}
${marca(iconos.applepay)}
${marca(iconos.googlepay)}
</div>
<a class="btn" href="${escapeHtml(stripeLibre)}" rel="noopener">Pagar con tarjeta</a>
<p class="stripe">${iconos.stripe}<span>Procesado por Stripe</span></p>
<details class="servicios">
<summary>Servicios con precio fijo</summary>
<div class="svc">${servicios}</div>
</details>`;

  const panama = `
<div class="block">
<div class="block-h"><span class="ico">${genericos.yappy}</span><h3>Yappy</h3></div>
${fila('Número', yappy.numero, yappy.copia, 'yappy')}
</div>
<div class="block">
<div class="block-h"><span class="ico">${genericos.banco}</span><h3>Banco General</h3></div>
${fila('Banco', bancoPanama.banco, bancoPanama.banco, 'pa-banco')}
${fila('Tipo', bancoPanama.tipo, bancoPanama.tipo, 'pa-tipo')}
${fila('Cuenta', bancoPanama.cuenta, bancoPanama.cuenta, 'pa-cuenta')}
${fila('Titular', bancoPanama.titular, bancoPanama.titular, 'pa-titular')}
</div>`;

  const internacional = `
<div class="block">
<div class="block-h"><span class="ico">${genericos.ach}</span><h3>ACH o Wire desde EE.UU.</h3></div>
${fila('Banco', bancoUsa.banco, bancoUsa.banco, 'us-banco')}
${fila('Tipo', bancoUsa.tipo, bancoUsa.tipo, 'us-tipo')}
${fila('Cuenta', bancoUsa.cuenta, bancoUsa.cuenta, 'us-cuenta')}
${fila('Routing ACH y Wire', bancoUsa.routing, bancoUsa.routing, 'us-routing')}
${fila('Titular', bancoUsa.titular, bancoUsa.titular, 'us-titular')}
</div>
<div class="block">
<div class="block-h"><span class="ico">${iconos.eu}</span><h3>SEPA</h3></div>
<p>${escapeHtml(sepa.nota)}. Europa. Banking Circle S.A.</p>
${fila('Banco', sepa.banco, sepa.banco, 'sepa-banco')}
${fila('IBAN', sepa.iban, sepa.iban, 'sepa-iban')}
${fila('BIC', sepa.bic, sepa.bic, 'sepa-bic')}
</div>
<div class="block">
<div class="block-h"><span class="ico">${genericos.spei}</span><h3>SPEI</h3></div>
<p>México. TESORED. Mínimo ${escapeHtml(spei.minimo)}.</p>
${fila('Institución', spei.institucion, spei.institucion, 'mx-inst')}
${fila('CLABE', spei.clabe, spei.clabe, 'mx-clabe')}
</div>
<div class="block">
<div class="block-h"><span class="ico">${iconos.paypal}</span><h3>PayPal</h3></div>
${fila('Correo', paypal.correo, paypal.correo, 'paypal')}
<p style="margin-top:14px"><a class="btn" href="${escapeHtml(paypal.pagar)}" rel="noopener">Abrir PayPal</a></p>
</div>`;

  const criptoHtml = `
<p class="warn">No envíe Bitcoin nativo. BTCB solo en BEP20.</p>
<p>Elija la moneda y después la red.</p>
<div class="chips" role="group" aria-label="Moneda">
<button class="chip" type="button" data-coin="usdt" aria-pressed="true">${iconos.usdt}<span>USDT</span></button>
<button class="chip" type="button" data-coin="usdc" aria-pressed="false">${iconos.usdc}<span>USDC</span></button>
<button class="chip" type="button" data-coin="eth" aria-pressed="false">${iconos.eth}<span>ETH</span></button>
<button class="chip" type="button" data-coin="sol" aria-pressed="false">${iconos.sol}<span>SOL</span></button>
<button class="chip" type="button" data-coin="btcb" aria-pressed="false">${iconos.btc}<span>BTCB</span></button>
</div>
<div class="chips" data-nets role="group" aria-label="Red"></div>
<div data-crypto-out>
${fila('Dirección', cripto.evm, cripto.evm, 'crypto-addr')}
<div class="qrbox" data-qr-evm>${qrEvm}</div>
<div class="qrbox" data-qr-sol hidden>${qrSol}</div>
</div>
<template id="net-usdt">
<button class="chip" type="button" data-net="bep20" data-chain="evm">${iconos.bnb}<span>BEP20</span></button>
<button class="chip" type="button" data-net="erc20" data-chain="evm">${iconos.eth}<span>ERC-20</span></button>
<button class="chip" type="button" data-net="polygon" data-chain="evm">${iconos.polygon}<span>Polygon</span></button>
</template>
<template id="net-usdc">
<button class="chip" type="button" data-net="bep20" data-chain="evm">${iconos.bnb}<span>BEP20</span></button>
<button class="chip" type="button" data-net="erc20" data-chain="evm">${iconos.eth}<span>ERC-20</span></button>
<button class="chip" type="button" data-net="base" data-chain="evm">${genericos.base}<span>Base</span></button>
</template>
<template id="net-eth">
<button class="chip" type="button" data-net="erc20" data-chain="evm">${iconos.eth}<span>ERC-20</span></button>
<button class="chip" type="button" data-net="bep20" data-chain="evm">${iconos.bnb}<span>BEP20</span></button>
<button class="chip" type="button" data-net="base" data-chain="evm">${genericos.base}<span>Base</span></button>
</template>
<template id="net-sol">
<button class="chip" type="button" data-net="solana" data-chain="sol">${iconos.sol}<span>Solana</span></button>
</template>
<template id="net-btcb">
<button class="chip" type="button" data-net="bep20" data-chain="evm">${iconos.bnb}<span>BEP20</span></button>
</template>
<span hidden data-evm="${escapeHtml(cripto.evm)}" data-sol="${escapeHtml(cripto.solana)}"></span>`;

  const recibo = `
<p>Envíe el comprobante por correo a ${escapeHtml(comprobante.correo)}.</p>
${fila('Correo', comprobante.correo, comprobante.correo, 'recibo-mail')}
<p style="margin-top:14px"><a class="btn" href="${escapeHtml(mailto)}">Enviar comprobante</a></p>`;

  return shell(
    'Pagos',
    `<header class="top"><div class="brand">Portal de pagos</div>
<form method="post" action="${escapeHtml(`${base}/salir`)}"><button class="btn ghost" type="submit">Salir</button></form></header>
<section class="card">
<h1>Pagos</h1>
<p class="lead">Elija un método. Los precios no incluyen ITBMS.</p>
</section>
<div class="stack">
${seccion('tarjeta', genericos.tarjeta, 'Pagar con tarjeta', 'Monto libre o servicio con precio fijo', tarjeta, true)}
${seccion('panama', genericos.panama, 'Panamá', 'Yappy y Banco General', panama)}
${seccion('intl', genericos.mundo, 'Transferencia internacional', 'ACH, SEPA, SPEI y PayPal', internacional)}
${seccion('cripto', genericos.cripto, 'Cripto', 'Moneda, red, dirección y QR', criptoHtml)}
${seccion('recibo', genericos.correo, 'Enviar comprobante', 'Después de transferir', recibo)}
</div>
<p class="foot">Sesión válida por 12 horas. Cierre la pestaña al terminar si usa un equipo compartido.</p>
<script>
(function(){
  var evm=(document.querySelector('[data-evm]')||{}).getAttribute('data-evm')||'';
  var sol=(document.querySelector('[data-sol]')||{}).getAttribute('data-sol')||'';
  var nets=document.querySelector('[data-nets]');
  function setCoin(id){
    document.querySelectorAll('[data-coin]').forEach(function(b){b.setAttribute('aria-pressed', b.getAttribute('data-coin')===id?'true':'false');});
    var tpl=document.getElementById('net-'+id);
    if(!nets||!tpl) return;
    nets.innerHTML=tpl.innerHTML;
    var first=nets.querySelector('[data-net]');
    if(first) setNet(first);
    nets.querySelectorAll('[data-net]').forEach(function(b){b.addEventListener('click', function(){setNet(b);});});
  }
  function setNet(btn){
    nets.querySelectorAll('[data-net]').forEach(function(b){b.setAttribute('aria-pressed', b===btn?'true':'false');});
    var chain=btn.getAttribute('data-chain');
    var addr=chain==='sol'?sol:evm;
    var row=document.querySelector('[data-crypto-out] .v');
    var copy=document.querySelector('[data-crypto-out] [data-copy]');
    if(row) row.textContent=addr;
    if(copy) copy.setAttribute('data-copy', addr);
    var qe=document.querySelector('[data-qr-evm]');
    var qs=document.querySelector('[data-qr-sol]');
    if(qe) qe.hidden=chain==='sol';
    if(qs) qs.hidden=chain!=='sol';
  }
  document.querySelectorAll('[data-coin]').forEach(function(b){b.addEventListener('click', function(){setCoin(b.getAttribute('data-coin'));});});
  setCoin('usdt');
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
