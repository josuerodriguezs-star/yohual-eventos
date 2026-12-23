// Cinta inferior común de los sitios de Yohual. Se edita aquí y cambia en todos.
(() => {
  const nota = document.currentScript?.dataset.nota || '';
  const pon = () => {
    let pie = document.querySelector('footer');
    if (!pie) { pie = document.createElement('footer'); document.body.append(pie); }
    if (pie.dataset.cinta) return;
    pie.dataset.cinta = '1';
    if (pie.parentElement !== document.body) document.body.append(pie);
    pie.id ||= 'contacto';
    const aviso = nota || pie.querySelector('small')?.textContent.replace(/\s*·\s*yohual\.com\s*$/, '') || '';
    pie.replaceChildren();
    pie.style.cssText = 'display:block;max-width:none;margin:48px 0 0;padding:0;border:0;background:none;text-align:left';
    const caja = document.createElement('div');
    pie.append(caja);
    const raiz = caja.attachShadow({ mode: 'open' });
    const url = encodeURIComponent(location.origin + location.pathname);
    const fuera = 'target="_blank" rel="noopener noreferrer"';
    const titulo = { 'eventos.yohual.com': 'Agenda en red de la comunidad', 'calendario.yohual.com': 'Calendario de premiaciones EdTech' }[location.hostname] || 'Herramientas de Yohual';
    raiz.innerHTML = `<style>
      .cinta{padding:28px 5vw 18px;background:var(--yh-surface,#fff);border-top:1px solid var(--yh-line,#e4ded3);color:var(--yh-soft,#4f4a43);font:16px/1.5 var(--yh-sans,Inter,system-ui,sans-serif);text-align:left}
      .franja,.casa,small{max-width:1400px;margin-left:auto;margin-right:auto}
      .franja{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px}
      h2{margin:0;font:400 22px/1.3 var(--yh-serif,'Source Serif 4',Georgia,serif);letter-spacing:-.015em;color:var(--yh-text,#181614)}
      p{margin:4px 0 0;font-size:14px}
      nav{display:flex;flex-wrap:wrap;gap:10px}
      a,button{border:1px solid var(--yh-accent,#b4501c);border-radius:999px;padding:10px 18px;font:600 14px var(--yh-sans,Inter,system-ui,sans-serif);color:var(--yh-accent,#b4501c);background:transparent;text-decoration:none;cursor:pointer}
      .lleno{background:var(--yh-accent,#b4501c);color:var(--yh-on-accent,#fff)}
      .casa{margin-top:22px;padding-top:18px;border-top:1px solid var(--yh-line,#e4ded3);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
      .casa p{margin:0}
      small{display:block;margin-top:18px;font-size:12px;color:var(--yh-faint,#736d64)}
      small a{border:0;padding:0;font:inherit;text-decoration:underline}
    </style>
    <div class="cinta">
      <div class="franja">
        <div><h2></h2><p>Desarrollada por Salvador Rodríguez.</p></div>
        <nav aria-label="Participa"><button type="button" class="lleno">Escribir un mensaje</button><a href="https://www.linkedin.com/sharing/share-offsite/?url=${url}" ${fuera}>Compartir en LinkedIn</a></nav>
        <nav aria-label="Apoya"><a href="https://www.paypal.com/donate/?hosted_button_id=CPZSRLQYEAAXW" ${fuera}>Apoya al desarrollador</a><a href="https://github.com/sponsors/josuerodriguezs-star" ${fuera}>GitHub Sponsors</a></nav>
      </div>
      <div class="casa"><p>En yohual.com se guardan esta y otras herramientas.</p><a href="https://yohual.com" ${fuera}>Ir a yohual.com ↗</a></div>
      <small><span></span> · <a href="https://yohual.com" ${fuera}>yohual.com</a></small>
    </div>`;
    raiz.querySelector('h2').textContent = titulo;
    raiz.querySelector('small span').textContent = aviso;
    const buzon = () => document.querySelector('dialog.buzon');
    raiz.querySelector('button').onclick = () => buzon() ? buzon().showModal() : location.assign('https://eventos.yohual.com/?escribir#contacto');
    if (location.hostname === 'eventos.yohual.com' && new URLSearchParams(location.search).has('escribir')) buzon()?.showModal();
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', pon) : pon();
})();
