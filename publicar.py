#!/usr/bin/env python3
"""Agrega una publicación aprobada a publicados.json (y copia tu diseño)."""
import datetime, json, pathlib, re, shutil
def pide(txt, obligatorio=True):
    while True:
        v = input(txt + ': ').strip().strip("'\"")
        if v or not obligatorio: return v
p = pathlib.Path('publicados.json')
lista = json.loads(p.read_text(encoding='utf-8')) if p.exists() else []
titulo, uni = pide('Título'), pide('Universidad o campus')
texto, liga = pide('Texto breve'), pide('Liga de la fuente (https)')
img = pide('Ruta de tu diseño (Enter si no hay)', False)
fecha = datetime.date.today().isoformat()
if img:
    origen = pathlib.Path(img).expanduser()
    assert origen.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp') and origen.is_file(), 'No encontré la imagen'
    nombre = re.sub(r'[^a-z0-9]+', '-', titulo.lower()).strip('-')[:50] or 'diseno'
    pathlib.Path('disenos').mkdir(exist_ok=True)
    img = f'disenos/{fecha}-{nombre}{origen.suffix.lower()}'
    shutil.copy(origen, img)
lista.append(dict(titulo=titulo, universidad=uni, fecha=fecha, texto=texto, liga=liga, imagen=img))
p.write_text(json.dumps(lista, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('Agregado. Falta: git add publicados.json disenos && git commit -m "Publicación" && git push')
