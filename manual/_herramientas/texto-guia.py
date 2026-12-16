#!/usr/bin/env python3
"""Imprime el texto de una guía sin el SVG del diagrama ni las etiquetas, para revisarla de corrido.
Uso: python3 _herramientas/texto-guia.py tareas/<id>.html"""
import re, sys, html
s = open(sys.argv[1], encoding="utf8").read()
s = s[s.index("<main"):s.index("</main>")] if "<main" in s else s
s = re.sub(r"<!-- diagrama:svg -->.*?<!-- /diagrama:svg -->", "[DIAGRAMA]", s, flags=re.S)
s = re.sub(r'<img[^>]*src="([^"]+)"[^>]*alt="([^"]*)"[^>]*>', r"[IMG \1 · \2]", s)
s = re.sub(r"<(h2|h3)[^>]*>", "\n\n## ", s); s = re.sub(r"<li[^>]*>", "\n- ", s)
s = re.sub(r'<div class="problema[^>]*>', "\n\n▸ ", s); s = re.sub(r"<(p|figure|figcaption|div)[^>]*>", "\n", s)
s = re.sub(r"<[^>]+>", "", s); s = html.unescape(s)
s = re.sub(r"[ \t]+", " ", s); s = re.sub(r"\n\s*\n+", "\n", s)
print(s.strip())
