#!/usr/bin/env node
/*
 * Copia el SVG de cada diagrama (diagramas/<guía>.html) dentro de su guía (guias/<guía>.html),
 * entre los marcadores <!-- diagrama:svg --> y <!-- /diagrama:svg -->.
 * El SVG va incrustado (no como imagen) para que use la letra IBM Plex Sans de la página y funcione sin servidor.
 *
 * Uso (desde la carpeta manual/):   node _herramientas/insertar-diagramas.js
 */
"use strict";
const fs = require("fs");
const path = require("path");

const RAIZ = path.resolve(__dirname, "..");
const INICIO = "<!-- diagrama:svg -->";
const FIN = "<!-- /diagrama:svg -->";

function bloque(texto, archivo) {
  const i = texto.indexOf(INICIO);
  const j = texto.indexOf(FIN);
  if (i < 0 || j < i) throw new Error(`${archivo}: faltan los marcadores ${INICIO} … ${FIN}`);
  return { i, j };
}

let actualizadas = 0;
const problemas = [];
for (const f of fs.readdirSync(path.join(RAIZ, "diagramas")).filter((x) => x.endsWith(".html"))) {
  const id = f.replace(/\.html$/, "");
  const origen = fs.readFileSync(path.join(RAIZ, "diagramas", f), "utf8");
  const destinoRuta = path.join(RAIZ, "guias", f);
  if (!fs.existsSync(destinoRuta)) { problemas.push(`diagramas/${f}: no existe guias/${f}`); continue; }
  try {
    const o = bloque(origen, `diagramas/${f}`);
    const svg = origen.slice(o.i + INICIO.length, o.j).trim();
    let destino = fs.readFileSync(destinoRuta, "utf8");
    const d = bloque(destino, `guias/${f}`);
    const nuevo = destino.slice(0, d.i + INICIO.length) + "\n" + svg + "\n" + destino.slice(d.j);
    if (nuevo !== destino) { fs.writeFileSync(destinoRuta, nuevo); actualizadas++; console.log("  ~ guias/" + f); }
  } catch (e) { problemas.push(e.message); }
  void id;
}
console.log(`\nGuías actualizadas: ${actualizadas}`);
if (problemas.length) { console.log("\nRevisar:"); problemas.forEach((p) => console.log("  - " + p)); process.exitCode = 1; }
