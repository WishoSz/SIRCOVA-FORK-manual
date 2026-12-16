// Capturas de las guías 11 «Consultar mis reportes y su historial», 12 «Solicitar una rectificación» y
// 13 «Consultar y atender las alertas». Desde la carpeta manual/:
//   node _herramientas/guiones/11-13-despues-de-enviar.mjs [perfil-temporal] [usuario]
// Por omisión: usuario cs1201. Va después de 05-09 y 10 (el historial de diciembre muestra la devolución).
// Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema (Docker local del fork):
//   - Una solicitud de rectificación PENDIENTE del reporte de julio de 2026 del usuario: 2 dosis más en la primera
//     casilla de la primera vacuna (en los datos de prueba, Hexavalente, primera dosis), con su justificación. (Solo una vez: después julio ya tiene una solicitud pendiente.)
//   - Nada más: Mis reportes y Alertas solo se miran; el aviso «Marcar como atendida» se cierra con «Cancelar».
// En la lista de Rectificaciones aparece el nombre de una persona del equipo en una solicitud de prueba anterior:
// se cambia en pantalla por el del usuario de prueba antes de capturar (no cambia nada en el sistema).

import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const usuario = process.argv[3] || "cs1201";
const REG = "capturas/registro", RECT = "capturas/rectificaciones", ALER = "capturas/alertas";
const JUSTIFICACION = "En el registro diario de julio hay 2 dosis más de {vacuna} ({casilla}) que no se pasaron al reporte.";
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
const contenidoAncho = (r) => ({ ...r, x: Math.max(r.x, 204), width: 1440 - 16 - Math.max(r.x, 204) });
const palabra = (t, raiz = "#contenido") => `(() => { const w = document.createTreeWalker(document.querySelector(${JSON.stringify(raiz)}), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (n.nodeValue.trim().startsWith(${JSON.stringify(t)}) && n.parentElement.offsetParent) { const r = document.createRange(); r.selectNodeContents(n); return r; } return null; })()`;
const fila = (t) => `[...document.querySelectorAll("#contenido tbody tr")].find((f) => f.textContent.includes(${JSON.stringify(t)}))`;
const enFila = (t, accion) => `[...${fila(t)}.querySelectorAll("a, button")].find((e) => e.textContent.trim() === ${JSON.stringify(accion)})`;
const boton = (t) => `__porTexto(${JSON.stringify(t)}, "button")`;
const avisos = () => nav.js(`[...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.innerText).join(" | ")`);
const escape = async () => { await nav.cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await nav.esperar(700); };
// Marca que puede faltar según los datos de cada usuario (en el ensayo con otra cuenta): null si no está.
const marcaSi = async (...a) => { try { return await nav.marca(...a); } catch { console.error("sin marca:", a[0].slice(0, 90)); return null; } };
const ocultarNombres = () => nav.enmascarar("Kenneth Ramirez", "Héctor Fuentes Miranda");

