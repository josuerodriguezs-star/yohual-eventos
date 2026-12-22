// Busca eventos nuevos en las agendas de cada campus (fuentes.json).
// No publica nada: deja candidatos en candidatos.json y te avisa por correo.
import fs from 'node:fs';
const CLAVE = /(evento|event[oi]?s?\/|agenda\/|congreso|congress|convegno|simposi|symposi|jornada|seminari|foro|conference|coloquio)/i;
const SOBRA = /(-pagina-|eventos-admisiones|\/agenda\/hoy|\/(categoria|category|tag|page|mes|month|lista|list)\/|\/(eventos|events|eventi|agenda)\/?$|\.(jpe?g|png|webp|svg|css|js)(\?|$)|^mailto:|facebook|instagram|twitter|linkedin)/i;
const limpia = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

export function extraerEventos(html, base) {
  const out = new Map();
  for (const m of html.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u; try { u = new URL(m[1].replace(/&amp;/g, '&'), base); } catch { continue; }
    if (!/^https?:$/.test(u.protocol) || u.href === base) continue;
    const titulo = limpia(m[2]).slice(0, 160);
    if (SOBRA.test(u.href) || !CLAVE.test(u.pathname + ' ' + titulo)) continue;
    if (!out.has(u.href) || titulo.length > out.get(u.href).length) out.set(u.href, titulo);
  }
  return [...out].map(([url, titulo]) => ({ url, titulo: titulo || url }));
}

async function main() {
  const leer = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : d;
  const fuentes = leer('fuentes.json', []), cand = leer('candidatos.json', []), data = leer('eventos.json', { awards: [] });
  const vistos = new Set([...cand.map(c => c.url), ...data.awards.map(a => a.url), ...fuentes.map(f => f.url)]);
  const hoy = new Date().toISOString().slice(0, 10), nuevos = [], fallas = [];
  const agrega = (campus, e) => { if (vistos.has(e.url)) return; vistos.add(e.url); const c = { campus, ...e, visto: hoy }; cand.push(c); nuevos.push(c); };

  for (const f of fuentes) {
    try {
      const r = await fetch(f.url, { signal: AbortSignal.timeout(25000), headers: { 'user-agent': 'EventosRIUBot/1.0 (+https://yohual.com)' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const lista = extraerEventos(await r.text(), r.url || f.url);
      if (!lista.length) fallas.push(`${f.campus}: la página cargó sin ligas de eventos (${f.url})`);
      lista.forEach(e => agrega(f.campus, e));
    } catch (err) { fallas.push(`${f.campus}: ${err.message} (${f.url})`); }
  }

  fs.writeFileSync('candidatos.json', JSON.stringify(cand, null, 1) + '\n');
  const texto = [`${nuevos.length} candidato(s) nuevo(s)`, ...nuevos.slice(0, 60).map(c => `• [${c.campus}] ${c.titulo}\n  ${c.url}`), fallas.length ? '\nFuentes con problema:\n' + fallas.join('\n') : ''].join('\n');
  console.log(texto);
  const { RESEND_API_KEY: key, ALERT_TO: to } = process.env;
  if (nuevos.length && key && to) {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'Eventos RIU <avisos@yohual.com>', to: [to], subject: `Eventos RIU · ${nuevos.length} por revisar`, text: texto }) });
    if (!r.ok) { console.error('Resend falló:', r.status); process.exit(1); }
  }
}
if (import.meta.url === `file://${process.argv[1]}`) await main();
