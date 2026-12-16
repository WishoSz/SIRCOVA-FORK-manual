# Manual de usuario de SIRCOVA

Sitio estático con las guías paso a paso de SIRCOVA para cada rol. Se abre con doble clic en `index.html` (no necesita servidor ni internet) y se publica tal cual en Vercel.

- **Plan, decisiones y reglas:** [PLAN.md](PLAN.md)
- **Avance guía por guía:** [AVANCE.md](AVANCE.md)
- **Errores del sistema encontrados al hacer el manual:** [DESCUBRIMIENTOS.md](DESCUBRIMIENTOS.md)
- **Pruebas de aceptación (lista para el asesor):** [PruebasAceptación.md](PruebasAceptación.md)
- **Pruebas del manual en el sistema:** [PruebasIntegracionManuales.md](PruebasIntegracionManuales.md)

## Cómo está hecho

| Pieza | Qué es |
|---|---|
| `assets/js/indice.js` | **Fuente única**: roles, menú de cada rol, guías (número, ruta, estado), módulos y glosario. |
| `assets/js/manual.js` | Motor: arma la cabecera, el menú lateral, el buscador, las páginas de rol y la ficha de cada guía a partir del índice. |
| `assets/css/manual.css` | Estilos con la paleta y la tipografía de SIRCOVA. |
| `guias/<id>.html` | Una página por guía. Aquí va el contenido escrito a mano. |
| `roles/<id>.html` | Páginas vacías: el motor las llena desde el índice. |
| `capturas/<modulo>/` | Imágenes del sistema, tomadas con `_herramientas/navegador.mjs`. |
| `_herramientas/` | Scripts de producción (no se publican). |

El motor y las herramientas vienen del manual de BeCoop, adaptados a SIRCOVA.

## Tareas comunes

```bash
# Desde manual/
node _herramientas/generar-esqueleto.js   # crea páginas que falten y revisa el índice (no sobrescribe)
node _herramientas/dibujar-diagramas.mjs [id ...]  # dibuja diagramas/<id>.html de las guías 2 a 18 (sin id, todos)
python _herramientas/revisar-guias.py [id ...]     # revisa enlaces, imágenes, marcas y referencias (sin id, las guías escritas)
node _herramientas/insertar-diagramas.js  # copia los diagramas de diagramas/ a sus guías
```

Una guía terminada y aprobada se marca con `estado: "lista"` en `indice.js`.

## Reglas

- Nombres de archivo en minúsculas y rutas siempre relativas (el manual debe funcionar en Vercel, abierto desde el disco y, más adelante, dentro del sistema en `/manual`).
- Nada de contraseñas, direcciones internas ni datos de contacto en el manual.
- En el fork solo se edita `manual/`.
