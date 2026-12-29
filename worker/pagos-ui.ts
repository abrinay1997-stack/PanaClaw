/**
 * Presentación del portal de pagos.
 * No decide el PIN ni guarda la sesión: solo pinta lo que el Worker ya autorizó.
 */
import {
  airtm,
  bancoPanama,
  bancoUsa,
  binance,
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

function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Un color por grupo: la tarjeta, su botón y lo que se elige adentro lo comparten. */
const GRUPOS = [
  { id: 'tarjeta', color: '#ff5100', tinta: '#1a0700' },
  { id: 'wallets', color: '#f5ede3', tinta: '#1b1510' },
  { id: 'panama', color: '#2f5bff', tinta: '#ffffff' },
  { id: 'internacional', color: '#74e0b0', tinta: '#04251a' },
  { id: 'cripto', color: '#b7a0ff', tinta: '#170a3d' },
] as const;
type GrupoId = (typeof GRUPOS)[number]['id'];

const estiloGrupo = (g: (typeof GRUPOS)[number]): string =>
  `--g:${g.color};--gi:${g.tinta};view-transition-name:g-${g.id}`;

function css(): string {
  const sel = (p: string): string => GRUPOS.map((g) => `::view-transition-${p}(g-${g.id}):only-child`).join(',');
  return `
:root{--bg:#0f0f11;--sup:#1b1b1f;--sup2:#27272c;--line:#303036;--text:#faf8f6;--muted:#a9a6ab;--g:#ff5100;--gi:#1a0700;--sale:cubic-bezier(.2,.85,.25,1)}
*{box-sizing:border-box;min-width:0}
html{-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;background:var(--bg)}
body{margin:0;min-height:100svh;background:var(--bg);color:var(--text);font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
button,input{font:inherit;color:inherit}
button{cursor:pointer;background:none;border:0;padding:0;text-align:left;touch-action:manipulation}
a{color:inherit;text-decoration:none}
h1,p{margin:0}
h1{font-size:34px;line-height:1.05;font-weight:750;letter-spacing:-.03em;text-wrap:balance}
[hidden]{display:none !important}
:focus-visible{outline:3px solid var(--text);outline-offset:3px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.marca{display:inline-flex;align-items:center;gap:10px;font-weight:700;font-size:17px;letter-spacing:-.01em}
.marca svg{width:30px;height:30px;fill:#ff5100}

.btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:64px;padding:0 22px 3px;border-radius:20px;background:var(--g);color:var(--gi);font-weight:700;font-size:18px;text-align:center;box-shadow:inset 0 -4px 0 rgba(0,0,0,.17);transition:transform .16s var(--sale),box-shadow .16s,filter .2s}
.btn>svg,.btn .ico svg{width:21px;height:21px;stroke-width:2.2;flex:none}
.btn .ico{display:grid}
.btn>svg{transition:transform .25s var(--sale)}
.btn:active{box-shadow:inset 0 0 0 rgba(0,0,0,.17)}
.btn:active,.metodo:active,.red:active,.grupo:active{transform:scale(.97)}

/* ---------- PIN ---------- */
.pin{min-height:100svh;display:grid;place-content:center;justify-items:center;gap:36px;padding:24px 24px 190px}
.pin .marca{font-size:20px}
.pin .marca svg{width:38px;height:38px}
.pin form{width:min(340px,calc(100vw - 48px));display:grid;gap:14px}
.pin label{font-size:18px;font-weight:600;text-align:center}
.pin input{width:100%;height:68px;border:2px solid var(--line);border-radius:18px;background:var(--sup);text-align:center;font-size:28px;letter-spacing:.3em;text-indent:.3em;transition:border-color .2s}
.pin input:focus{outline:none;border-color:var(--g)}
.pin input[aria-invalid]{border-color:#ff8f8f}
.err{color:#ffaaaa;font-size:15px;text-align:center}
.aviso{max-width:340px;text-align:center;display:grid;gap:10px}
.aviso h1{font-size:26px}
.aviso p{color:var(--muted)}
.asoma{position:fixed;left:50%;bottom:0;width:min(480px,calc(100vw - 32px));height:150px;transform:translateX(-50%);overflow:hidden;pointer-events:none}
.asoma i{position:absolute;left:0;right:0;height:148px;border-radius:26px;background:var(--g);box-shadow:0 0 0 1px rgba(0,0,0,.18)}

/* ---------- Mazo ---------- */
.tope{display:flex;align-items:center;justify-content:space-between;max-width:1080px;margin:0 auto;padding:16px 20px}
.tope button{min-height:44px;padding:0 4px;color:var(--muted);font-size:15px}
.caja{max-width:1080px;margin:0 auto;padding:18px 16px 40px}
.caja h1{padding:0 4px;margin-bottom:26px}
.grupo{position:relative;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;width:100%;height:148px;padding:24px 20px 0 22px;border-radius:26px;background:var(--g);color:var(--gi);overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.18);transition:transform .28s var(--sale),filter .28s}
.grupo+.grupo{margin-top:-46px}
.grupo b{display:flex;align-items:center;min-height:42px;font-size:20px;line-height:1.15;font-weight:700;letter-spacing:-.02em}
.grupo b svg{width:22px;height:22px;margin-left:-6px;margin-right:6px;flex:none;display:none}
.grupo .garra{position:absolute;right:-34px;top:-6px;width:210px;height:172px;fill:currentColor;opacity:.09}
.pila{position:relative;display:flex;gap:5px;flex:none}
.logo{width:42px;height:42px;border-radius:13px;background:#fff;display:grid;place-items:center;overflow:hidden;flex:none}
.pila .logo{width:38px;height:38px;border-radius:11px;margin-top:2px}
.logo svg{width:28px;height:28px;display:block}
.logo img{display:block;width:100%;height:100%;object-fit:cover}
.logo.ancho svg{width:34px;height:auto}
.logo.lleno,.pila .logo.lleno,.metodos .logo.lleno{border-radius:50%;background:none}
.logo.lleno svg{width:100%;height:100%}
.logo.sol,.metodos .logo.sol{border-radius:50%;background:#000}
.metodo .logo.sol svg{width:54%;height:54%}
.logo.bg img{height:28px;width:28px;object-position:left}
.logo.izq img{object-position:left}

/* ---------- Grupo abierto ---------- */
.dentro{padding-top:14px}
[data-panel]{--tono:color-mix(in srgb,var(--g) 13%,#17171a);--borde:color-mix(in srgb,var(--g) 32%,#17171a)}
.metodos{display:grid;gap:10px}
.metodo{display:flex;align-items:center;gap:16px;width:100%;min-height:92px;padding:16px 16px 18px 18px;border-radius:24px;background:var(--tono);box-shadow:inset 0 0 0 1px var(--borde),inset 0 -4px 0 rgba(0,0,0,.22);transition:transform .16s var(--sale),background .2s,color .2s}
.metodo .logo{width:52px;height:52px;border-radius:15px}
.metodo .logo svg{width:34px;height:34px}
.metodo .logo.ancho svg{width:42px;height:auto}
.metodo .logo.lleno svg{width:100%;height:100%}
.metodo .logo.bg img{width:36px;height:36px}
.metodo b{font-size:19px;font-weight:650;letter-spacing:-.01em;white-space:nowrap}
.metodo i{margin-left:auto;font-style:normal;color:var(--muted);font-size:15px;white-space:nowrap}
.metodo>svg{width:38px;height:38px;padding:9px;border-radius:50%;background:var(--g);color:var(--gi);stroke-width:2.6;flex:none;transition:transform .25s var(--sale)}
.metodos[data-elegido]{grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px}
[data-elegido] .metodo{flex-direction:column;justify-content:center;gap:8px;min-height:98px;padding:12px 4px;text-align:center}
[data-elegido] .metodo .logo{width:44px;height:44px;border-radius:13px}
[data-elegido] .metodo b{font-size:13.5px;line-height:1.15;white-space:normal}
[data-elegido] .metodo i,[data-elegido] .metodo>svg{display:none}
.metodo[aria-pressed=true]{background:var(--g);color:var(--gi);box-shadow:inset 0 -4px 0 rgba(0,0,0,.17)}
.metodos[style*="--n:1;"] .metodo{flex-direction:row;min-height:76px;gap:14px;justify-content:flex-start;padding:12px 18px}
.metodos[style*="--n:1;"] .metodo b{font-size:19px}
.detalle{padding-top:14px}

.datos{border-radius:22px;background:var(--sup);overflow:hidden;margin-bottom:12px;box-shadow:inset 0 0 0 1px var(--line)}
.dato{display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;min-height:72px;padding:12px 18px;transition:background .2s}
.dato+.dato{border-top:1px solid var(--line)}
.dato:active{background:var(--sup2)}
.dato:focus-visible,.opcion:focus-within{outline-offset:-3px}
.dato span span{display:block}
.dato .k{font-size:14px;color:var(--muted)}
.dato .v{font-size:18px;font-weight:650;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.dato .c{flex:none;display:flex;align-items:center;gap:8px;color:var(--muted);font-size:14px;font-weight:600}
.dato .ico{display:grid;width:40px;height:40px;border-radius:12px;background:var(--sup2);place-items:center;transition:background .2s,color .2s}
.ico svg{grid-area:1/1;width:20px;height:20px;transition:transform .3s var(--sale),opacity .2s}
.ico svg+svg{transform:scale(.3);opacity:0;stroke-width:2.6}
/* «Copiado» ocupa el lugar de la etiqueta: el dato no se mueve. */
.dato.ok .k{font-size:0}
.dato.ok .k::after{content:"Copiado";font-size:14px;color:var(--text)}
.dato.ok .ico{background:var(--g);color:var(--gi)}
.ok .ico svg{transform:scale(.3);opacity:0}
.ok .ico svg+svg{transform:none;opacity:1}
.grande .dato{min-height:116px}
.grande .v{font-size:38px;line-height:1.1;letter-spacing:-.03em;font-weight:750}
.nota{color:var(--muted);font-size:15px;margin:0 4px 12px}

.nota.nombre{margin:12px 4px 18px;text-align:center}
.recibo{margin-top:26px;display:flex;flex-wrap:wrap;gap:10px}
.recibo p{flex:1 1 100%;color:var(--muted);font-size:15px;padding:0 4px}
.recibo a{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:56px;border-radius:18px;background:var(--sup2);box-shadow:inset 0 -3px 0 rgba(0,0,0,.25);font-weight:650;transition:transform .16s var(--sale)}
.recibo a:active{transform:scale(.97)}
.recibo svg{width:20px;height:20px}

/* ---------- Tarjeta ---------- */
.logo.tono{background:var(--g);color:var(--gi)}
.acordeon{border-radius:24px;background:var(--tono);box-shadow:inset 0 0 0 1px var(--borde),inset 0 -4px 0 rgba(0,0,0,.22);overflow:hidden}
.acordeon .metodo{background:none;box-shadow:none}
.acordeon .metodo:active{transform:none}
.acordeon .opcion,.acordeon .opcion:first-child{border-color:var(--borde)}
.acordeon .metodo:focus-visible{outline-offset:-3px}
.acordeon .metodo>svg{transition:transform .35s var(--sale)}
.acordeon [aria-expanded=true]>svg{transform:rotate(180deg)}
.pliegue{display:grid;grid-template-rows:0fr;transition:grid-template-rows .42s var(--sale)}
.pliegue>div{overflow:hidden}
.monto{display:flex;align-items:center;justify-content:center;gap:4px;padding:10px 18px 30px;font-size:54px;line-height:1;font-weight:750;letter-spacing:-.04em;cursor:text}
.monto span{color:var(--muted)}
.monto:has(input:not(:placeholder-shown)) span{color:var(--g)}
.monto input{field-sizing:content;width:auto;min-width:2.3em;max-width:calc(100% - 40px);padding:6px 0;border:0;background:none;outline:none;font:inherit;letter-spacing:inherit;caret-color:var(--g)}
@supports not (field-sizing:content){.monto input{width:5.2em}}
.monto input:not(:placeholder-shown){min-width:1ch}
.monto input::placeholder{color:#5f5d63}
.limite{margin:-14px 18px 20px;text-align:center;font-size:15px;color:#ffb59a}
[aria-expanded=true]+.pliegue{grid-template-rows:1fr}
.pliegue .opcion:first-child{border-top:1px solid var(--line)}
.cobro .btn{animation:sube .35s var(--sale)}
.opcion{display:flex;align-items:center;gap:14px;min-height:58px;padding:9px 18px;cursor:pointer;transition:background .2s}
.opcion+.opcion{border-top:1px solid var(--line)}
.opcion input{appearance:none;width:24px;height:24px;margin:0;flex:none;border-radius:50%;box-shadow:inset 0 0 0 2px #5a5960;transition:box-shadow .22s var(--sale);outline:none}
.opcion input:checked{box-shadow:inset 0 0 0 8px var(--g)}
.opcion span{flex:1;line-height:1.25}
.opcion b{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.opcion:has(:checked){background:var(--borde)}
.opcion:has(:focus-visible){outline:3px solid var(--text);outline-offset:-3px}

/* ---------- Cripto ---------- */
.redes{display:flex;gap:8px;margin-bottom:12px}
.red{flex:1;display:flex;align-items:center;justify-content:center;gap:9px;min-height:56px;padding:0 8px;border-radius:18px;background:var(--tono);box-shadow:inset 0 0 0 1px var(--borde),inset 0 -3px 0 rgba(0,0,0,.22);font-weight:650;white-space:nowrap;transition:transform .16s var(--sale)}
.red svg{width:26px;height:26px;border-radius:50%;flex:none}
.red[aria-pressed=true]{background:var(--g);color:var(--gi);box-shadow:inset 0 -3px 0 rgba(0,0,0,.17)}
.paso{margin:2px 4px 10px;color:var(--muted);font-size:15px}
.destino{border-radius:22px;background:var(--sup);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;animation:sube .4s var(--sale)}
.destino .qr{display:block;width:196px;height:196px;margin:20px auto 16px;border-radius:16px}
.destino .alerta{padding:0 22px 18px;text-align:center;font-size:16px}
.destino .dato{border-top:1px solid var(--line)}

/* ---------- Movimiento ---------- */
@keyframes sube{from{opacity:0;transform:translateY(28px)}}
@keyframes baja{to{opacity:0;transform:translateY(60vh)}}
@keyframes vuelve{from{opacity:0;transform:translateY(60vh)}}
@keyframes apaga{to{opacity:0}}
@keyframes tiembla{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
@view-transition{navigation:auto}
::view-transition-group(*){animation-duration:.46s;animation-timing-function:var(--sale)}
::view-transition-old(root),::view-transition-new(root){animation-duration:.2s}
${sel('old')}{animation:baja .4s cubic-bezier(.5,0,.8,.4) both}
${sel('new')}{animation:vuelve .46s var(--sale) both}
::view-transition-old(*.metodo),::view-transition-new(*.metodo){width:100%;height:100%;object-fit:none;overflow:clip}
::view-transition-old(*.metodo){animation:apaga .12s both}
::view-transition-new(*.metodo):only-child{animation:sube .4s .14s var(--sale) both}
::view-transition-new(muelle):only-child{animation:sube .4s .1s var(--sale) both}
::view-transition-old(muelle):only-child{animation:apaga .15s both}
::view-transition-old(dentro){animation:apaga .14s both}
::view-transition-new(dentro){animation:sube .42s .08s var(--sale) both}
body.reparte .grupo{animation:vuelve .6s var(--sale) both;animation-delay:calc(var(--i)*60ms)}
.pin.mal form{animation:tiembla .4s}

/* ---------- Siete opciones: en el celular van en dos columnas y, al elegir, en dos filas ---------- */
@media (max-width:859px){
  .metodos[style*="--n:7;"]{grid-template-columns:repeat(2,minmax(0,1fr))}
  [style*="--n:7;"]:not([data-elegido]) .metodo{min-height:80px;padding:12px 12px 15px;gap:12px}
  [style*="--n:7;"]:not([data-elegido]) .metodo:last-child{grid-column:1/-1}
  [style*="--n:7;"]:not([data-elegido]) .metodo:not(:last-child)>svg{display:none}
  .metodos[data-elegido][style*="--n:7;"]{grid-template-columns:repeat(4,minmax(0,1fr))}
  [data-elegido][style*="--n:7;"] .metodo{gap:5px;min-height:74px;padding:9px 2px 11px;border-radius:18px}
  [data-elegido][style*="--n:7;"] .metodo .logo{width:30px;height:30px}
  [data-elegido][style*="--n:7;"] .metodo b{font-size:13px}
}
/* En el celular nadie escanea su propia pantalla: primero el número. En computadora, primero el QR. */
.yappy{display:grid;gap:12px}
.yappy .datos{margin:0}
@media (min-width:860px){.yappy .destino{order:-1}}
@media (min-width:860px){.solo-movil{display:none}}
@media (max-width:859px){.solo-pc{display:none}}
/* ---------- Volver, al alcance del pulgar ---------- */
.volver{display:none}
.muelle{position:sticky;bottom:0;background:var(--bg)}
.cobro{padding:12px 0 16px}
.pliegue .cobro{padding:0 18px 22px}
@media (max-width:859px){
  .muelle{position:fixed;z-index:2;left:0;right:0;bottom:0;display:flex;gap:10px;padding:12px 16px max(14px,env(safe-area-inset-bottom));border-top:1px solid var(--line);view-transition-name:muelle}
  body[data-grupo=""] .muelle{display:none}
  .volver{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:60px;padding-bottom:3px;border-radius:20px;background:var(--sup2);box-shadow:inset 0 0 0 1px #3d3d44,inset 0 -4px 0 rgba(0,0,0,.25);font-size:18px;font-weight:700;transition:transform .16s var(--sale)}
  .volver:active{transform:scale(.97)}
  .volver svg{width:22px;height:22px;stroke-width:2.4}
  /* Con «Pagar» a la vista, los dos comparten la barra. */
  .volver:has(+.cobro:not([hidden])){flex:none;width:122px}
  .cobro{flex:1;padding:0}
  /* Al escribir el monto no hay barra: el número y «Pagar» quedan sobre el teclado. */
  body:has(#monto-valor:focus) .muelle{display:none}
  body[data-grupo=tarjeta]:has([data-acordeon=monto][aria-expanded=true]) .caja{padding-bottom:60svh}
  .pin{align-content:start;padding-top:84px}
  .cobro .btn{min-height:60px;padding:0 12px 3px}
  body:not([data-grupo=""]) .caja{padding-bottom:calc(120px + env(safe-area-inset-bottom))}
  .destino{scroll-margin-bottom:120px}
  body[data-grupo]:not([data-grupo=""]) h1{display:none}
  body[data-grupo]:not([data-grupo=""]) .grupo:not([aria-expanded=true]){display:none}
  .grupo[aria-expanded=true]{margin-top:0;height:90px}
  .grupo[aria-expanded=true] b svg{display:block}
  .grupo[aria-expanded=true]:not([data-abrir=tarjeta]) .pila{display:none}
  .caja{padding-top:6px}
  body[data-grupo=""] .caja{padding-top:18px}
}
@media (max-width:359px){
  .volver:has(+.cobro:not([hidden])){width:106px;font-size:16px;gap:4px}
  .cobro .btn{font-size:16px}
  .cobro .btn>svg{display:none}
  h1{font-size:31px}
  .grupo{padding:24px 14px 0 18px}
  .grupo b{font-size:18px}
  .pila .logo{width:32px;height:32px}
  .pila .logo svg{width:24px;height:24px}
  .pila .logo.lleno svg{width:100%;height:100%}
  [data-elegido] .metodo .logo{width:38px;height:38px}
  .grande .v{font-size:31px}
  .metodo i{display:none}
  .metodo>svg{margin-left:auto}
  .metodo{gap:12px;padding:14px}
  .metodo .logo{width:46px;height:46px}
  .metodo b{font-size:17px}
  .red{gap:5px;padding:0 4px;font-size:13px}
  .red svg{width:22px;height:22px}
}
@media (min-width:860px){
  .tope{padding:28px 32px}
  .caja{padding:24px 32px 72px}
  .caja h1{font-size:44px;white-space:nowrap}
  .mazo{width:460px}
  body[data-grupo=""] .mazo{margin:0 auto}
  body[data-grupo=""] h1{text-align:center}
  body:not([data-grupo=""]) .caja{display:grid;grid-template-columns:420px minmax(0,1fr);gap:64px;align-items:start}
  body:not([data-grupo=""]) .mazo{width:auto;position:sticky;top:24px}
  body:not([data-grupo=""]) h1{font-size:38px}
  body:not([data-grupo=""]) .grupo:not([aria-expanded=true]){filter:brightness(.42) saturate(.8)}
  .grupo[aria-expanded=true]{transform:translateX(20px)}
  .dentro{padding-top:66px;max-width:520px}
}
@media (hover:hover){
  .btn:hover{filter:brightness(1.08)}
  .tope button:hover{color:var(--text)}
  .dato:hover{background:var(--sup2)}
  .opcion:not(:has(:checked)):hover{background:color-mix(in srgb,var(--g) 20%,#17171a)}
  .recibo a:hover{background:#34343a}
  .metodo:not([aria-pressed=true]):hover,.red:not([aria-pressed=true]):hover{background:color-mix(in srgb,var(--g) 22%,#17171a)}
  .metodo:not([data-acordeon]):hover>svg,.btn:hover>svg{transform:translateX(3px)}
  body[data-grupo=""] .grupo:hover{transform:translateY(-10px)}
  body:not([data-grupo=""]) .grupo:not([aria-expanded=true]):hover{filter:brightness(.8)}
}
@media (prefers-reduced-motion:reduce){
  @view-transition{navigation:none}
  *,::before,::after{animation:none !important;transition:none !important}
}
`.trim();
}

const trazo = (d: string): string =>
  `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

const ui = {
  sigue: trazo('<path d="m9 5 7 7-7 7"/>'),
  atras: trazo('<path d="m15 5-7 7 7 7"/>'),
  copiar: trazo('<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.500V6A2.5 2.5 0 0 0 13 3.500H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.500h2.5"/>'),
  flecha: trazo('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  abajo: trazo('<path d="m5 9 7 7 7-7"/>'),
  monto: trazo('<path d="M12 3v18M16.5 7.5C16 6 14.3 5.2 12 5.200c-2.6 0-4.5 1.2-4.5 3.3 0 4.6 9.2 2.2 9.2 6.9 0 2.2-2 3.4-4.7 3.4-2.5 0-4.3-1-4.8-2.8"/>'),
  servicios: trazo('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
  listo: trazo('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  correo: trazo('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>'),
};

/** Trazado limpio de `brand-assets/logo-original.png`. */
const marca = `<svg aria-hidden="true" focusable="false" viewBox="0 140 1408 1150"><path d="M358 371 454 466 211 710 456 951 360 1049 17 710ZM821 187 635 570 378 865C420 720 463 640 460 553ZM1047 163 820 643 694 815 672 873 340 1270 582 754 706 583 725 531ZM1012 551C965 710 925 780 932 849L597 1220 759 842ZM1027 373 1091 435 995 530 933 468ZM1115 458 1374 712 1037 1055 937 955 1178 712 1019 555Z"/></svg>`;

/**
 * Los logos con degradado usan `id`. Si el mismo logo sale dos veces y la
 * primera copia está oculta, la segunda pierde el color. Cada copia lleva sus
 * propios `id`.
 */
let copias = 0;
function unico(svg: string): string {
  const n = ++copias;
  return svg.replace(/id="([^"]+)"/g, `id="$1-${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${n})`);
}

