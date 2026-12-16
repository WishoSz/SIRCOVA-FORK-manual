// Capturas de la guía 36 (Registrar o importar la población objetivo). Desde la carpeta manual/:
//   node _herramientas/guiones/36-poblacion.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar»: la ventana de editar se captura y se
// cancela; en la importación solo se permite la vista previa (POST .../importaciones/vista-previa, que solo lee el
// archivo y consulta la base) y se cancela sin confirmar.
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026): la población 2026 de prueba
// («Datos de prueba (ficticios)») de los 30 municipios de San Marcos y el archivo _herramientas/datos/
// poblacion-2027-ejemplo.xlsx, con números inventados (se generó con generar-poblacion-ejemplo.mjs dentro del
// contenedor del backend, que trae exceljs).
// Las marcas que imprime al final son un punto de partida: revisarlas con las figuras tal como se ven en el manual.
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { abrir } from "../navegador.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const DIR = process.argv[3] || "capturas/administracion";
const ANCHO = 1440, ALTO = 900, MENU = 240;
const EXCEL = resolve("_herramientas/datos/poblacion-2027-ejemplo.xlsx");

const nav = await abrir({ perfil, soloMirar: true, permitir: [/\/poblaciones-objetivo\/importaciones\/vista-previa/] });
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
  const selectorAnio = `document.querySelector("#contenido [aria-label='Año']")`;
  const botonFila = (t) => `[...(${fila(t, "Población")}).querySelectorAll("button")].find((b) => b.textContent.trim() === "Editar")`;

  // ---------- La población 2026 ----------
  await nav.ir("/administracion/poblacion?anio=2026", 4500);
  await listo("Población objetivo");
  await hasta(`document.querySelectorAll("#contenido tbody tr").length > 5`);
  console.log("  ancho de la página con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  console.log("  columnas:", await nav.js(`[...document.querySelectorAll("#contenido thead th")].map((t) => t.textContent.trim()).join(" | ")`));
  console.log("  contenedor:", JSON.stringify(await nav.caja(`document.querySelector("[data-testid=contenedor-poblacion]")`)),
    "desplazable:", await nav.js(`(() => { const c = document.querySelector("[data-testid=contenedor-poblacion]"); return c.scrollWidth + "x" + c.scrollHeight + " en " + c.clientWidth + "x" + c.clientHeight; })()`));
  // Con el menú a la vista la página mide 240 px más que la ventana (hallazgo 29): la guía pide ocultar el menú.
  const contenedor = `document.querySelector("[data-testid=contenedor-poblacion]")`;
  const disparador = `document.querySelector("[data-sidebar=trigger]")`;
  await pantalla(1300);
  {
    await nav.js("window.scrollTo(0, 0)");
    const r = await union([`document.querySelector("#contenido h1")`, filaN("Población", 5)], 16);
    const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: Math.round(r.y + r.height - 8) };
    await nav.capturar(`${DIR}/240-poblacion.png`, { recorte });
    marcas["240"] = [
      await nav.marca(selectorAnio, recorte, "derecha"),
      await nav.marca(boton("Importar desde Excel"), recorte, "derecha"),
      await nav.marca(disparador, recorte, "derecha"),
    ];
    // Con el menú oculto la página vuelve a medir 1440 y la tabla se ve entera; desplazada al final aparece «Editar».
    await nav.clic(disparador, 1200);
    console.log("  con el menú oculto la página mide:", await nav.js("document.documentElement.scrollWidth"));
    await nav.js(`(${contenedor}).scrollLeft = 99999`);
    await nav.esperar(700);
    const r2 = await union([`document.querySelector("#contenido h1")`, filaN("Población", 5)], 16, { xmin: 0 });
    const recorte2 = { x: 0, y: 0, width: ANCHO, height: Math.round(r2.y + r2.height - 8) };
    await nav.capturar(`${DIR}/241-poblacion-derecha.png`, { recorte: recorte2 });
    marcas["241"] = [
      await nav.marca(`document.querySelectorAll("#contenido thead th")[0]`, recorte2, "derecha", 40),
      await nav.marca(botonFila("Ayutla"), recorte2, "izquierda"),
    ];
    await nav.js(`(${contenedor}).scrollLeft = 0`);
    await nav.clic(disparador, 1200); // el menú vuelve a mostrarse
  }

  // ---------- Editar un municipio (se cancela) ----------
  await pantalla(1100);
  await nav.clic(botonFila("San Marcos"), 1200);
  {
    const r = await union([dialogo], 14, { xmin: 0 });
    console.log("  editar:", JSON.stringify(r), await nav.js(`(${dialogo}).innerText.slice(0, 160).replace(/\\n/g, " | ")`));
    await nav.capturar(`${DIR}/242-editar-poblacion.png`, { recorte: r });
    marcas["242"] = [
      await nav.marca(`document.querySelector("[role=dialog] label")`, r, "derecha"),
      await nav.marca(etiqueta("poblacion-fuente"), r, "derecha"),
    ];
  }
  await nav.clic(boton("Cancelar", "[role=dialog]"), 900);

  // ---------- Importar desde Excel, año 2027 (solo la vista previa) ----------
  await nav.ir("/administracion/poblacion?anio=2027", 4000);
  await listo("Población objetivo");
  await pantalla(2000);
  console.log("  2027:", await nav.js(`[...document.querySelectorAll("#contenido tbody tr")].slice(0, 2).map((f) => f.innerText.replace(/\\s+/g, " ").slice(0, 80)).join(" ;; ")`));
  await nav.clic(boton("Importar desde Excel"), 1200);
  {
    const { result } = await nav.cdp("Runtime.evaluate", { expression: `document.getElementById("importar-archivo")` });
    await nav.cdp("DOM.setFileInputFiles", { objectId: result.objectId, files: [EXCEL] });
    await nav.esperar(600);
    await nav.clic(boton("Revisar", "[role=dialog]"), 500);
    await hasta(`document.querySelector("[aria-label='Resumen de la importación']")`, 15000);
    await nav.esperar(600);
    console.log("  resumen:", await nav.js(`document.querySelector("[aria-label='Resumen de la importación']").textContent`));
    console.log("  avisos:", await nav.js(`[...document.querySelectorAll("[role=dialog] [role=alert]")].map((a) => a.innerText).join(" ;; ")`));
    const d = await nav.caja(dialogo);
    const fin = await nav.caja(`[...document.querySelectorAll("[role=dialog] table tbody tr")][5]`);
    const r = { x: Math.round(d.x), y: Math.round(d.y), width: Math.round(d.width), height: Math.round(fin.y + fin.height - d.y) };
    console.log("  importar:", JSON.stringify(d), JSON.stringify(r), "ancho del contenido:", await nav.js(`(${dialogo}).scrollWidth + " en " + (${dialogo}).clientWidth`));
    await nav.capturar(`${DIR}/243-importar-poblacion.png`, { recorte: r });
    marcas["243"] = [
      await nav.marca(etiqueta("importar-archivo"), r, "derecha"),
      await nav.marca(etiqueta("importar-fuente"), r, "derecha"),
      await nav.marca(boton("Revisar", "[role=dialog]"), r, "arriba"),
      await nav.marca(`document.querySelector("[aria-label='Resumen de la importación']")`, r, "derecha"),
    ];
    // El pie de la ventana, con «Confirmar importación».
    await nav.js(`(${dialogo}).scrollTop = 99999`);
    await nav.js(`(${dialogo}).scrollLeft = 99999`);
    await nav.esperar(500);
    const pie = await union([boton("Confirmar importación", "[role=dialog]"), boton("Cancelar", "[role=dialog]")], 18);
    const d2 = await nav.caja(dialogo);
    const r2 = { x: Math.round(d2.x), y: pie.y - 60, width: Math.round(d2.width), height: Math.round(d2.y + d2.height - pie.y + 60) };
    await nav.capturar(`${DIR}/244-confirmar-importacion.png`, { recorte: r2 });
    marcas["244"] = [await nav.marca(boton("Confirmar importación", "[role=dialog]"), r2, "izquierda")];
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
