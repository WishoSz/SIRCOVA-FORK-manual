// Genera manual/diagramas/<id>.html (guías 2 a 18) con el mismo estilo del diagrama de la guía 1.
// Uso, desde manual/:  node _herramientas/dibujar-diagramas.mjs [id ...]
//   Sin ids, rehace todos. Después: node _herramientas/insertar-diagramas.js
// El diagrama de la guía 1 (iniciar-sesion) se dibujó a mano y no está aquí.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOLO = process.argv.slice(2);
const C = {
  texto: "#1f3247", suave: "#5f6e7d", trazo: "#2c4660", acento: "#2f6fa6", fondo: "#f5f8fb",
  borde: "rgba(44,70,96,0.35)", foco: "rgba(90,160,208,0.12)", linea: "rgba(44,70,96,0.12)",
};
const MONO = "'IBM Plex Mono', ui-monospace, monospace";
const avisos = [];

// Líneas: texto normal = negrita 14; con prefijo "~" = pequeña gris 12.
function textos(cx, cy, lineas, colorFuerte = C.texto, colorSuave = C.suave, anchoMax = 999, id = "") {
  const items = lineas.map((l) => (l.startsWith("~") ? { t: l.slice(1), p: true } : { t: l, p: false }));
  let gaps = 0;
  for (let i = 1; i < items.length; i++) gaps += items[i].p ? (items[i - 1].p ? 16 : 18) : 17;
  let y = cy + 5 - gaps / 2;
  const out = [];
  items.forEach((it, i) => {
    if (i > 0) y += it.p ? (items[i - 1].p ? 16 : 18) : 17;
    const ancho = it.t.length * (it.p ? 5.9 : 7.3);
    if (ancho > anchoMax - 10) avisos.push(`${id}: «${it.t}» (${Math.round(ancho)} px) no cabe en ${anchoMax}`);
    out.push(
      it.p
        ? `<text x="${cx}" y="${Math.round(y)}" fill="${colorSuave}" font-size="12" text-anchor="middle">${esc(it.t)}</text>`
        : `<text x="${cx}" y="${Math.round(y)}" fill="${colorFuerte}" font-size="14" font-weight="600" text-anchor="middle">${esc(it.t)}</text>`,
    );
  });
  return out.join("\n  ");
}
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function nodo(n, id) {
  const { tipo, x, y, w, h = 64, l } = n;
  const cx = x + w / 2, cy = y + h / 2;
  if (tipo === "pregunta") {
    const { cx: px, cy: py, rx = 64, ry = 48 } = n;
    return `<polygon points="${px},${py - ry} ${px + rx},${py} ${px},${py + ry} ${px - rx},${py}" fill="#ffffff" stroke="${C.trazo}" stroke-width="1"/>
  ${textos(px, py, l, C.texto, C.suave, rx * 1.35, id)}`;
  }
  if (tipo === "estado") {
    const { relleno, letra, borde = "none" } = n;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${relleno}" stroke="${borde}" stroke-width="1"/>
  ${textos(cx, cy, l, letra, letra, w, id)}`;
  }
  const estilos = {
    inicio: `rx="20" fill="${C.fondo}" stroke="${C.borde}" stroke-width="1"`,
    alterno: `rx="20" fill="${C.fondo}" stroke="${C.borde}" stroke-width="1"`,
    paso: `rx="6" fill="#ffffff" stroke="${C.trazo}" stroke-width="1"`,
    fin: `rx="20" fill="${C.foco}" stroke="${C.acento}" stroke-width="1.4"`,
  };
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${estilos[tipo]}/>
  ${textos(cx, cy, l, C.texto, C.suave, w, id)}`;
}

// Polilínea con esquinas redondeadas (radio 8).
function camino(pts) {
  const r = 8;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1];
    const d1 = Math.hypot(bx - ax, by - ay), d2 = Math.hypot(cx - bx, cy - by);
    const p1 = [bx - ((bx - ax) / d1) * r, by - ((by - ay) / d1) * r];
    const p2 = [bx + ((cx - bx) / d2) * r, by + ((cy - by) / d2) * r];
    d += ` L${p1[0]} ${p1[1]} Q${bx} ${by} ${p2[0]} ${p2[1]}`;
  }
  const u = pts[pts.length - 1];
  return d + ` L${u[0]} ${u[1]}`;
}

function flecha(f, id) {
  const estilo = f.estilo ?? "normal";
  const color = estilo === "acento" ? C.acento : C.suave;
  const ancho = estilo === "acento" ? 1.8 : 1.4;
  const punteo = estilo === "regreso" ? ` stroke-dasharray="5,4"` : "";
  const marca = estilo === "acento" ? `${id}-flecha-acento` : `${id}-flecha`;
  return `<path d="${camino(f.p)}" fill="none" stroke="${color}" stroke-width="${ancho}"${punteo} marker-end="url(#${marca})"/>`;
}

function etiqueta(e) {
  const ancho = e.t.length * 7.4 + 10;
  const color = e.acento ? C.acento : C.suave;
  return `<rect x="${e.x - ancho / 2}" y="${e.y - 12}" width="${ancho}" height="16" rx="2" fill="#ffffff"/>
  <text x="${e.x}" y="${e.y}" fill="${color}" font-size="11" font-weight="600" font-family="${MONO}" text-anchor="middle" letter-spacing="0.08em">${esc(e.t)}</text>`;
}

function nota(n) {
  return n.l
    .map((t, i) => `<text x="${n.x}" y="${n.y + i * 15}" fill="${C.suave}" font-size="12" font-style="italic" text-anchor="${n.ancla ?? "middle"}">${esc(t)}</text>`)
    .join("\n  ");
}

function leyenda(items, y, id) {
  let x = 16;
  const out = [`<line x1="16" y1="${y}" x2="840" y2="${y}" stroke="${C.linea}" stroke-width="1"/>`];
  const ty = y + 25, my = y + 21;
  for (const [tipo, texto] of items) {
    if (tipo === "inicio") out.push(`<rect x="${x}" y="${my - 7}" width="28" height="14" rx="7" fill="${C.fondo}" stroke="${C.borde}" stroke-width="1"/>`);
    if (tipo === "fin") out.push(`<rect x="${x}" y="${my - 7}" width="28" height="14" rx="7" fill="${C.foco}" stroke="${C.acento}" stroke-width="1.4"/>`);
    if (tipo === "paso") out.push(`<rect x="${x}" y="${my - 7}" width="28" height="14" rx="2" fill="#ffffff" stroke="${C.trazo}" stroke-width="1"/>`);
    if (tipo === "pregunta") out.push(`<polygon points="${x + 4},${my} ${x + 18},${my - 7} ${x + 32},${my} ${x + 18},${my + 7}" fill="#ffffff" stroke="${C.trazo}" stroke-width="1"/>`);
    if (tipo === "acento") out.push(`<line x1="${x}" y1="${my}" x2="${x + 28}" y2="${my}" stroke="${C.acento}" stroke-width="1.8" marker-end="url(#${id}-flecha-acento)"/>`);
    if (tipo === "regreso") out.push(`<line x1="${x}" y1="${my}" x2="${x + 28}" y2="${my}" stroke="${C.suave}" stroke-width="1.4" stroke-dasharray="5,4" marker-end="url(#${id}-flecha)"/>`);
    const dx = tipo === "pregunta" ? 40 : 36;
    out.push(`<text x="${x + dx}" y="${ty}" fill="${C.suave}" font-size="12">${esc(texto)}</text>`);
    x += dx + texto.length * 5.9 + 26;
  }
  if (x > 856) avisos.push(`${id}: la leyenda mide ${Math.round(x)} px`);
  return out.join("\n  ");
}

function svg(d) {
  const { id, titulo, desc, alto, nodos, flechas = [], etiquetas = [], notas = [], leyenda: ley, yLeyenda } = d;
  return `<svg viewBox="0 0 856 ${alto}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${id}-title ${id}-desc" font-family="'IBM Plex Sans', system-ui, sans-serif">
  <title id="${id}-title">${esc(titulo)}</title>
  <desc id="${id}-desc">${esc(desc)}</desc>
  <defs>
    <marker id="${id}-flecha" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${C.suave}"/></marker>
    <marker id="${id}-flecha-acento" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${C.acento}"/></marker>
  </defs>

  <rect width="100%" height="100%" fill="#ffffff"/>

  <!-- Flechas (antes que los nodos) -->
  ${flechas.map((f) => flecha(f, id)).join("\n  ")}

  <!-- Etiquetas de flechas y notas -->
  ${etiquetas.map(etiqueta).join("\n  ")}
  ${notas.map(nota).join("\n  ")}

  <!-- Nodos -->
  ${nodos.map((n) => nodo(n, id)).join("\n\n  ")}

  <!-- Leyenda -->
  ${leyenda(ley, yLeyenda, id)}
</svg>`;
}