/** Solo el símbolo de Yappy, sin la palabra. */
const yappyMarca = logos.yappy.replace('width="300" height="75" viewBox="0 0 300 75"', 'viewBox="0 0 129 75"');

function shell(titulo: string, cuerpo: string, attrs = ''): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(titulo)}</title>
<meta name="theme-color" content="#0f0f11">
<meta name="color-scheme" content="dark">
<style>${css()}</style>
<script>addEventListener('pagereveal',function(e){if(e.viewTransition)document.documentElement.setAttribute('data-vt','');});</script>
</head>
<body${attrs}>
${cuerpo}
</body>
</html>`;
}

/** Toda la fila copia: en el celular es más fácil que acertar a un botón chico. */
function dato(etiqueta: string, valor: string, copia: string = valor): string {
  return `<button class="dato" type="button" data-copy="${escapeHtml(copia)}"><span><span class="k">${escapeHtml(etiqueta)}</span><span class="v">${escapeHtml(valor)}</span></span><span class="c"><span class="sr" data-estado>Copiar</span><span class="ico">${ui.copiar}${ui.listo}</span></span></button>`;
}

function copiarTodo(lineas: string[]): string {
  return `<button class="btn" type="button" data-copy="${escapeHtml(lineas.join('\n'))}"><span class="ico">${ui.copiar}${ui.listo}</span><span data-estado>Copiar todos los datos</span></button>`;
}

/** Cuentas largas en grupos de cuatro para leerlas; se copian sin espacios. */
function enGrupos(valor: string): string {
  return valor.replace(/(.{4})(?=.)/g, '$1 ');
}

function recibo(metodo: string): string {
  const texto = `Hola, envío mi comprobante de pago (${metodo}).`;
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  const mail = `mailto:${comprobante.correo}?subject=${encodeURIComponent(comprobante.asunto)}`;
  return `<div class="recibo"><p>Al terminar, envíe su comprobante</p>
