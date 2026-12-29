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
import { iconos } from './pagos-iconos.ts';
import { logos } from './pagos-logos.ts';
import { qrSvg } from './qr.ts';

/** Mismo número que `src/data/site.ts`. */
const WHATSAPP = '50765310721';
const WHATSAPP_TEXTO = 'Hola, envío mi comprobante de pago.';

function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function css(): string {
  return `
:root{--bg:#101114;--text:#f2f3f5;--muted:#9aa0a8;--line:#2a2d33;--accent:#f15a24;--accent-ink:#fff;--field:#181a1f}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font:16px/1.4 "Segoe UI",system-ui,-apple-system,sans-serif}
body{min-height:100svh}
button,input{font:inherit}
a{color:inherit}
[hidden]{display:none !important}
.pin{min-height:100svh;display:grid;place-items:center;padding:24px}
.pin form{width:min(320px,100%);display:grid;gap:12px}
.pin label{font-size:15px;font-weight:650;letter-spacing:.08em}
.pin input{width:100%;min-height:48px;border:1px solid var(--line);border-radius:10px;background:var(--field);color:var(--text);padding:0 12px}
.pin input:focus{outline:2px solid var(--accent);outline-offset:1px}
.err{margin:0;color:#ffb4b4;font-size:14px}
.wrap{width:min(920px,calc(100% - 32px));margin:0 auto;padding:28px 0 40px}
.menu{display:grid;gap:12px}
.menu button{display:flex;align-items:center;gap:14px;width:100%;min-height:76px;padding:14px 16px;border:1px solid var(--line);border-radius:14px;background:transparent;color:var(--text);font-size:18px;font-weight:650;text-align:left;cursor:pointer}
.menu button:hover,.menu button:focus-visible{border-color:#4a4f58}
.menu .ico{display:flex;align-items:center;gap:6px;min-width:54px}
.menu img,.menu svg{height:28px;width:auto;max-width:72px;display:block}
.menu .chip{height:28px;min-width:28px;padding:0 4px}
.menu .chip svg{height:16px}
.salir{margin-top:28px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 16px;border:0;border-radius:10px;background:var(--accent);color:var(--accent-ink);font-weight:700;text-decoration:none;cursor:pointer;width:100%}
.btn.ghost{background:transparent;color:var(--text);border:1px solid var(--line);width:auto}
.logos{display:flex;flex-wrap:nowrap;gap:8px;align-items:center;overflow-x:auto;margin:0 0 16px}
.chip{height:40px;min-width:58px;padding:0 8px;border-radius:8px;background:#fff;display:inline-flex;align-items:center;justify-content:center;flex:none}
.chip svg{height:20px;width:auto;max-width:64px;display:block}
.chip.gpay svg{height:18px;max-width:58px}
.bloque{margin-top:28px}
.marca{display:flex;align-items:center;gap:12px;margin:0 0 12px}
.marca img,.marca svg{height:36px;width:auto;max-width:180px;display:block}
.marca.clara{background:#fff;border-radius:8px;padding:6px 8px;width:fit-content}
.marca.clara img,.marca.clara svg{height:32px}
.rows{display:grid}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
.k{display:block;font-size:12px;color:var(--muted)}
.v{display:block;font-size:15px;font-weight:650;word-break:break-all}
.copy,.copyall,.mini{min-height:34px;border:1px solid var(--line);background:transparent;color:var(--text);border-radius:8px;padding:0 10px;font-size:13px;font-weight:650;cursor:pointer;white-space:nowrap}
.copyall{border-color:#5a4036;color:#ffb089}
.copy[data-ok="1"],.copyall[data-ok="1"]{border-color:var(--accent);color:#ffb089}
.acciones{display:flex;justify-content:flex-end;margin:0 0 8px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.tile{display:grid;gap:6px;padding:10px;border:1px solid var(--line);border-radius:10px}
.tile strong{font-size:13px;font-weight:650;line-height:1.3}
.tile span{font-size:16px;font-weight:750}
.tile a{display:inline-flex;align-items:center;justify-content:center;min-height:34px;border-radius:8px;background:var(--accent);color:#fff;text-decoration:none;font-size:13px;font-weight:700}
.paso{margin-top:18px}
.paso p{margin:0 0 8px;color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.04em}
.picks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pick{min-height:56px;border:1px solid var(--line);background:transparent;color:var(--text);border-radius:10px;display:flex;align-items:center;gap:8px;padding:8px 10px;cursor:pointer;text-align:left}
.pick[aria-pressed=true]{border-color:var(--accent)}
.pick svg,.pick img{width:26px;height:26px;flex:none}
.warn{margin:0 0 8px;color:#e7c7b4;font-size:14px}
.resumen{margin:0 0 10px;font-weight:650}
.qr{width:168px;height:168px;background:#fff;border-radius:8px;padding:6px;margin-top:12px}
.recibo{display:flex;gap:8px;margin-top:28px}
.recibo a{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;border:1px solid var(--line);border-radius:8px;text-decoration:none;font-size:13px;font-weight:650}
.recibo svg{width:16px;height:16px}
.volver{margin-top:18px}
@media (min-width:760px){
  .grid{grid-template-columns:repeat(4,minmax(0,1fr))}
  .picks{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media (max-width:420px){
  .logos{flex-wrap:wrap}
}
`.trim();
}