function pagina(d) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(d.titulo)} · diagrama</title>
  <!-- Fuente del diagrama de la guía guias/${d.id}.html. Colores de SIRCOVA (PLAN.md, sección 9).
       Sin fuentes externas: IBM Plex Sans la pone la página del manual (aquí cae a la del sistema).
       Para actualizar la guía: node _herramientas/insertar-diagramas.js -->
  <style>
    body { margin: 0; padding: 32px; background: #f5f8fb; font-family: "IBM Plex Sans", system-ui, sans-serif; }
    .lienzo { max-width: 920px; margin: 0 auto; background: #fff; border: 1px solid #e0e7ef; border-radius: 12px; padding: 16px; }
    svg { display: block; width: 100%; height: auto; }
  </style>
</head>
<body>
<div class="lienzo">
<!-- diagrama:svg -->
${svg(d)}
<!-- /diagrama:svg -->
</div>
</body>
</html>
`;
}

// Ayudas: flecha recta horizontal entre dos x a una altura.
const h = (x1, x2, y, estilo) => ({ p: [[x1, y], [x2, y]], estilo });
const LEY_BASE = [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que revisa el sistema"], ["acento", "Camino esperado"]];

const D = [];

// 2. Cambiar la contraseña
D.push({
  id: "cambiar-contrasena", titulo: "Cambiar la contraseña", alto: 320, yLeyenda: 280,
  desc: "Usted abre Cambiar contraseña desde el menú de su cuenta, escribe la contraseña actual, la nueva y la confirmación. Si la nueva es fuerte y las dos coinciden, presiona Cambiar contraseña y vuelve a Inicio con el aviso Contraseña cambiada. Si no, sigue lo que dice el medidor y vuelve a escribirla.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Abra Cambiar", "contraseña", "~menú de su cuenta"] },
    { tipo: "paso", x: 180, y: 52, w: 168, h: 72, l: ["Escriba las tres", "contraseñas", "~actual, nueva, confirmar"] },
    { tipo: "pregunta", cx: 436, cy: 88, l: ["¿Es fuerte y", "coincide?"] },
    { tipo: "paso", x: 524, y: 56, w: 152, h: 64, l: ["Presione «Cambiar", "contraseña»"] },
    { tipo: "fin", x: 700, y: 52, w: 140, h: 72, l: ["Vuelve a Inicio", "~«Contraseña", "~cambiada.»"] },
    { tipo: "paso", x: 356, y: 192, w: 160, h: 64, l: ["Siga el medidor", "~use una frase más larga"] },
  ],
  flechas: [h(156, 180, 88), h(348, 372, 88), h(500, 524, 88), h(676, 700, 88, "acento"),
    { p: [[436, 136], [436, 192]] }, { p: [[356, 224], [264, 224], [264, 124]], estilo: "regreso" }],
  etiquetas: [{ x: 512, y: 76, t: "SÍ" }, { x: 452, y: 168, t: "NO" }],
  leyenda: [...LEY_BASE, ["regreso", "Volver a intentar"]],
});

// 3. Conocer la pantalla principal: el ciclo del reporte
const E = {
  BORRADOR: { relleno: "#f0f4f8", letra: "#3d5167", borde: "rgba(44,70,96,0.35)" },
  ENVIADO: { relleno: "#e3e6e4", letra: "#2b3a48" },
  REVISION: { relleno: "#b5d4ee", letra: "#143d63" },
  CORRECCION: { relleno: "#f6d4bb", letra: "#6b3311" },
  APROBADO: { relleno: "#7fb2dc", letra: "#0f2b46" },
  CERRADO: { relleno: "#2f5f8a", letra: "#ffffff" },
  RECTIFICACION: { relleno: "#fff5dd", letra: "#7a4a06", borde: "rgba(122,74,6,0.25)" },
};
D.push({
  id: "conocer-la-pantalla", titulo: "El ciclo del reporte mensual", alto: 344, yLeyenda: 304,
  desc: "El reporte de cada mes pasa por estos estados: Borrador, mientras el establecimiento lo llena; Enviado, cuando llega a la DDRISS; En revisión, mientras la DDRISS lo revisa; Aprobado; y Cerrado, cuando se cierra el mes. Si la DDRISS pide una corrección, el reporte vuelve a Borrador para corregirlo y enviarlo otra vez. Un reporte cerrado solo se corrige con una rectificación autorizada por la DDRISS, y después vuelve a Cerrado.",
  nodos: [
    { tipo: "estado", ...E.BORRADOR, x: 16, y: 56, w: 136, h: 64, l: ["Borrador", "~lo llena usted"] },
    { tipo: "estado", ...E.ENVIADO, x: 188, y: 56, w: 136, h: 64, l: ["Enviado", "~llegó a la DDRISS"] },
    { tipo: "estado", ...E.REVISION, x: 360, y: 56, w: 136, h: 64, l: ["En revisión", "~la DDRISS lo revisa"] },
    { tipo: "estado", ...E.APROBADO, x: 532, y: 56, w: 136, h: 64, l: ["Aprobado", "~la DDRISS lo aprobó"] },
    { tipo: "estado", ...E.CERRADO, x: 704, y: 56, w: 136, h: 64, l: ["Cerrado", "~el mes se cerró"] },
    { tipo: "estado", ...E.CORRECCION, x: 340, y: 196, w: 176, h: 64, l: ["Corrección", "solicitada"] },
    { tipo: "estado", ...E.RECTIFICACION, x: 704, y: 196, w: 136, h: 64, l: ["Rectificación", "~corrección autorizada"] },
  ],
  flechas: [h(152, 188, 88, "acento"), h(324, 360, 88, "acento"), h(496, 532, 88, "acento"), h(668, 704, 88, "acento"),
    { p: [[428, 120], [428, 196]] },
    { p: [[340, 228], [84, 228], [84, 120]], estilo: "regreso" },
    { p: [[750, 120], [750, 196]], estilo: "regreso" },
    { p: [[794, 196], [794, 120]], estilo: "regreso" }],
  notas: [
    { x: 212, y: 250, l: ["usted lo corrige y lo envía otra vez"] },
    { x: 84, y: 36, l: ["Establecimiento"] },
    { x: 514, y: 36, l: ["DDRISS"] },
    { x: 688, y: 160, l: ["pide y", "autoriza"], ancla: "end" },
  ],
  leyenda: [["acento", "Camino de cada mes"], ["regreso", "Corrección o rectificación"]],
});

// 4. Mi perfil y cerrar sesión
D.push({
  id: "mi-perfil", titulo: "Mi perfil y cerrar sesión", alto: 440, yLeyenda: 404,
  desc: "Desde el menú de su cuenta usted puede abrir Mi perfil, para ver sus datos y su rol, o Cerrar sesión. Si un dato de su perfil está mal, avisa al administrador del sistema. Al cerrar sesión, si hay cambios sin guardar, el sistema le avisa: puede seguir editando y guardar, o salir sin guardar. Si no hay cambios pendientes, vuelve a la pantalla Iniciar sesión.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 150, h: 72, l: ["Abra el menú", "de su cuenta", "~abajo a la izquierda"] },
    { tipo: "paso", x: 214, y: 56, w: 150, h: 64, l: ["Mi perfil", "~vea sus datos y su rol"] },
    { tipo: "alterno", x: 412, y: 56, w: 200, h: 64, l: ["Si un dato está mal,", "~avise al administrador"] },
    { tipo: "paso", x: 214, y: 196, w: 150, h: 56, l: ["Cerrar sesión"] },
    { tipo: "pregunta", cx: 476, cy: 224, l: ["¿Cambios sin", "guardar?"] },
    { tipo: "fin", x: 700, y: 188, w: 140, h: 72, l: ["Vuelve a", "Iniciar sesión"] },
    { tipo: "paso", x: 396, y: 320, w: 160, h: 64, l: ["Guarde sus cambios", "~«Seguir editando»"] },
  ],
  flechas: [h(166, 214, 88), h(364, 412, 88),
    { p: [[91, 124], [91, 224], [214, 224]] },
    h(364, 412, 224), h(540, 700, 224, "acento"),
    { p: [[476, 272], [476, 320]] },
    { p: [[396, 352], [289, 352], [289, 252]], estilo: "regreso" }],
  etiquetas: [{ x: 620, y: 212, t: "NO", acento: true }, { x: 492, y: 300, t: "SÍ" }],
  leyenda: [...LEY_BASE, ["regreso", "Volver atrás"]],
});

// 5. Crear el reporte del mes
D.push({
  id: "crear-reporte", titulo: "Crear el reporte del mes", alto: 320, yLeyenda: 280,
  desc: "Usted entra a Registro de producción y elige el mes en la lista Mes. Si el mes todavía no tiene reporte, presiona Crear reporte y el reporte queda en Borrador, listo para llenarlo. Si ya tiene reporte, el sistema lo abre para que siga llenándolo.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Entre a Registro", "de producción", "~menú de la izquierda"] },
    { tipo: "paso", x: 180, y: 56, w: 150, h: 64, l: ["Elija el mes", "~en la lista «Mes»"] },
    { tipo: "pregunta", cx: 418, cy: 88, l: ["¿Ya tiene", "reporte?"] },
    { tipo: "paso", x: 506, y: 56, w: 158, h: 64, l: ["Presione", "«Crear reporte»"] },
    { tipo: "fin", x: 688, y: 52, w: 152, h: 72, l: ["Queda en", "Borrador", "~listo para llenarlo"] },
    { tipo: "alterno", x: 330, y: 192, w: 176, h: 64, l: ["Se abre el reporte", "~siga llenándolo (guía 6)"] },
  ],
  flechas: [h(156, 180, 88), h(330, 354, 88), h(482, 506, 88), h(664, 688, 88, "acento"), { p: [[418, 136], [418, 192]] }],
  etiquetas: [{ x: 494, y: 76, t: "NO" }, { x: 434, y: 168, t: "SÍ" }],
  leyenda: LEY_BASE,
});

// 6. Capturar la producción por vacuna
D.push({
  id: "capturar-produccion", titulo: "Capturar la producción por vacuna", alto: 260, yLeyenda: 220,
  desc: "Con el reporte abierto, usted elige una vacuna con los botones de arriba y escribe las dosis aplicadas en las tarjetas A, B y C, con 0 donde no hubo. Repite con cada vacuna. Cuando no quedan vacunas, guarda el borrador.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 136, h: 72, l: ["Abra el", "reporte", "~del mes"] },
    { tipo: "paso", x: 176, y: 56, w: 150, h: 64, l: ["Elija una vacuna", "~botones de arriba"] },
    { tipo: "paso", x: 350, y: 52, w: 164, h: 72, l: ["Escriba las dosis", "~tarjetas A, B y C", "~0 si no hubo"] },
    { tipo: "pregunta", cx: 602, cy: 88, l: ["¿Quedan", "vacunas?"] },
    { tipo: "fin", x: 690, y: 52, w: 150, h: 72, l: ["Guarde el", "borrador", "~guía 8"] },
  ],
  flechas: [h(152, 176, 88), h(326, 350, 88), h(514, 538, 88), h(666, 690, 88, "acento"),
    { p: [[602, 136], [602, 176], [251, 176], [251, 120]], estilo: "regreso" }],
  etiquetas: [{ x: 678, y: 76, t: "NO", acento: true }, { x: 618, y: 162, t: "SÍ" }],
  leyenda: [...LEY_BASE, ["regreso", "Siguiente vacuna"]],
});

// 7. Registrar el municipio de procedencia
D.push({
  id: "municipio-procedencia", titulo: "Registrar el municipio de procedencia", alto: 456, yLeyenda: 416,
  desc: "Por cada persona vacunada, usted se pregunta dónde vive. Si vive en el municipio de su establecimiento, la dosis va en la tarjeta A. Si vive en otro municipio del departamento, va en la tarjeta B, en la fila de ese municipio. Si vive en otro departamento o no se sabe, va en la tarjeta B, en la fila Migrantes / fuera de San Marcos. Así cada dosis cuenta donde corresponde.",
  nodos: [
    { tipo: "inicio", x: 16, y: 56, w: 140, h: 64, l: ["Una persona", "vacunada"] },
    { tipo: "pregunta", cx: 252, cy: 88, rx: 72, l: ["¿Vive en su", "municipio?"] },
    { tipo: "paso", x: 344, y: 56, w: 196, h: 64, l: ["Anótela en la", "tarjeta A"] },
    { tipo: "pregunta", cx: 252, cy: 224, rx: 72, l: ["¿Vive en el", "departamento?"] },
    { tipo: "paso", x: 344, y: 192, w: 196, h: 64, l: ["Tarjeta B, en la fila", "de su municipio"] },
    { tipo: "paso", x: 344, y: 320, w: 196, h: 72, l: ["Tarjeta B, en la fila", "~«Migrantes / fuera", "~de San Marcos»"] },
    { tipo: "fin", x: 600, y: 188, w: 240, h: 72, l: ["Así la dosis cuenta", "donde corresponde"] },
  ],
  flechas: [h(156, 180, 88), h(324, 344, 88),
    { p: [[252, 136], [252, 176]] }, h(324, 344, 224),
    { p: [[252, 272], [252, 356], [344, 356]] },
    { p: [[540, 88], [720, 88], [720, 188]], estilo: "acento" },
    h(540, 600, 224, "acento"),
    { p: [[540, 356], [720, 356], [720, 260]], estilo: "acento" }],
  etiquetas: [{ x: 332, y: 76, t: "SÍ" }, { x: 268, y: 162, t: "NO" }, { x: 332, y: 212, t: "SÍ" }, { x: 268, y: 316, t: "NO" }],
  leyenda: [["inicio", "Inicio"], ["fin", "Fin"], ["paso", "Dónde la anota"], ["pregunta", "Lo que usted revisa"], ["acento", "Resultado"]],
});

// 8. Guardar el borrador y continuar después
D.push({
  id: "guardar-borrador", titulo: "Guardar el borrador y continuar después", alto: 440, yLeyenda: 400,
  desc: "Al escribir cantidades, la barra de abajo dice Cambios sin guardar. Usted presiona Guardar borrador o las teclas Ctrl y S. Si todas las cantidades son números válidos, el sistema guarda y la barra dice Guardado a las y la hora. Si hay casillas en rojo, las corrige y vuelve a guardar. Otro día, entra a Registro de producción o a Mis reportes y sigue donde se quedó.",
  nodos: [
    { tipo: "inicio", x: 16, y: 56, w: 140, h: 64, l: ["Escriba", "cantidades"] },
    { tipo: "paso", x: 180, y: 56, w: 170, h: 64, l: ["La barra dice", "~«Cambios sin guardar»"] },
    { tipo: "paso", x: 374, y: 52, w: 170, h: 72, l: ["Presione «Guardar", "borrador»", "~o las teclas Ctrl + S"] },
    { tipo: "pregunta", cx: 632, cy: 88, l: ["¿Cantidades", "válidas?"] },
    { tipo: "fin", x: 720, y: 52, w: 120, h: 72, l: ["Queda", "guardado", "~la barra lo dice"] },
    { tipo: "paso", x: 552, y: 192, w: 160, h: 64, l: ["Corrija las", "casillas en rojo"] },
    { tipo: "inicio", x: 16, y: 312, w: 220, h: 72, l: ["Otro día: Registro de", "producción", "~o Mis reportes › Abrir"] },
    { tipo: "fin", x: 284, y: 316, w: 180, h: 64, l: ["Siga donde", "se quedó"] },
  ],
  flechas: [h(156, 180, 88), h(350, 374, 88), h(544, 568, 88), h(696, 720, 88, "acento"),
    { p: [[632, 136], [632, 192]] }, { p: [[552, 224], [459, 224], [459, 124]], estilo: "regreso" },
    h(236, 284, 348, "acento")],
  etiquetas: [{ x: 708, y: 76, t: "SÍ", acento: true }, { x: 648, y: 168, t: "NO" }],
  notas: [{ x: 16, y: 296, l: ["Para seguir otro día"], ancla: "start" }],
  leyenda: [...LEY_BASE, ["regreso", "Volver a intentar"]],
});

// 9. Revisar las validaciones y enviar el reporte
D.push({
  id: "enviar-reporte", titulo: "Revisar las validaciones y enviar el reporte", alto: 320, yLeyenda: 280,
  desc: "Con el borrador guardado, usted presiona Validar reporte en el panel de la derecha. Si hay errores, los corrige, guarda y valida de nuevo. Las advertencias no impiden enviar. Sin errores, presiona Enviar a revisión y confirma con Enviar. El reporte queda Enviado y la DDRISS lo revisa.",
  nodos: [
    { tipo: "inicio", x: 16, y: 56, w: 136, h: 64, l: ["Guarde el", "borrador"] },
    { tipo: "paso", x: 176, y: 52, w: 160, h: 72, l: ["Presione «Validar", "reporte»", "~panel de la derecha"] },
    { tipo: "pregunta", cx: 424, cy: 88, l: ["¿Hay", "errores?"] },
    { tipo: "paso", x: 512, y: 56, w: 164, h: 64, l: ["«Enviar a revisión»", "~y luego «Enviar»"] },
    { tipo: "fin", x: 700, y: 52, w: 140, h: 72, l: ["Enviado", "~la DDRISS", "~lo revisa"] },
    { tipo: "paso", x: 344, y: 192, w: 160, h: 64, l: ["Corrija y guarde", "~y valide de nuevo"] },
  ],
  flechas: [h(152, 176, 88), h(336, 360, 88), h(488, 512, 88), h(676, 700, 88, "acento"),
    { p: [[424, 136], [424, 192]] }, { p: [[344, 224], [256, 224], [256, 124]], estilo: "regreso" }],
  etiquetas: [{ x: 500, y: 76, t: "NO" }, { x: 440, y: 168, t: "SÍ" }],
  notas: [{ x: 594, y: 146, l: ["Las advertencias", "no impiden enviar"] }],
  leyenda: [...LEY_BASE, ["regreso", "Volver a intentar"]],
});

// 10. Corregir y reenviar un reporte devuelto
D.push({
  id: "corregir-reporte-devuelto", titulo: "Corregir y reenviar un reporte devuelto", alto: 330, yLeyenda: 290,
  desc: "Cuando la DDRISS devuelve el reporte, usted lo ve como Corrección solicitada en Mis reportes o en Inicio. Abre el reporte, lee las observaciones del revisor y presiona Corregir reporte. Corrige las cantidades, guarda y valida. Después lo envía de nuevo y el reporte vuelve a Enviado.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 170, h: 72, l: ["Ve «Corrección", "solicitada»", "~Mis reportes o Inicio"] },
    { tipo: "paso", x: 210, y: 56, w: 150, h: 64, l: ["Abra el reporte", "~botón «Abrir»"] },
    { tipo: "paso", x: 384, y: 56, w: 190, h: 64, l: ["Lea las observaciones", "~general y por vacuna"] },
    { tipo: "paso", x: 598, y: 56, w: 160, h: 64, l: ["Presione «Corregir", "reporte»"] },
    { tipo: "paso", x: 598, y: 188, w: 160, h: 72, l: ["Corrija, guarde", "y valide", "~«Validar reporte»"] },
    { tipo: "paso", x: 384, y: 192, w: 190, h: 64, l: ["Envíe de nuevo", "~«Enviar a revisión»"] },
    { tipo: "fin", x: 210, y: 192, w: 150, h: 64, l: ["Vuelve a", "Enviado"] },
  ],
  flechas: [h(186, 210, 88), h(360, 384, 88), h(574, 598, 88), { p: [[678, 120], [678, 188]] },
    h(598, 574, 224), h(384, 360, 224, "acento")],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["acento", "Camino esperado"]],
});

// 11. Consultar mis reportes y su historial
D.push({
  id: "mis-reportes", titulo: "Consultar mis reportes y su historial", alto: 330, yLeyenda: 292,
  desc: "Usted abre Mis reportes y busca el mes, con los filtros de año y de estado si hace falta. En la fila del mes puede ver el Historial, para saber quién cambió el estado y cuándo; Abrir el reporte, si el mes sigue abierto; o Solicitar rectificación, si el reporte ya está cerrado.",
  nodos: [
    { tipo: "inicio", x: 16, y: 124, w: 140, h: 64, l: ["Abra", "Mis reportes"] },
    { tipo: "paso", x: 180, y: 120, w: 176, h: 72, l: ["Busque el mes", "~filtros de año", "~y de estado"] },
    { tipo: "paso", x: 420, y: 36, w: 196, h: 60, l: ["«Historial»", "~quién cambió el estado"] },
    { tipo: "paso", x: 420, y: 126, w: 196, h: 60, l: ["«Abrir»", "~si el mes sigue abierto"] },
    { tipo: "paso", x: 420, y: 216, w: 196, h: 60, l: ["«Solicitar rectificación»", "~si ya está cerrado"] },
    { tipo: "alterno", x: 660, y: 36, w: 180, h: 60, l: ["Ve los cambios", "~y quién los hizo"] },
    { tipo: "alterno", x: 660, y: 126, w: 180, h: 60, l: ["Sigue trabajando", "~guías 6 a 10"] },
    { tipo: "alterno", x: 660, y: 216, w: 180, h: 60, l: ["Pide la corrección", "~guía 12"] },
  ],
  flechas: [h(156, 180, 156), { p: [[356, 156], [388, 156], [388, 66], [420, 66]] }, h(356, 420, 156),
    { p: [[356, 156], [388, 156], [388, 246], [420, 246]] },
    h(616, 660, 66), h(616, 660, 156), h(616, 660, 246)],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Botón de la fila del mes"]],
});

// 12. Solicitar una rectificación
D.push({
  id: "solicitar-rectificacion", titulo: "Solicitar una rectificación", alto: 456, yLeyenda: 416,
  desc: "Usted elige el mes cerrado en Mis reportes con Solicitar rectificación, escribe la justificación, cambia las cantidades que están mal y presiona Enviar solicitud y luego Enviar. La solicitud queda Pendiente hasta que la DDRISS decide. Si la aprueba, los cambios se aplican al reporte y la solicitud queda Aplicada. Si la rechaza, queda Rechazada con el motivo.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 172, h: 72, l: ["Elija el mes", "cerrado", "~Solicitar rectificación"] },
    { tipo: "paso", x: 212, y: 52, w: 170, h: 72, l: ["Escriba la", "justificación", "~qué está mal y por qué"] },
    { tipo: "paso", x: 406, y: 52, w: 170, h: 72, l: ["Cambie las", "cantidades", "~solo las que están mal"] },
    { tipo: "paso", x: 600, y: 52, w: 240, h: 72, l: ["Presione «Enviar", "solicitud» y «Enviar»", "~queda «Pendiente»"] },
    { tipo: "pregunta", cx: 720, cy: 232, rx: 70, l: ["La DDRISS", "decide"] },
    { tipo: "fin", x: 340, y: 196, w: 220, h: 72, l: ["Aplicada", "~el reporte queda corregido", "~y sigue cerrado"] },
    { tipo: "alterno", x: 630, y: 320, w: 180, h: 64, l: ["Rechazada", "~lea el motivo"] },
  ],
  flechas: [h(188, 212, 88), h(382, 406, 88), h(576, 600, 88), { p: [[720, 124], [720, 184]] },
    h(650, 560, 232, "acento"), { p: [[720, 280], [720, 320]] }],
  etiquetas: [{ x: 605, y: 220, t: "APRUEBA", acento: true }, { x: 762, y: 304, t: "RECHAZA" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide la DDRISS"], ["acento", "Camino esperado"]],
});

// 13. Consultar y atender las alertas
D.push({
  id: "alertas", titulo: "Consultar y atender las alertas", alto: 330, yLeyenda: 290,
  desc: "La campana de arriba a la derecha y la tarjeta Alertas de Inicio muestran cuántas alertas activas tiene. Usted abre Alertas, lee el mensaje y presiona Ver para ir a la pantalla donde se resuelve. Al hacer lo que pide la alerta, por ejemplo enviar el reporte, la alerta se quita sola. Si ya resolvió el asunto por otro medio, presiona Marcar como atendida y la alerta queda Atendida a su nombre.",
  nodos: [
    { tipo: "inicio", x: 16, y: 56, w: 150, h: 64, l: ["Vea la campana", "~o la tarjeta Alertas"] },
    { tipo: "paso", x: 190, y: 56, w: 150, h: 64, l: ["Abra Alertas", "~menú de la izquierda"] },
    { tipo: "paso", x: 364, y: 56, w: 150, h: 64, l: ["Lea el mensaje", "~y presione «Ver»"] },
    { tipo: "paso", x: 538, y: 56, w: 150, h: 64, l: ["Haga lo que pide", "~por ejemplo, enviar"] },
    { tipo: "fin", x: 712, y: 52, w: 128, h: 72, l: ["La alerta", "se quita sola", "~en menos de 1 hora"] },
    { tipo: "paso", x: 364, y: 192, w: 150, h: 64, l: ["«Marcar como", "atendida»"] },
    { tipo: "alterno", x: 538, y: 192, w: 180, h: 64, l: ["Queda «Atendida»", "~a su nombre"] },
  ],
  flechas: [h(166, 190, 88), h(340, 364, 88), h(514, 538, 88), h(688, 712, 88, "acento"),
    { p: [[439, 120], [439, 192]] }, h(514, 538, 224)],
  notas: [{ x: 430, y: 152, l: ["si ya lo resolvió", "por otro medio"], ancla: "end" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["acento", "Camino esperado"]],
});

// 14. La bandeja de revisión
D.push({
  id: "bandeja-revision", titulo: "La bandeja de revisión", alto: 330, yLeyenda: 290,
  desc: "Usted abre Revisión y cierre, elige el mes y busca el reporte en el grupo Por atender. En la fila del reporte presiona Asignar. Con Asignármelo, el reporte queda En revisión a su cargo y ya puede revisarlo. Si lo revisará otra persona, la elige en la lista y presiona Asignar.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 150, h: 72, l: ["Abra Revisión", "y cierre", "~menú de la izquierda"] },
    { tipo: "paso", x: 190, y: 56, w: 140, h: 64, l: ["Elija el mes", "~lista Mes"] },
    { tipo: "paso", x: 354, y: 56, w: 150, h: 64, l: ["Busque el reporte", "~grupo Por atender"] },
    { tipo: "paso", x: 528, y: 56, w: 150, h: 64, l: ["Presione", "«Asignar»"] },
    { tipo: "fin", x: 702, y: 52, w: 138, h: 72, l: ["«Asignármelo»", "~En revisión,", "~a su cargo"] },
    { tipo: "alterno", x: 518, y: 192, w: 170, h: 64, l: ["Elija otro revisor", "~y presione «Asignar»"] },
  ],
  flechas: [h(166, 190, 88), h(330, 354, 88), h(504, 528, 88), h(678, 702, 88, "acento"), { p: [[603, 120], [603, 192]] }],
  notas: [{ x: 595, y: 154, l: ["si lo revisará", "otra persona"], ancla: "end" },
    { x: 16, y: 210, l: ["Si el reporte ya es suyo:", "«Revisar» (guía 15) o «Reasignar»"], ancla: "start" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["acento", "Camino esperado"]],
});

// 15. Revisar un reporte y solicitar corrección
D.push({
  id: "revisar-reporte", titulo: "Revisar un reporte y solicitar corrección", alto: 330, yLeyenda: 290,
  desc: "Con el reporte a su cargo, usted presiona Revisar en la bandeja. Compara los datos de cada vacuna con el registro del centro y lee la validación automática. Si todo está bien, lo aprueba (guía 16). Si algo está mal, escribe la observación general y la de cada vacuna con problemas, presiona Solicitar corrección y luego Devolver al establecimiento. El reporte queda en Corrección solicitada y el establecimiento lo corrige.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 150, h: 72, l: ["Presione", "«Revisar»", "~en la bandeja"] },
    { tipo: "paso", x: 190, y: 52, w: 162, h: 72, l: ["Compare los", "datos", "~vacuna por vacuna"] },
    { tipo: "paso", x: 376, y: 52, w: 150, h: 72, l: ["Lea la", "validación", "~panel de la derecha"] },
    { tipo: "pregunta", cx: 616, cy: 88, l: ["¿Algo está", "mal?"] },
    { tipo: "alterno", x: 704, y: 56, w: 136, h: 64, l: ["Apruébelo", "~guía 16"] },
    { tipo: "paso", x: 526, y: 188, w: 180, h: 72, l: ["Escriba las", "observaciones", "~general y por vacuna"] },
    { tipo: "paso", x: 322, y: 188, w: 180, h: 72, l: ["«Solicitar", "corrección»", "~y «Devolver…»"] },
    { tipo: "fin", x: 118, y: 188, w: 180, h: 72, l: ["Corrección", "solicitada", "~el centro lo corrige"] },
  ],
  flechas: [h(166, 190, 88), h(352, 376, 88), h(526, 552, 88), h(680, 704, 88),
    { p: [[616, 136], [616, 192]] }, h(526, 502, 224), h(322, 298, 224, "acento")],
  etiquetas: [{ x: 692, y: 76, t: "NO" }, { x: 632, y: 168, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 16. Aprobar un reporte
D.push({
  id: "aprobar-reporte", titulo: "Aprobar un reporte", alto: 290, yLeyenda: 250,
  desc: "Con el reporte a su cargo, usted lo abre con Revisar, revisa los datos y, si lo devolvió antes, las observaciones anteriores. Sin escribir observaciones, presiona Aprobar abajo a la derecha, escribe un comentario si quiere y confirma con Aprobar. El reporte queda Aprobado y ya no se puede editar.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 150, h: 72, l: ["Abra el reporte", "~«Revisar» en la", "~bandeja"] },
    { tipo: "paso", x: 190, y: 52, w: 170, h: 72, l: ["Revise los datos", "~y las observaciones", "~anteriores"] },
    { tipo: "paso", x: 384, y: 52, w: 170, h: 72, l: ["Presione", "«Aprobar»", "~abajo a la derecha"] },
    { tipo: "paso", x: 578, y: 52, w: 130, h: 72, l: ["Confirme", "~comentario", "~opcional"] },
    { tipo: "fin", x: 732, y: 52, w: 108, h: 72, l: ["Aprobado", "~ya no se", "~edita"] },
  ],
  flechas: [h(166, 190, 88), h(360, 384, 88), h(554, 578, 88), h(708, 732, 88, "acento")],
  notas: [{ x: 469, y: 162, l: ["Con observaciones escritas, «Aprobar» se apaga:", "bórrelas o devuelva el reporte (guía 15)"] }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["acento", "Camino esperado"]],
});

// 17. Cerrar el periodo
D.push({
  id: "cerrar-periodo", titulo: "Cerrar el periodo", alto: 330, yLeyenda: 290,
  desc: "Cuando vence la fecha límite, el sistema pasa el mes a En cierre. Usted abre la bandeja y elige el mes. Si faltan reportes por aprobar, termina de revisarlos con las guías 15 y 16. Cuando ya no falta ninguno, presiona Cerrar periodo y confirma. El mes queda Cerrado y solo se puede cambiar con una rectificación. Los reportes que nunca se enviaron no impiden cerrar.",
  nodos: [
    { tipo: "inicio", x: 16, y: 48, w: 160, h: 80, l: ["Vence la fecha", "límite", "~el mes pasa", "~a «En cierre»"] },
    { tipo: "paso", x: 200, y: 52, w: 154, h: 72, l: ["Abra la", "bandeja", "~y elija el mes"] },
    { tipo: "pregunta", cx: 454, cy: 88, rx: 76, l: ["¿Faltan", "reportes por", "aprobar?"] },
    { tipo: "paso", x: 556, y: 52, w: 144, h: 72, l: ["Presione «Cerrar", "periodo»", "~y confirme"] },
    { tipo: "fin", x: 724, y: 52, w: 116, h: 72, l: ["Mes cerrado", "~solo admite", "~rectificaciones"] },
    { tipo: "alterno", x: 364, y: 192, w: 180, h: 64, l: ["Termine de revisar", "~guías 15 y 16"] },
  ],
  flechas: [h(176, 200, 88), h(354, 378, 88), h(530, 556, 88, "acento"), h(700, 724, 88, "acento"),
    { p: [[454, 136], [454, 192]] }, { p: [[364, 224], [277, 224], [277, 124]], estilo: "regreso" }],
  etiquetas: [{ x: 543, y: 76, t: "NO", acento: true }, { x: 470, y: 168, t: "SÍ" }],
  notas: [{ x: 700, y: 168, l: ["Los reportes sin enviar", "no impiden cerrar"] }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que revisa el sistema"], ["acento", "Camino esperado"], ["regreso", "Volver a intentar"]],
});

// 18. Resolver una rectificación
D.push({
  id: "resolver-rectificacion", titulo: "Resolver una rectificación", alto: 460, yLeyenda: 420,
  desc: "Usted abre Rectificaciones, donde la lista muestra las solicitudes pendientes, y presiona Ver en una. Lee la justificación y compara los cambios con el registro diario del centro. Si los cambios son correctos, presiona Aprobar y luego Aprobar y aplicar: el reporte se corrige, sigue cerrado y la solicitud queda Aplicada. Si no, presiona Rechazar, escribe el motivo y confirma: el reporte no cambia y la solicitud queda Rechazada.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 170, h: 72, l: ["Abra", "Rectificaciones", "~solicitudes pendientes"] },
    { tipo: "paso", x: 210, y: 52, w: 170, h: 72, l: ["Presione «Ver»", "~en la fila de", "~la solicitud"] },
    { tipo: "paso", x: 404, y: 52, w: 210, h: 72, l: ["Lea y compare", "~justificación y cambios", "~con el registro diario"] },
    { tipo: "pregunta", cx: 509, cy: 232, rx: 84, l: ["¿Los cambios", "son correctos?"] },
    { tipo: "paso", x: 630, y: 196, w: 210, h: 72, l: ["Presione «Aprobar»", "~y luego", "~«Aprobar y aplicar»"] },
    { tipo: "fin", x: 630, y: 320, w: 210, h: 72, l: ["Aplicada", "~el reporte se corrige", "~y sigue cerrado"] },
    { tipo: "paso", x: 190, y: 196, w: 198, h: 72, l: ["Presione", "«Rechazar»", "~y escriba el motivo"] },
    { tipo: "alterno", x: 190, y: 320, w: 198, h: 72, l: ["Rechazada", "~el reporte no cambia"] },
  ],
  flechas: [h(186, 210, 88), h(380, 404, 88), { p: [[509, 124], [509, 184]] },
    h(593, 630, 232, "acento"), { p: [[735, 268], [735, 320]], estilo: "acento" },
    h(425, 388, 232), { p: [[289, 268], [289, 320]] }],
  etiquetas: [{ x: 611, y: 220, t: "SÍ", acento: true }, { x: 406, y: 220, t: "NO" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 19. Consultar los indicadores
D.push({
  id: "consultar-indicadores", titulo: "Consultar los indicadores", alto: 330, yLeyenda: 290,
  desc: "Usted abre Indicadores y elige el año, el mes de corte y la vacuna. Si el mes ya tiene indicadores calculados, elige la pestaña que quiere ver, como Avance, Brecha o Cobertura, y lee la tabla y las gráficas: los colores dicen qué municipios van bien y cuáles van atrasados. Si el mes todavía no tiene cálculo, el revisor, Epidemiología o el Administrador presionan Calcular indicadores, o usted elige otro mes.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 150, h: 72, l: ["Abra", "Indicadores", "~menú de la izquierda"] },
    { tipo: "paso", x: 190, y: 52, w: 160, h: 72, l: ["Elija año, mes", "y vacuna", "~filtros de arriba"] },
    { tipo: "pregunta", cx: 456, cy: 88, rx: 84, l: ["¿El mes ya", "tiene cálculo?"] },
    { tipo: "paso", x: 562, y: 52, w: 146, h: 72, l: ["Elija la", "pestaña", "~Avance, Brecha…"] },
    { tipo: "fin", x: 730, y: 52, w: 110, h: 72, l: ["Lea la tabla", "~y las gráficas"] },
    { tipo: "alterno", x: 354, y: 192, w: 200, h: 64, l: ["«Calcular indicadores»", "~u otro mes"] },
  ],
  flechas: [h(166, 190, 88), h(350, 372, 88), h(540, 562, 88, "acento"), h(708, 730, 88, "acento"),
    { p: [[456, 136], [456, 192]] }, { p: [[354, 224], [270, 224], [270, 124]], estilo: "regreso" }],
  etiquetas: [{ x: 551, y: 76, t: "SÍ", acento: true }, { x: 472, y: 168, t: "NO" }],
  notas: [{ x: 700, y: 214, l: ["Calcular: solo el revisor,", "Epidemiología y el Administrador"] }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que revisa usted"], ["acento", "Camino esperado"], ["regreso", "Volver a intentar"]],
});

// 20. Exportar los indicadores a Excel
D.push({
  id: "exportar-indicadores", titulo: "Exportar los indicadores a Excel", alto: 210, yLeyenda: 170,
  desc: "Usted abre Indicadores y deja en pantalla la tabla que quiere guardar: el mes, la vacuna, la pestaña y los municipios. Presiona Exportar Excel, arriba a la derecha. El archivo se descarga con lo mismo que se ve en pantalla y queda en la carpeta de descargas de su computadora.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 170, h: 72, l: ["Abra", "Indicadores", "~guía 19"] },
    { tipo: "paso", x: 214, y: 52, w: 190, h: 72, l: ["Deje la tabla", "como la quiere", "~mes, pestaña, municipios"] },
    { tipo: "paso", x: 432, y: 52, w: 180, h: 72, l: ["Presione", "«Exportar Excel»", "~arriba a la derecha"] },
    { tipo: "fin", x: 640, y: 52, w: 200, h: 72, l: ["El archivo queda", "en Descargas", "~lo mismo que ve en pantalla"] },
  ],
  flechas: [h(186, 214, 88), h(404, 432, 88), h(612, 640, 88, "acento")],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["acento", "Camino esperado"]],
});

// 21. Usar el mapa territorial
D.push({
  id: "mapa-territorial", titulo: "Usar el mapa territorial", alto: 330, yLeyenda: 290,
  desc: "Usted abre Mapa territorial y elige el año, el mes y la vacuna. Arriba a la derecha elige qué quiere ver: Cobertura, Brecha, Deserción o Estado del reporte. Cada municipio se pinta con un color según la leyenda. Al tocar un municipio en el mapa, o en la lista Clasificación, a la derecha aparece su detalle. Desde ahí, Ver en Indicadores abre la tabla de ese municipio.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Abra Mapa", "territorial", "~menú de la izquierda"] },
    { tipo: "paso", x: 178, y: 52, w: 140, h: 72, l: ["Elija año,", "mes y vacuna"] },
    { tipo: "paso", x: 340, y: 52, w: 172, h: 72, l: ["Elija qué ver", "~Cobertura, Brecha,", "~Deserción o Estado"] },
    { tipo: "paso", x: 534, y: 52, w: 160, h: 72, l: ["Toque un", "municipio", "~en el mapa o la lista"] },
    { tipo: "fin", x: 716, y: 52, w: 124, h: 72, l: ["Vea su", "detalle", "~a la derecha"] },
    { tipo: "alterno", x: 640, y: 192, w: 200, h: 64, l: ["«Ver en Indicadores»", "~la tabla del municipio"] },
  ],
  flechas: [h(156, 178, 88), h(318, 340, 88), h(512, 534, 88), h(694, 716, 88, "acento"), { p: [[778, 124], [778, 192]] }],
  notas: [{ x: 16, y: 206, l: ["Los colores siguen la leyenda del mapa:", "en Cobertura, verde va bien y rojo va atrasado"], ancla: "start" },
    { x: 770, y: 162, l: ["para ver más"], ancla: "end" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["acento", "Camino esperado"]],
});

// 22. Generar un informe
D.push({
  id: "generar-informe", titulo: "Generar un informe", alto: 330, yLeyenda: 290,
  desc: "Usted abre Informes, elige el tipo de informe y el periodo, desde un mes hasta otro. Después elige el nivel, las vacunas y, si quiere, una red o algunos municipios. Presiona Generar y el informe aparece debajo. Con Agrupar por puede ver las mismas dosis separadas de otra forma, por ejemplo por sexo, sin volver a generar. Los meses que no están cerrados no suman, salvo que marque Incluir aprobados sin cerrar.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 130, h: 72, l: ["Abra", "Informes", "~menú de la izquierda"] },
    { tipo: "paso", x: 168, y: 52, w: 170, h: 72, l: ["Elija el informe", "y el periodo", "~Desde y Hasta"] },
    { tipo: "paso", x: 360, y: 52, w: 170, h: 72, l: ["Elija nivel,", "vacunas y lugar", "~red o municipios"] },
    { tipo: "paso", x: 552, y: 56, w: 130, h: 64, l: ["Presione", "«Generar»"] },
    { tipo: "fin", x: 704, y: 52, w: 136, h: 72, l: ["Lea el", "informe", "~debajo de los filtros"] },
    { tipo: "alterno", x: 640, y: 192, w: 200, h: 64, l: ["«Agrupar por»", "~otra forma de separar"] },
  ],
  flechas: [h(146, 168, 88), h(338, 360, 88), h(530, 552, 88), h(682, 704, 88, "acento"), { p: [[772, 124], [772, 192]] }],
  notas: [{ x: 16, y: 206, l: ["Los meses sin cerrar no suman, salvo que marque", "«Incluir aprobados sin cerrar»"], ancla: "start" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["acento", "Camino esperado"]],
});

// 23. Exportar un informe a Excel o PDF
D.push({
  id: "exportar-informe", titulo: "Exportar un informe a Excel o PDF", alto: 330, yLeyenda: 290,
  desc: "Primero usted genera el informe en pantalla (guía 22). Después decide el formato: Exportar Excel, para trabajar los datos, con una hoja por mes y una con el total; o Exportar PDF, para imprimirlo o enviarlo. El archivo se descarga con el informe que generó y queda en la carpeta de descargas de su computadora.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 160, h: 72, l: ["Genere el", "informe", "~guía 22"] },
    { tipo: "pregunta", cx: 280, cy: 88, rx: 76, l: ["¿Para qué lo", "quiere?"] },
    { tipo: "paso", x: 424, y: 52, w: 190, h: 72, l: ["«Exportar Excel»", "~para trabajar los datos", "~una hoja por mes"] },
    { tipo: "paso", x: 424, y: 180, w: 190, h: 72, l: ["«Exportar PDF»", "~para imprimirlo", "~o enviarlo"] },
    { tipo: "fin", x: 650, y: 52, w: 190, h: 72, l: ["El archivo queda", "en Descargas", "~el informe que generó"] },
  ],
  flechas: [h(176, 204, 88), h(356, 424, 88), { p: [[280, 136], [280, 216], [424, 216]] },
    h(614, 650, 88, "acento"), { p: [[614, 216], [745, 216], [745, 124]], estilo: "acento" }],
  etiquetas: [{ x: 390, y: 76, t: "EXCEL" }, { x: 352, y: 204, t: "PDF" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 24. Configurar los indicadores
D.push({
  id: "configurar-indicadores", titulo: "Configurar los indicadores", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Configuración de indicadores. Si el indicador ya existe, en su fila presiona los tres puntos y Nueva versión; si no existe, presiona Nuevo indicador. Cambia los datos, como la meta o el semáforo, escribe el motivo del cambio y lo publica. La versión nueva aplica solo a su DDRISS y cuenta desde el próximo cálculo de indicadores; los resultados ya calculados no cambian.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 136, h: 72, l: ["Abra", "Configuración", "~de indicadores"] },
    { tipo: "pregunta", cx: 254, cy: 88, rx: 84, l: ["¿El indicador", "ya existe?"] },
    { tipo: "paso", x: 362, y: 52, w: 150, h: 72, l: ["⋮ › «Nueva", "versión»", "~en su fila"] },
    { tipo: "paso", x: 362, y: 180, w: 150, h: 72, l: ["«Nuevo", "indicador»", "~arriba a la derecha"] },
    { tipo: "paso", x: 536, y: 52, w: 146, h: 72, l: ["Cambie los", "datos", "~y escriba el motivo"] },
    { tipo: "fin", x: 704, y: 52, w: 136, h: 72, l: ["Publíquelo", "~cuenta desde el", "~próximo cálculo"] },
  ],
  flechas: [h(152, 170, 88), h(338, 362, 88), { p: [[254, 136], [254, 216], [362, 216]] }, h(512, 536, 88),
    { p: [[512, 216], [609, 216], [609, 124]] }, h(682, 704, 88, "acento")],
  etiquetas: [{ x: 350, y: 76, t: "SÍ" }, { x: 306, y: 204, t: "NO" }],
  notas: [{ x: 640, y: 206, l: ["Aplica solo a su DDRISS.", "Lo ya calculado no cambia."], ancla: "start" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 25. Gestionar las redes de municipios
D.push({
  id: "redes-municipios", titulo: "Gestionar las redes de municipios", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Redes. Si la red no existe, presiona Nueva red, escribe su nombre y marca sus municipios. Si ya existe, presiona los tres puntos de su fila y Editar para cambiar sus municipios o sus trazadoras. Al guardar, la red se puede elegir en Indicadores. Cada municipio puede estar en una sola red.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Abra", "Redes", "~Administración"] },
    { tipo: "pregunta", cx: 240, cy: 88, rx: 66, l: ["¿La red", "ya existe?"] },
    { tipo: "paso", x: 336, y: 52, w: 150, h: 72, l: ["«Nueva red»", "~arriba a la derecha"] },
    { tipo: "paso", x: 336, y: 180, w: 150, h: 72, l: ["⋮ › «Editar»", "~en su fila"] },
    { tipo: "paso", x: 510, y: 52, w: 160, h: 72, l: ["Nombre y", "municipios", "~marque cada uno"] },
    { tipo: "paso", x: 510, y: 180, w: 160, h: 72, l: ["Cambie", "municipios", "~o trazadoras"] },
    { tipo: "fin", x: 694, y: 52, w: 146, h: 72, l: ["Guarde", "~la red sale en", "~Indicadores"] },
  ],
  flechas: [h(156, 174, 88), h(306, 336, 88), { p: [[240, 136], [240, 216], [336, 216]] }, h(486, 510, 88), h(486, 510, 216),
    h(670, 694, 88, "acento"), { p: [[670, 216], [767, 216], [767, 124]], estilo: "acento" }],
  etiquetas: [{ x: 321, y: 76, t: "NO" }, { x: 288, y: 204, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

D.push({
  id: "registrar-personal", titulo: "Registrar al personal y crear su cuenta", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Usuarios, y presiona Registrar personal. Llena los datos del empleado: nombres, apellidos, CUI, correo y establecimiento. Si la persona va a usar el sistema, marca Crear cuenta de acceso, escribe el nombre de usuario y elige el rol. Al presionar Registrar, el sistema muestra una sola vez la contraseña temporal: usted la anota y se la entrega a la persona. Si no necesita cuenta, el empleado queda registrado sin ella.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 124, h: 72, l: ["Abra", "Usuarios", "~Administración"] },
    { tipo: "paso", x: 160, y: 52, w: 150, h: 72, l: ["«Registrar", "personal»", "~arriba a la derecha"] },
    { tipo: "paso", x: 330, y: 52, w: 160, h: 72, l: ["Datos del", "empleado", "~nombre, CUI, correo"] },
    { tipo: "pregunta", cx: 590, cy: 88, rx: 74, l: ["¿Usará el", "sistema?"] },
    { tipo: "alterno", x: 690, y: 56, w: 150, h: 64, l: ["Se registra", "~sin cuenta"] },
    { tipo: "paso", x: 505, y: 180, w: 170, h: 72, l: ["Crear cuenta", "~usuario, rol y", "~«Registrar»"] },
    { tipo: "fin", x: 694, y: 180, w: 146, h: 72, l: ["Anote la", "contraseña", "~y entréguela"] },
  ],
  flechas: [h(140, 160, 88), h(310, 330, 88), h(490, 516, 88), h(664, 690, 88),
    { p: [[590, 136], [590, 180]], estilo: "acento" }, h(675, 694, 216, "acento")],
  etiquetas: [{ x: 677, y: 76, t: "NO" }, { x: 608, y: 160, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

D.push({
  id: "editar-usuarios", titulo: "Editar, desactivar y restaurar usuarios", alto: 370, yLeyenda: 330,
  desc: "Usted abre Administración, Usuarios, y busca a la persona. Para cambiar sus datos, su establecimiento o su rol, presiona Editar y luego Guardar cambios. Si ya no trabaja, presiona los tres puntos y Desactivar: ya no puede entrar y su historial se conserva. Si regresa, presiona los tres puntos y Restaurar: vuelve a entrar con su contraseña.",
  nodos: [
    { tipo: "inicio", x: 16, y: 128, w: 140, h: 72, l: ["Abra", "Usuarios", "~busque a la persona"] },
    { tipo: "pregunta", cx: 250, cy: 164, rx: 66, l: ["¿Qué", "necesita?"] },
    { tipo: "paso", x: 350, y: 40, w: 190, h: 72, l: ["«Editar»", "~datos, establecimiento", "~o rol"] },
    { tipo: "paso", x: 350, y: 128, w: 190, h: 72, l: ["⋮ › «Desactivar»", "~ya no trabaja aquí"] },
    { tipo: "paso", x: 350, y: 216, w: 190, h: 72, l: ["⋮ › «Restaurar»", "~vuelve a trabajar"] },
    { tipo: "fin", x: 566, y: 40, w: 190, h: 72, l: ["«Guardar", "cambios»"] },
    { tipo: "fin", x: 566, y: 128, w: 190, h: 72, l: ["Ya no puede entrar", "~su historial se conserva"] },
    { tipo: "fin", x: 566, y: 216, w: 190, h: 72, l: ["Vuelve a entrar", "~con su contraseña"] },
  ],
  flechas: [h(156, 184, 164), { p: [[250, 116], [250, 76], [350, 76]] }, h(316, 350, 164), { p: [[250, 212], [250, 252], [350, 252]] },
    h(540, 566, 76), h(540, 566, 164), h(540, 566, 252)],
  etiquetas: [],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"]],
});

D.push({
  id: "desbloquear-cuenta", titulo: "Desbloquear una cuenta o restablecer su contraseña", alto: 330, yLeyenda: 290,
  desc: "Una persona no puede entrar. Usted la busca en Administración, Usuarios. Si recuerda su contraseña y su cuenta dice Bloqueada, presiona los tres puntos y Desbloquear: la persona entra de nuevo con su contraseña. Si no la recuerda, presiona los tres puntos y Restablecer contraseña: el sistema muestra una contraseña temporal que usted le entrega; al entrar, la persona escoge una nueva.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 150, h: 72, l: ["No puede", "entrar", "~búsquela en Usuarios"] },
    { tipo: "pregunta", cx: 280, cy: 88, rx: 88, l: ["¿Recuerda su", "contraseña?"] },
    { tipo: "paso", x: 400, y: 52, w: 190, h: 72, l: ["⋮ › «Desbloquear»", "~si dice Bloqueada"] },
    { tipo: "fin", x: 614, y: 52, w: 226, h: 72, l: ["Entra con", "su contraseña"] },
    { tipo: "paso", x: 400, y: 180, w: 190, h: 72, l: ["⋮ › «Restablecer", "contraseña»"] },
    { tipo: "fin", x: 614, y: 180, w: 226, h: 72, l: ["Entréguele la temporal", "~al entrar escoge", "~una nueva"] },
  ],
  flechas: [h(166, 192, 88), h(368, 400, 88), { p: [[280, 136], [280, 216], [400, 216]] }, h(590, 614, 88, "acento"), h(590, 614, 216, "acento")],
  etiquetas: [{ x: 384, y: 76, t: "SÍ" }, { x: 316, y: 204, t: "NO" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 29. Gestionar el territorio
D.push({
  id: "territorio", titulo: "Gestionar el territorio", alto: 370, yLeyenda: 330,
  desc: "Usted abre Administración, Territorio. Para agregar un municipio nuevo del catálogo del INE, presiona Registrar municipio, elige el departamento y escribe el código INE y el nombre. Para agregar un distrito de salud, presiona Registrar distrito, elige el municipio y escribe el nombre; el código se genera solo. Para cambiar el nombre o desactivar un municipio o un distrito, presiona los tres puntos de su fila. Nada se borra: se desactiva.",
  nodos: [
    { tipo: "inicio", x: 16, y: 128, w: 140, h: 72, l: ["Abra", "Territorio", "~Administración"] },
    { tipo: "pregunta", cx: 250, cy: 164, rx: 66, l: ["¿Qué", "necesita?"] },
    { tipo: "paso", x: 350, y: 40, w: 200, h: 72, l: ["«Registrar", "municipio»", "~nuevo en el INE"] },
    { tipo: "paso", x: 350, y: 128, w: 200, h: 72, l: ["«Registrar", "distrito»", "~elija el municipio"] },
    { tipo: "paso", x: 350, y: 216, w: 200, h: 72, l: ["⋮ › «Cambiar nombre»", "~o «Desactivar»"] },
    { tipo: "fin", x: 576, y: 40, w: 264, h: 72, l: ["«Guardar»", "~el código INE ya no cambia"] },
    { tipo: "fin", x: 576, y: 128, w: 264, h: 72, l: ["«Guardar»", "~el código se genera solo"] },
    { tipo: "fin", x: 576, y: 216, w: 264, h: 72, l: ["Guarde o confirme", "~nada se borra"] },
  ],
  flechas: [h(156, 184, 164), { p: [[250, 116], [250, 76], [350, 76]] }, h(316, 350, 164), { p: [[250, 212], [250, 252], [350, 252]] },
    h(550, 576, 76), h(550, 576, 164), h(550, 576, 252)],
  etiquetas: [],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"]],
});

// 30. Gestionar los establecimientos
D.push({
  id: "establecimientos", titulo: "Gestionar los establecimientos", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Establecimientos. Si el establecimiento no existe, presiona Registrar establecimiento y llena su ubicación, sus datos y sus marcas. Si ya existe, presiona los tres puntos de su fila y Editar para cambiar sus datos o sus marcas. Al guardar, el sistema le da un código. Si un establecimiento cierra, se desactiva desde el mismo menú.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 150, h: 72, l: ["Abra", "Establecimientos", "~Administración"] },
    { tipo: "pregunta", cx: 252, cy: 88, rx: 68, l: ["¿Ya", "existe?"] },
    { tipo: "paso", x: 346, y: 52, w: 160, h: 72, l: ["«Registrar", "establecimiento»", "~arriba a la derecha"] },
    { tipo: "paso", x: 346, y: 180, w: 160, h: 72, l: ["⋮ › «Editar»", "~en su fila"] },
    { tipo: "paso", x: 528, y: 52, w: 156, h: 72, l: ["Ubicación,", "datos y marcas", "~tipo y municipio"] },
    { tipo: "paso", x: 528, y: 180, w: 156, h: 72, l: ["Cambie datos", "o marcas", "~lo demás es fijo"] },
    { tipo: "fin", x: 706, y: 52, w: 134, h: 72, l: ["Guarde", "~el código se", "~genera solo"] },
  ],
  flechas: [h(166, 184, 88), h(320, 346, 88), { p: [[252, 136], [252, 216], [346, 216]] }, h(506, 528, 88), h(506, 528, 216),
    h(684, 706, 88, "acento"), { p: [[684, 216], [773, 216], [773, 124]], estilo: "acento" }],
  etiquetas: [{ x: 333, y: 76, t: "NO" }, { x: 300, y: 204, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 31. Gestionar las vacunas y sus dosis
D.push({
  id: "vacunas", titulo: "Gestionar las vacunas y sus dosis", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Vacunas. Si la vacuna no existe, presiona Registrar vacuna, escribe su código y su nombre, y agrega sus dosis. Si ya existe, presiona los tres puntos de su fila y Editar para cambiar sus datos o sus dosis. Las vacunas son un catálogo nacional. Una vacuna nueva sale en el formulario del reporte solo cuando se publica su esquema de captura.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Abra", "Vacunas", "~Administración"] },
    { tipo: "pregunta", cx: 240, cy: 88, rx: 66, l: ["¿Ya", "existe?"] },
    { tipo: "paso", x: 336, y: 52, w: 160, h: 72, l: ["«Registrar", "vacuna»", "~arriba a la derecha"] },
    { tipo: "paso", x: 336, y: 180, w: 160, h: 72, l: ["⋮ › «Editar»", "~en su fila"] },
    { tipo: "paso", x: 518, y: 52, w: 156, h: 72, l: ["Código, nombre", "y dosis", "~trazadora si aplica"] },
    { tipo: "paso", x: 518, y: 180, w: 156, h: 72, l: ["Cambie datos", "o dosis", "~el código es fijo"] },
    { tipo: "fin", x: 696, y: 52, w: 144, h: 72, l: ["Guarde", "~después publique", "~su esquema"] },
  ],
  flechas: [h(156, 174, 88), h(306, 336, 88), { p: [[240, 136], [240, 216], [336, 216]] }, h(496, 518, 88), h(496, 518, 216),
    h(674, 696, 88, "acento"), { p: [[674, 216], [768, 216], [768, 124]], estilo: "acento" }],
  etiquetas: [{ x: 321, y: 76, t: "NO" }, { x: 288, y: 204, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 32. Gestionar las dimensiones
D.push({
  id: "dimensiones", titulo: "Gestionar las dimensiones", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Dimensiones. Si la dimensión no existe, presiona Nueva dimensión, escribe su código y su nombre, y agrega sus valores. Si ya existe, presiona Editar en su fila para cambiar su nombre o agregar, ordenar, renombrar o desactivar valores. Las dimensiones son un catálogo nacional y se usan al armar los esquemas de captura.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Abra", "Dimensiones", "~Administración"] },
    { tipo: "pregunta", cx: 240, cy: 88, rx: 66, l: ["¿Ya", "existe?"] },
    { tipo: "paso", x: 336, y: 52, w: 160, h: 72, l: ["«Nueva", "dimensión»", "~arriba a la derecha"] },
    { tipo: "paso", x: 336, y: 180, w: 160, h: 72, l: ["«Editar»", "~en su fila"] },
    { tipo: "paso", x: 518, y: 52, w: 156, h: 72, l: ["Código, nombre", "y valores", "~uno por fila"] },
    { tipo: "paso", x: 518, y: 180, w: 156, h: 72, l: ["Cambie el nombre", "o los valores", "~los códigos son fijos"] },
    { tipo: "fin", x: 696, y: 52, w: 144, h: 72, l: ["Guarde", "~úsela en un", "~esquema"] },
  ],
  flechas: [h(156, 174, 88), h(306, 336, 88), { p: [[240, 136], [240, 216], [336, 216]] }, h(496, 518, 88), h(496, 518, 216),
    h(674, 696, 88, "acento"), { p: [[674, 216], [768, 216], [768, 124]], estilo: "acento" }],
  etiquetas: [{ x: 321, y: 76, t: "NO" }, { x: 288, y: 204, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 33. Crear y publicar el esquema de captura de una vacuna
D.push({
  id: "esquemas-captura", titulo: "Crear y publicar el esquema de captura de una vacuna", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Esquemas. Si la vacuna no tiene borrador, presiona Crear borrador, copiando la versión vigente o empezando vacío; si ya tiene, presiona Editar borrador. En el borrador elige las dosis, la desagregación y las secciones, y presiona Guardar borrador. Después presiona Publicar, elige el mes desde el que rige y escribe el motivo, revisa la vista previa y confirma la publicación.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 120, h: 72, l: ["Abra", "Esquemas", "~Administración"] },
    { tipo: "pregunta", cx: 214, cy: 88, rx: 62, l: ["¿Ya tiene", "borrador?"] },
    { tipo: "paso", x: 298, y: 52, w: 136, h: 72, l: ["«Crear", "borrador»", "~copia o vacío"] },
    { tipo: "paso", x: 298, y: 180, w: 136, h: 72, l: ["«Editar", "borrador»"] },
    { tipo: "paso", x: 456, y: 52, w: 140, h: 72, l: ["Dosis, edad", "y secciones", "~«Guardar borrador»"] },
    { tipo: "paso", x: 618, y: 52, w: 104, h: 72, l: ["«Publicar»", "~mes y motivo"] },
    { tipo: "fin", x: 744, y: 52, w: 96, h: 72, l: ["Confirme", "~rige desde", "~ese mes"] },
  ],
  flechas: [h(136, 152, 88), h(276, 298, 88), { p: [[214, 136], [214, 216], [298, 216]] }, h(434, 456, 88),
    { p: [[434, 216], [526, 216], [526, 124]] }, h(596, 618, 88), h(722, 744, 88, "acento")],
  etiquetas: [{ x: 287, y: 76, t: "NO" }, { x: 258, y: 204, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

// 34. Configurar las reglas de validación
D.push({
  id: "reglas-validacion", titulo: "Configurar las reglas de validación", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Reglas de validación. Si la regla no existe, presiona Nueva regla, elige el tipo, la severidad y las vacunas, escribe el mensaje y el motivo, y presiona Crear regla. Si ya existe, presiona los tres puntos de su fila y Nueva versión, cambia lo necesario y presiona Publicar versión. La regla se publica al guardar y aplica solo a su DDRISS.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Abra", "Reglas", "~Administración"] },
    { tipo: "pregunta", cx: 240, cy: 88, rx: 66, l: ["¿Ya", "existe?"] },
    { tipo: "paso", x: 336, y: 52, w: 160, h: 72, l: ["«Nueva regla»", "~arriba a la derecha"] },
    { tipo: "paso", x: 336, y: 180, w: 160, h: 72, l: ["⋮ › «Nueva", "versión»", "~en su fila"] },
    { tipo: "paso", x: 518, y: 52, w: 156, h: 72, l: ["Tipo, severidad", "y mensaje", "~y el motivo"] },
    { tipo: "paso", x: 518, y: 180, w: 156, h: 72, l: ["Cambie lo", "necesario", "~y el motivo"] },
    { tipo: "fin", x: 696, y: 52, w: 144, h: 72, l: ["Publíquela", "~aplica solo a", "~su DDRISS"] },
  ],
  flechas: [h(156, 174, 88), h(306, 336, 88), { p: [[240, 136], [240, 216], [336, 216]] }, h(496, 518, 88), h(496, 518, 216),
    h(674, 696, 88, "acento"), { p: [[674, 216], [768, 216], [768, 124]], estilo: "acento" }],
  etiquetas: [{ x: 321, y: 76, t: "NO" }, { x: 288, y: 204, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

D.push({
  id: "periodos", titulo: "Abrir y gestionar los periodos", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Periodos y elige el año. Si el mes todavía dice Sin abrir, presiona Abrir en su fila, revisa la fecha límite de envío y presiona Abrir mes. Si el mes ya está abierto o en cierre, presiona Cambiar fecha límite, escribe la nueva fecha y presiona Guardar. Desde ese momento los establecimientos de su DDRISS pueden reportar ese mes hasta la fecha límite.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Abra", "Periodos", "~y elija el año"] },
    { tipo: "pregunta", cx: 240, cy: 88, rx: 66, l: ["¿Ya está", "abierto?"] },
    { tipo: "paso", x: 336, y: 52, w: 160, h: 72, l: ["«Abrir»", "~en la fila del mes"] },
    { tipo: "paso", x: 336, y: 180, w: 160, h: 72, l: ["«Cambiar", "fecha límite»", "~en la fila del mes"] },
    { tipo: "paso", x: 518, y: 52, w: 156, h: 72, l: ["Revise la", "fecha límite", "~y «Abrir mes»"] },
    { tipo: "paso", x: 518, y: 180, w: 156, h: 72, l: ["Escriba la", "nueva fecha", "~y «Guardar»"] },
    { tipo: "fin", x: 696, y: 52, w: 144, h: 72, l: ["Ya pueden", "reportar", "~hasta esa fecha"] },
  ],
  flechas: [h(156, 174, 88), h(306, 336, 88), { p: [[240, 136], [240, 216], [336, 216]] }, h(496, 518, 88), h(496, 518, 216),
    h(674, 696, 88, "acento"), { p: [[674, 216], [768, 216], [768, 124]], estilo: "acento" }],
  etiquetas: [{ x: 321, y: 76, t: "NO" }, { x: 288, y: 204, t: "SÍ" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

D.push({
  id: "poblacion-objetivo", titulo: "Registrar o importar la población objetivo", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Población y elige el año. Si tiene el Excel anual de población, presiona Importar desde Excel, elige el archivo, presiona Revisar, revisa la vista previa y presiona Confirmar importación. Si solo cambia un municipio, presiona Editar en su fila, escribe las cantidades y presiona Guardar. La población queda registrada para ese año y es la base de la cobertura.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 140, h: 72, l: ["Abra", "Población", "~y elija el año"] },
    { tipo: "pregunta", cx: 240, cy: 88, rx: 66, l: ["¿Tiene el", "Excel?"] },
    { tipo: "paso", x: 336, y: 52, w: 160, h: 72, l: ["«Importar", "desde Excel»", "~elija el archivo"] },
    { tipo: "paso", x: 336, y: 180, w: 160, h: 72, l: ["«Editar»", "~en la fila del", "~municipio"] },
    { tipo: "paso", x: 518, y: 52, w: 156, h: 72, l: ["«Revisar» y", "«Confirmar»", "~sin errores"] },
    { tipo: "paso", x: 518, y: 180, w: 156, h: 72, l: ["Escriba las", "cantidades", "~y «Guardar»"] },
    { tipo: "fin", x: 696, y: 52, w: 144, h: 72, l: ["Población", "registrada", "~base de la cobertura"] },
  ],
  flechas: [h(156, 174, 88), h(306, 336, 88), { p: [[240, 136], [240, 216], [336, 216]] }, h(496, 518, 88), h(496, 518, 216),
    h(674, 696, 88, "acento"), { p: [[674, 216], [768, 216], [768, 124]], estilo: "acento" }],
  etiquetas: [{ x: 321, y: 76, t: "SÍ" }, { x: 288, y: 204, t: "NO" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"]],
});

D.push({
  id: "auditoria", titulo: "Consultar la auditoría", alto: 330, yLeyenda: 290,
  desc: "Usted abre Administración, Auditoría. Pone los filtros: las fechas, el usuario, el módulo, el tipo de acción o el elemento afectado, y presiona Aplicar. Si encuentra el registro, presiona Ver cambios en su fila para ver el valor anterior y el nuevo. Si no lo encuentra, cambia los filtros y vuelve a aplicar. Si necesita la lista en un archivo, presiona Exportar resultados.",
  nodos: [
    { tipo: "inicio", x: 16, y: 52, w: 150, h: 72, l: ["Abra", "Auditoría", "~Administración"] },
    { tipo: "paso", x: 190, y: 52, w: 164, h: 72, l: ["Ponga los filtros", "y «Aplicar»", "~fechas, usuario, módulo"] },
    { tipo: "pregunta", cx: 454, cy: 88, rx: 76, l: ["¿Encontró", "el registro?"] },
    { tipo: "paso", x: 556, y: 52, w: 144, h: 72, l: ["«Ver cambios»", "~en su fila"] },
    { tipo: "fin", x: 724, y: 52, w: 116, h: 72, l: ["Sabe quién", "y cuándo", "~cambió algo"] },
    { tipo: "alterno", x: 364, y: 192, w: 180, h: 64, l: ["Cambie los filtros", "~u otra página"] },
  ],
  flechas: [h(166, 190, 88), h(354, 378, 88), h(530, 556, 88, "acento"), h(700, 724, 88, "acento"),
    { p: [[454, 136], [454, 192]] }, { p: [[364, 224], [272, 224], [272, 124]], estilo: "regreso" }],
  etiquetas: [{ x: 543, y: 76, t: "SÍ", acento: true }, { x: 470, y: 168, t: "NO" }],
  leyenda: [["inicio", "Inicio o fin"], ["paso", "Lo que usted hace"], ["pregunta", "Lo que decide usted"], ["acento", "Camino esperado"], ["regreso", "Volver a intentar"]],
});

for (const d of D) {
  if (SOLO.length && !SOLO.includes(d.id)) continue;
  fs.writeFileSync(path.join(RAIZ, "diagramas", `${d.id}.html`), pagina(d));
  console.log("diagramas/" + d.id + ".html");
}
if (avisos.length) console.log("\nAVISOS:\n" + avisos.join("\n"));