<a href="${escapeHtml(wa)}" target="_blank" rel="noopener">${logos.whatsapp}WhatsApp</a>
<a href="${escapeHtml(mail)}">${ui.correo}Correo</a></div>`;
}

export function paginaAviso(titulo: string, texto: string): string {
  return shell(
    titulo,
    `<main class="pin"><span class="marca">${marca}PanaClaw</span><div class="aviso"><h1>${escapeHtml(titulo)}</h1><p>${escapeHtml(texto)}</p></div></main>`,
  );
}

/** El mazo se asoma bajo el PIN y, al entrar, sube hasta su sitio. */
function mazoAsomado(): string {
  return `<div class="asoma" aria-hidden="true">${GRUPOS.map((g, i) => `<i style="${estiloGrupo(g)};top:${i * 27}px"></i>`).join('')}</div>`;
}

export function paginaPin(base: string, error = ''): string {
  const action = `${base}/entrar`;
  return shell(
    'Pagos · PanaClaw',
    `<main class="pin${error ? ' mal' : ''}">
<span class="marca">${marca}PanaClaw</span>
<form method="post" action="${escapeHtml(action)}" autocomplete="off">
<label for="pin">Ingrese su PIN para pagar</label>
<input id="pin" name="pin" type="password" inputmode="numeric" autocomplete="one-time-code" required autofocus${error ? ' aria-invalid="true" aria-describedby="pin-error"' : ''}>
${error ? `<p class="err" id="pin-error" role="alert">${escapeHtml(error)}</p>` : ''}
<button class="btn" type="submit">Entrar${ui.flecha}</button>
</form>
</main>
${mazoAsomado()}`,
  );
}

interface Metodo {
  id: string;
  nombre: string;
  detalle?: string;
  logo: string;
  clase?: string;
  cuerpo: string;
}

interface Grupo {
  nombre: string;
  /** Logos de la carátula. Si falta, salen de sus métodos. */
  logos?: string[];
  /** Botones que se ven al abrir el grupo. */
  metodos?: Metodo[];
  /** Contenido directo, para un grupo sin métodos que elegir. */
  cuerpo?: string;
}

const RED = {
  BEP20: iconos.bnb,
  'ERC-20': iconos.eth,
  Polygon: iconos.polygon,
  Base: logos.base,
  Solana: iconos.sol,
} as const;

function moneda(nombre: string, icono: string, redes: (keyof typeof RED)[], extra = ''): Metodo {
  const direccion = redes[0] === 'Solana' ? cripto.solana : cripto.evm;
  const botones = redes
    .map((r) => `<button class="red" type="button" data-red="${r}" aria-pressed="false">${unico(RED[r])}${r}</button>`)
    .join('');
  return {
    id: nombre.toLowerCase(),
    nombre,
    logo: icono,
    clase: nombre === 'SOL' ? 'sol' : 'lleno',
    cuerpo: `<div data-moneda="${nombre}" data-extra="${escapeHtml(extra)}">
