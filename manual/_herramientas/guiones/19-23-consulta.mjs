// Capturas de las guías 19 a 23 (Indicadores, Exportar indicadores, Mapa territorial, Informes y Exportar informes).
// Desde la carpeta manual/:
//   node _herramientas/guiones/19-23-consulta.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/consulta. Entra como «epidemiologia» (Sofía Méndez Castillo, ficticia):
// las cuatro pantallas son iguales para el revisor, Epidemiología y el Administrador; las Autoridades no ven
// «Calcular indicadores». Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se bloquea).
// Las dos exportaciones (Excel de indicadores y Excel de un informe) son lecturas: quedan en la bitácora como
// «Exportar» y los archivos se guardan en la carpeta temporal del sistema, no en el manual.
// El diálogo «Calcular indicadores» se abre y se cierra con «Cancelar»: no calcula nada.
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026):
//   - Agosto de 2026: enero a agosto están cerrados, así que su cálculo no sale «preliminar». En 2026 solo hay dosis
//     de Hexavalente en los datos de prueba; por eso los informes se piden solo de Hexavalente.
//   - Noviembre de 2026: su cálculo es parcial (septiembre sigue en cierre); se usa para el aviso «Cálculo parcial».
//   - Septiembre de 2026 en el mapa «Estado del reporte»: tiene reportes en varios estados.
// No capturar el «Historial de corridas del año»: muestra quién calculó cada vez (puede salir una cuenta del equipo).
// Las marcas que imprime al final son un punto de partida: en las guías, las de 90, 110, 120 y 121 se movieron a mano
// para no tapar texto (se revisan con las figuras tal como se ven en el manual).
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdirSync } from "node:fs";
import { abrir } from "../navegador.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const DIR = process.argv[3] || "capturas/consulta";
const DESCARGAS = join(tmpdir(), "manual-sircova-descargas");
const ANCHO = 1440, ALTO = 900, MENU = 240;
const arriba = (alto) => ({ x: 0, y: 0, width: ANCHO, height: alto });

mkdirSync(DESCARGAS, { recursive: true });
const nav = await abrir({ perfil, soloMirar: true });
await nav.cdp("Page.setDownloadBehavior", { behavior: "allow", downloadPath: DESCARGAS });
const marcas = {};

