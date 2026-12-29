/**
 * El HTML estático no puede llevar datos de cobro.
 *
 * El portal los entrega el Worker `panaclaw-pagos` después del PIN. Si una
 * cuenta, un enlace de Stripe o una dirección de cripto aparece en `dist/`,
 * el PIN deja de servir: cualquiera lee el archivo.
 *
 *   npm run build && npm run medir:pagos
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DIST, ROOT } from './_harness.mjs';

const prohibidos = [
  '6227-2025',
  '0439983633021',
  '210008705791',
  '101019644',
  'LU484080000041422241',
  'BCIRLULL',
  '703010520079023937',
  '0x88519a18546797310cA272b9d5C80cD635203f8A',
  '6GQZ656DugBh1LMfkdq6cPykXD6DsHTAjcfccLZt9bs7',
  'buy.stripe.com/7sY5kF0QgbzWawhbQj2VG0a',
  'buy.stripe.com/9B6aEZ7eEfQc9sd3jN2VG00',
  'buy.stripe.com/eVqbJ39mMdI49sd5rV2VG01',
  'buy.stripe.com/bJe4gB2Yo33qcEpcUn2VG02',
  'buy.stripe.com/aFadRb2Yo8nK1ZL5rV2VG03',
  'buy.stripe.com/bJeeVf0Qg7jGgUFcUn2VG04',
  'buy.stripe.com/bJe3cxgPe1Zmawh8E72VG05',
  'buy.stripe.com/dRm14p56w33qawh5rV2VG06',
  'buy.stripe.com/9B6eVf56w33q0VHbQj2VG07',
  'buy.stripe.com/7sY14peH67jG33PaMf2VG08',
  'buy.stripe.com/4gM6oJ0QggUg1ZL6vZ2VG09',
  'abrinay1997@gmail.com',
];

async function archivos(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await archivos(full)));
    else out.push(full);
  }
  return out;
}

const fails = [];

const distFiles = await archivos(DIST);
for (const file of distFiles) {
  const text = await readFile(file, 'utf8').catch(() => '');
  for (const secreto of prohibidos) {
    if (text.includes(secreto)) {
      fails.push(`${file.slice(ROOT.length)} contiene un dato de cobro`);
      break;
    }
  }
}

const fuenteSitio = await readFile(join(ROOT, 'worker/index.ts'), 'utf8');
for (const secreto of prohibidos) {
  if (fuenteSitio.includes(secreto)) {
    fails.push('worker/index.ts no debe llevar datos de cobro');
    break;
  }
}

if (fails.length) {
  for (const f of fails) console.error(`✗ ${f}`);
  process.exit(1);
}

console.log(`✅ ${distFiles.length} archivos de dist/ sin datos de cobro.`);
