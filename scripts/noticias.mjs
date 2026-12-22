// Detecta noticias de premios y certámenes de innovación educativa en las universidades de la red.
// Deja hallazgos en logros.json (estado "por revisar") y avisa por correo. No consulta LinkedIn.
// Agregar a mano una liga que alguien te comparta:  node scripts/noticias.mjs --agregar URL "Título" "Universidad"
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PREMIO = /(premi|galardon|reconocimiento|certamen|concurso|ganador|\bgan(a|an|o|aron)\b|primer lugar|distincion|medalla|\baward|\bwins?\b|\bwinner|\bprize|vincitor|vince|riconoscimento)/;
const EDU = /(innovacion educativa|educativ|educacion|aprendizaje|ensenanza|docen|pedagog|edtech|education|learning|teaching|didattic|istruzione)/;
export const esLogro = t => PREMIO.test(norm(t)) && EDU.test(norm(t));
const limpia = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const esLinkedIn = u => /(^|\.)(linkedin\.com|lnkd\.in)$/.test(new URL(u).hostname);

export function extraerNoticias(html, base) {
  const out = new Map();
  for (const m of html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), base); } catch { continue; }
    const titulo = limpia(m[2]).slice(0, 200);
    if (/^https?:$/.test(u.protocol) && !esLinkedIn(u.href) && esLogro(titulo)) out.set(u.href, titulo);
  }
  return [...out].map(([url, titulo]) => ({ url, titulo }));
}

async function main() {
  const leer = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d;
  const logros = leer('logros.json', []), vistos = new Set(logros.map(x => x.url)), nuevos = [], fallas = [];
  const hoy = new Date().toISOString().slice(0, 10);
  const agrega = (universidad, e, via) => { if (vistos.has(e.url)) return; vistos.add(e.url); const x = { universidad, ...e, via, visto: hoy, estado: 'por revisar' }; logros.push(x); nuevos.push(x); };
  const guardar = () => fs.writeFileSync('logros.json', JSON.stringify(logros, null, 1) + '\n');

  const i = process.argv.indexOf('--agregar');
  if (i > -1) {
    const [url, titulo, universidad] = process.argv.slice(i + 1);
    if (!universidad) { console.log('Uso: --agregar URL "Título" "Universidad"'); process.exit(1); }
    agrega(universidad, { url, titulo }, 'a mano'); guardar(); console.log(nuevos.length ? 'Agregado.' : 'Ya estaba.'); return;
  }

  const fuentes = leer('fuentes-noticias.json', []);
  for (const f of fuentes) {
    try {
      const r = await fetch(f.url, { signal: AbortSignal.timeout(25000), headers: { 'user-agent': 'EventosRIUBot/1.0 (+https://yohual.com)' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      extraerNoticias(await r.text(), r.url || f.url).forEach(e => agrega(f.universidad, e, 'sitio oficial'));
    } catch (err) { fallas.push(`${f.universidad}: ${err.message} (${f.url})`); }
  }
  guardar();
  const texto = [`${nuevos.length} posible(s) logro(s) nuevo(s)`, ...nuevos.slice(0, 60).map(x => `• [${x.universidad}] ${x.titulo}\n  ${x.url}`), fallas.length ? '\nFuentes con problema:\n' + fallas.join('\n') : ''].join('\n');
  console.log(texto);
  const { RESEND_API_KEY: key, ALERT_TO: to } = process.env;
  if (nuevos.length && key && to) {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'Eventos RIU <avisos@yohual.com>', to: [to], subject: `Logros RIU · ${nuevos.length} por revisar`, text: texto }) });
    if (!r.ok) { console.error('Resend falló:', r.status); process.exit(1); }
  }
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await main();
