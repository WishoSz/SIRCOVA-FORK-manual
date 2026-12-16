// Capturas de la guía 10 «Corregir y reenviar un reporte devuelto». Desde la carpeta manual/:
//   node _herramientas/guiones/10-reporte-devuelto.mjs [perfil-temporal] [usuario] [carpeta-de-capturas]
// Por omisión: usuario cs1201 (establecimiento CS-1201) y capturas/registro. Va después de 05-09-reporte-del-mes.mjs.
// Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema (Docker local del fork), sobre el reporte de diciembre de 2026 del usuario:
//   1. Por la API, como «estadigrafa» (la revisora de la DDRISS): se asigna el reporte (En revisión) y lo devuelve
//      (Corrección solicitada) con una observación general y una sobre Hexavalente.
//   2. En el navegador, como el usuario: abre el reporte devuelto, presiona «Corregir reporte», cambia la 1.ª dosis
//      de Hexavalente de 1 a < 6 años de 9 a 12 (y el total de 147 a 150), guarda, valida y lo vuelve a enviar.
//   El reporte queda ENVIADO otra vez, con las observaciones atendidas. No se puede repetir sin otro reporte enviado.

import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";
import { sesionApi } from "../api.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const usuario = process.argv[3] || "cs1201";
const DIR = process.argv[4] || "capturas/registro";
const PERIODO = 12; // diciembre de 2026 en el Docker del fork
const OBS_GENERAL = "Revise la observación de Hexavalente. El resto del reporte está bien.";
const OBS_HEXA = "En la 1.ª dosis de 1 a < 6 años anotaron 9, pero el registro diario del centro dice 12. Corrija esa cantidad y también el total de la tarjeta C.";

// ---------- 1. La revisora devuelve el reporte (API) ----------
const yo = await sesionApi(usuario);
const misReportes = await yo.llamar("GET", `/reportes?periodoId=${PERIODO}&porPagina=10`);
await yo.salir();
const mio = misReportes.elementos[0];
if (!mio) throw new Error(`${usuario} no tiene reporte de diciembre: corra antes 05-09-reporte-del-mes.mjs`);
const codigo = mio.establecimiento.codigo;

const rev = await sesionApi("estadigrafa");
try {
  let det = await rev.llamar("GET", `/reportes/${mio.id}`);
  console.log(`Reporte ${mio.id} (${codigo}): ${det.estado}`);
  if (det.estado === "ENVIADO") {
    det = await rev.llamar("POST", `/reportes/${mio.id}/transiciones`, { estadoDestino: "EN_REVISION", versionFila: det.versionFila, revisorId: rev.usuario.id });
    console.log("  → En revisión");
  }
  if (det.estado !== "EN_REVISION") throw new Error(`El reporte está en ${det.estado}; se esperaba Enviado o En revisión.`);
  const hexa = det.vacunas.find((v) => v.vacuna.codigo === "HEXA");
  det = await rev.llamar("POST", `/reportes/${mio.id}/transiciones`, {
    estadoDestino: "CORRECCION_SOLICITADA", versionFila: det.versionFila,
    observaciones: [{ vacunaId: null, texto: OBS_GENERAL }, { vacunaId: hexa.vacuna.id, texto: OBS_HEXA }],
  });
  console.log("  → Corrección solicitada");
} finally { await rev.salir(); }

