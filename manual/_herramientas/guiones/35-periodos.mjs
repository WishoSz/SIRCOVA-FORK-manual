// Capturas de la guía 35 (Abrir y gestionar los periodos). Desde la carpeta manual/:
//   node _herramientas/guiones/35-periodos.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se
// bloquea): los diálogos de abrir un mes, de cambiar la fecha límite y de crear un año se capturan y se cancelan.
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026): el año 2026 de la DDRISS San Marcos
// (meses cerrados, septiembre en cierre y diciembre abierto) y el año 2027 (sus 12 meses sin abrir).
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
  const dialogoDe = (t) => `[...document.querySelectorAll("[role=dialog]")].find((d) => d.innerText.includes(${JSON.stringify(t)}))`;
  const botonFila = (mes, t) => `[...(${fila(mes, "Periodos")}).querySelectorAll("button")].find((b) => b.textContent.trim() === ${JSON.stringify(t)})`;
  const selectorAnio = `document.querySelector("#contenido [aria-label='Año']")`;

  // ---------- El año 2026 ----------
  await nav.ir("/administracion/periodos?anio=2026", 4500);
  await listo("Periodos de reporte");
  console.log("  ancho de la página con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  console.log("  filas 2026:", await nav.js(`[...document.querySelectorAll("#contenido tbody tr")].map((f) => f.innerText.replace(/\\s+/g, " ")).join(" ;; ")`));
  await pantalla(1300);
  {
    await nav.js("window.scrollTo(0, 0)");
    const c = await nav.caja(`document.querySelector("#contenido table")`);
    const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: Math.round(c.y + c.height + 14) };
    await nav.capturar(`${DIR}/230-periodos.png`, { recorte });
    marcas["230"] = [
      await nav.marca(boton("Crear año"), recorte, "izquierda"),
      await nav.marca(selectorAnio, recorte, "derecha"),
      await nav.marca(`(${fila("Septiembre", "Periodos")}).cells[3]`, recorte, "centro"),
      await nav.marca(botonFila("Diciembre", "Cambiar fecha límite"), recorte, "izquierda"),
    ];
  }

  // ---------- Cambiar la fecha límite de un mes en cierre (se cancela) ----------
  await pantalla(ALTO);
  await nav.clic(botonFila("Septiembre", "Cambiar fecha límite"), 1200);
  {
    const r = await union([dialogo], 14, { xmin: 0 });
    await nav.capturar(`${DIR}/233-cambiar-fecha.png`, { recorte: r });
    console.log("  diálogo cambiar:", await nav.js(`(${dialogo}).innerText.replace(/\\n/g, " | ")`));
    marcas["233"] = [
      await nav.marca(etiqueta("periodo-fecha-limite"), r, "derecha"),
      await nav.marca(boton("Guardar", "[role=dialog]"), r, "izquierda"),
    ];
  }
  await nav.clic(boton("Cancelar", "[role=dialog]"), 900);

  // ---------- El año 2027: meses sin abrir ----------
  await nav.clic(selectorAnio, 900);
  await nav.clic(opcion("2027"), 1500);
  console.log("  filas 2027:", await nav.js(`[...document.querySelectorAll("#contenido tbody tr")].slice(0, 3).map((f) => f.innerText.replace(/\\s+/g, " ")).join(" ;; ")`));
  {
    const r = await union([selectorAnio, filaN("Periodos", 3)], 14);
    r.height -= 13; // sin asomar la quinta fila
    const recorte = { ...r, x: MENU, width: ANCHO - MENU };
    await nav.capturar(`${DIR}/231-anio-sin-abrir.png`, { recorte });
    marcas["231"] = [
      await nav.marca(`(${fila("Enero", "Periodos")}).cells[3]`, recorte, "centro"),
      await nav.marca(botonFila("Enero", "Abrir"), recorte, "izquierda"),
    ];
  }
  // Abrir enero 2027 (se cancela).
  await nav.clic(botonFila("Enero", "Abrir"), 1200);
  {
    const r = await union([dialogo], 14, { xmin: 0 });
    await nav.capturar(`${DIR}/232-abrir-mes.png`, { recorte: r });
    console.log("  diálogo abrir:", await nav.js(`(${dialogo}).innerText.replace(/\\n/g, " | ")`), "fecha:", await nav.js(`${porId("periodo-fecha-limite")}.value`));
    marcas["232"] = [
      await nav.marca(etiqueta("periodo-fecha-limite"), r, "derecha"),
      await nav.marca(boton("Abrir mes", "[role=dialog]"), r, "izquierda"),
    ];
  }
  await nav.clic(boton("Cancelar", "[role=dialog]"), 900);

  // ---------- Crear año (se cancela) ----------
  console.log("  Crear año habilitado:", await nav.js(`!(${boton("Crear año")}).disabled`));
  await nav.clic(boton("Crear año"), 1200);
  await nav.clic(porId("periodo-anio-nuevo"), 900);
  console.log("  años por crear:", await nav.js(`[...document.querySelectorAll("[role=option]")].map((o) => o.textContent.trim()).join(", ")`));
  await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  await nav.esperar(700);
  if (!(await nav.js(`!!(${dialogoDe("Crear año")})`))) { await nav.clic(boton("Crear año"), 1200); }
  {
    const r = await union([dialogoDe("Crear año")], 14, { xmin: 0 });
    await nav.capturar(`${DIR}/234-crear-anio.png`, { recorte: r });
    marcas["234"] = [
      await nav.marca(etiqueta("periodo-anio-nuevo"), r, "derecha"),
      await nav.marca(boton("Crear año", "[role=dialog]"), r, "izquierda"),
    ];
  }
  await nav.clic(boton("Cancelar", "[role=dialog]"), 900);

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