function shell(titulo: string, cuerpo: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(titulo)}</title>
<meta name="theme-color" content="#101114">
<meta name="color-scheme" content="dark">
<style>${css()}</style>
</head>
<body>
${cuerpo}
</body>
</html>`;
}

function botonCopiar(valor: string, id: string): string {
  return `<button class="copy" type="button" data-copy="${escapeHtml(valor)}" data-id="${escapeHtml(id)}">Copiar</button>`;
}

function fila(etiqueta: string, valor: string, copia: string, id: string): string {
  return `<div class="row"><div><span class="k">${escapeHtml(etiqueta)}</span><span class="v">${escapeHtml(valor)}</span></div>${botonCopiar(copia, id)}</div>`;
}

function copiarTodo(texto: string, id: string): string {
  return `<div class="acciones"><button class="copyall" type="button" data-copy="${escapeHtml(texto)}" data-id="${escapeHtml(id)}" data-label="Copiar todo">Copiar todo</button></div>`;
}

function img(src: string, alt: string): string {
  return `<img src="${src}" alt="${escapeHtml(alt)}">`;
}

function recibo(): string {
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(WHATSAPP_TEXTO)}`;
  const mail = `mailto:${comprobante.correo}?subject=${encodeURIComponent(comprobante.asunto)}`;
  return `<div class="recibo">
<a href="${escapeHtml(wa)}" rel="noopener">${logos.whatsapp}<span>WhatsApp</span></a>
<a href="${escapeHtml(mail)}">Correo</a>
</div>`;
}

function volver(): string {
  return `<p class="volver"><button class="btn ghost" type="button" data-volver>Volver</button></p>`;
}

export function paginaAviso(titulo: string, texto: string): string {
  return shell(titulo, `<main class="pin"><p>${escapeHtml(texto)}</p></main>`);
}

export function paginaPin(base: string, error = ''): string {
  const action = `${base}/entrar`;
  return shell(
    'PIN',
    `<main class="pin">
<form method="post" action="${escapeHtml(action)}" autocomplete="off">
<label for="pin">PIN</label>
<input id="pin" name="pin" type="password" inputmode="numeric" autocomplete="one-time-code" required>
${error ? `<p class="err" role="alert">${escapeHtml(error)}</p>` : ''}
<button class="btn" type="submit">Entrar</button>
</form>
</main>`,
  );
}

