#!/usr/bin/env node
/*
 * Crea las páginas que faltan a partir del índice (assets/js/indice.js) y revisa que el índice
 * sea coherente. NUNCA sobrescribe una página que ya existe: las guías escritas a mano quedan intactas.
 *
 * Uso (desde la carpeta manual/):   node _herramientas/generar-esqueleto.js
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RAIZ = path.resolve(__dirname, "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(RAIZ, "assets/js/indice.js"), "utf8"), ctx);
const M = ctx.window.MANUAL;

const problemas = [];
const ids = new Set(Object.keys(M.tareas));
const modulos = new Set(M.modulos.map((m) => m.id));
const usadas = new Set(M.primerosPasos);

M.primerosPasos.forEach((t) => ids.has(t) || problemas.push(`primerosPasos: la guía "${t}" no existe`));
M.roles.forEach((r) =>
  r.grupos.forEach((g) =>
    g.tareas.forEach((t) => {
      usadas.add(t);
      if (!ids.has(t)) problemas.push(`Rol ${r.id}: la guía "${t}" no existe`);
    }),
  ),
);
// La ruta que ve cada rol debe empezar por una opción de su menú (los roles sin menú confirmado no se revisan).
const segmentos = (txt) => txt.split("›").map((x) => x.trim());
M.roles.forEach((r) => {
  if (!r.menu || !r.menu.length) return;
  r.grupos.forEach((g) =>
    g.tareas.forEach((tid) => {
      const t = M.tareas[tid];
      if (!t || t.modulo === "primeros-pasos") return;
      const ruta = (t.rutas && t.rutas[r.id]) || t.ruta;
      if (!ruta) return;
      const rs = segmentos(ruta);
      const ok = r.menu.some((m) => segmentos(m).every((seg, i) => rs[i] === seg));
      if (!ok) problemas.push(`Rol ${r.id}: la guía "${tid}" apunta a "${ruta}", que no está en su menú (agregar rutas["${r.id}"])`);
    }),
  );
});

for (const [id, t] of Object.entries(M.tareas)) {
  if (!["pendiente", "revision", "lista"].includes(t.estado)) problemas.push(`Guía "${id}": estado "${t.estado}" desconocido (pendiente, revision o lista)`);
  if (t.rutas) Object.keys(t.rutas).forEach((rid) => M.roles.some((r) => r.id === rid) || problemas.push(`Guía "${id}": rutas nombra el rol "${rid}", que no existe`));
  if (!/^[a-z0-9-]+$/.test(id)) problemas.push(`Guía "${id}": el id solo puede llevar minúsculas, números y guiones`);
  if (!modulos.has(t.modulo)) problemas.push(`Guía "${id}": módulo "${t.modulo}" desconocido`);
  if (!usadas.has(id)) problemas.push(`Guía "${id}": ningún rol la incluye`);
  if (t.rutaSistema && !t.rutaSistema.startsWith("/")) problemas.push(`Guía "${id}": rutaSistema debe empezar con /`);
  for (const campo of ["relacionadas", "contraparte", "contraparteOrden"]) {
    (t[campo] || []).forEach((x) => ids.has(x) || problemas.push(`Guía "${id}": ${campo} apunta a "${x}", que no existe`));
  }
}

function esqueleto({ raiz, tipo, id, titulo, cuerpo }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo} · Manual de SIRCOVA</title>
<link rel="icon" href="${raiz}assets/img/sircova.svg" type="image/svg+xml">
<link rel="stylesheet" href="${raiz}assets/css/manual.css">
</head>
<body data-raiz="${raiz}" data-tipo="${tipo}" data-id="${id}">
<main>
${cuerpo}
</main>
<script src="${raiz}assets/js/indice.js"></script>
<script src="${raiz}assets/js/manual.js"></script>
</body>
</html>
`;
}

let creadas = 0;
function crear(rel, contenido) {
  const destino = path.join(RAIZ, rel);
  if (fs.existsSync(destino)) return;
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, contenido);
  creadas++;
  console.log("  + " + rel);
}

M.roles.forEach((r) =>
  crear(`roles/${r.id}.html`, esqueleto({ raiz: "../", tipo: "rol", id: r.id, titulo: r.nombre, cuerpo: "" })),
);
for (const [id, t] of Object.entries(M.tareas)) {
  crear(
    `guias/${id}.html`,
    esqueleto({
      raiz: "../",
      tipo: "tarea",
      id,
      titulo: t.titulo,
      cuerpo: `<!-- Guía en preparación. Al escribirla, cambiar "estado" a "lista" en assets/js/indice.js.
Estructura fija (PLAN.md, sección 4): diagrama · Antes de empezar · Paso a paso · Si algo sale mal -->`,
    }),
  );
}

// Páginas que el índice ya no nombra (renombradas o retiradas): se informan, no se borran.
for (const dir of ["guias", "roles"]) {
  const conocidos = dir === "guias" ? ids : new Set(M.roles.map((r) => r.id));
  fs.readdirSync(path.join(RAIZ, dir))
    .filter((f) => f.endsWith(".html") && !conocidos.has(f.replace(/\.html$/, "")))
    .forEach((f) => problemas.push(`${dir}/${f} existe pero el índice no la nombra`));
}

// Numeración: cada guía lleva un `numero` entero, único y fijo. No se renumera: una guía nueva toma el siguiente libre.
const numeros = new Map();
for (const [id, t] of Object.entries(M.tareas)) {
  if (!Number.isInteger(t.numero) || t.numero < 1) problemas.push(`la guía ${id} no tiene numero (entero desde 1)`);
  else if (numeros.has(t.numero)) problemas.push(`las guías ${numeros.get(t.numero)} y ${id} tienen el mismo numero ${t.numero}`);
  else numeros.set(t.numero, id);
}
const siguienteNumero = Math.max(0, ...numeros.keys()) + 1;

const total = Object.keys(M.tareas).length;
const listas = Object.values(M.tareas).filter((t) => t.estado === "lista").length;
const enRevision = Object.values(M.tareas).filter((t) => t.estado === "revision").length;
console.log(`\nPáginas nuevas: ${creadas} · Guías: ${total} (${listas} listas, ${enRevision} en revisión, ${total - listas - enRevision} en preparación) · Roles: ${M.roles.length}`);
console.log(`Siguiente número de guía libre: ${siguienteNumero}`);
if (problemas.length) {
  console.log("\nRevisar:");
  problemas.forEach((p) => console.log("  - " + p));
  process.exitCode = 1;
} else {
  console.log("Índice coherente.");
}
