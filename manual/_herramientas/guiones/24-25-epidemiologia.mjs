// Capturas de las guías 24 (Configurar los indicadores) y 25 (Gestionar las redes de municipios).
// Desde la carpeta manual/:
//   node _herramientas/guiones/24-25-epidemiologia.mjs [perfil-temporal] [carpeta-de-capturas]
// Por omisión las capturas van a capturas/administracion. Entra como «epidemiologia» (Sofía Méndez Castillo,
// ficticia): es el único rol que edita los indicadores; el Administrador solo los consulta. Las redes las editan
// Epidemiología y el Administrador. Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se
// bloquea) y no presiona ningún botón que guarde: los paneles y formularios se llenan, se capturan y se cancelan.
// Las notas del sistema piden no publicar versiones de los indicadores de la semilla (los usan las pruebas).
//
// Datos que usa (Docker local del fork, datos de prueba copiados el 14/12/2026):
//   - Los indicadores de la semilla, todos nacionales. COB_HEXA3 para «Nueva versión» y su historial.
//   - La «Red No. 1» (RED_01), con 5 municipios del norte del departamento.
// Se ocultan en pantalla los restos de las pruebas del equipo: el indicador «Prueba manual HU-35» (inactivo) no se
// muestra en la lista, y la red inactiva RED_02 no aparece porque «Mostrar inactivas» queda sin marcar.
// A 1440 px, la página Configuración de indicadores es 74 px más ancha que la ventana (DESCUBRIMIENTOS.md, punto 23):
// la lista se captura con 1520 px de ancho para que se vea completa; la guía explica cómo deslizar la pantalla.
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
const hasta = async (cond, ms = 15000) => { for (let t = 0; t < ms; t += 400) { if (await nav.js(cond)) return true; await nav.esperar(400); } return false; };
const union = async (exprs, m = 16, { xmin = 0, xmax = 4000, ymin = 0, ymax = 6000 } = {}) => {
  const cs = [];
  for (const e of exprs) { const c = await nav.caja(e); if (!c) throw new Error(`No encontré: ${e}`); cs.push(c); }
  const x1 = Math.max(xmin, Math.min(...cs.map((c) => c.x)) - m), y1 = Math.max(ymin, Math.min(...cs.map((c) => c.y)) - m);
  const x2 = Math.min(xmax, Math.max(...cs.map((c) => c.x + c.width)) + m), y2 = Math.min(ymax, Math.max(...cs.map((c) => c.y + c.height)) + m);
  return { x: Math.round(x1), y: Math.round(y1), width: Math.round(x2 - x1), height: Math.round(y2 - y1) };
};
const pantalla = async (ancho, alto) => {
  await nav.cdp("Emulation.setDeviceMetricsOverride", { width: ancho, height: alto, deviceScaleFactor: 2, mobile: false });
  await nav.esperar(800);
};
const boton = (t) => `__porTexto(${JSON.stringify(t)}, "button")`;
const h1 = `document.querySelector("#contenido h1")`;
const fila = (t) => `[...document.querySelectorAll("#contenido tbody tr")].find((f) => f.cells[0]?.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const opcion = (t) => `[...document.querySelectorAll("[role=option]")].find((e) => e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const itemMenu = (t) => `[...document.querySelectorAll("[role=menuitem]")].find((e) => e.textContent.trim() === ${JSON.stringify(t)})`;
const panel = `document.querySelector("[data-slot=sheet-content]")`;
const etiqueta = (id) => `document.querySelector("label[for='${id}']")`;
const leyenda = (t) => `[...document.querySelectorAll("legend")].find((l) => l.textContent.trim() === ${JSON.stringify(t)})`;
const tarjeta = (t) => `[...document.querySelectorAll("#contenido [data-slot=card]")].find((c) => c.querySelector("[data-slot=card-title]")?.textContent.trim() === ${JSON.stringify(t)})`;
const rango = (e) => `(() => { const el = ${e}; if (!el) return null; const r = document.createRange(); r.selectNodeContents(el); return r; })()`;
const listo = (t) => hasta(`document.body.innerText.includes(${JSON.stringify(t)})`);
const ocultarPrueba = () => nav.js(`(() => { const f = ${fila("Prueba manual HU-35")}; if (f) f.style.display = "none"; return !!f; })()`);

try {
  console.log("Entró a", await nav.entrar("epidemiologia"));

  // ---------- Guía 24: Configuración de indicadores ----------
  await nav.ir("/administracion/indicadores", 5000);
  await listo("Indicadores que aplican a su DDRISS");
  console.log("  ancho de la página con la ventana de 1440:", await nav.js("document.documentElement.scrollWidth"));
  await pantalla(1520, ALTO);
  console.log("  oculto «Prueba manual HU-35»:", await ocultarPrueba());
  {
    const r = await union([h1, fila("Avance de Hexavalente"), `document.querySelector("#contenido thead")`], 16, { xmin: MENU, xmax: 1520 });
    const recorte = { x: MENU, y: 0, width: 1520 - MENU, height: r.y + r.height - 18 }; // sin asomar la fila siguiente
    await nav.capturar(`${DIR}/140-config-indicadores.png`, { recorte });
    marcas["140"] = [
      await nav.marca(boton("Nuevo indicador"), recorte, "izquierda"),
      await nav.marca(rango(`(${fila("Cobertura de BCG en nacidos")}).cells[0].querySelector("span.text-xs")`), recorte, "derecha"),
      await nav.marca(rango(`(${fila("Cobertura de BCG en nacidos")}).cells[1].querySelector("span.text-xs")`), recorte, "derecha"),
      await nav.marca(`(${fila("Cobertura de BCG en nacidos")}).cells[3]`, recorte, "izquierda", 4),
      await nav.marca(rango(`(${fila("Cobertura de BCG en nacidos")}).cells[4]`), recorte, "abajo"),
      await nav.marca(`(${fila("Cobertura de BCG en nacidos")}).querySelector("button")`, recorte, "abajo"),
      await nav.marca(`(${fila("Avance de Hexavalente")}).cells[0].querySelector("[data-slot=badge]")`, recorte, "derecha"),
    ];
  }
  // El menú de acciones de un indicador.
  await nav.clic(`document.querySelector("[aria-label='Acciones de COB_HEXA3']")`, 900);
  {
    const r = await union([`document.querySelector("[aria-label='Acciones de COB_HEXA3']")`, `document.querySelector("[role=menu]")`], 14, { xmax: 1520 });
    const recorte = { ...r, x: r.x - 330, width: r.width + 330 };
    await nav.capturar(`${DIR}/141-menu-acciones.png`, { recorte });
    marcas["141"] = [
      await nav.marca(`document.querySelector("[aria-label='Acciones de COB_HEXA3']")`, recorte, "izquierda"),
      await nav.marca(itemMenu("Nueva versión"), recorte, "izquierda", 4),
      await nav.marca(itemMenu("Historial"), recorte, "izquierda", 4),
    ];
  }
  // Nueva versión de COB_HEXA3: el panel completo, en dos partes. Se cancela.
  await nav.clic(itemMenu("Nueva versión"), 2500);
  await pantalla(1520, 1700);
  await listo("Publicar versión");
  {
    const p = await nav.caja(panel);
    const finArriba = await nav.caja(`document.querySelector("#indicador-edad").parentElement`);
    const r1 = { x: Math.round(p.x), y: 0, width: Math.round(p.width), height: Math.round(finArriba.y + finArriba.height + 16) };
    await nav.capturar(`${DIR}/142-nueva-version-1.png`, { recorte: r1 });
    marcas["142"] = [
      await nav.marca(`(${panel}).querySelector("[role=alert], [data-slot=alert]")`, r1, "dentro-derecha"),
      await nav.marca(rango(etiqueta("indicador-nombre")), r1, "derecha"),
      await nav.marca(rango(etiqueta("indicador-dosis")), r1, "derecha"),
      await nav.marca(rango(etiqueta("indicador-poblacion")), r1, "derecha"),
      await nav.marca(rango(etiqueta("indicador-edad")), r1, "derecha"),
    ];
    const ini = await nav.caja(leyenda("Prorrateo"));
    const fin = await nav.caja(boton("Publicar versión"));
    const r2 = { x: Math.round(p.x), y: Math.round(ini.y - 16), width: Math.round(p.width), height: Math.round(fin.y + fin.height + 16 - (ini.y - 16)) };
    await nav.capturar(`${DIR}/143-nueva-version-2.png`, { recorte: r2 });
    marcas["143"] = [
      await nav.marca(rango(leyenda("Prorrateo")), r2, "derecha"),
      await nav.marca(rango(etiqueta("indicador-meta")), r2, "derecha"),
      await nav.marca(rango(leyenda("Semáforo")), r2, "derecha"),
      await nav.marca(`document.querySelector("[aria-label='Vista previa del semáforo']")`, r2, "derecha"),
      await nav.marca(rango(etiqueta("indicador-provisionales")), r2, "derecha"),
      await nav.marca(rango(etiqueta("indicador-mapa")), r2, "derecha"),
      await nav.marca(rango(etiqueta("indicador-motivo")), r2, "derecha"),
      await nav.marca(boton("Publicar versión"), r2, "izquierda"),
    ];
  }
  await nav.clic(boton("Cancelar"), 1000);
  await pantalla(1520, ALTO);

  // Historial de COB_HEXA3.
  await ocultarPrueba();
  await nav.clic(`document.querySelector("[aria-label='Acciones de COB_HEXA3']")`, 900);
  await nav.clic(itemMenu("Historial"), 2500);
  await listo("Publicada por");
  {
    const p = await nav.caja(panel);
    const v = await nav.caja(`(${panel}).querySelector("ol li")`);
    const r = { x: Math.round(p.x), y: 0, width: Math.round(p.width), height: Math.round(v.y + v.height + 20) };
    await nav.capturar(`${DIR}/145-historial.png`, { recorte: r });
  }
  await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  await nav.ir("/administracion/indicadores", 5000);
  await listo("Indicadores que aplican a su DDRISS");

  // Nuevo indicador: tipo Cobertura y vacuna SPR. Se descarta.
  await nav.clic(boton("Nuevo indicador"), 2000);
  await nav.clic(`document.querySelector("#indicador-tipo")`, 800);
  await nav.clic(opcion("Cobertura"), 800);
  await nav.clic(`document.querySelector("#indicador-vacuna")`, 800);
  await nav.clic(opcion("Sarampión, Paperas"), 800);
  {
    const p = await nav.caja(panel);
    const fin = await nav.caja(`document.querySelector("#indicador-dosis").parentElement`);
    const r = { x: Math.round(p.x), y: 0, width: Math.round(p.width), height: Math.round(fin.y + fin.height + 16) };
    await nav.capturar(`${DIR}/144-nuevo-indicador.png`, { recorte: r });
    marcas["144"] = [
      await nav.marca(rango(etiqueta("indicador-tipo")), r, "derecha"),
      await nav.marca(rango(etiqueta("indicador-vacuna")), r, "derecha"),
      await nav.marca(rango(etiqueta("indicador-dosis")), r, "derecha"),
    ];
  }
  await nav.clic(boton("Cancelar"), 900);
  await nav.clic(boton("Descartar"), 900);
  await pantalla(ANCHO, ALTO);

  // ---------- Guía 25: Redes ----------
  await nav.ir("/administracion/redes", 4000);
  await listo("Redes de municipios");
  {
    const r = await union([tarjeta("Redes de municipios")], 16);
    const recorte = { x: 0, y: 0, width: ANCHO, height: r.y + r.height };
    await nav.capturar(`${DIR}/150-redes.png`, { recorte });
    marcas["150"] = [
      await nav.marca(`__porTexto("Nueva red", "a, button")`, recorte, "abajo", 10),
      await nav.marca(`document.querySelector("#mostrar-inactivas")`, recorte, "izquierda", 10),
      await nav.marca(`(${fila("Red No. 1")}).cells[2].querySelector("div")`, recorte, "derecha"),
      await nav.marca(rango(`(${fila("Red No. 1")}).cells[3]`), recorte, "derecha"),
      await nav.marca(`(${fila("Red No. 1")}).querySelector("button")`, recorte, "izquierda", 10),
    ];
  }
  // Desactivar: solo el diálogo, y se cancela.
  await nav.clic(`document.querySelector("[aria-label='Acciones de Red No. 1']")`, 900);
  await nav.clic(itemMenu("Desactivar"), 1200);
  {
    const r = await union([`document.querySelector("[role=alertdialog]")`], 0);
    await nav.capturar(`${DIR}/154-desactivar-red.png`, { recorte: r });
  }
  await nav.clic(boton("Cancelar"), 800);

  // Editar la Red No. 1: datos y municipios; trazadoras. Sin cambios.
  await nav.ir("/administracion/redes/1/editar", 4000);
  await listo("Restablecer trazadoras por defecto");
  await pantalla(ANCHO, 2300);
  {
    const r = await union([tarjeta("Datos de la red"), tarjeta("Municipios")], 14);
    await nav.capturar(`${DIR}/152-editar-red.png`, { recorte: r });
    marcas["152"] = [
      await nav.marca(`document.querySelector("#nombre")`, r, "derecha", -40),
      await nav.marca(rango(`[...document.querySelectorAll("dd")].find((d) => d.textContent.trim() === "RED_01")`), r, "derecha"),
      await nav.marca(rango(`[...document.querySelectorAll("label[for^='municipio-']")].find((l) => l.textContent.trim() === "Tacaná")`), r, "derecha"),
    ];
    const t = await nav.caja(tarjeta("Trazadoras"));
    const filaDpt = await nav.caja(`[...document.querySelectorAll("fieldset[aria-label=Trazadoras] span.font-medium")].find((s) => s.textContent.startsWith("DPT")).parentElement`);
    const r2 = { x: Math.round(t.x - 14), y: Math.round(t.y - 14), width: Math.round(t.width + 28), height: Math.round(filaDpt.y + filaDpt.height + 10 - (t.y - 14)) };
    await nav.capturar(`${DIR}/153-trazadoras.png`, { recorte: r2 });
    marcas["153"] = [
      await nav.marca(boton("Restablecer trazadoras por defecto"), r2, "derecha"),
      await nav.marca(rango(`[...document.querySelectorAll("fieldset[aria-label=Trazadoras] span.font-medium")].find((s) => s.textContent === "Hexavalente")`), r2, "derecha"),
      await nav.marca(`document.querySelector("[aria-label='Hexavalente D3']")`, r2, "abajo", 14),
    ];
  }
  await pantalla(ANCHO, ALTO);

  // Nueva red: nombre y tres municipios marcados. Va al final: quedan cambios sin guardar.
  await nav.ir("/administracion/redes/nueva", 4000);
  await listo("Registrar red");
  await nav.escribir(`document.querySelector("#nombre")`, "Red No. 2");
  for (const m of ["Ayutla", "Ocós", "Pajapita"]) {
    await nav.clic(`[...document.querySelectorAll("label[for^='municipio-']")].find((l) => l.textContent.trim() === ${JSON.stringify(m)})`, 300);
  }
  await pantalla(ANCHO, 1300);
  {
    const r = await union([tarjeta("Datos de la red"), tarjeta("Trazadoras"), boton("Registrar red")], 14);
    await nav.capturar(`${DIR}/151-nueva-red.png`, { recorte: r });
    marcas["151"] = [
      await nav.marca(`document.querySelector("#nombre")`, r, "derecha", -40),
      await nav.marca(rango(`[...document.querySelectorAll("label[for^='municipio-']")].find((l) => l.textContent.trim() === "Ayutla")`), r, "derecha"),
      await nav.marca(rango(`[...document.querySelectorAll("label[for^='municipio-']")].find((l) => l.textContent.trim().startsWith("Ixchiguán"))`), r, "derecha"),
      await nav.marca(rango(`(${tarjeta("Trazadoras")}).querySelector("[data-slot=card-description]")`), r, "derecha"),
      await nav.marca(boton("Registrar red"), r, "derecha"),
    ];
  }

  // Deshace lo escrito en «Nueva red»: con cambios sin guardar, el aviso del navegador detendría la salida.
  for (const m of ["Ayutla", "Ocós", "Pajapita"]) {
    await nav.clic(`[...document.querySelectorAll("label[for^='municipio-']")].find((l) => l.textContent.trim() === ${JSON.stringify(m)})`, 200);
  }
  await nav.clic(`document.querySelector("#nombre")`, 150);
  const tecla = async (key, code, vk, modifiers = 0) => {
    await nav.cdp("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk, modifiers });
    await nav.cdp("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk, modifiers });
  };
  await tecla("a", "KeyA", 65, 2);
  await tecla("Backspace", "Backspace", 8);
  await nav.esperar(300);
  console.log("  formulario vacío otra vez:", await nav.js(`document.querySelector("#nombre").value === "" && !document.querySelector("#contenido [role=checkbox][data-state=checked]")`));

  console.log("\nMarcas (left/top en % del recorte):");
  for (const [k, v] of Object.entries(marcas)) console.log(k, JSON.stringify(v));
  if (nav.bloqueadas.length) console.log("\nBloqueadas por «solo mirar»:", nav.bloqueadas);
} finally {
  await nav.salir().catch(() => {});
  await nav.cerrar();
}