// ---------- Ayudantes ----------
const hasta = async (cond, ms = 15000) => { for (let t = 0; t < ms; t += 400) { if (await nav.js(cond)) return true; await nav.esperar(400); } return false; };
const union = async (exprs, m = 16, { xmin = MENU + 8, xmax = ANCHO - 8, ymin = 0, ymax = 4000 } = {}) => {
  const cs = [];
  for (const e of exprs) { const c = await nav.caja(e); if (!c) throw new Error(`No encontré: ${e}`); cs.push(c); }
  const x1 = Math.max(xmin, Math.min(...cs.map((c) => c.x)) - m), y1 = Math.max(ymin, Math.min(...cs.map((c) => c.y)) - m);
  const x2 = Math.min(xmax, Math.max(...cs.map((c) => c.x + c.width)) + m), y2 = Math.min(ymax, Math.max(...cs.map((c) => c.y + c.height)) + m);
  return { x: Math.round(x1), y: Math.round(y1), width: Math.round(x2 - x1), height: Math.round(y2 - y1) };
};
// El elemento visible más pequeño cuyo texto empieza con t, subiendo hasta el selector pedido.
const conTexto = (t, cerca = "*") => `(() => { const w = document.createTreeWalker(document.querySelector("#contenido"), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (n.nodeValue.trim().startsWith(${JSON.stringify(t)}) && n.parentElement.offsetParent) return n.parentElement.closest(${JSON.stringify(cerca)}); return null; })()`;
const tarjeta = (t) => conTexto(t, "[data-slot=card]");
const combo = (i) => `document.querySelectorAll("#contenido [role=combobox]")[${i}]`;
const pestanas = (i = 0) => `document.querySelectorAll("#contenido [role=tablist]")[${i}]`;
const pestana = (t) => `[...document.querySelectorAll("[role=tab]")].find((e) => e.textContent.trim() === ${JSON.stringify(t)})`;
const boton = (t) => `__porTexto(${JSON.stringify(t)}, "button")`;
const h1 = `document.querySelector("#contenido h1")`;
const acciones = `document.querySelector("#contenido h1").parentElement.nextElementSibling`;
const fila = (t) => `[...document.querySelectorAll("#contenido tbody tr")].find((f) => f.cells[0]?.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const celda = (t, i) => `(${fila(t)})?.cells[${i}]`;
// Solo el texto de un elemento (no todo su ancho): para poner la marca justo al lado de lo escrito.
const rango = (e) => `(() => { const el = ${e}; if (!el) return null; const r = document.createRange(); r.selectNodeContents(el); return r; })()`;
// El elemento dentro de «dentro» que tiene un texto propio que empieza con t.
const hoja = (dentro, t) => `(() => { const w = document.createTreeWalker(${dentro}, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (n.nodeValue.trim().startsWith(${JSON.stringify(t)})) return n.parentElement; return null; })()`;
// Pone la pantalla del alto que haga falta para capturar algo que está más abajo (y la devuelve a 900).
const altoPantalla = async (alto) => {
  await nav.cdp("Emulation.setDeviceMetricsOverride", { width: ANCHO, height: alto, deviceScaleFactor: 2, mobile: false });
  await nav.esperar(700);
};
const listo = (t) => hasta(`document.querySelector("#contenido")?.innerText.includes(${JSON.stringify(t)})`);
const combos = async () => console.log("  combobox:", JSON.stringify(await nav.js(`[...document.querySelectorAll("#contenido [role=combobox]")].map((c) => c.textContent.trim())`)));

try {
  console.log("Entró a", await nav.entrar("epidemiologia"));

  // ---------- Guía 19: Indicadores ----------
  await nav.ir("/indicadores?anio=2026&mes=8", 6000);
  await listo("Avance por municipio");
  await combos();
  {
    const r = await union([h1, pestanas(0), tarjeta("Calculada el"), acciones], 16, { xmin: 0, xmax: ANCHO, ymin: 0 });
    const recorte = { x: 0, y: 0, width: ANCHO, height: r.y + r.height };
    await nav.capturar(`${DIR}/90-indicadores.png`, { recorte });
    marcas["90"] = [
      await nav.marca(combo(0), recorte, "arriba", 10),
      await nav.marca(combo(1), recorte, "arriba", 10),
      await nav.marca(combo(2), recorte, "arriba", 10),
      await nav.marca(combo(3), recorte, "arriba", 10),
      await nav.marca(boton("Todos (30)"), recorte, "derecha"),
      await nav.marca(conTexto("Calculada el"), recorte, "derecha"),
      await nav.marca(pestanas(0), recorte, "derecha"),
    ];
  }

  // La tabla de Avance: aviso de mayor al 100 %, total, valores con color y «Cumple».
  await altoPantalla(2600);
  {
    const aviso = `[...document.querySelectorAll("#contenido p[role=status]")].find((p) => p.textContent.includes("mayor al 100"))`;
    const r = await union([aviso, `document.querySelector("#contenido table thead")`, fila("El Rodeo")], 12);
    await nav.capturar(`${DIR}/92-avance-tabla.png`, { recorte: r });
    marcas["92"] = [
      await nav.marca(aviso, r, "dentro-derecha"),
      await nav.marca(`(${fila("Total de la DDRISS")}).cells[0]`, r, "derecha", -40),
      await nav.marca(`(${celda("Ayutla", 5)}).querySelector("[data-slot=badge]") ?? (${celda("Ayutla", 5)})`, r, "izquierda"),
      await nav.marca(`(${fila("El Rodeo")}).querySelector("svg[aria-label^='Mayor al 100']")`, r, "izquierda"),
      await nav.marca(`(${celda("Ayutla", 6)}).querySelector("[data-slot=badge]") ?? (${celda("Ayutla", 6)})`, r, "derecha"),
    ];
    // La gráfica por municipio: título, «Mayor/Menor» y colores (solo la parte de arriba).
    const card = tarjeta("Avance por municipio");
    const c = await nav.caja(card);
    const rg = { x: Math.round(c.x), y: Math.round(c.y), width: Math.round(c.width), height: 430 };
    await nav.capturar(`${DIR}/93-grafica.png`, { recorte: rg });
    marcas["93"] = [
      await nav.marca(rango(conTexto("Mayor:")), rg, "derecha"),
      await nav.marca(rango(hoja(card, "Rojo")), rg, "derecha"),
    ];
  }
  await altoPantalla(ALTO);

  // Comparar periodos (pestaña Cobertura).
  await nav.clic(pestana("Cobertura"), 3500);
  await listo("Comparar periodos");
  await altoPantalla(3200);
  {
    const card = tarjeta("Comparar periodos");
    const c = await nav.caja(card);
    const r = { x: Math.round(c.x), y: Math.round(c.y), width: Math.round(c.width), height: 470 };
    await nav.capturar(`${DIR}/94-comparar.png`, { recorte: r });
    marcas["94"] = [
      await nav.marca(`(${card}).querySelector("[role=tablist], [role=group]")`, r, "derecha"),
      await nav.marca(`[...(${card}).querySelectorAll("button")].find((b) => /\\d+ (años|meses)$/.test(b.textContent.trim()))`, r, "izquierda"),
      await nav.marca(rango(conTexto("A agosto:")), r, "derecha"),
    ];
  }
  await altoPantalla(ALTO);

  // Calcular indicadores: solo el diálogo, y se cancela.
  await nav.ir("/indicadores?anio=2026&mes=8", 6000);
  await listo("Avance por municipio");
  {
    const r = await union([h1, acciones], 14, { xmin: 0, xmax: ANCHO });
    const recorte = { x: ANCHO - 8 - 520, y: r.y, width: 520, height: r.height };
    await nav.capturar(`${DIR}/100-exportar.png`, { recorte });
    marcas["100"] = [await nav.marca(boton("Exportar Excel"), recorte, "abajo", 8), await nav.marca(boton("Calcular indicadores"), recorte, "abajo", 8)];
  }
  await nav.clic(boton("Calcular indicadores"), 2000);
  {
    const d = `document.querySelector("[role=alertdialog]")`;
    const r = await union([d], 0, { xmin: 0, xmax: ANCHO });
    await nav.capturar(`${DIR}/95-calcular.png`, { recorte: r });
  }
  await nav.clic(boton("Cancelar"), 800);

  // El aviso «Cálculo parcial» (noviembre).
  await nav.ir("/indicadores?anio=2026&mes=11", 6000);
  await listo("Cálculo parcial");
  {
    const r0 = await union([tarjeta("Calculada el")], 8);
    const r = { ...r0, width: 640 }; // solo la parte con texto: la tarjeta completa queda demasiado ancha
    await nav.capturar(`${DIR}/91-corrida-parcial.png`, { recorte: r });
  }

  // Exportar Excel de indicadores (agosto, Avance): el archivo va a la carpeta temporal.
  await nav.ir("/indicadores?anio=2026&mes=8", 6000);
  await listo("Avance por municipio");
  await nav.clic(boton("Exportar Excel"), 5000);

  // ---------- Guía 21: Mapa territorial ----------
  await nav.ir("/mapa?anio=2026&mes=8", 6000);
  await hasta(`document.querySelectorAll("path.leaflet-interactive").length > 20`);
  await nav.esperar(1500);
  await combos();
  {
    const recorte = { x: 0, y: 0, width: ANCHO, height: ALTO };
    await nav.capturar(`${DIR}/110-mapa.png`, { recorte });
    marcas["110"] = [
      await nav.marca(pestanas(0), recorte, "abajo", 8),
      await nav.marca(combo(2), recorte, "derecha"),
      await nav.marca(`document.querySelector(".leaflet-container")`, recorte, "centro"),
      await nav.marca(conTexto("Avance contra la meta", "div"), recorte, "derecha"),
      await nav.marca(pestanas(1), recorte, "arriba", 8),
    ];
  }
  await nav.ir("/mapa?anio=2026&mes=8&municipio=13", 6000);
  await listo("Municipio seleccionado");
  await nav.esperar(1200);
  {
    const card = tarjeta("Municipio seleccionado");
    const r = await union([card], 0, { xmin: 0, xmax: ANCHO });
    await nav.capturar(`${DIR}/111-mapa-municipio.png`, { recorte: r });
    marcas["111"] = [
      await nav.marca(rango(hoja(card, "El Tumbador")), r, "derecha"),
      await nav.marca(rango(hoja(card, "80 a 89.9")), r, "derecha"),
      await nav.marca(rango(hoja(card, "Dosis aplicadas")), r, "derecha"),
      await nav.marca(rango(hoja(card, "Reportes de agosto")), r, "derecha"),
      await nav.marca(`__porTexto("Ver en Indicadores", "a, button")`, r, "derecha"),
    ];
    const m = await nav.caja(`document.querySelector(".leaflet-container")`);
    const rm = { x: Math.round(m.x), y: Math.round(m.y), width: Math.round(m.width), height: Math.round(m.height) };
    await nav.capturar(`${DIR}/112-mapa-elegido.png`, { recorte: rm });
  }
  await nav.clic(pestana("Clasificación"), 1500);
  {
    const card = tarjeta("Municipio seleccionado") ;
    const panel = `document.querySelectorAll("#contenido [role=tablist]")[1].closest("[data-slot=card]")`;
    const c = await nav.caja(panel);
    const r = { x: Math.round(c.x), y: Math.round(c.y), width: Math.round(c.width), height: Math.min(542, Math.round(c.height)) };
    await nav.capturar(`${DIR}/113-clasificacion.png`, { recorte: r });
    void card;
  }
  await nav.ir("/mapa?anio=2026&mes=9&modo=estado", 6000);
  await hasta(`document.querySelectorAll("path.leaflet-interactive").length > 20`);
  await nav.esperar(1500);
  {
    const ley = conTexto("Estado de los reportes de", "div");
    const r = await union([ley], 8, { xmin: 0, xmax: ANCHO });
    await nav.capturar(`${DIR}/114-leyenda-estado.png`, { recorte: r });
  }

  // ---------- Guía 22: Informes ----------
  await nav.ir("/informes?informe=poblacion-propia&desde=2026-01&hasta=2026-08&vacuna=HEXA", 6000);
  await listo("De enero de 2026 a agosto de 2026");
  await combos();
  {
    const form = `document.querySelector("#contenido form")`;
    const r = await union([h1, form], 16, { xmin: 0, xmax: ANCHO });
    const recorte = { x: 0, y: 0, width: ANCHO, height: r.y + r.height };
    await nav.capturar(`${DIR}/120-informes.png`, { recorte });
    marcas["120"] = [
      await nav.marca(combo(0), recorte, "arriba", 10),
      await nav.marca(combo(2), recorte, "arriba", 10),
      await nav.marca(combo(4), recorte, "arriba", 10),
      await nav.marca(combo(5), recorte, "arriba", 10),
      await nav.marca(combo(6), recorte, "arriba", 10),
      await nav.marca(`document.querySelector("#contenido [role=checkbox]")`, recorte, "izquierda"),
      await nav.marca(boton("Generar"), recorte, "izquierda"),
    ];
  }
  await altoPantalla(1500);
  {
    const titulo = `document.querySelector("#contenido h2")`;
    const r = await union([titulo, boton("Exportar PDF"), fila("El Rodeo")], 14);
    await nav.capturar(`${DIR}/121-informe.png`, { recorte: r });
    marcas["121"] = [
      await nav.marca(titulo, r, "derecha"),
      await nav.marca(combo(8), r, "arriba", 8),
      await nav.marca(boton("Exportar Excel"), r, "arriba", 8),
      await nav.marca(rango(`[...document.querySelectorAll("#contenido thead th")].find((th) => th.textContent.trim() === "Hexavalente")`), r, "izquierda"),
    ];
    const rb = await union([boton("Exportar Excel"), boton("Exportar PDF")], 10, { xmin: 0, xmax: ANCHO });
    await nav.capturar(`${DIR}/130-exportar-informe.png`, { recorte: rb });
  }
  await nav.clic(boton("Exportar Excel"), 6000);
  await altoPantalla(ALTO);

  // Acumulado anual de Hexavalente 2026.
  await nav.ir("/informes?informe=acumulado-anual&anio=2026&vacuna=HEXA", 6000);
  await listo("Enero a diciembre de 2026");
  await altoPantalla(1500);
  {
    const titulo = `document.querySelector("#contenido h2")`;
    const r = await union([titulo, fila("Catarina")], 14);
    const recorte = { ...r, height: r.height + 96 }; // hasta la fila «Brecha» de Catarina
    await nav.capturar(`${DIR}/122-acumulado.png`, { recorte });
  }
  await altoPantalla(ALTO);

  console.log("\nMarcas (left/top en % del recorte):");
  for (const [k, v] of Object.entries(marcas)) console.log(k, JSON.stringify(v));
  if (nav.bloqueadas.length) console.log("\nBloqueadas por «solo mirar»:", nav.bloqueadas);
} finally {
  await nav.salir().catch(() => {});
  await nav.cerrar();
}
