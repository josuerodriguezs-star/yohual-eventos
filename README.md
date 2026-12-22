# Eventos RIU · calendario no oficial
Mismo esquema que yohual-calendario. Lista inicial, no exhaustiva.

- `eventos.json`: lo que se publica (lo editas tú).
- `fuentes.json`: agendas por campus. Varias URLs son supuestas; el correo diario avisa cuáles fallan.
- `candidatos.json`: hallazgos automáticos; revisa y pasa a `eventos.json` los que sirvan.

Secretos en GitHub Actions: `RESEND_API_KEY`, `ALERT_TO` y, opcional, `ALERTAS_RSS` (URLs de feeds de Google Alerts).
`scripts/buscar.mjs` lee esos feeds cada día y solo manda correo.
Las páginas que cargan sus eventos con JavaScript no las detecta `descubrir.mjs`.

    node scripts/descubrir.mjs
    node scripts/vigilancia.mjs --no-fetch --dry
    python3 -m http.server 8000

## Premios y certámenes
`scripts/noticias.mjs` revisa `fuentes-noticias.json` y deja hallazgos en `logros.json` para revisar. No consulta LinkedIn. El repo es público: `logros.json` se ve.
