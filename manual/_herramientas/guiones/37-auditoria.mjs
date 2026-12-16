// Capturas de la guía 37 (Consultar la auditoría). Desde la carpeta manual/:
//   node _herramientas/guiones/37-auditoria.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: solo el inicio y el cierre de sesión de «admin.prueba» en la bitácora. Corre
// en modo «solo mirar»; no exporta nada.
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026): la bitácora filtrada por
// Configuración › Población objetivo del 01/11/2026 al 15/12/2026, donde solo aparecen cambios de «admin.prueba».
// El detalle se recorta antes de la IP y el agente (direcciones internas del Docker).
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
  const filaB = (n) => `[...document.querySelectorAll("#contenido tbody tr")][${n}]`;
  const verDe = (n) => `[...(${filaB(n)}).querySelectorAll("button")].find((b) => /^(Ver|Ocultar)/.test(b.textContent.trim()))`;

  await nav.ir("/administracion/auditoria?desde=2026-11-01&hasta=2026-12-15&modulo=CONFIGURACION&entidad=poblacion_objetivo", 4500);
  await listo("Bitácora del sistema");
  await hasta(`document.querySelectorAll("#contenido tbody tr").length > 3`);
  await nav.esperar(800);
  console.log("  menú:", await nav.js(`[...document.querySelectorAll("[data-sidebar=menu-sub-button], [data-sidebar=menu-button]")].map((a) => a.textContent.trim()).filter((t) => /udit|itácora/.test(t)).join(" | ")`));
  console.log("  ancho de la página con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  console.log("  resumen:", await nav.js(`[...document.querySelectorAll("#contenido p")].map((p) => p.innerText).filter((t) => /registro|usuario/.test(t)).join(" || ")`));
  console.log("  filas:", await nav.js(`[...document.querySelectorAll("#contenido tbody tr")].slice(0, 5).map((f) => f.innerText.replace(/\\s+/g, " ")).join(" ;; ")`));
  await pantalla(1500);

  // ---------- Filtros ----------
  {
    await nav.js("window.scrollTo(0, 0)");
    const r = await union([`document.querySelector("#contenido h1")`, `document.querySelector("form[aria-label='Filtros de la bitácora']").parentElement`], 16);
    const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: Math.round(r.y + r.height) };
    await nav.capturar(`${DIR}/250-auditoria-filtros.png`, { recorte });
    marcas["250"] = [
      await nav.marca(boton("Exportar resultados"), recorte, "izquierda"),
      await nav.marca(etiqueta("filtro-desde"), recorte, "derecha"),
      await nav.marca(etiqueta("filtro-usuario"), recorte, "derecha"),
      await nav.marca(etiqueta("filtro-modulo"), recorte, "derecha"),
      await nav.marca(etiqueta("filtro-entidad"), recorte, "derecha"),
      await nav.marca(boton("Aplicar"), recorte, "derecha", 90),
      await nav.marca(`__porTexto("Filtros activos:", "span")`, recorte, "abajo"),
      await nav.marca(`__porTexto("Accesos rápidos:", "span")`, recorte, "izquierda"),
    ];
  }

  // ---------- La lista y el detalle de un cambio ----------
  await nav.clic(verDe(0), 1000);
  {
    const resumen = `[...document.querySelectorAll("#contenido p")].find((p) => /registro/.test(p.innerText))`;
    const detalle = `(${filaB(1)})`;
    const corte = await nav.caja(`${detalle}.querySelector("dl")`);
    const r = await union([resumen, filaB(0)], 14);
    const recorte = { x: MENU, y: r.y, width: ANCHO - MENU, height: Math.round(corte.y - 6 - r.y) };
    await nav.capturar(`${DIR}/251-auditoria-detalle.png`, { recorte });
    console.log("  detalle:", await nav.js(`${detalle}.innerText.replace(/\\s+/g, " ").slice(0, 120)`));
    marcas["251"] = [
      await nav.marca(resumen, recorte, "derecha"),
      await nav.marca(`(${filaB(0)}).cells[1]`, recorte, "centro"),
      await nav.marca(`(${filaB(0)}).cells[2]`, recorte, "centro"),
      await nav.marca(verDe(0), recorte, "izquierda"),
      await nav.marca(`${detalle}.querySelector("table tbody tr td:last-child")`, recorte, "derecha"),
    ];
  }
  // La paginación, al pie de la lista.
  await nav.clic(verDe(0), 800);
  {
    const pag = `[...document.querySelectorAll("#contenido nav, #contenido [aria-label*='aginaci']")].at(-1)`;
    console.log("  paginación:", await nav.js(`(${pag})?.innerText.replace(/\\s+/g, " ")`));
    const r = await union([pag, ultimaN("", 1).replace("table[aria-label=''] ", "")], 14);
    const recorte = { x: MENU, y: r.y + 10, width: ANCHO - MENU, height: r.height - 10 }; // sin asomar la fila de arriba
    await nav.capturar(`${DIR}/252-auditoria-paginas.png`, { recorte });
    marcas["252"] = [await nav.marca(pag, recorte, "arriba")];
  }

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