// ---------- 2. El establecimiento corrige y reenvía (navegador) ----------
const nav = await abrir({ perfil });
const marcas = {};
const textos = {};
const caja = async (expr, m = 16) => {
  const c = await nav.caja(expr);
  if (!c) throw new Error(`No encontré: ${expr}`);
  return { x: Math.max(0, Math.round(c.x - m)), y: Math.max(0, Math.round(c.y - m)), width: Math.round(c.width + 2 * m), height: Math.round(c.height + 2 * m) };
};
const union = async (exprs, m = 16) => {
  const cs = [];
  for (const e of exprs) { const c = await nav.caja(e); if (!c) throw new Error(`No encontré: ${e}`); cs.push(c); }
  const x1 = Math.min(...cs.map((c) => c.x)), y1 = Math.min(...cs.map((c) => c.y));
  const x2 = Math.max(...cs.map((c) => c.x + c.width)), y2 = Math.max(...cs.map((c) => c.y + c.height));
  return { x: Math.max(0, Math.round(x1 - m)), y: Math.max(0, Math.round(y1 - m)), width: Math.round(x2 - x1 + 2 * m), height: Math.round(y2 - y1 + 2 * m) };
};
const palabra = (t, raiz = "#contenido") => `(() => { const w = document.createTreeWalker(document.querySelector(${JSON.stringify(raiz)}), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (n.nodeValue.trim().startsWith(${JSON.stringify(t)}) && n.parentElement.offsetParent) { const r = document.createRange(); r.selectNodeContents(n); return r; } return null; })()`;
const fila = (mes) => `[...document.querySelectorAll("#contenido tbody tr")].find((f) => f.textContent.includes(${JSON.stringify(mes)}))`;
const pestana = (t) => `[...document.querySelectorAll("[role=tab]")].find((e) => e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const panel = `document.querySelector("[role=tabpanel][data-state=active]")`;
const celdaA = (i) => `[...${panel}.querySelectorAll("table")].filter((t) => !(t.getAttribute("aria-label") || "").startsWith("Otros municipios")).flatMap((t) => [...t.querySelectorAll("input[data-celda]")])[${i}]`;
const boton = (t) => `__porTexto(${JSON.stringify(t)}, "button")`;
const aviso = (titulo) => `[...document.querySelectorAll("#contenido [data-slot=alert], #contenido [role=note], #contenido [role=alert]")].find((e) => e.textContent.includes(${JSON.stringify(titulo)}))`;
const avisos = () => nav.js(`[...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.innerText).join(" | ")`);
const vaciarYEscribir = async (expr, valor) => {
  await nav.js(`(() => { const c = ${expr}; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(c, ""); c.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  await nav.escribir(expr, valor, 500);
};

try {
  const ruta = await nav.entrar(usuario);
  if (ruta !== "/inicio") throw new Error(`Esperaba /inicio y llegó a ${ruta}`);
  await nav.esperar(1500);
  textos.inicio = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 700);

  // Mis reportes: la fila amarilla
  await nav.clic(`__porTexto("Mis reportes", "a")`, 3500);
  textos.misReportes = await nav.js(`document.querySelector("#contenido").innerText`);
  let r = await union([`document.querySelector("#contenido h1")`, fila("Diciembre de 2026"), `${fila("Septiembre de 2026")} || ${fila("Diciembre de 2026")}`], 20);
  r = { ...r, x: Math.max(r.x, 204), width: 1440 - 16 - Math.max(r.x, 204) };
  await nav.capturar(`${DIR}/20-mis-reportes-devuelto.png`, { recorte: r });
  marcas["20-mis-reportes-devuelto"] = [
    await nav.marca(palabra("Devuelto para corrección", "#contenido tbody"), r, "derecha", 14),
    await nav.marca(`[...${fila("Diciembre de 2026")}.querySelectorAll("a, button")].find((e) => e.textContent.trim() === "Abrir")`, r, "arriba", 12),
  ];

  // El reporte devuelto
  await nav.clic(`[...${fila("Diciembre de 2026")}.querySelectorAll("a, button")].find((e) => e.textContent.trim() === "Abrir")`, 5000);
  textos.devuelto = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 1200);
  r = await nav.capturar(`${DIR}/21-reporte-devuelto.png`);
  marcas["21-reporte-devuelto"] = [
    await nav.marca(palabra("Devuelto para corrección"), r, "derecha", 14),
    await nav.marca(boton("Corregir reporte"), r, "arriba", 12),
    await nav.marca(palabra("Observación del revisor"), r, "derecha", 14),
    await nav.marca(pestana("Hexavalente"), r, "abajo", 12),
  ];

  // La observación sobre Hexavalente
  await nav.clic(pestana("Hexavalente"), 1000);
  const obsHexa = aviso("Observación del revisor sobre Hexavalente");
  r = await caja(obsHexa, 14);
  r = { ...r, x: Math.max(r.x, 204) };
  await nav.capturar(`${DIR}/22-observacion-hexavalente.png`, { recorte: r });
  textos.obsHexa = await nav.js(`${obsHexa}.innerText`);

  // Corregir reporte
  await nav.clic(boton("Corregir reporte"), 1500);
  textos.trasCorregir = await avisos();
  await nav.esperar(3500);
  r = await nav.capturar(`${DIR}/23-corrigiendo.png`);
  textos.corrigiendo = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 900);
  textos.barraCorrigiendo = await nav.js(`document.querySelector(".sticky.bottom-0")?.innerText`);

  // La corrección: 1.ª dosis de 1 a < 6 años (2.ª casilla) y el total de la tarjeta C
  await nav.clic(pestana("Hexavalente"), 1000);
  await vaciarYEscribir(celdaA(1), "12");
  const total = `${panel}.querySelector("#campo-total_dosis_declarado")`;
  await vaciarYEscribir(total, "150");
  await nav.js(`${celdaA(1)}.scrollIntoView({ block: "center" })`);
  await nav.esperar(500);
  const tarjetaA = `${celdaA(1)}.closest("[data-slot=card]")`;
  r = await union([`${tarjetaA}.querySelector("table")`, `${celdaA(1)}`], 12);
  r = { ...r, x: Math.max(r.x, 204) };
  await nav.capturar(`${DIR}/24-correccion.png`, { recorte: r });
  marcas["24-correccion"] = [await nav.marca(celdaA(1), r, "derecha", 16)];

  // Guardar, validar y reenviar (espera a que cada paso termine; deja registro por si algo falla)
  const barra = () => nav.js(`document.querySelector(".sticky.bottom-0")?.innerText.replace(/\\s+/g, " ")`);
  const hasta = async (cond, ms = 15000) => { for (let t = 0; t < ms; t += 500) { if (await nav.js(cond)) return true; await nav.esperar(500); } return false; };
  await nav.clic(boton("Guardar borrador"), 1500);
  await hasta(`!document.querySelector(".sticky.bottom-0")?.innerText.includes("Cambios sin guardar") && !document.querySelector(".sticky.bottom-0")?.innerText.includes("Guardando")`);
  textos.trasGuardar = await avisos();
  textos.barraTrasGuardar = await barra();
  console.error("barra tras guardar:", textos.barraTrasGuardar, "·", textos.trasGuardar);
  await nav.esperar(1500);
  // Arriba de la página: si se bajó, el panel fijo de validación queda debajo del encabezado y su botón tapado
  // (hallazgo anotado en AVANCE.md). Es lo mismo que la guía pide hacer al usuario.
  await nav.js(`window.scrollTo(0, 0)`);
  await nav.esperar(500);
  await nav.clic(boton("Validar reporte"), 1500);
  await hasta(`document.querySelector("[aria-labelledby=titulo-validacion]")?.innerText.includes("Validada a las")`);
  await nav.esperar(1000);
  textos.validacion = await nav.js(`document.querySelector("[aria-labelledby=titulo-validacion]")?.innerText`);
  textos.barraValidada = await barra();
  console.error("validación:", textos.validacion.replace(/\s+/g, " "), "· barra:", textos.barraValidada, "· avisos:", await avisos());
  if (await nav.js(`${boton("Enviar a revisión")}.disabled`)) throw new Error("«Enviar a revisión» sigue desactivado: " + textos.barraValidada);
  await nav.clic(boton("Enviar a revisión"), 1200);
  textos.dialogo = await nav.js(`document.querySelector("[role=alertdialog]")?.innerText`);
  await nav.clic(`__porTexto("Enviar", "[role=alertdialog] button")`, 1500);
  textos.trasEnviar = await avisos();
  await nav.esperar(4000);
  textos.reenviado = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 400);

  console.log(JSON.stringify({ marcas, textos }, null, 2));
} finally {
  await nav.cerrar();
}