<p class="paso">¿Por qué red?</p>
<div class="redes" role="group" aria-label="Red">${botones}</div>
<div data-destino hidden><div class="destino">
${qrSvg(direccion, `Código QR de la dirección para ${nombre}`)}
<p class="alerta" data-alerta role="status"></p>
${dato('Dirección', direccion)}
</div>${recibo(nombre)}</div>
</div>`,
  };
}

/** Lo que se paga en la página de otro: un botón y el nombre que saldrá allá. */
function enlace(nombre: string, pago: { pagar: string; nombre: string }): string {
  return `<a class="btn" href="${escapeHtml(pago.pagar)}" target="_blank" rel="noopener">Pagar con ${nombre}${ui.flecha}</a>
<p class="nota nombre">A nombre de ${escapeHtml(pago.nombre)}</p>`;
}

/** Para sumar un método (otra wallet, otro banco) basta agregarlo a su grupo. */
function grupos(): Record<GrupoId, Grupo> {
  const opcion = (nombre: string, precio: string, href: string, boton: string): string =>
    `<label class="opcion"><input type="radio" name="servicio" value="${escapeHtml(href)}" data-boton="${escapeHtml(boton)}"><span>${escapeHtml(nombre)}</span><b>${escapeHtml(precio)}</b></label>`;

  return {
    tarjeta: {
      nombre: 'Tarjeta',
      logos: [iconos.visa, iconos.mastercard, iconos.amex, iconos.applepay].map((l) => `<span class="logo">${l}</span>`),
      cuerpo: `<div class="metodos">
