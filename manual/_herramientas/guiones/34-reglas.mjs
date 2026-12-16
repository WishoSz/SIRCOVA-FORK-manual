// Capturas de la guía 34 (Configurar las reglas de validación). Desde la carpeta manual/:
//   node _herramientas/guiones/34-reglas.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se
// bloquea): el panel de la regla nueva se llena, se captura y se cierra sin guardar; el diálogo de desactivar se
// cancela. No se publican versiones de las reglas de la semilla (la HU-25 las usa).
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026): las reglas de la semilla
// (reglas_validacion de MongoDB), la versión 2 de VARIACION_HISTORICA de DDRISS_SM y la regla de prueba RANGO_01
// (inactiva, se oculta en pantalla). La regla nueva del panel, de rango de dosis para la BCG, es solo de ejemplo.
// Las marcas que imprime al final son un punto de partida: revisarlas con las figuras tal como se ven en el manual.
import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const DIR = process.argv[3] || "capturas/administracion";
const ANCHO = 1440, ALTO = 900, MENU = 240;

const nav = await abrir({ perfil, soloMirar: true });
const marcas = {};

// ---------- Ayudantes ----------
const hasta = async (cond, ms = 15000) => { for (let t = 0; t < ms; t += 400) { if (await nav.js(`!!(${cond})`)) return true; await nav.esperar(400); } return false; };
const union = async (exprs, m = 16, { xmin = MENU, xmax = ANCHO, ymin = 0, ymax = 8000 } = {}) => {
  const cs = [];
  for (const e of exprs) { const c = await nav.caja(e); if (!c) throw new Error(`No encontré: ${e}`); cs.push(c); }
  const x1 = Math.max(xmin, Math.min(...cs.map((c) => c.x)) - m), y1 = Math.max(ymin, Math.min(...cs.map((c) => c.y)) - m);
  const x2 = Math.min(xmax, Math.max(...cs.map((c) => c.x + c.width)) + m), y2 = Math.min(ymax, Math.max(...cs.map((c) => c.y + c.height)) + m);
  return { x: Math.round(x1), y: Math.round(y1), width: Math.round(x2 - x1), height: Math.round(y2 - y1) };
};
const pantalla = async (alto) => {
  await nav.cdp("Emulation.setDeviceMetricsOverride", { width: ANCHO, height: alto, deviceScaleFactor: 2, mobile: false });
  await nav.esperar(800);
};
const boton = (t, raiz = "") => `__porTexto(${JSON.stringify(t)}, "${raiz ? raiz + " " : ""}button, ${raiz ? raiz + " " : ""}a")`;
const h1 = `document.querySelector("#contenido h1")`;
const porId = (id) => `document.getElementById(${JSON.stringify(id)})`;
const tabla = (t) => `document.querySelector("#contenido table[aria-label='${t}']")`;
const fila = (t, tab) => `[...document.querySelectorAll("#contenido ${tab ? `table[aria-label='${tab}'] ` : ""}tbody tr")].find((f) => f.textContent.includes(${JSON.stringify(t)}))`;
const opcion = (t) => `[...document.querySelectorAll("[role=option]")].find((e) => e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const itemMenu = (t) => `[...document.querySelectorAll("[role=menuitem]")].find((e) => e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const tarjeta = (t) => `[...document.querySelectorAll("#contenido [data-slot=card]")].find((c) => c.querySelector("[data-slot=card-title]")?.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const dialogo = `document.querySelector("[role=dialog], [role=alertdialog]")`;
const etiqueta = (id) => `document.querySelector("label[for='${id}']")`;
const listo = (t, ms) => hasta(`document.body.innerText.includes(${JSON.stringify(t)})`, ms);
const filaN = (tab, n) => `[...document.querySelectorAll("#contenido table[aria-label='${tab}'] tbody tr")].filter((f) => f.offsetParent)[${n}]`;
const ultimaN = (tab, n) => `[...document.querySelectorAll("#contenido table[aria-label='${tab}'] tbody tr")].filter((f) => f.offsetParent).at(-${n})`;
const ocultar = (t) => nav.js(`(() => { const f = ${fila(t)}; if (f) f.style.display = "none"; return !!f; })()`);
const elegir = async (idCampo, texto) => { await nav.clic(porId(idCampo), 900); await nav.clic(opcion(texto), 900); };

try {
  console.log("Entró a", await nav.entrar("admin.prueba"));
  const porAria = (t) => `document.querySelector("[aria-label='${t}']")`;
  const cerrar = async () => { await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`); await nav.esperar(600); };
  const panel = `document.querySelector("[role=dialog]")`;

  // ---------- La lista ----------
  await nav.ir("/administracion/reglas", 4500);
  await listo("Reglas que aplican a su DDRISS");
  console.log("  ancho de la página con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  console.log("  filas:", await nav.js(`[...document.querySelectorAll("#contenido tbody tr")].map((f) => f.innerText.replace(/\\s+/g, " ")).join(" ;; ")`));
  console.log("  oculta la regla de prueba:", await ocultar("RANGO_01"));
  await pantalla(1300);
  {
    await nav.js("window.scrollTo(0, 0)");
    const c = await nav.caja(`document.querySelector("#contenido table")`);
    const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: Math.round(c.y + c.height + 14) };
    await nav.capturar(`${DIR}/220-reglas.png`, { recorte });
    marcas["220"] = [
      await nav.marca(boton("Nueva regla"), recorte, "izquierda"),
      await nav.marca(`(${fila("VARIACION_HISTORICA")}).cells[1]`, recorte, "centro"),
      await nav.marca(`(${fila("VARIACION_HISTORICA")}).cells[3]`, recorte, "centro"),
      await nav.marca(porAria("Acciones de VARIACION_HISTORICA"), recorte, "izquierda", 14),
    ];
  }
  // El menú de VARIACION_HISTORICA.
  await nav.clic(porAria("Acciones de VARIACION_HISTORICA"), 900);
  {
    const r = await union([fila("VARIACION_HISTORICA"), `document.querySelector("[role=menu]")`], 12);
    r.y += 12; r.height -= 12; // sin asomar la fila de arriba
    const recorte = { ...r, x: MENU, width: ANCHO - MENU };
    await nav.capturar(`${DIR}/221-menu-regla.png`, { recorte });
    console.log("  menú:", await nav.js(`document.querySelector("[role=menu]").innerText.replace(/\\n/g, " | ")`));
  }
  // El historial de esa regla.
  await nav.clic(itemMenu("Historial"), 2000);
  {
    const r = await union([panel], 0, { xmin: 0 });
    console.log("  historial:", JSON.stringify(r));
    await nav.capturar(`${DIR}/222-historial-regla.png`, { recorte: { ...r, height: Math.min(r.height, 700) } });
  }
  await cerrar();

  // ---------- Nueva regla (se llena y se cierra sin guardar) ----------
  await pantalla(2200);
  await nav.clic(boton("Nueva regla"), 1500);
  await nav.clic(porId("regla-tipo"), 800);
  console.log("  tipos:", await nav.js(`[...document.querySelectorAll("[role=option]")].map((o) => o.textContent.trim()).join(", ")`));
  await nav.clic(opcion("Rango de valores"), 900);
  await nav.escribir(porId("regla-nombre"), "Rango de dosis de BCG en el mes");
  await nav.clic(porId("severidad-ADVERTENCIA"), 400);
  await nav.clic(porId("vacunas-elegir"), 600);
  await nav.clic(porId("vacuna-BCG"), 400);
  await nav.escribir(porId("parametro-maximo"), "00"); // el ejemplo trae 1: queda 100
  await nav.escribir(porId("regla-motivo"), "Avisar cuando la BCG del mes sale fuera de lo esperado.");
  {
    const p = await nav.caja(panel);
    console.log("  panel:", JSON.stringify(p), "alto del contenido:", await nav.js(`(${panel}).scrollHeight`));
    const corte = await nav.caja(`document.querySelector("#regla-mensaje")`);
    const r1 = { x: Math.round(p.x), y: 0, width: Math.round(p.width), height: Math.round(corte.y - 30) };
    await nav.capturar(`${DIR}/223-nueva-regla.png`, { recorte: r1 });
    marcas["223"] = [
      await nav.marca(etiqueta("regla-tipo"), r1, "derecha"),
      await nav.marca(etiqueta("regla-nombre"), r1, "derecha"),
      await nav.marca(porId("severidad-ADVERTENCIA"), r1, "derecha", 200),
      await nav.marca(porId("vacuna-BCG"), r1, "derecha", 70),
      await nav.marca(etiqueta("parametro-minimo"), r1, "derecha"),
    ];
    const fin = await nav.caja(boton("Crear regla"));
    const r2 = { x: Math.round(p.x), y: Math.round(corte.y - 38), width: Math.round(p.width), height: Math.round(fin.y + fin.height + 20 - (corte.y - 38)) };
    await nav.capturar(`${DIR}/224-mensaje-regla.png`, { recorte: r2 });
    marcas["224"] = [
      await nav.marca(etiqueta("regla-mensaje"), r2, "derecha"),
      await nav.marca(porAria("Insertar Vacuna") + ` || [...document.querySelectorAll("[aria-label^='Insertar']")][0]`, r2, "derecha"),
      await nav.marca(etiqueta("regla-motivo"), r2, "derecha"),
      await nav.marca(boton("Crear regla"), r2, "izquierda"),
    ];
  }
  await cerrar();
  if (await nav.js(`!!document.querySelector("[role=alertdialog]")`)) {
    console.log("  aviso al cerrar:", await nav.js(`document.querySelector("[role=alertdialog]").innerText.replace(/\\n/g, " | ")`));
    await nav.clic(`[...document.querySelectorAll("[role=alertdialog] button")].find((b) => b.textContent.trim() !== "Seguir editando")`, 900);
  }
  await pantalla(ALTO);

  // ---------- Desactivar (se cancela) ----------
  await nav.clic(porAria("Acciones de VARIACION_HISTORICA"), 900);
  await nav.clic(itemMenu("Desactivar"), 1200);
  {
    const r = await union([`document.querySelector("[role=alertdialog]")`], 14, { xmin: 0 });
    await nav.capturar(`${DIR}/225-desactivar-regla.png`, { recorte: r });
  }
  await nav.clic(boton("Cancelar", "[role=alertdialog]"), 900);

  console.log("\nMarcas:");
  for (const [k, v] of Object.entries(marcas)) console.log(k, JSON.stringify(v));
  if (nav.bloqueadas.length) console.log("Llamadas bloqueadas:", nav.bloqueadas.length);
} finally {
  const saliendo = nav.salir().catch(() => {});
  await nav.esperar(2500);
  await nav.cdp("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
  await saliendo;
  await nav.cerrar();
}
