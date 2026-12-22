// Formulario de la comunidad y botones para compartir en LinkedIn. Nada se publica solo.
(() => {
  const INSTITUCIONES = ['Universidad Anáhuac México', 'Anáhuac Cancún', 'Anáhuac Mayab', 'Anáhuac Veracruz', 'Anáhuac Oaxaca', 'Anáhuac Puebla', 'Anáhuac Querétaro', 'IEST Anáhuac', 'Anáhuac Online', 'Universidad Francisco de Vitoria', 'Universidad Finis Terrae', 'Divine Mercy University', 'Università Europea di Roma', 'Ateneo Pontificio Regina Apostolorum', 'Instituto Juan Pablo II', 'Otra'];
  const TIPOS = ['Compartir un evento', 'Difundir un reconocimiento o participación', 'Corregir un dato', 'Otro mensaje'];
  const opciones = l => l.map(x => `<option>${x}</option>`).join('');
  const linkedin = u => 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u);

  const d = document.createElement('dialog');
  d.className = 'buzon';
  d.innerHTML = `<form>
    <h2>Súmate a la comunidad</h2>
    <p>Comparte un evento, un reconocimiento o una participación. Lo reviso y preparo el diseño antes de publicar.</p>
    <label>Nombre<input name="nombre" required maxlength="80" autocomplete="name"></label>
    <label>Correo (de preferencia institucional)<input name="correo" type="email" required maxlength="120" autocomplete="email"></label>
    <label>Universidad o campus<select name="institucion" required><option value="">Elige…</option>${opciones(INSTITUCIONES)}</select></label>
    <label>Tu perfil de LinkedIn (opcional)<input name="linkedin" type="url" maxlength="200" placeholder="https://www.linkedin.com/in/…"></label>
    <label>Qué quieres enviar<select name="tipo">${opciones(TIPOS)}</select></label>
    <label>Mensaje<textarea name="mensaje" rows="4" required maxlength="3000"></textarea></label>
    <label>Liga del evento o publicación (opcional)<input name="liga" type="url" maxlength="300"></label>
    <label class="trampa" aria-hidden="true">No llenar<input name="sitio" tabindex="-1" autocomplete="off"></label>
    <label class="acepto"><input type="checkbox" name="acepto" required>Acepto que Salvador Rodríguez use estos datos solo para contactarme y preparar la publicación. Si menciono a otras personas, cuento con su permiso.</label>
    <p role="status" class="estado"></p>
    <div class="botones"><button type="button" class="cerrar">Cerrar</button><button type="submit">Enviar</button></div>
  </form>`;
  document.body.append(d);
  const form = d.querySelector('form'), estado = d.querySelector('.estado'), enviar = d.querySelector('[type=submit]');
  d.querySelector('.cerrar').onclick = () => d.close();
  form.onsubmit = async e => {
    e.preventDefault();
    enviar.disabled = true;
    estado.textContent = 'Enviando…';
    try {
      const r = await fetch('/api/solicitud', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'No se pudo enviar');
      form.reset();
      estado.textContent = '¡Gracias! Recibí tu mensaje.';
    } catch (err) {
      estado.textContent = err.message + '. Intenta de nuevo en un momento.';
    }
    enviar.disabled = false;
  };
  document.querySelectorAll('[data-buzon]').forEach(b => b.onclick = () => { estado.textContent = ''; d.showModal(); });
  document.querySelectorAll('[data-compartir]').forEach(a => a.href = linkedin('https://eventos.yohual.com'));

  // En cada ficha abierta: compartir ese evento.
  const revisa = () => document.querySelectorAll('.aw-body').forEach(body => {
    const acciones = body.querySelector('.aw-actions'), pagina = body.querySelector('.principal');
    if (!acciones || !pagina || acciones.querySelector('.compartir')) return;
    acciones.prepend(Object.assign(document.createElement('a'), { className: 'sec compartir', textContent: 'Compartir en LinkedIn ↗', href: linkedin(pagina.href), target: '_blank', rel: 'noopener noreferrer' }));
  });
  new MutationObserver(revisa).observe(document.body, { childList: true, subtree: true });
  revisa();
})();