<div class="acordeon"><button class="metodo" type="button" data-acordeon="monto" aria-expanded="false" aria-controls="monto"><span class="logo tono">${ui.monto}</span><b>Otro monto</b><i></i>${ui.abajo}</button>
<div class="pliegue" id="monto" inert><div>
<label class="monto"><span aria-hidden="true">$</span><input id="monto-valor" type="text" inputmode="decimal" autocomplete="off" maxlength="9" placeholder="0.00" aria-label="Monto en dólares" aria-describedby="monto-limite"></label>
<p class="limite" id="monto-limite" role="status" hidden></p>
</div></div></div>
<div class="acordeon"><button class="metodo" type="button" data-acordeon="servicios" aria-expanded="false" aria-controls="servicios"><span class="logo tono">${ui.servicios}</span><b>Servicios PanaClaw</b><i></i>${ui.abajo}</button>
<div class="pliegue" id="servicios" inert><div role="radiogroup" aria-label="Servicios PanaClaw">
${serviciosFijos.map((s) => opcion(s.nombre, s.precio, s.href, `Pagar ${s.precio}`)).join('\n')}
</div></div></div>
</div>`,
    },
    wallets: {
      nombre: 'Wallets',
      metodos: [
        {
          id: 'paypal',
          nombre: 'PayPal',
          logo: iconos.paypal,
          cuerpo: `${enlace('PayPal', paypal)}${recibo('PayPal')}`,
        },
        {
          id: 'airtm',
          nombre: 'Airtm',
          logo: iconos.airtm,
          cuerpo: `${enlace('Airtm', airtm)}${recibo('Airtm')}`,
        },
      ],
    },
    panama: {
      nombre: 'Yappy y Banco General',
      metodos: [
        {
          id: 'yappy',
          nombre: 'Yappy',
          logo: yappyMarca,
          clase: 'ancho',
          cuerpo: `<div class="yappy"><div class="datos grande">${dato('Número', yappy.numero, yappy.copia)}</div>
