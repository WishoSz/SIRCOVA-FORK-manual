# Revisión automática de las guías escritas. Desde la carpeta manual/:
#   python _herramientas/revisar-guias.py [id ...]
# Sin ids revisa todas las guías cuyo estado en assets/js/indice.js no es «pendiente».
#
# Revisa en cada guía:
#   - que existan los archivos de cada enlace e imagen (y que no haya enlaces externos);
#   - que las marcas numeradas de cada captura coincidan con su leyenda, vayan en orden y la imagen tenga alt;
#   - que los enlaces «guía N» lleven el número que tiene esa guía en el índice;
#   - que «paso N» no pase del número de pasos de la guía;
#   - que no aparezcan cuentas del equipo, direcciones internas ni restos del esqueleto;
#   - que el diagrama esté insertado, que el HTML cierre bien y que no haya palabras repetidas.
# Imprime los problemas de cada guía y el total. Sale con código 1 si encontró alguno.
import html.parser
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROHIBIDOS = ["luis.admin", "andrea.admin", "kenneth", "Kenneth Ram", "luis.revisor", "JuanEjemplo", "prueba-",
              "vitest-", "@", "aiven", "atlas", "localhost", "127.0.0.1", "MANUAL_CLAVE"]
RESTOS = ["todavía no está escrita", "pendiente de escribir", "TODO", "XXX", "Lorem"]
VACIAS = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


def leer_indice():
    """Número y estado de cada guía, tomados de indice.js."""
    texto = open(os.path.join(RAIZ, "assets", "js", "indice.js"), encoding="utf-8").read()
    guias = {}
    for m in re.finditer(r'"([a-z0-9-]+)":\s*\{\s*numero:\s*(\d+),\s*titulo:\s*"[^"]*",\s*estado:\s*"(\w+)"', texto):
        guias[m.group(1)] = {"numero": int(m.group(2)), "estado": m.group(3)}
    return guias


class Balance(html.parser.HTMLParser):
    """Comprueba que cada etiqueta se cierre. <p> y <li> pueden cerrarse solas."""

    def __init__(self):
        super().__init__()
        self.pila = []
        self.errores = []

    def handle_starttag(self, tag, attrs):
        if tag not in VACIAS:
            self.pila.append((tag, self.getpos()[0]))

    def handle_endtag(self, tag):
        if tag in VACIAS:
            return
        for i in range(len(self.pila) - 1, -1, -1):
            if self.pila[i][0] == tag:
                abiertos = [t for t, _ in self.pila[i + 1:]]
                if any(t not in ("p", "li") for t in abiertos):
                    self.errores.append(f"</{tag}> en la línea {self.getpos()[0]} cierra con {abiertos} abiertos")
                del self.pila[i:]
                return
        self.errores.append(f"</{tag}> en la línea {self.getpos()[0]} sin apertura")


def revisar(id_guia, indice):
    txt = open(os.path.join(RAIZ, "guias", id_guia + ".html"), encoding="utf-8").read()
    sin_comentarios = re.sub(r"<!--.*?-->", "", txt, flags=re.S)
    visible = re.sub(r"<svg.*?</svg>", "", sin_comentarios, flags=re.S)
    problemas = []

    # Enlaces e imágenes
    for m in re.finditer(r'(?:href|src)="([^"#]+)(#[^"]*)?"', txt):
        destino = m.group(1)
        if destino.startswith(("http:", "https:", "mailto:")):
            problemas.append(f"enlace externo: {destino}")
        elif not os.path.exists(os.path.normpath(os.path.join(RAIZ, "guias", destino))):
            problemas.append(f"no existe: {destino}")

    # Marcas contra leyendas
    figuras = re.findall(r'<figure class="captura".*?</figure>(?:\s*<ol class="leyenda-marcas">.*?</ol>)?', txt, re.S)
    for f in figuras:
        img = os.path.basename(re.search(r'src="([^"]+)"', f).group(1))
        marcas = re.findall(r'<span class="marca"[^>]*>(\d+)</span>', f)
        leyenda = re.findall(r'<span class="n">(\d+)</span>', f)
        if marcas != leyenda:
            problemas.append(f"{img}: marcas {marcas} y leyenda {leyenda}")
        if marcas and marcas != [str(i + 1) for i in range(len(marcas))]:
            problemas.append(f"{img}: marcas fuera de orden {marcas}")
        if 'alt=""' in f or "alt=" not in f:
            problemas.append(f"{img}: sin alt")

    # «guía N»: el número del enlace debe ser el del índice
    for m in re.finditer(r'<a href="(?:\.\./guias/)?([a-z0-9-]+)\.html(?:#[^"]*)?">(\d+)</a>', sin_comentarios):
        destino = indice.get(m.group(1))
        if destino is None:
            problemas.append(f"enlace a una guía que no está en el índice: {m.group(1)}")
        elif destino["numero"] != int(m.group(2)):
            problemas.append(f"{m.group(1)} es la guía {destino['numero']} y el texto dice {m.group(2)}")

    # «paso N»: no más que los pasos de la guía (cuenta los <li> de primer nivel de ol.pasos)
    partes = sin_comentarios.split('<ol class="pasos">')
    n_pasos = len(re.findall(r"^  <li>", partes[1].split("<h2")[0], re.M)) if len(partes) > 1 else 0
    for m in re.finditer(r"\(?pasos? (\d+)(?: (?:y|a) (\d+))?", sin_comentarios):
        for x in filter(None, (m.group(1), m.group(2))):
            if int(x) > n_pasos:
                problemas.append(f"menciona el paso {x} y la guía tiene {n_pasos}")

    # Texto que no debe aparecer
    cuerpo = re.sub(r'(href|src)="[^"]*"', "", visible).lower()
    problemas += [f"contiene «{p}»" for p in PROHIBIDOS if p.lower() in cuerpo]
    problemas += [f"resto del esqueleto: «{r}»" for r in RESTOS if r in visible]

    # Diagrama
    if "<!-- diagrama:svg -->" not in txt:
        problemas.append("sin marcador de diagrama")
    elif "<svg" not in txt.split("<!-- diagrama:svg -->")[1].split("<!-- /diagrama:svg -->")[0]:
        problemas.append("diagrama sin insertar")

    # HTML bien cerrado
    b = Balance()
    b.feed(txt)
    problemas += b.errores
    if [t for t, _ in b.pila if t not in ("p", "li")]:
        problemas.append(f"sin cerrar: {b.pila}")

    # Palabras repetidas («de de» se permite por nombres como «San Pedro de de…»)
    for m in re.finditer(r"\b(\w+) \1\b", re.sub(r"<[^>]+>", " ", visible)):
        if m.group(1).lower() != "de":
            problemas.append(f"palabra repetida: «{m.group(0)}»")

    print(f"{id_guia}: {len(figuras)} figuras, {n_pasos} pasos, {len(problemas)} problemas")
    for p in problemas:
        print("   -", p)
    return len(problemas)


def main():
    indice = leer_indice()
    ids = sys.argv[1:] or [g for g, d in sorted(indice.items(), key=lambda x: x[1]["numero"]) if d["estado"] != "pendiente"]
    total = sum(revisar(g, indice) for g in ids)
    print(f"TOTAL {total} problemas en {len(ids)} guías")
    sys.exit(1 if total else 0)


if __name__ == "__main__":
    main()
