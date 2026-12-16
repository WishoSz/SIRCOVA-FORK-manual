// Capturas de las guías 29 (Gestionar el territorio) y 30 (Gestionar los establecimientos). Desde la carpeta manual/:
//   node _herramientas/guiones/29-30-territorio.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se
// bloquea): los diálogos y el formulario se llenan, se capturan y se cancelan. El catálogo de municipios es el del
// INE y no se toca.
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026): los 30 municipios de San Marcos con
// un distrito cada uno, el 9999 «Migrantes / fuera de San Marcos», Coatepeque (externo) y los 40 establecimientos de
// la semilla. Se ocultan en pantalla los restos inactivos de las pruebas del equipo: el municipio «Prueba manual SPEC
// 77 editada» y el distrito «Prueba HU-08 Tacaná Alto». Los establecimientos de prueba, también inactivos, no salen
// porque la lista se filtra por «Activos».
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

  // ---------- Guía 29: Territorio ----------
  await nav.ir("/administracion/territorio", 4500);
  await listo("Distritos de salud");
  console.log("  ocultos:", await ocultar("Prueba manual SPEC 77"), await ocultar("Prueba HU-08"));
  await pantalla(1200);
  {
    // El encabezado, la DDRISS y las primeras filas de los municipios.
    await nav.js("window.scrollTo(0, 0)");
    const c = await nav.caja(filaN("Municipios", 2));
    const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: Math.round(c.y + c.height + 2) };
    await nav.capturar(`${DIR}/180-territorio.png`, { recorte });
    marcas["180"] = [
      await nav.marca(`document.querySelector("#contenido [data-slot=card]")`, recorte, "dentro-derecha", 40),
      await nav.marca(boton("Registrar municipio"), recorte, "izquierda"),
      await nav.marca(`(${filaN("Municipios", 0)}).querySelector("[data-slot=badge]")`, recorte, "derecha"),
      await nav.marca(`(${filaN("Municipios", 1)}).cells[3]`, recorte, "derecha", -60),
      await nav.marca(`(${filaN("Municipios", 1)}).querySelector("button")`, recorte, "izquierda", 14),
    ];
  }
  // Las últimas filas de los municipios, con el 9999, y el menú de un municipio abierto.
  await nav.js(`(${ultimaN("Municipios", 1)}).scrollIntoView({ block: "center" })`);
  await nav.esperar(400);
  const codigoMenu = await nav.js(`(${ultimaN("Municipios", 3)}).cells[0].textContent.trim()`);
  await nav.clic(`document.querySelector("[aria-label='Acciones de ${codigoMenu}']")`, 900);
  {
    const r = await union([ultimaN("Municipios", 3), ultimaN("Municipios", 1), `document.querySelector("[role=menu]")`], 12);
    r.y += 12; r.height -= 12; // sin asomar la fila de arriba
    const recorte = { ...r, x: MENU, width: ANCHO - MENU };
    await nav.capturar(`${DIR}/181-municipios-especiales.png`, { recorte });
    marcas["181"] = [
      await nav.marca(itemMenu("Cambiar nombre"), recorte, "izquierda", 4),
      await nav.marca(itemMenu("Desactivar"), recorte, "izquierda", 4),
      await nav.marca(`(${ultimaN("Municipios", 1)}).querySelector("[data-slot=badge]")`, recorte, "derecha"),
    ];
  }
  await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  await nav.esperar(500);
  // Registrar municipio: se elige el departamento y se cancela.
  await nav.clic(boton("Registrar municipio"), 1200);
  await elegir("municipio-departamento", "09");
  {
    const r = await union([dialogo], 12, { xmin: 0 });
    await nav.capturar(`${DIR}/182-registrar-municipio.png`, { recorte: r });
    marcas["182"] = [
      await nav.marca(etiqueta("municipio-departamento"), r, "derecha"),
      await nav.marca(`document.getElementById("municipio-codigo-ayuda")`, r, "derecha"),
      await nav.marca(etiqueta("municipio-nombre"), r, "derecha"),
    ];
  }
  await nav.clic(boton("Cancelar", "[role=dialog]"), 900);
  // Distritos de salud: las primeras filas, con el menú del primero abierto. La barra de arriba (64 px) no entra.
  await nav.js(`(${tarjeta("Distritos de salud")}).scrollIntoView({ block: "center" })`);
  await nav.esperar(500);
  const distritoMenu = await nav.js(`(${filaN("Distritos de salud", 0)}).cells[0].textContent.trim()`);
  await nav.clic(`document.querySelector("[aria-label='Acciones de ${distritoMenu}']")`, 900);
  {
    const t = await nav.caja(tarjeta("Distritos de salud"));
    const c = await nav.caja(filaN("Distritos de salud", 2));
    const m = await nav.caja(`document.querySelector("[role=menu]")`);
    const y = Math.max(70, t.y - 12);
    const recorte = { x: MENU, y, width: ANCHO - MENU, height: Math.round(Math.max(c.y + c.height, m.y + m.height) + 14 - y) };
    await nav.capturar(`${DIR}/183-distritos.png`, { recorte });
    marcas["183"] = [
      await nav.marca(boton("Registrar distrito"), recorte, "izquierda"),
      await nav.marca(`document.querySelector("[aria-label='Filtrar por municipio']")`, recorte, "derecha"),
      await nav.marca(`(${filaN("Distritos de salud", 1)}).cells[3]`, recorte, "derecha", -60),
      await nav.marca(itemMenu("Renombrar"), recorte, "izquierda", 4),
      await nav.marca(itemMenu("Desactivar"), recorte, "izquierda", 4),
    ];
    console.log("  distrito con menú:", distritoMenu);
  }
  await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  await nav.esperar(500);
  // Registrar distrito: se llena y se cancela.
  await nav.clic(boton("Registrar distrito"), 1200);
  await elegir("distrito-municipio", "Tacaná");
  await nav.escribir(porId("distrito-nombre"), "Distrito de Salud Tacaná Norte");
  {
    const r = await union([dialogo], 12, { xmin: 0 });
    await nav.capturar(`${DIR}/184-registrar-distrito.png`, { recorte: r });
    marcas["184"] = [
      await nav.marca(etiqueta("distrito-municipio"), r, "derecha"),
      await nav.marca(etiqueta("distrito-nombre"), r, "derecha"),
      await nav.marca(`[...document.querySelectorAll("[role=dialog] button[type=submit]")][0]`, r, "izquierda"),
    ];
  }
  await nav.clic(boton("Cancelar", "[role=dialog]"), 900);
  await pantalla(ALTO);

  // ---------- Guía 30: Establecimientos ----------
  await nav.ir("/administracion/establecimientos", 4500);
  await listo("Establecimientos e instituciones");
  await nav.clic(`document.querySelector("[aria-label='Filtrar por estado']")`, 800);
  await nav.clic(opcion("Activos"), 1500);
  // A 1440 px la lista es más ancha que la ventana (DESCUBRIMIENTOS.md, punto 28): se captura con el ancho que mide.
  const anchoLista = await nav.js("document.documentElement.scrollWidth");
  console.log("  ancho de la página de establecimientos con la ventana de 1440:", anchoLista);
  const ANCHO_EST = Math.max(ANCHO, anchoLista + 8);
  await nav.cdp("Emulation.setDeviceMetricsOverride", { width: ANCHO_EST, height: 1000, deviceScaleFactor: 2, mobile: false });
  await nav.esperar(800);
  {
    await nav.js("window.scrollTo(0, 0)");
    const c = await nav.caja(filaN("Establecimientos", 2));
    const recorte = { x: MENU, y: 0, width: ANCHO_EST - MENU, height: Math.round(c.y + c.height + 2) };
    await nav.capturar(`${DIR}/185-establecimientos.png`, { recorte });
    marcas["185"] = [
      await nav.marca(boton("Registrar establecimiento"), recorte, "izquierda"),
      await nav.marca(`document.querySelector("[aria-label='Buscar por código o nombre']")`, recorte, "abajo"),
      await nav.marca(`document.querySelector("[aria-label='Filtrar por tipo']")`, recorte, "abajo"),
      await nav.marca(`(${filaN("Establecimientos", 0)}).cells[5]`, recorte, "derecha", -40),
      await nav.marca(`(${filaN("Establecimientos", 0)}).querySelector("button")`, recorte, "izquierda", 14),
    ];
  }
  // Las marcas de otros tipos: un hospital, un puesto de salud y el externo, con el menú de uno abierto.
  await nav.escribir(`document.querySelector("[aria-label='Buscar por código o nombre']")`, "Hospital", 1500);
  await nav.clic(`document.querySelector("[aria-label='Acciones de HOSP-SM']")`, 900);
  {
    const r = await union([`document.querySelector("#contenido thead")`, `document.querySelector("#contenido tbody")`, `document.querySelector("[role=menu]")`], 12, { xmax: ANCHO_EST });
    const recorte = { ...r, x: MENU, width: ANCHO_EST - MENU };
    await nav.capturar(`${DIR}/186-hospitales.png`, { recorte });
    marcas["186"] = [
      await nav.marca(`[...(${fila("HOSP-SM")}).querySelectorAll("[data-slot=badge]")][1]`, recorte, "abajo", 12),
      await nav.marca(`[...(${fila("EXT-COATE")}).querySelectorAll("[data-slot=badge]")][0]`, recorte, "abajo", 12),
      await nav.marca(`[...(${fila("HOSP-MAL")}).querySelectorAll("[data-slot=badge]")][0]`, recorte, "abajo", 12),
      await nav.marca(itemMenu("Desactivar"), recorte, "izquierda", 4),
    ];
  }
  await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  await nav.esperar(500);
  // Registrar establecimiento: se llena y se cancela.
  await nav.clic(boton("Registrar establecimiento"), 3000);
  await listo("Ubicación y tipo");
  await pantalla(1700);
  await elegir("tipo", "Puesto de Salud");
  await elegir("municipio", "Tacaná");
  await elegir("distrito", "DS-1207");
  await nav.escribir(porId("nombre"), "Puesto de Salud Aldea Esquipulas, Tacaná");
  await nav.escribir(porId("direccion"), "Aldea Esquipulas, Tacaná");
  {
    const recorte = await union([`document.querySelector("#contenido a")`, h1, tarjeta("Ubicación y tipo"), tarjeta("Datos del establecimiento")], 16);
    await nav.capturar(`${DIR}/187-registrar-establecimiento.png`, { recorte });
    marcas["187"] = [
      await nav.marca(etiqueta("tipo"), recorte, "derecha", 40),
      await nav.marca(etiqueta("municipio"), recorte, "derecha", 40),
      await nav.marca(etiqueta("distrito"), recorte, "derecha", 40),
      await nav.marca(etiqueta("nombre"), recorte, "derecha", 40),
    ];
  }
  {
    const r = await union([tarjeta("Marcas"), boton("Registrar establecimiento"), boton("Cancelar")], 16);
    await nav.capturar(`${DIR}/188-marcas-establecimiento.png`, { recorte: r });
    marcas["188"] = [
      await nav.marca(etiqueta("reporta-produccion"), r, "derecha"),
      await nav.marca(etiqueta("reporta-5c"), r, "derecha"),
      await nav.marca(etiqueta("solo-cobertura"), r, "derecha"),
    ];
  }
  await nav.clic(boton("Cancelar"), 1000);
  if (await nav.js(`!!document.querySelector("[role=alertdialog]")`)) await nav.clic(boton("Salir sin guardar", "[role=alertdialog]"), 2500);
  await pantalla(ALTO);
  // Desactivar un puesto de salud sin cuentas: se ve el diálogo y se cancela.
  await nav.ir("/administracion/establecimientos", 4500);
  await listo("Establecimientos e instituciones");
  await nav.escribir(`document.querySelector("[aria-label='Buscar por código o nombre']")`, "PS-1201", 1500);
  await nav.clic(`document.querySelector("[aria-label='Acciones de PS-1201-33']")`, 900);
  await nav.clic(itemMenu("Desactivar"), 1200);
  {
    const r = await union([`document.querySelector("[role=alertdialog]")`], 14, { xmin: 0 });
    await nav.capturar(`${DIR}/189-desactivar-establecimiento.png`, { recorte: r });
  }
  await nav.clic(boton("Cancelar", "[role=alertdialog]"), 900);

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
