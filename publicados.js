// Muestra los reconocimientos y participaciones aprobados (publicados.json).
(async () => {
  const lista = await fetch('publicados.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).catch(() => []);
  const capturas = await fetch('capturas.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  const pie = document.querySelector('footer');
  if (!lista.length || !pie) return;
  const nodo = (tag, props = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), props); n.append(...hijos); return n; };
  const tarjetas = [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha)).map(p => nodo('article', {},
    ...(p.imagen ? [nodo('img', { src: p.imagen, alt: p.titulo, loading: 'lazy' })]
      : capturas[p.liga] && /^https:/.test(p.liga) ? [nodo('a', { href: p.liga, target: '_blank', rel: 'noopener noreferrer' },
        nodo('img', { src: capturas[p.liga].img, alt: 'Vista previa: ' + p.titulo, loading: 'lazy' }))] : []),
    nodo('div', {}, nodo('small', { textContent: `${p.universidad} · ${p.fecha}` }), nodo('h3', { textContent: p.titulo }), nodo('p', { textContent: p.texto }),
      ...(/^https:/.test(p.liga) ? [nodo('a', { href: p.liga, textContent: 'Leer la fuente ↗', target: '_blank', rel: 'noopener noreferrer' })] : []))));
  (document.querySelector('#agenda') || pie).before(nodo('section', { className: 'logros', id: 'reconocimientos' }, nodo('h2', { textContent: 'Reconocimientos y participaciones' }), nodo('p', { className: 'intro' }, 'Aquí se reúnen los logros y participaciones de personas de la red. Este espacio es para ti. Si quieres que aparezca tu logro o tu evento, escribe al desarrollador. Cada solicitud se revisa antes de publicarse. ',
    nodo('a', { href: '#contacto', textContent: 'Escribir al desarrollador ↓' })), nodo('div', { className: 'rejilla' }, ...tarjetas)));
})();
