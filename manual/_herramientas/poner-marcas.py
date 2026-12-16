#!/usr/bin/env python3
"""Cambia la imagen y las posiciones de las marcas de una captura anotada en una guía.

Uso (desde Manual):
  _herramientas/poner-marcas.py tareas/guia.html capturas/x/vieja.jpg capturas/x/nueva.png "left:1%;top:2%" "left:3%;top:4%" ...
Las posiciones van en el orden de las marcas de esa captura. Sin posiciones, solo cambia la imagen.
"""
import re, sys

guia, vieja, nueva, *posiciones = sys.argv[1:]
s = open(guia, encoding="utf-8").read()
ref_vieja, ref_nueva = "../" + vieja, "../" + nueva
if s.count(ref_vieja) != 1:
    sys.exit(f"{guia}: «{ref_vieja}» aparece {s.count(ref_vieja)} veces (debe ser 1)")
i = s.index(ref_vieja)
fin = s.index("</figure>", i)
bloque = s[i:fin].replace(ref_vieja, ref_nueva)
marcas = re.findall(r'<span class="marca" style="[^"]*">', bloque)
if posiciones:
    if len(marcas) != len(posiciones):
        sys.exit(f"{guia}: la captura tiene {len(marcas)} marcas y se dieron {len(posiciones)} posiciones")
    for vieja_marca, pos in zip(marcas, posiciones):
        bloque = bloque.replace(vieja_marca, f'<span class="marca" style="{pos}">', 1)
open(guia, "w", encoding="utf-8").write(s[:i] + bloque + s[fin:])
print(f"{guia}: {nueva} · {len(posiciones)} marcas")
