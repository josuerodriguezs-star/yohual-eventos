// Recibe el formulario y lo manda por correo (Resend). No guarda nada.
const TIPOS = ['Compartir un evento', 'Difundir un reconocimiento o participación', 'Corregir un dato', 'Otro mensaje'];
const DOMINIOS = /@([\w-]+\.)*(anahuac\.mx|iest\.edu\.mx|ufv\.es|uft\.cl|finis\.cl|divinemercy\.edu|unier\.it|uer\.it|upra\.org)$/i;
const resp = (status, datos) => new Response(JSON.stringify(datos), { status, headers: { 'content-type': 'application/json' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/api/solicitud') return env.ASSETS.fetch(req);
    if (req.method !== 'POST' || req.headers.get('origin') !== url.origin) return resp(403, { error: 'Solicitud no permitida' });
    if (env.LIMITE && !(await env.LIMITE.limit({ key: req.headers.get('cf-connecting-ip') || '-' })).success)
      return resp(429, { error: 'Demasiados envíos seguidos' });
    let d;
    try { const t = await req.text(); if (t.length > 8000) throw 0; d = JSON.parse(t); } catch { return resp(400, { error: 'Datos no válidos' }); }
    const c = (k, n) => String(d?.[k] ?? '').trim().slice(0, n);
    if (c('sitio', 50)) return resp(200, { ok: true }); // trampa para robots
    const nombre = c('nombre', 80), correo = c('correo', 120), mensaje = c('mensaje', 3000), inst = c('institucion', 80).replace(/[\r\n]+/g, ' ');
    const tipo = TIPOS.includes(d?.tipo) ? d.tipo : 'Otro mensaje';
    if (!nombre || !mensaje || !inst || !d?.acepto || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return resp(400, { error: 'Faltan datos' });
    const texto = [`Tipo: ${tipo}`, `Nombre: ${nombre}`, `Correo (sin verificar): ${correo}`, `Universidad: ${inst}`, `LinkedIn: ${c('linkedin', 200) || '-'}`, `Liga: ${c('liga', 300) || '-'}`, '', mensaje].join('\n');
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: 'Agenda RIU <avisos@yohual.com>', to: [env.ALERT_TO], reply_to: correo,
        subject: `[Agenda RIU] ${tipo} · ${inst}${DOMINIOS.test(correo) ? ' · correo de la red' : ''}`, text: texto }),
    });
    if (!r.ok) { console.log('Resend', r.status); return resp(502, { error: 'No se pudo enviar' }); }
    return resp(200, { ok: true });
  },
};