try {
  const ruta = await nav.entrar(usuario);
  if (ruta !== "/inicio") throw new Error(`Esperaba /inicio y llegó a ${ruta}`);
  await nav.esperar(1500);

  // ---------- Guía 11: Mis reportes ----------
  await nav.clic(`__porTexto("Mis reportes", "a")`, 3500);
  textos.misReportes = await nav.js(`document.querySelector("#contenido").innerText`);
  let r = contenidoAncho(await union([`document.querySelector("#contenido h1")`, fila("Junio de 2026")], 20));
  // Nota: la imagen publicada se recortó después a 930 px de alto (2x) para quitar la fila de mayo, que salía a
  // medias; las marcas de la guía 11 ya tienen ese recorte. Si se vuelve a correr, repetir el recorte.
  await nav.capturar(`${REG}/30-mis-reportes.png`, { recorte: r });
  marcas["30-mis-reportes"] = [
    await marcaSi(`document.querySelector('#contenido [role=combobox]')`, r, "arriba", 12),
    await marcaSi(palabra("Enviado", "#contenido tbody"), r, "derecha", 14),
    await marcaSi(enFila("Diciembre de 2026", "Historial"), r, "arriba", 12),
    await marcaSi(enFila("Diciembre de 2026", "Abrir"), r, "arriba", 12),
    await marcaSi(enFila("Julio de 2026", "Solicitar rectificación"), r, "izquierda", 14),
  ];

  // Filtro por estado
  const filtroEstado = `[...document.querySelectorAll('#contenido [role=combobox]')].find((e) => e.textContent.includes("estados"))`;
  await nav.clic(filtroEstado, 800);
  r = await union([filtroEstado, `document.querySelector("[role=listbox]")`], 16);
  r = { ...r, x: Math.max(204, r.x - 240), width: r.width + 240 };
  await nav.capturar(`${REG}/31-filtro-estado.png`, { recorte: r });
  textos.estados = await nav.js(`document.querySelector("[role=listbox]").innerText`);
  await escape();

  // Historial del reporte de diciembre
  await nav.clic(enFila("Diciembre de 2026", "Historial"), 2500);
  textos.historial = await nav.js(`document.querySelector("[role=dialog]")?.innerText`);
  r = await caja(`document.querySelector("[role=dialog]")`, 20);
  await nav.capturar(`${REG}/32-historial.png`, { recorte: r });
  await escape();

  // ---------- Guía 13: alertas (solo mirar; el aviso se cancela) ----------
  const campana = `document.querySelector('header a[href="/alertas"]')`;
  r = { x: 1440 - 520, y: 0, width: 520, height: 64 };
  await nav.capturar(`${ALER}/50-campana.png`, { recorte: r });
  marcas["50-campana"] = [await marcaSi(campana, r, "izquierda", 18)];
  textos.campana = await nav.js(`${campana}.getAttribute("aria-label")`);
  await nav.clic(campana, 3500);
  textos.alertas = await nav.js(`document.querySelector("#contenido").innerText`);
  r = await nav.capturar(`${ALER}/51-alertas.png`);
  marcas["51-alertas"] = [
    await marcaSi(`document.querySelector('#contenido [role=combobox]')`, r, "arriba", 12),
    await marcaSi(palabra("Crítica", "#contenido tbody"), r, "derecha", 14),
    await marcaSi(`[...document.querySelectorAll("#contenido tbody a")].find((e) => e.textContent.trim() === "Ver")`, r, "arriba", 12),
    await marcaSi(`[...document.querySelectorAll("#contenido tbody button")].find((e) => e.textContent.includes("Marcar como atendida"))`, r, "arriba", 12),
  ];
  await nav.clic(`[...document.querySelectorAll("#contenido tbody button")].find((e) => e.textContent.includes("Marcar como atendida"))`, 1200);
  textos.atender = await nav.js(`document.querySelector("[role=alertdialog]")?.innerText`);
  r = await caja(`document.querySelector("[role=alertdialog]")`, 24);
  await nav.capturar(`${ALER}/52-marcar-atendida.png`, { recorte: r });
  await nav.clic(`__porTexto("Cancelar", "[role=alertdialog] button")`, 800);
  if (await nav.js(`!!document.querySelector("[role=alertdialog]")`)) throw new Error("El aviso de atender la alerta sigue abierto");

  // ---------- Guía 12: solicitar una rectificación ----------
  await nav.clic(`__porTexto("Mis reportes", "a")`, 3500);
  await nav.clic(enFila("Julio de 2026", "Solicitar rectificación"), 4500);
  textos.nueva = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 1500);
  const motivo = `document.getElementById("motivo-rectificacion")`;
  r = contenidoAncho(await union([`document.querySelector("#contenido h1")`, `document.querySelector("#contenido [role=tablist]")`], 20));
  await nav.capturar(`${RECT}/40-nueva-solicitud.png`, { recorte: r });
  marcas["40-nueva-solicitud"] = [
    await marcaSi(motivo, r, "dentro-derecha", 30),
    await marcaSi(`document.querySelector("#contenido [role=tablist]")`, r, "derecha", 14),
  ];

  // Sin justificación ni cambios: lo revisa la pantalla, sin enviar nada
  await nav.clic(boton("Enviar solicitud"), 1000);
  textos.erroresVacios = await nav.js(`[...document.querySelectorAll("#contenido .text-destructive")].map((e) => e.innerText).filter(Boolean).join(" | ")`);
  // El primer mensaje queda junto a la justificación (arriba); el segundo, abajo, junto a «Cambios».
  await nav.js(`window.scrollTo(0, 0)`);
  await nav.esperar(400);
  r = contenidoAncho(await caja(`${motivo}.parentElement`, 20));
  await nav.capturar(`${RECT}/41-faltan-datos.png`, { recorte: r });

  // La justificación y el cambio: 2 dosis más en la primera casilla de la primera vacuna del reporte
  // (en los datos de prueba, julio solo trae Hexavalente).
  await nav.clic(`document.querySelector("#contenido [role=tab]")`, 1000);
  const vacuna = await nav.js(`document.querySelector("#contenido [role=tab]").textContent.trim()`);
  const celda = `document.querySelector("[role=tabpanel][data-state=active] input")`;
  const donde = await nav.js(`(() => { const c = ${celda}; const tr = c.closest("tr"); const tabla = c.closest("table");
    const col = [...tr.children].indexOf(c.closest("td, th"));
    const filas = [...tabla.querySelectorAll("thead tr")]; const enc = filas.length ? filas[filas.length - 1].children : [];
    return { fila: tr.children[0].textContent.trim(), columna: [...tabla.querySelectorAll("thead tr")].map((f) => f.textContent.trim()).join(" / "), aria: c.getAttribute("aria-label") }; })()`);
  textos.celda = donde;
  const justificacion = JUSTIFICACION.replace("{vacuna}", vacuna).replace("{casilla}", donde.fila.toLowerCase());
  await nav.escribir(motivo, justificacion, 500);
  const antes = Number(await nav.js(`${celda}.value`));
  await nav.js(`(() => { const c = ${celda}; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(c, ""); c.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  await nav.escribir(celda, String(antes + 2), 800);
  textos.cambio = `${vacuna} julio (${donde.aria || donde.fila}): ${antes} → ${antes + 2} · ${justificacion}`;
  // Ventana más alta para que quepan la casilla cambiada, la tabla «Cambios» y el botón
  await nav.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1700, deviceScaleFactor: 2, mobile: false });
  await nav.esperar(600);
  await nav.js(`document.querySelector("#contenido [role=tablist]").scrollIntoView({ block: "start" }); window.scrollBy(0, -80)`);
  await nav.esperar(500);
  r = contenidoAncho(await union([`document.querySelector("#contenido [role=tablist]")`, boton("Enviar solicitud")], 20));
  await nav.capturar(`${RECT}/42-cambio.png`, { recorte: r });
  marcas["42-cambio"] = [
    await marcaSi(celda, r, "derecha", 16),
    await marcaSi(palabra("Cambios ("), r, "derecha", 14),
    await marcaSi(boton("Enviar solicitud"), r, "izquierda", 14),
  ];
  await nav.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await nav.esperar(600);
  textos.cambios = await nav.js(`[...document.querySelectorAll("#contenido h2")].find((e) => e.textContent.startsWith("Cambios")).parentElement.innerText`);

  // Enviar
  await nav.clic(boton("Enviar solicitud"), 1500);
  textos.dialogo = await nav.js(`document.querySelector("[role=alertdialog]")?.innerText`);
  r = await caja(`document.querySelector("[role=alertdialog]")`, 24);
  await nav.capturar(`${RECT}/43-confirmar.png`, { recorte: r });
  await nav.clic(`__porTexto("Enviar", "[role=alertdialog] button")`, 1500);
  textos.trasEnviar = await avisos();
  await nav.esperar(4000);
  textos.detalle = await nav.js(`location.pathname + "\\n" + document.querySelector("#contenido").innerText`);
  await ocultarNombres();
  r = await nav.capturar(`${RECT}/44-detalle.png`);
  marcas["44-detalle"] = [await marcaSi(palabra("Pendiente"), r, "derecha", 14)];

  // La lista de Rectificaciones
  await nav.clic(`__porTexto("Rectificaciones", "a")`, 3500);
  await ocultarNombres();
  textos.lista = await nav.js(`document.querySelector("#contenido").innerText`);
  r = await nav.capturar(`${RECT}/45-lista.png`);

  // Mis reportes: julio ahora dice «Ver solicitud»
  await nav.clic(`__porTexto("Mis reportes", "a")`, 3500);
  textos.julio = await nav.js(`${fila("Julio de 2026")}.innerText`);

  console.log(JSON.stringify({ marcas, textos }, null, 2));
} finally {
  await nav.cerrar();
}