<div class="destino">
${qrSvg(yappy.qr, 'Código QR para pagar con Yappy')}
<p class="alerta">Escanee con la app de Yappy. A nombre de ${escapeHtml(yappy.nombre)}.</p>
</div></div>
${recibo('Yappy')}`,
        },
        {
          id: 'banco-general',
          nombre: 'Banco General',
          logo: `<img src="${logos.bancoGeneral}" alt="">`,
          clase: 'bg',
          cuerpo: `<div class="datos">
${dato('Cuenta', bancoPanama.cuenta)}
${dato('Tipo', bancoPanama.tipo)}
${dato('Titular', bancoPanama.titular)}
</div>
${copiarTodo([`Banco: ${bancoPanama.banco}`, `Tipo: ${bancoPanama.tipo}`, `Cuenta: ${bancoPanama.cuenta}`, `Titular: ${bancoPanama.titular}`])}
${recibo('Banco General')}`,
        },
      ],
    },
    internacional: {
      nombre: 'Bancos internacionales',
      metodos: [
        {
          id: 'estados-unidos',
          nombre: 'Estados Unidos',
          detalle: 'ACH',
          logo: `<img src="${logos.eeuu}" alt="">`,
          clase: 'izq',
          cuerpo: `<div class="datos">
${dato('Banco', bancoUsa.banco)}
${dato('Cuenta', bancoUsa.cuenta)}
${dato('Routing (ACH y wire)', bancoUsa.routing)}
${dato('Tipo', bancoUsa.tipo)}
${dato('Titular', bancoUsa.titular)}
${dato('Dirección del banco', bancoUsa.direccion)}
</div>
${copiarTodo([`Banco: ${bancoUsa.banco}`, `Tipo: ${bancoUsa.tipo}`, `Cuenta: ${bancoUsa.cuenta}`, `Routing ACH y Wire: ${bancoUsa.routing}`, `Titular: ${bancoUsa.titular}`, `Dirección del banco: ${bancoUsa.direccion}`])}
${recibo('Estados Unidos')}`,
        },
        {
          id: 'europa',
          nombre: 'Europa',
          detalle: 'SEPA',
          logo: `<img src="${logos.europa}" alt="">`,
          cuerpo: `<div class="datos">
${dato('IBAN', enGrupos(sepa.iban), sepa.iban)}
${dato('BIC', sepa.bic)}
${dato('Banco', sepa.banco)}
${dato('Titular', sepa.titular)}
</div>
${copiarTodo([`Banco: ${sepa.banco}`, `IBAN: ${sepa.iban}`, `BIC: ${sepa.bic}`, `Titular: ${sepa.titular}`, `Nota: ${sepa.nota}`])}
${recibo('Europa, SEPA')}`,
        },
        {
          id: 'mexico',
          nombre: 'México',
          detalle: 'SPEI',
          logo: `<img src="${logos.mexico}" alt="">`,
          cuerpo: `<div class="datos">
${dato('CLABE', enGrupos(spei.clabe), spei.clabe)}
${dato('Institución', spei.institucion)}
${dato('Titular', spei.titular)}
</div>
<p class="nota">Monto mínimo: ${escapeHtml(spei.minimo)}</p>
${copiarTodo([`Institución: ${spei.institucion}`, `CLABE: ${spei.clabe}`, `Titular: ${spei.titular}`, `Mínimo: ${spei.minimo}`])}
${recibo('México, SPEI')}`,
        },
      ],
    },
    cripto: {
      nombre: 'Cripto',
      logos: [iconos.usdt, iconos.usdc, iconos.eth].map((l) => `<span class="logo lleno">${l}</span>`),
      metodos: [
        moneda('USDT', iconos.usdt, ['BEP20', 'ERC-20', 'Polygon']),
        moneda('USDC', iconos.usdc, ['BEP20', 'ERC-20', 'Base']),
        moneda('ETH', iconos.eth, ['ERC-20', 'BEP20', 'Base']),
        moneda('SOL', iconos.sol, ['Solana']),
        moneda('BNB', iconos.bnb, ['BEP20']),
        moneda('BTCB', iconos.btc, ['BEP20'], 'No envíe Bitcoin nativo.'),
        {
          id: 'binance',
          nombre: 'Binance',
          logo: iconos.binance,
          clase: 'lleno',
          cuerpo: `<div class="solo-movil">${enlace('Binance', binance)}</div>
