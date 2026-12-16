// Capturas de la guía 32 (Gestionar las dimensiones). Desde la carpeta manual/:
//   node _herramientas/guiones/32-dimensiones.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se
// bloquea): el formulario de la dimensión nueva y el diálogo del valor se llenan, se capturan y se cancelan. Las
// dimensiones son un catálogo nacional: no se toca ninguna.
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026): las 7 dimensiones de la semilla
// (catalogo_dimensiones de MongoDB); se ve «Pueblo de pertenencia». La dimensión nueva del formulario, «Zona de
// residencia» (zona_residencia), es solo de ejemplo.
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
  await nav.ir("/administracion/dimensiones", 4500);
  await listo("Dimensiones de desagregación");
  console.log("  ancho de la página con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  console.log("  filtro:", await nav.js(`document.querySelector("[aria-label='Estado']").textContent`));
  await pantalla(1300);
  {
    await nav.js("window.scrollTo(0, 0)");
    const c = await nav.caja(`document.querySelector("#contenido table")`);
    const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: Math.round(c.y + c.height + 14) };
    await nav.capturar(`${DIR}/200-dimensiones.png`, { recorte });
    marcas["200"] = [
      await nav.marca(boton("Nueva dimensión"), recorte, "izquierda"),
      await nav.marca(`(${fila("Grupo de edad")}).cells[2]`, recorte, "centro"),
      await nav.marca(`[...(${fila("Sexo")}).cells[4].querySelectorAll("[data-slot=badge]")].at(-1)`, recorte, "derecha"),
      await nav.marca(porAria("Desactivar sexo"), recorte, "izquierda", 100),
    ];
  }

  // ---------- Nueva dimensión (se llena y se cancela) ----------
  await nav.clic(boton("Nueva dimensión"), 3000);
  await listo("Datos de la dimensión");
  await pantalla(1500);
  await nav.escribir(porId("codigo"), "zona_residencia");
  await nav.escribir(porId("nombre"), "Zona de residencia");
  const valores = [["URBANA", "Urbana"], ["RURAL", "Rural"]];
  for (let i = 0; i < valores.length; i++) {
    if (!(await nav.js(`!!document.querySelector("[aria-label='Código del valor ${i + 1}']")`))) await nav.clic(boton("Agregar valor"), 600);
    await nav.escribir(porAria(`Código del valor ${i + 1}`), valores[i][0]);
    await nav.escribir(porAria(`Etiqueta del valor ${i + 1}`), valores[i][1]);
  }
  {
    const recorte = await union([`document.querySelector("#contenido a")`, h1, tarjeta("Datos de la dimensión"), tarjeta("Valores"), boton("Registrar dimensión")], 16);
    await nav.capturar(`${DIR}/201-nueva-dimension.png`, { recorte });
    marcas["201"] = [
      await nav.marca(etiqueta("codigo"), recorte, "derecha", 40),
      await nav.marca(etiqueta("nombre"), recorte, "derecha", 40),
      await nav.marca(porAria("Código del valor 1"), recorte, "arriba"),
      await nav.marca(porAria("Etiqueta del valor 1"), recorte, "arriba"),
      await nav.marca(boton("Agregar valor"), recorte, "derecha"),
    ];
  }
  await nav.clic(boton("Cancelar"), 1000);
  if (await nav.js(`!!document.querySelector("[role=alertdialog]")`)) await nav.clic(boton("Salir sin guardar", "[role=alertdialog]"), 2500);
  await pantalla(ALTO);

  // ---------- Editar «Pueblo de pertenencia» (solo se mira) ----------
  await nav.ir("/administracion/dimensiones/pueblo/editar", 4500);
  await listo("Datos de la dimensión");
  await pantalla(1500);
  {
    const r = await union([tarjeta("Valores")], 16);
    await nav.capturar(`${DIR}/202-valores-dimension.png`, { recorte: r });
    marcas["202"] = [
      await nav.marca(boton("Agregar valor"), r, "izquierda"),
      await nav.marca(porAria("Subir LADINO"), r, "izquierda"),
      await nav.marca(porAria("Editar la etiqueta de LADINO"), r, "abajo"),
      await nav.marca(porAria("Desactivar LADINO"), r, "abajo"),
    ];
  }
  await nav.clic(boton("Agregar valor"), 1200);
  await nav.escribir(porId("valor-codigo"), "OTRO");
  await nav.escribir(porId("valor-etiqueta"), "Otro");
  {
    const r = await union([dialogo], 12, { xmin: 0 });
    await nav.capturar(`${DIR}/203-agregar-valor.png`, { recorte: r });
    marcas["203"] = [
      await nav.marca(etiqueta("valor-codigo"), r, "derecha"),
      await nav.marca(etiqueta("valor-etiqueta"), r, "derecha"),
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
