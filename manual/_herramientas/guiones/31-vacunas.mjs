// Capturas de la guía 31 (Gestionar las vacunas y sus dosis). Desde la carpeta manual/:
//   node _herramientas/guiones/31-vacunas.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se
// bloquea): el formulario de la vacuna nueva y el diálogo de la dosis se llenan, se capturan y se cancelan. Las
// vacunas son un catálogo nacional: no se toca ninguna.
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026): las 21 vacunas activas de la semilla
// (se ve la Hexavalente). Las vacunas de prueba del equipo están inactivas y no salen, porque la lista se filtra por
// «Activas». La vacuna nueva del formulario, «Meningococo» (MENINGO), es solo de ejemplo.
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

  // ---------- La lista ----------
  await nav.ir("/administracion/vacunas", 4500);
  await listo("Vacunas y dosis");
  await nav.clic(porAria("Filtrar por estado"), 800);
  await nav.clic(opcion("Activas"), 1500);
  console.log("  ancho de la página de vacunas con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  await pantalla(1100);
  {
    await nav.js("window.scrollTo(0, 0)");
    const c = await nav.caja(filaN("Vacunas", 4));
    const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: Math.round(c.y + c.height + 2) };
    await nav.capturar(`${DIR}/190-vacunas.png`, { recorte });
    marcas["190"] = [
      await nav.marca(`document.querySelector("#contenido [data-slot=card-description]")`, recorte, "derecha"),
      await nav.marca(boton("Registrar vacuna"), recorte, "izquierda"),
      await nav.marca(`(${fila("Hexavalente", "Vacunas")}).cells[3]`, recorte, "derecha", -200),
      await nav.marca(`(${fila("Hexavalente", "Vacunas")}).querySelector("button")`, recorte, "izquierda", 14),
    ];
  }
  // El diálogo de desactivar la Hexavalente (se cancela).
  await nav.clic(porAria("Acciones de HEXA"), 900);
  await nav.clic(itemMenu("Desactivar"), 1200);
  {
    const r = await union([`document.querySelector("[role=alertdialog]")`], 14, { xmin: 0 });
    await nav.capturar(`${DIR}/192-desactivar-vacuna.png`, { recorte: r });
  }
  await nav.clic(boton("Cancelar", "[role=alertdialog]"), 900);

  // ---------- Registrar vacuna (se llena y se cancela) ----------
  await nav.clic(boton("Registrar vacuna"), 3000);
  await listo("Datos de la vacuna");
  await pantalla(1800);
  await nav.escribir(porId("codigo"), "MENINGO");
  await nav.escribir(porId("nombre"), "Meningococo");
  await nav.clic(porAria("Tipo de la dosis 1"), 700); await nav.clic(opcion("Dosis"), 700);
  await nav.clic(boton("Agregar dosis"), 700);
  await nav.clic(porAria("Tipo de la dosis 2"), 700); await nav.clic(opcion("Dosis"), 700);
  await nav.clic(boton("Agregar dosis"), 700);
  await nav.clic(porAria("Tipo de la dosis 3"), 700); await nav.clic(opcion("Refuerzo"), 700);
  await nav.clic(porAria("Trazadora (dosis 2)"), 500);
  {
    const recorte = await union([`document.querySelector("#contenido a")`, h1, tarjeta("Datos de la vacuna")], 16);
    await nav.capturar(`${DIR}/193-registrar-vacuna.png`, { recorte });
    marcas["193"] = [
      await nav.marca(etiqueta("codigo"), recorte, "derecha", 40),
      await nav.marca(etiqueta("orden-informe"), recorte, "derecha", 40),
      await nav.marca(etiqueta("nombre"), recorte, "derecha", 40),
    ];
  }
  {
    const r = await union([tarjeta("Dosis"), boton("Registrar vacuna"), boton("Cancelar")], 16);
    await nav.capturar(`${DIR}/194-dosis-nueva.png`, { recorte: r });
    marcas["194"] = [
      await nav.marca(porAria("Tipo de la dosis 1"), r, "arriba"),
      await nav.marca(porAria("Nombre de la dosis 1"), r, "arriba"),
      await nav.marca(porAria("Trazadora (dosis 2)"), r, "derecha", 90),
      await nav.marca(`[...document.querySelectorAll("[aria-label='Dosis de la vacuna'] li")][1].querySelector("[data-slot=badge]:nth-of-type(2)")`, r, "derecha"),
      await nav.marca(boton("Agregar dosis"), r, "derecha"),
    ];
  }
  await nav.clic(boton("Cancelar"), 1000);
  if (await nav.js(`!!document.querySelector("[role=alertdialog]")`)) await nav.clic(boton("Salir sin guardar", "[role=alertdialog]"), 2500);
  await pantalla(ALTO);

  // ---------- Editar la Hexavalente (solo se mira) ----------
  await nav.ir("/administracion/vacunas", 4500);
  await listo("Vacunas y dosis");
  await nav.clic(porAria("Acciones de HEXA"), 900);
  await nav.clic(itemMenu("Editar"), 3000);
  await listo("Datos de la vacuna");
  await pantalla(1500);
  await nav.clic(porAria("Acciones de R1"), 900);
  {
    const r = await union([tarjeta("Dosis"), `document.querySelector("[role=menu]")`], 16);
    await nav.capturar(`${DIR}/195-dosis-hexavalente.png`, { recorte: r });
    marcas["195"] = [
      await nav.marca(boton("Agregar dosis"), r, "izquierda"),
      await nav.marca(`(${fila("D3", "Dosis")}).cells[3]`, r, "derecha", -120),
      await nav.marca(itemMenu("Editar"), r, "izquierda", 4),
      await nav.marca(itemMenu("Desactivar"), r, "izquierda", 4),
    ];
  }
  await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  await nav.esperar(500);
  await nav.clic(boton("Agregar dosis"), 1200);
  await nav.clic(porId("dosis-tipo"), 700); await nav.clic(opcion("Refuerzo"), 900);
  {
    const r = await union([dialogo], 12, { xmin: 0 });
    await nav.capturar(`${DIR}/196-agregar-dosis.png`, { recorte: r });
    marcas["196"] = [
      await nav.marca(etiqueta("dosis-tipo"), r, "derecha"),
      await nav.marca(`document.querySelector("[aria-label='Código de la dosis']")`, r, "derecha"),
      await nav.marca(etiqueta("dosis-trazadora"), r, "derecha"),
    ];
  }
  await nav.clic(boton("Cancelar", "[role=dialog]"), 900);

  console.log("\nMarcas:");
  for (const [k, v] of Object.entries(marcas)) console.log(k, JSON.stringify(v));
  if (nav.bloqueadas.length) console.log("Llamadas bloqueadas:", nav.bloqueadas.length);
} finally {
  // Si quedó un formulario con cambios, el navegador pregunta antes de salir: se acepta para no quedar trabado.
  const saliendo = nav.salir().catch(() => {});
  await nav.esperar(2500);
  await nav.cdp("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
  await saliendo;
  await nav.cerrar();
}