<div class="destino">
${qrSvg(binance.pagar, 'Código QR para pagar con Binance')}
<p class="alerta">Escanee con la app de Binance.<span class="solo-pc"> A nombre de ${escapeHtml(binance.nombre)}.</span></p>
</div>
${recibo('Binance')}`,
        },
      ],
    },
  };
}

export function paginaDatos(base: string): string {
  copias = 0;
  const todos = grupos();
  const logo = (m: Metodo): string => `<span class="logo ${m.clase ?? ''}">${unico(m.logo)}</span>`;

  const mazo = GRUPOS.map((g, i) => {
    const d = todos[g.id];
    const caras = d.logos ?? (d.metodos ?? []).map(logo);
    return `<button class="grupo" type="button" data-abrir="${g.id}" aria-expanded="false" style="${estiloGrupo(g)};--i:${i}">${marca.replace('<svg ', '<svg class="garra" ')}<b>${ui.atras}${d.nombre}</b><span class="pila">${caras.join('')}</span></button>`;
  }).join('\n');

  const paneles = GRUPOS.map((g) => {
    const d = todos[g.id];
    const lista = d.metodos ?? [];
    const botones = lista
      .map(
        (m) =>
          `<button class="metodo" type="button" data-metodo="${m.id}" aria-pressed="false" style="view-transition-name:m-${m.id};view-transition-class:metodo">${logo(m)}<b>${m.nombre}</b><i>${m.detalle ?? ''}</i>${ui.sigue}</button>`,
      )
      .join('\n');
    const detalles = lista.map((m) => `<div class="detalle" data-detalle="${m.id}" hidden>${m.cuerpo}</div>`).join('\n');
    return `<section data-panel="${g.id}" aria-label="${d.nombre}" style="--g:${g.color};--gi:${g.tinta}" hidden>${
      lista.length ? `<div class="metodos" style="--n:${lista.length};">${botones}</div>` : ''
    }<div style="view-transition-name:dentro">${d.cuerpo ?? ''}${detalles}</div></section>`;
  }).join('\n');

  return shell(
    'Pagos · PanaClaw',
    `<header class="tope"><span class="marca">${marca}PanaClaw</span><form method="post" action="${escapeHtml(`${base}/salir`)}"><button type="submit">Salir</button></form></header>