export function paginaDatos(base: string): string {
  const qrEvm = qrSvg(cripto.evm, 'Código QR de la dirección');
  const qrSol = qrSvg(cripto.solana, 'Código QR de la dirección');
  const todoPa = [`Banco: ${bancoPanama.banco}`, `Tipo: ${bancoPanama.tipo}`, `Cuenta: ${bancoPanama.cuenta}`, `Titular: ${bancoPanama.titular}`].join('\n');
  const todoUs = [`Banco: ${bancoUsa.banco}`, `Tipo: ${bancoUsa.tipo}`, `Cuenta: ${bancoUsa.cuenta}`, `Routing ACH y Wire: ${bancoUsa.routing}`, `Titular: ${bancoUsa.titular}`].join('\n');
  const todoSepa = [`Banco: ${sepa.banco}`, `IBAN: ${sepa.iban}`, `BIC: ${sepa.bic}`, `Nota: ${sepa.nota}`].join('\n');
  const todoSpei = [`Institución: ${spei.institucion}`, `CLABE: ${spei.clabe}`, `Mínimo: ${spei.minimo}`].join('\n');

  const servicios = serviciosFijos
    .map(
      (s) =>
        `<article class="tile"><strong>${escapeHtml(s.nombre)}</strong><span>${escapeHtml(s.precio)}</span><a href="${escapeHtml(s.href)}" rel="noopener">Pagar</a></article>`,
    )
    .join('');

  const tarjeta = `
<div class="logos" aria-label="Visa, Mastercard, American Express, Apple Pay y Google Pay">
<span class="chip">${iconos.visa}</span>
<span class="chip">${iconos.mastercard}</span>
<span class="chip">${iconos.amex}</span>
<span class="chip">${iconos.applepay}</span>
<span class="chip gpay">${iconos.googlepay}</span>
</div>
<a class="btn" href="${escapeHtml(stripeLibre)}" rel="noopener">Monto libre</a>
<div class="bloque">
<div class="marca"><span class="chip">${iconos.paypal}</span></div>
<div class="rows">${fila('Correo', paypal.correo, paypal.correo, 'paypal')}</div>
<p style="margin-top:12px"><a class="btn" href="${escapeHtml(paypal.pagar)}" rel="noopener">PayPal</a></p>
</div>
<div class="bloque"><div class="grid">${servicios}</div></div>
${recibo()}
${volver()}`;

  const panama = `
<div class="bloque">
<div class="marca">${logos.yappy}</div>
<div class="rows">${fila('Número', yappy.numero, yappy.copia, 'yappy')}</div>
</div>
<div class="bloque">
<div class="marca clara">${img(logos.bancoGeneral, 'Banco General')}</div>
${copiarTodo(todoPa, 'pa-todo')}
<div class="rows">
${fila('Tipo', bancoPanama.tipo, bancoPanama.tipo, 'pa-tipo')}
${fila('Cuenta', bancoPanama.cuenta, bancoPanama.cuenta, 'pa-cuenta')}
${fila('Titular', bancoPanama.titular, bancoPanama.titular, 'pa-titular')}
</div>
</div>
${recibo()}
${volver()}`;

  const internacional = `
<div class="bloque">
<div class="marca">${logos.lead}${img(logos.eeuu, 'Estados Unidos')}</div>
${copiarTodo(todoUs, 'us-todo')}
<div class="rows">
${fila('Tipo', bancoUsa.tipo, bancoUsa.tipo, 'us-tipo')}
${fila('Cuenta', bancoUsa.cuenta, bancoUsa.cuenta, 'us-cuenta')}
${fila('Routing ACH y Wire', bancoUsa.routing, bancoUsa.routing, 'us-routing')}
${fila('Titular', bancoUsa.titular, bancoUsa.titular, 'us-titular')}
</div>
</div>
<div class="bloque">
<div class="marca clara">${img(logos.bankingCircle, 'Banking Circle')}${img(logos.europa, 'Unión Europea')}</div>
${copiarTodo(todoSepa, 'sepa-todo')}
<div class="rows">
${fila('IBAN', sepa.iban, sepa.iban, 'sepa-iban')}
${fila('BIC', sepa.bic, sepa.bic, 'sepa-bic')}
</div>
</div>
<div class="bloque">
<div class="marca clara">${img(logos.tesored, 'Tesored')}${img(logos.mexico, 'México')}</div>
${copiarTodo(todoSpei, 'mx-todo')}
<div class="rows">
${fila('CLABE', spei.clabe, spei.clabe, 'mx-clabe')}
${fila('Mínimo', spei.minimo, spei.minimo, 'mx-min')}
</div>
</div>
${recibo()}
${volver()}`;

  const criptoHtml = `
<p class="warn">No envíe Bitcoin nativo.</p>
<div class="paso">
<p>Paso 1. Moneda</p>
<div class="picks" role="group" aria-label="Moneda">
<button class="pick" type="button" data-coin="usdt" aria-pressed="false">${iconos.usdt}<span>USDT</span></button>
<button class="pick" type="button" data-coin="usdc" aria-pressed="false">${iconos.usdc}<span>USDC</span></button>
<button class="pick" type="button" data-coin="eth" aria-pressed="false">${iconos.eth}<span>ETH</span></button>
<button class="pick" type="button" data-coin="sol" aria-pressed="false">${iconos.sol}<span>SOL</span></button>
<button class="pick" type="button" data-coin="btcb" aria-pressed="false">${iconos.btc}<span>BTCB</span></button>
</div>
</div>
<div class="paso" data-step-red hidden>
<p>Paso 2. Red</p>
<div class="picks" data-nets role="group" aria-label="Red"></div>
</div>
<div class="paso" data-crypto-out hidden>
<p>Paso 3. Dirección</p>
<p class="resumen" data-summary></p>
<div class="rows">${fila('Dirección', cripto.evm, cripto.evm, 'crypto-addr')}</div>
<div data-qr-evm>${qrEvm}</div>
<div data-qr-sol hidden>${qrSol}</div>
</div>
<template id="net-usdt">
<button class="pick" type="button" data-net="BEP20" data-chain="evm" aria-pressed="false">${iconos.bnb}<span>BEP20</span></button>
<button class="pick" type="button" data-net="ERC-20" data-chain="evm" aria-pressed="false">${iconos.eth}<span>ERC-20</span></button>
<button class="pick" type="button" data-net="Polygon" data-chain="evm" aria-pressed="false">${iconos.polygon}<span>Polygon</span></button>
</template>
<template id="net-usdc">
<button class="pick" type="button" data-net="BEP20" data-chain="evm" aria-pressed="false">${iconos.bnb}<span>BEP20</span></button>
<button class="pick" type="button" data-net="ERC-20" data-chain="evm" aria-pressed="false">${iconos.eth}<span>ERC-20</span></button>
<button class="pick" type="button" data-net="Base" data-chain="evm" aria-pressed="false">${logos.base}<span>Base</span></button>
</template>
<template id="net-eth">
<button class="pick" type="button" data-net="ERC-20" data-chain="evm" aria-pressed="false">${iconos.eth}<span>ERC-20</span></button>
<button class="pick" type="button" data-net="BEP20" data-chain="evm" aria-pressed="false">${iconos.bnb}<span>BEP20</span></button>
<button class="pick" type="button" data-net="Base" data-chain="evm" aria-pressed="false">${logos.base}<span>Base</span></button>
</template>
<template id="net-sol">
<button class="pick" type="button" data-net="Solana" data-chain="sol" aria-pressed="false">${iconos.sol}<span>Solana</span></button>
</template>
<template id="net-btcb">
<button class="pick" type="button" data-net="BEP20" data-chain="evm" aria-pressed="false">${iconos.bnb}<span>BEP20</span></button>
</template>
<span hidden data-evm="${escapeHtml(cripto.evm)}" data-sol="${escapeHtml(cripto.solana)}"></span>
${recibo()}
${volver()}`;

  return shell(
    'Pagos',
    `<main class="wrap">
<section data-vista="menu">
<div class="menu">
<button type="button" data-open="tarjeta"><span class="ico"><span class="chip">${iconos.visa}</span><span class="chip">${iconos.paypal}</span></span>Tarjeta y PayPal</button>
<button type="button" data-open="panama"><span class="ico">${logos.yappy}</span>Panamá</button>
<button type="button" data-open="intl"><span class="ico">${img(logos.eeuu, '')}${img(logos.europa, '')}${img(logos.mexico, '')}</span>Internacional</button>
<button type="button" data-open="cripto"><span class="ico">${iconos.usdt}${iconos.btc}</span>Cripto</button>
</div>
<form class="salir" method="post" action="${escapeHtml(`${base}/salir`)}"><button class="btn ghost" type="submit">Salir</button></form>
</section>
<section data-vista="tarjeta" hidden>${tarjeta}</section>
<section data-vista="panama" hidden>${panama}</section>
<section data-vista="intl" hidden>${internacional}</section>
<section data-vista="cripto" hidden>${criptoHtml}</section>
</main>
<script>
(function(){
  function vista(id){
    document.querySelectorAll('[data-vista]').forEach(function(s){s.hidden=s.getAttribute('data-vista')!==id;});
    window.scrollTo(0,0);
  }
  document.querySelectorAll('[data-open]').forEach(function(b){b.addEventListener('click', function(){vista(b.getAttribute('data-open'));});});
  document.querySelectorAll('[data-volver]').forEach(function(b){b.addEventListener('click', function(){vista('menu');});});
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
    if(summary) summary.textContent='Enviar '+(nombres[coinActual]||'')+' por '+red;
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
