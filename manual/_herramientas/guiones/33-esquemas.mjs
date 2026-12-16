// Capturas de la guía 33 (Crear y publicar el esquema de captura de una vacuna). Desde la carpeta manual/:
//   node _herramientas/guiones/33-esquemas.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se
// bloquea). No crea, no guarda, no publica y no descarta ningún esquema: las versiones de la semilla no se publican.
// Abre el borrador que ya existe de la Hexavalente (versión 3 de DDRISS_SM, de las pruebas del equipo), lo mira, abre
// la vista previa y el diálogo de publicar hasta la confirmación, y cancela. El menú «Crear borrador» solo se abre.
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026): los esquemas de la semilla y los
// borradores de prueba de la Hexavalente (v3) y del Neumococo (v2); el historial de la Hexavalente (v1 y v2).
// Las marcas que imprime al final son un punto de partida: revisarlas con las figuras tal como se ven en el manual.
import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const DIR = process.argv[3] || "capturas/administracion";
const ANCHO = 1440, ALTO = 900, MENU = 240;
const SOLO = (process.argv[4] || "").split(",").filter(Boolean);
const toca = (n) => SOLO.length === 0 || SOLO.includes(n);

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
  const filaVacuna = (codigo) => `(${porAria(`Historial de ${codigo}`)}).closest("tr")`;
  const cerrarMenu = async () => { await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`); await nav.esperar(500); };

  // ---------- La lista ----------
  await nav.ir("/administracion/esquemas", 4500);
  await listo("Esquemas de captura");
  console.log("  ancho de la página con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  console.log("  filas:", await nav.js(`[...document.querySelectorAll("#contenido tbody tr")].map((f) => f.cells[0].innerText.split("\\n")[0] + " | " + f.cells[2].innerText.replace(/\\s+/g, " ")).join(" ;; ")`));
  await pantalla(1300);
  {
    await nav.js("window.scrollTo(0, 0)");
    const c = await nav.caja(filaVacuna("HEXA"));
    const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: Math.round(c.y + c.height + 2) };
    await nav.capturar(`${DIR}/205-esquemas.png`, { recorte });
    marcas["205"] = [
      await nav.marca(`(${filaVacuna("HEXA")}).cells[1]`, recorte, "centro"),
      await nav.marca(`(${filaVacuna("HEXA")}).cells[2]`, recorte, "centro"),
      await nav.marca(porAria("Editar borrador de HEXA"), recorte, "izquierda"),
      await nav.marca(porAria("Crear borrador de BCG"), recorte, "izquierda"),
    ];
  }
  // El menú «Crear borrador» de la BCG (solo se abre).
  await nav.clic(porAria("Crear borrador de BCG"), 900);
  {
    const r = await union([filaVacuna("BCG"), `document.querySelector("[role=menu]")`], 12);
    const recorte = { ...r, x: MENU, width: ANCHO - MENU };
    await nav.capturar(`${DIR}/206-crear-borrador.png`, { recorte });
    marcas["206"] = [
      await nav.marca(itemMenu("Copiar la versión vigente"), recorte, "izquierda", 4),
      await nav.marca(itemMenu("Empezar"), recorte, "izquierda", 4),
    ];
  }
  await cerrarMenu();

  // ---------- El editor del borrador de la Hexavalente (solo se mira) ----------
  await nav.clic(porAria("Editar borrador de HEXA"), 3500);
  await listo("Desagregación");
  await pantalla(3400);
  await nav.js("window.scrollTo(0, 0)");
  console.log("  tarjetas:", await nav.js(`[...document.querySelectorAll("#contenido [data-slot=card-title]")].map((t) => t.textContent.trim()).join(" | ")`));
  console.log("  problemas:", await nav.js(`(document.querySelector("[aria-label='Problemas del esquema']")?.innerText ?? "ninguno").slice(0, 300)`));
  {
    const recorte = await union([`document.querySelector("#contenido a")`, h1, tarjeta("Hexavalente"), tarjeta("Dosis")], 16);
    await nav.capturar(`${DIR}/207-editor-dosis.png`, { recorte });
  }
  {
    const recorte = await union([tarjeta("Desagregación"), tarjeta("Procedencia"), tarjeta("Reportes")], 16);
    await nav.capturar(`${DIR}/208-editor-desagregacion.png`, { recorte });
  }
  {
    const recorte = await union([tarjeta("Secciones")], 16);
    await nav.capturar(`${DIR}/209-editor-secciones.png`, { recorte });
  }
  {
    const recorte = await union([tarjeta("Problemas"), boton("Guardar borrador")], 16);
    await nav.capturar(`${DIR}/210-editor-botones.png`, { recorte });
  }
  // La vista previa del formulario.
  await pantalla(ALTO);
  await nav.clic(boton("Vista previa"), 2500);
  {
    const panel = `document.querySelector("[role=dialog]")`;
    console.log("  vista previa:", await nav.js(`(${panel})?.innerText.slice(0, 200)`));
    const r = await union([panel], 0, { xmin: 0 });
    r.height = 580; // hasta la tabla de dosis y los textos de procedencia y reportes
    await nav.capturar(`${DIR}/211-vista-previa.png`, { recorte: r });
  }
  await cerrarMenu();


  // ---------- Publicar: se llena el diálogo, se ve la confirmación y se cancela ----------
  await nav.ir("/administracion/esquemas", 4500);
  await listo("Esquemas de captura");
  await nav.clic(porAria("Publicar borrador de HEXA"), 1500);
  await hasta(`document.querySelector("#publicar-vigencia:not([disabled])")`);
  await nav.clic(porId("publicar-vigencia"), 900);
  console.log("  meses:", await nav.js(`[...document.querySelectorAll("[role=option]")].map((o) => o.textContent.trim()).join(", ")`));
  await nav.clic(`document.querySelectorAll("[role=option]")[0]`, 800);
  await nav.escribir(porId("publicar-motivo"), "Se agrega el grupo de 1 a menos de 6 años.");
  {
    const r = await union([dialogo], 12, { xmin: 0 });
    await nav.capturar(`${DIR}/212-publicar.png`, { recorte: r });
    marcas["212"] = [
      await nav.marca(etiqueta("publicar-vigencia"), r, "derecha"),
      await nav.marca(etiqueta("publicar-motivo"), r, "derecha"),
    ];
  }
  await nav.clic(boton("Continuar", "[role=dialog]"), 3000);
  await listo("Confirmar publicación");
  {
    const panel = `document.querySelector("[role=dialog]")`;
    console.log("  confirmación:", await nav.js(`(${panel}).innerText.slice(0, 160)`));
    await nav.js(`(${boton("Confirmar publicación")}).scrollIntoView({ block: "end" })`);
    await nav.esperar(500);
    const b = await nav.caja(boton("Confirmar publicación"));
    const p = await nav.caja(panel);
    // Solo la esquina de abajo a la derecha: los botones, legibles a tamaño natural.
    const r = { x: Math.round(p.x + p.width - 640), y: Math.max(0, Math.round(b.y + b.height + 16 - 120)), width: 640, height: 120 };
    await nav.capturar(`${DIR}/213-confirmar-publicacion.png`, { recorte: r });
    console.log("  botones de la confirmación:", await nav.js(`[...(${panel}).querySelectorAll("button")].map((b) => b.textContent.trim()).filter(Boolean).join(" | ")`));
  }
  await cerrarMenu();
  await cerrarMenu();

  // ---------- Historial y comparación de la Hexavalente ----------
  await nav.ir("/administracion/esquemas", 4500);
  await listo("Esquemas de captura");
  await nav.clic(porAria("Historial de HEXA"), 3000);
  await listo("Versiones del esquema");
  console.log("  ancho del historial con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  {
    const recorte = await union([`document.querySelector("#contenido a")`, h1, tarjeta("Versiones del esquema")], 16);
    await nav.capturar(`${DIR}/214-historial.png`, { recorte });
    marcas["214"] = [
      await nav.marca(porAria("Ver la versión 2"), recorte, "abajo"),
      await nav.marca(porAria("Comparar la versión 2 con la 1"), recorte, "abajo"),
    ];
  }
  await nav.clic(porAria("Comparar la versión 2 con la 1"), 3500);
  await listo("Diferencias en la captura");
  await pantalla(1600);
  {
    const recorte = await union([`document.querySelector("#contenido a")`, h1, tarjeta("Diferencias en la captura")], 16);
    await nav.capturar(`${DIR}/215-comparar.png`, { recorte });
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