<main class="caja">
<div class="mazo"><h1>¿Cómo desea pagar?</h1>
${mazo}
</div>
<div class="dentro">
${paneles}
<div class="muelle"><button class="volver" type="button" data-volver>${ui.atras}Volver</button><div class="cobro" data-cobro-caja hidden><a class="btn" data-cobro href="${escapeHtml(stripeLibre)}" rel="noopener"><span data-cobro-texto>Pagar</span>${ui.flecha}</a></div></div>
</div>
</main>
<script>
(function(){
  var $=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
  var ancho=matchMedia('(min-width:860px)'), quieto=matchMedia('(prefers-reduced-motion:reduce)');
  var cuerpo=document.body;
  if(document.documentElement.hasAttribute('data-vt')||location.hash) cuerpo.classList.remove('reparte');
  setTimeout(function(){cuerpo.classList.remove('reparte');},1000);

  // Cambia la pantalla y deja que el navegador anime de un estado al otro.
  // Donde no exista esa función, el cambio es inmediato y todo sigue funcionando.
  function animar(cambio){
    cuerpo.classList.remove('reparte');
    if(!document.startViewTransition||quieto.matches) return cambio();
    document.startViewTransition(cambio);
  }

  // La dirección (#panama/yappy) manda: el botón Atrás del celular vuelve al mazo.
  function pintar(){
    var partes=location.hash.slice(1).split('/');
    var panel=partes[0]?document.querySelector('[data-panel="'+CSS.escape(partes[0])+'"]'):null;
    var id=panel?partes[0]:'';
    var cambia=cuerpo.getAttribute('data-grupo')!==id;
    cuerpo.setAttribute('data-grupo',id);
    $('[data-abrir]').forEach(function(b){b.setAttribute('aria-expanded',String(b.getAttribute('data-abrir')===id));});
    $('[data-panel]').forEach(function(p){p.hidden=p!==panel;});
    if(panel){
      var botones=$('[data-metodo]',panel);
      var elegido=partes[1]||(botones.length===1?botones[0].getAttribute('data-metodo'):'');
      var hay=false;
      botones.forEach(function(b){var si=b.getAttribute('data-metodo')===elegido;hay=hay||si;b.setAttribute('aria-pressed',String(si));});
      $('.metodos',panel).forEach(function(m){m.toggleAttribute('data-elegido',hay);});
      $('[data-detalle]',panel).forEach(function(d){
        d.hidden=d.getAttribute('data-detalle')!==elegido;
        // Con una sola red no hay nada que elegir.
        var redes=$('[data-red]',d);
        if(!d.hidden&&redes.length===1) elegirRed(redes[0]);
      });
    }
    cobrar();
    if(cambia&&!ancho.matches) scrollTo(0,0);
  }

  // Cada paso (mazo, grupo, método) queda en el historial con su número. Así
  // «Volver», el botón Atrás y el gesto del celular hacen lo mismo: un paso.
  function paso(){return (history.state&&history.state.paso)||0;}
  function ir(hash,avanza){
    animar(function(){
      var n=paso();
      history[avanza?'pushState':'replaceState']({paso:avanza?n+1:n},'',hash?'#'+hash:location.pathname);
      pintar();
    });
  }
  $('[data-abrir]').forEach(function(b){b.addEventListener('click',function(){
    var id=b.getAttribute('data-abrir'), actual=cuerpo.getAttribute('data-grupo');
    if(actual!==id) ir(id,!actual);
    else if(paso()) history.go(-paso());
    else ir('',false);
  });});
  $('[data-metodo]').forEach(function(b){b.addEventListener('click',function(){
    var grupo=cuerpo.getAttribute('data-grupo'), destino=grupo+'/'+b.getAttribute('data-metodo');
    if(b.getAttribute('aria-pressed')==='true') return;
    ir(destino,location.hash==='#'+grupo);
  });});
  document.querySelector('[data-volver]').addEventListener('click',function(){
    if(paso()) return history.back();
    // Se llegó directo por enlace: no hay historial, se sube un nivel.
    var partes=location.hash.slice(1).split('/');
    ir(partes[1]?partes[0]:'',false);
  });
  addEventListener('popstate',function(){animar(pintar);});

  function elegirRed(btn){
    var caja=btn.closest('[data-moneda]');
    $('[data-red]',caja).forEach(function(b){b.setAttribute('aria-pressed',String(b===btn));});
    var extra=caja.getAttribute('data-extra');
    caja.querySelector('[data-alerta]').textContent='Envíe solo '+caja.getAttribute('data-moneda')+' por la red '+btn.getAttribute('data-red')+'. Con otra moneda o red, el pago se pierde.'+(extra?' '+extra:'');
    caja.querySelector('[data-destino]').hidden=false;
  }
  $('[data-red]').forEach(function(b){b.addEventListener('click',function(){
    elegirRed(b);
    b.closest('[data-moneda]').querySelector('.destino').scrollIntoView({block:'nearest',behavior:quieto.matches?'auto':'smooth'});
  });});

  var cobro=document.querySelector('[data-cobro]');
  var libre=cobro.href, campo=document.getElementById('monto-valor'), limite=document.getElementById('monto-limite');
  // En centavos. Son los límites del enlace de Stripe: fuera de ellos Stripe
  // ignora el monto y cobra su valor sugerido sin avisar. Si cambian allá, cambiar aquí.
  var MINIMO=500, MAXIMO=1000000, avisoMinimo;
  function dolares(c){return '$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:c%100?2:0,maximumFractionDigits:2});}
  function centavos(t){
    var punto=t.indexOf('.')>=0;
    if(!punto) t=t.replace(/,(\\d{1,2})$/,'.$1');
    return Math.round(parseFloat(t.replace(/,/g,''))*100)||0;
  }
  // «Pagar» aparece solo cuando ya se sabe qué se va a cobrar.
  function cobrar(){
    var abierto=cuerpo.getAttribute('data-grupo')==='tarjeta'&&document.querySelector('[data-acordeon][aria-expanded=true]');
    var cual=abierto?abierto.getAttribute('data-acordeon'):'', href='', texto='';
    if(cual==='servicios'){
      var r=document.querySelector('[name=servicio]:checked');
      if(r){href=r.value;texto=r.getAttribute('data-boton');}
    }
    if(cual==='monto'){
      var c=centavos(campo.value);
      if(c>=MINIMO&&c<=MAXIMO){href=libre+'?__prefilled_amount='+c;texto='Pagar '+dolares(c);}
      clearTimeout(avisoMinimo);
      limite.hidden=c<=MAXIMO;
      if(c>MAXIMO) limite.textContent='El máximo por pago es '+dolares(MAXIMO)+'.';
      // Espera a que termine de escribir: «1» puede ser el inicio de «125».
      else if(campo.value&&c<MINIMO) avisoMinimo=setTimeout(function(){limite.textContent='El mínimo es '+dolares(MINIMO)+'.';limite.hidden=false;},1000);
    }
    var caja=document.querySelector('[data-cobro-caja]');
    var sitio=document.querySelector(cual==='monto'?'#monto>div':'.muelle');
    if(caja.parentNode!==sitio) sitio.appendChild(caja);
    caja.hidden=!href;
    if(href){cobro.href=href;document.querySelector('[data-cobro-texto]').textContent=texto;}
  }
  $('[data-acordeon]').forEach(function(a){a.addEventListener('click',function(){
    var abrir=a.getAttribute('aria-expanded')!=='true';
    $('[data-acordeon]').forEach(function(b){
      var si=b===a&&abrir;
      b.setAttribute('aria-expanded',String(si));
      document.getElementById(b.getAttribute('data-acordeon')).inert=!si;
    });
    if(abrir&&a.getAttribute('data-acordeon')==='monto') campo.focus({preventScroll:true});
    cobrar();
  });});
  campo.addEventListener('input',function(){
    // Solo números y hasta dos decimales.
    var t=campo.value.replace(/[^\\d.,]/g,'').replace(/^([^.]*\\.\\d{0,2}).*$/,'$1');
    if(t!==campo.value) campo.value=t;
    cobrar();
  });
  // Con el teclado abierto queda media pantalla: se sube la tarjeta del monto
  // para que el número y «Pagar» se vean sin mover nada.
  function acomodar(){
    if(ancho.matches||document.activeElement!==campo) return;
    var tapa=window.visualViewport?visualViewport.offsetTop:0;
    scrollBy(0,campo.closest('.acordeon').getBoundingClientRect().top-tapa-12);
  }
  campo.addEventListener('focus',function(){acomodar();setTimeout(acomodar,350);setTimeout(acomodar,700);});
  if(window.visualViewport) visualViewport.addEventListener('resize',acomodar);
  campo.addEventListener('keydown',function(e){if(e.key==='Enter'&&!document.querySelector('[data-cobro-caja]').hidden) cobro.click();});
  $('[name=servicio]').forEach(function(r){r.addEventListener('change',cobrar);});
  addEventListener('pageshow',cobrar);

  $('[data-copy]').forEach(function(btn){
    var estado=btn.querySelector('[data-estado]');
    var original=estado.textContent, espera;
    function listo(){
      clearTimeout(espera);
      estado.textContent='Copiado';btn.classList.add('ok');
      espera=setTimeout(function(){estado.textContent=original;btn.classList.remove('ok');},1600);
    }
    function manual(v){
      var i=document.createElement('textarea');i.value=v;document.body.appendChild(i);i.select();
      try{if(document.execCommand('copy')) listo();}catch(e){}
      document.body.removeChild(i);
    }
    btn.addEventListener('click',function(){
      var v=btn.getAttribute('data-copy');
      if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(listo,function(){manual(v);});
      else manual(v);
    });
  });

  pintar();
})();
</script>`,
    ' class="reparte" data-grupo=""',
  );
}
