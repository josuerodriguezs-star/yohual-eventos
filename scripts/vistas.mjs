// Anota en vistas.json qué páginas de inscripción permiten mostrarse dentro de la nuestra.
import fs from 'node:fs';
const { awards } = JSON.parse(fs.readFileSync('eventos.json', 'utf8'));
const previas = fs.existsSync('vistas.json') ? JSON.parse(fs.readFileSync('vistas.json', 'utf8')) : {};
export function permite(h) {
  const csp = h.get('content-security-policy') || '';
  const reglas = [...csp.matchAll(/frame-ancestors([^;,]*)/gi)].map(m => m[1].trim().split(/\s+/));
  if (reglas.length) return reglas.every(r => r.includes('*') || r.includes('https:'));
  return !h.get('x-frame-options');
}
const salida = {};
const capturas = fs.existsSync('capturas.json') ? JSON.parse(fs.readFileSync('capturas.json', 'utf8')) : {};
const ligas = [...awards.map(a => a.url), ...Object.values(capturas).map(c => c.registro)];
for (const url of new Set(ligas.filter(u => u?.startsWith('https:')))) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'EventosRIUBot/1.0 (+https://yohual.com)' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    salida[url] = permite(r.headers);
    await r.body?.cancel();
  } catch (e) {
    console.log(`${url}: ${e.message}`);
    if (url in previas) salida[url] = previas[url];
  }
}
fs.writeFileSync('vistas.json', JSON.stringify(salida, null, 1) + '\n');
const si = Object.values(salida).filter(Boolean).length;
console.log(`vista previa: ${si} de ${Object.keys(salida).length} páginas la permiten`);
