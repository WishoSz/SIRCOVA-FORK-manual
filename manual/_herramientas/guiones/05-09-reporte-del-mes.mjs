// Capturas de las guías 5 a 9 del Personal del establecimiento: crear el reporte del mes, capturar la producción,
// registrar el municipio de procedencia, guardar el borrador, validar y enviar. Desde la carpeta manual/:
//   node _herramientas/guiones/05-09-reporte-del-mes.mjs [perfil-temporal] [usuario] [carpeta-de-capturas]
// Por omisión: usuario cs1201 y capturas/registro. Para ensayar sin gastar el mes de cs1201, use otro usuario de
// prueba y una carpeta fuera del manual (ej. cs1229 y una carpeta temporal).
// Necesita el Docker del fork arriba, MANUAL_CLAVE y el mes de diciembre de 2026 abierto (00-preparar-datos.mjs).
//
// Qué deja registrado en el sistema (Docker local del fork):
//   - El reporte de diciembre de 2026 del establecimiento del usuario, creado, lleno y ENVIADO a revisión.
//     Lleva una advertencia (Hexavalente varía respecto a septiembre) y 4 dosis de BCG de otros municipios
//     (3 de San Pedro Sacatepéquez y 1 de San Cristóbal Cucho).
//   - No se puede repetir con el mismo usuario: el reporte del mes ya existe y ya no es borrador.

import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const usuario = process.argv[3] || "cs1201";
const DIR = process.argv[4] || "capturas/registro";
const MES = "diciembre de 2026";
const nav = await abrir({ perfil });
const marcas = {};
const textos = {};

const spa = (ruta, ms = 3500) => nav.js(`history.pushState({}, "", ${JSON.stringify(ruta)}); dispatchEvent(new PopStateEvent("popstate"));`).then(() => nav.esperar(ms));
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
const dentro = (r) => ({ ...r, x: Math.max(r.x, 204), width: r.width - Math.max(0, 204 - r.x) }); // sin el menú lateral
const texto = (expr) => `(() => { const e = ${expr}; if (!e) return null; const r = document.createRange(); r.selectNodeContents(e); return r; })()`;
const hoja = (t, sel = "#contenido *") => `[...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.offsetParent && e.children.length === 0 && e.textContent.trim() === ${JSON.stringify(t)})`;
const hojaQueEmpieza = (t) => `[...document.querySelectorAll("#contenido *")].find((e) => e.offsetParent && e.children.length === 0 && e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
// Caja de un texto visible (el nodo de texto, no su contenedor), dentro de un selector.
const palabra = (t, raiz = "#contenido") => `(() => { const w = document.createTreeWalker(document.querySelector(${JSON.stringify(raiz)}), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (n.nodeValue.trim() === ${JSON.stringify(t)} && n.parentElement.offsetParent) { const r = document.createRange(); r.selectNodeContents(n); return r; } return null; })()`;
const empieza = (t, sel) => `[...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.offsetParent && e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const pestana = (t) => `[...document.querySelectorAll("[role=tab]")].find((e) => e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const panel = `document.querySelector("[role=tabpanel][data-state=active]")`;
const tarjetaA = `[...${panel}.querySelectorAll("[data-slot=card]")].find((c) => c.textContent.includes("Dosis aplicadas a residentes"))`;
const tarjetaB = `[...${panel}.querySelectorAll("[data-slot=card]")].find((c) => c.textContent.includes("Dosis aplicadas a personas de otros municipios"))`;
const celdaA = (i = 0) => `[...${panel}.querySelectorAll("table")].filter((t) => !(t.getAttribute("aria-label") || "").startsWith("Otros municipios")).flatMap((t) => [...t.querySelectorAll("input[data-celda]")])[${i}]`;
const celdaB = (municipio) => `[...${panel}.querySelectorAll("input")].find((e) => (e.getAttribute("aria-label") || "").startsWith(${JSON.stringify(municipio + " ·")}))`;
const validacion = `document.querySelector("[aria-labelledby=titulo-validacion]")`;
const barra = `document.querySelector(".sticky.bottom-0")`;
const boton = (t) => `__porTexto(${JSON.stringify(t)}, "button")`;
const avisos = () => nav.js(`[...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.innerText).join(" | ")`);
// La parte derecha de la barra de abajo: el motivo (o la insignia) y los botones.
const barraDerecha = async () => union([`document.getElementById("motivo-sin-enviar") || [...document.querySelectorAll(".sticky.bottom-0 *")].find((e) => e.children.length === 0 && /^(Cambios sin guardar|Guardado a las|Último cambio)/.test(e.textContent.trim()))`, boton("Enviar a revisión")], 12);
// Marca que puede faltar (la advertencia depende del historial de cada establecimiento): null si no está.
const marcaSi = async (...a) => { try { return await nav.marca(...a); } catch { return null; } };
const alto = async (h) => { await nav.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: h, deviceScaleFactor: 2, mobile: false }); await nav.esperar(500); };

// Escribe cantidades en la tarjeta A de la vacuna abierta: valores en el orden de las casillas (null = la deja vacía).
async function llenar(valores) {
  return nav.js(`(() => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    const valores = ${JSON.stringify(valores)};
    const celdas = [...${panel}.querySelectorAll("table")].filter((t) => !(t.getAttribute("aria-label") || "").startsWith("Otros municipios")).flatMap((t) => [...t.querySelectorAll("input[data-celda]")]);
    if (celdas.length !== valores.length) return { error: "La vacuna tiene " + celdas.length + " casillas y se dieron " + valores.length };
    let suma = 0;
    celdas.forEach((c, i) => { if (valores[i] === null) return; set.call(c, String(valores[i])); c.dispatchEvent(new Event("input", { bubbles: true })); suma += valores[i]; });
    const total = ${panel}.querySelector("#campo-total_dosis_declarado");
    if (total) { set.call(total, String(suma)); total.dispatchEvent(new Event("input", { bubbles: true })); }
    return { casillas: celdas.length, suma, total: !!total };
  })()`);
}

// Cantidades de diciembre (orden de las casillas de la tarjeta A, fila por fila).
const CANTIDADES = {
  "Polio": [20, 0, 2, 1, 19, 0, 1, 1, 0, 18, 1, 2, 0, 16, 0, 1, 0, 14, 0, 2],
  "Hexavalente": [44, 9, 41, 8, 38, 7],
  "Rotavirus": [24, null], // la 2.ª dosis se deja vacía: es el error que se corrige en la guía 9
  "Neumococo": [21, 2, 19, 1, 16, 2],
  "Sarampión": [17, 2, 15, 3],
  "Virus del papiloma": [12, 10, 9, 8, 0, 0],
  "Toxoide": [6, 8, 4, 6, 3, 5, 1, 0, 2, 1],
  "COVID-19": [0, 2],
};

try {
  const ruta = await nav.entrar(usuario);
  if (ruta !== "/inicio") throw new Error(`Esperaba /inicio y llegó a ${ruta}`);
  await nav.esperar(1500);

  // ---------- Guía 5: crear el reporte del mes ----------
  await nav.clic(`__porTexto("Registro de producción", "a")`, 4500);
  textos.registroAlEntrar = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 400);
  const mes = `document.querySelector('[aria-label="Mes"]')`;
  await nav.clic(mes, 800);
  let r = dentro(await union([`document.querySelector("#contenido h1")`, mes, `document.querySelector("[role=listbox]")`], 20));
  r = { ...r, width: 1440 - 16 - r.x };
  await nav.capturar(`${DIR}/01-elegir-mes.png`, { recorte: r });
  marcas["01-elegir-mes"] = [
    await nav.marca(mes, r, "dentro-derecha", 34),
    await nav.marca(texto(`__porTexto(${JSON.stringify(MES)}, "[role=option]")`), r, "derecha", 14),
  ];
  textos.meses = await nav.js(`document.querySelector("[role=listbox]").innerText`);
  await nav.clic(`__porTexto(${JSON.stringify(MES)}, "[role=option]")`, 3000);
  const crear = boton(`Crear reporte de ${MES}`);
  if (!(await nav.js(`!!${crear}`))) throw new Error(`No aparece el botón «Crear reporte de ${MES}»: ¿ya existe el reporte?`);
  r = dentro(await union([`document.querySelector("#contenido h1")`, crear], 24));
  r = { ...r, width: 1440 - 16 - r.x };
  await nav.capturar(`${DIR}/02-sin-reporte.png`, { recorte: r });
  marcas["02-sin-reporte"] = [await nav.marca(crear, r, "derecha", 16)];
  textos.sinReporte = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 500);
  await nav.clic(crear, 5500);
  textos.trasCrear = await avisos();
  r = await nav.capturar(`${DIR}/03-reporte-creado.png`);
  marcas["03-reporte-creado"] = [
    await nav.marca(mes, r, "dentro-derecha", 34),
    await nav.marca(`document.querySelector("[role=tablist]")`, r, "dentro-derecha", 4),
    await nav.marca(texto(hojaQueEmpieza("Dosis aplicadas a residentes")), r, "derecha", 16),
    await nav.marca(validacion, r, "arriba", 14),
    await nav.marca(barra, r, "arriba", 0),
  ];
  textos.creado = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 900);

  // ---------- Guía 6: capturar la producción ----------
  // BCG, escrita como lo haría el teclado
  await nav.clic(pestana("BCG"), 700);
  await nav.escribir(celdaA(0), "2w", 600); // con una letra por error
  const avisoNoValido = `[...document.querySelectorAll("#contenido [role=alert], #contenido [data-slot=alert]")].find((e) => e.textContent.includes("Hay cantidades de"))`;
  r = dentro(await union([avisoNoValido, tarjetaA], 12));
  await nav.capturar(`${DIR}/05-valor-no-valido.png`, { recorte: r });
  textos.valorNoValido = await nav.js(`${tarjetaA}.innerText.slice(0, 600)`);
  textos.barraNoValido = await nav.js(`${barra}.innerText`);
  await nav.js(`(() => { const c = ${celdaA(0)}; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(c, ""); c.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  await nav.escribir(celdaA(0), "22", 600);
  r = dentro(await caja(tarjetaA, 12));
  await nav.capturar(`${DIR}/04-bcg-escrita.png`, { recorte: r });
  marcas["04-bcg-escrita"] = [
    await nav.marca(celdaA(0), r, "derecha", 16),
    await nav.marca(texto(hoja("Casillas con dato")), r, "derecha", 110),
    await nav.marca(texto(empieza("Escriba en cada casilla", `#contenido p, #contenido span, #contenido div`)), r, "arriba", 10),
  ];

  // Guía 8 (primera parte): la barra con cambios sin guardar y el aviso al salir
  r = await barraDerecha();
  await nav.capturar(`${DIR}/10-barra-sin-guardar.png`, { recorte: r });
  marcas["10-barra-sin-guardar"] = [
    await nav.marca(texto(hoja("Cambios sin guardar", ".sticky.bottom-0 *")), r, "arriba", 12),
    await nav.marca(boton("Guardar borrador"), r, "arriba", 12),
    await nav.marca(boton("Enviar a revisión"), r, "arriba", 12),
  ];
  textos.barraSinGuardar = await nav.js(`${barra}.innerText`);
  await nav.clic(`__porTexto("Mis reportes", "a")`, 1200);
  textos.avisoSalir = await nav.js(`document.querySelector("[role=alertdialog]")?.innerText`);
  r = await caja(`document.querySelector("[role=alertdialog]")`, 28);
  await nav.capturar(`${DIR}/11-aviso-salir.png`, { recorte: r });
  await nav.clic(boton("Seguir editando"), 800);

  // Guía 7: municipio de procedencia, en BCG
  await nav.js(`${tarjetaB}.scrollIntoView({ block: "start" })`);
  await nav.esperar(400);
  await nav.js(`window.scrollBy(0, -80)`);
  await nav.escribir(celdaB("San Pedro Sacatepéquez"), "3", 400);
  await nav.escribir(celdaB("San Cristóbal Cucho"), "1", 400);
  // Deja a la vista las dos filas dentro de la tabla con desplazamiento y la tarjeta desde su título
  await nav.js(`(() => { const c = ${tarjetaB}.querySelector("[data-testid=contenedor-procedencias]"); const f = ${celdaB("San Cristóbal Cucho")}.closest("tr");
    c.scrollTop = Math.max(0, f.offsetTop - 140); })()`);
  await nav.js(`${tarjetaB}.scrollIntoView({ block: "start" })`);
  await nav.js(`window.scrollBy(0, -80)`);
  await nav.esperar(500);
  r = dentro(await caja(tarjetaB, 12));
  r = { ...r, height: Math.min(r.height, 900 - r.y - 70) };
  await nav.capturar(`${DIR}/09-procedencia.png`, { recorte: r });
  marcas["09-procedencia"] = [
    await nav.marca(texto(hoja("Dosis aplicadas a personas de otros municipios")), r, "derecha", 16),
    await nav.marca(celdaB("San Pedro Sacatepéquez"), r, "derecha", 16),
    await nav.marca(celdaB("San Cristóbal Cucho"), r, "derecha", 16),
  ];
  textos.procedencia = await nav.js(`${tarjetaB}.innerText.slice(0, 500)`);
  textos.filasB = await nav.js(`[...${tarjetaB}.querySelectorAll("input")].map((e) => e.getAttribute("aria-label")).slice(0, 40).join(" | ")`);
  await nav.js(`window.scrollTo(0, 0)`);

  // Las demás vacunas
  textos.llenado = {};
  for (const [nombre, valores] of Object.entries(CANTIDADES)) {
    await nav.clic(pestana(nombre), 800);
    textos.llenado[nombre] = await llenar(valores);
  }

  // Polio: casillas con rayas y tabla más ancha que la pantalla
  await nav.clic(pestana("Polio"), 800);
  await nav.js(`${tarjetaA}.scrollIntoView({ block: "start" })`);
  await nav.js(`window.scrollBy(0, -80)`);
  await nav.esperar(400);
  r = dentro(await caja(tarjetaA, 12));
  r = { ...r, height: Math.min(r.height, 900 - r.y - 70) };
  await nav.capturar(`${DIR}/06-polio.png`, { recorte: r });
  textos.polio = await nav.js(`${tarjetaA}.innerText.slice(0, 700)`);
  await nav.js(`window.scrollTo(0, 0)`);

  // Hexavalente: la tarjeta C con el total
  await nav.clic(pestana("Hexavalente"), 800);
  const total = `${panel}.querySelector("#campo-total_dosis_declarado")`;
  const tarjetaC = `${total}.closest("[data-slot=card]")`;
  await nav.js(`${tarjetaC}.scrollIntoView({ block: "center" })`);
  await nav.esperar(400);
  r = dentro(await caja(tarjetaC, 12));
  await nav.capturar(`${DIR}/07-total-hexavalente.png`, { recorte: r });
  marcas["07-total-hexavalente"] = [await nav.marca(total, r, "derecha", 16)];
  textos.tarjetaC = await nav.js(`${tarjetaC}.innerText`);
  await nav.js(`window.scrollTo(0, 0)`);

  // Agregar vacuna (se cierra sin agregar)
  await nav.clic(boton("Agregar vacuna"), 2500);
  textos.agregar = await nav.js(`document.querySelector("[role=dialog]")?.innerText`);
  r = await caja(`document.querySelector("[role=dialog]")`, 24);
  await nav.capturar(`${DIR}/08-agregar-vacuna.png`, { recorte: r });
  await nav.cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await nav.esperar(700);

  // ---------- Guía 8: guardar el borrador ----------
  await nav.clic(boton("Guardar borrador"), 1800);
  textos.trasGuardar = await avisos();
  r = await caja(`document.querySelector("[data-sonner-toast]")`, 6);
  await nav.capturar(`${DIR}/12-aviso-guardado.png`, { recorte: r });
  await nav.esperar(4500);
  r = await barraDerecha();
  await nav.capturar(`${DIR}/12-guardado.png`, { recorte: r });
  textos.barraGuardada = await nav.js(`${barra}.innerText`);

  // ---------- Guía 9: validar, corregir y enviar ----------
  await nav.clic(boton("Validar reporte"), 5000);
  textos.validacion1 = await nav.js(`${validacion}.innerText`);
  r = await nav.capturar(`${DIR}/13-validacion.png`);
  marcas["13-validacion"] = [
    await nav.marca(boton("Validar de nuevo"), r, "abajo", 10),
    await nav.marca(empieza("Error · impide enviar", `${"[aria-labelledby=titulo-validacion]"} li`), r, "izquierda", 14),
    await marcaSi(empieza("Advertencia", `${"[aria-labelledby=titulo-validacion]"} li`), r, "izquierda", 14),
    await nav.marca(`document.getElementById("motivo-sin-enviar")`, r, "arriba", 10),
  ];
  textos.barraValidada = await nav.js(`${barra}.innerText`);
  // El error lleva a la casilla vacía
  await nav.clic(`${validacion}.querySelector("li button")`, 1500);
  r = await nav.capturar(`${DIR}/14-casilla-vacia.png`);
  marcas["14-casilla-vacia"] = [
    await nav.marca(pestana("Rotavirus"), r, "abajo", 12),
    await nav.marca(celdaA(1), r, "derecha", 16),
  ];
  // (capturar quita el foco; se vuelve a la casilla vacía, la 2.ª dosis)
  await nav.escribir(celdaA(1), "22", 600);
  await nav.clic(boton("Guardar borrador"), 6500); // al guardar, valida de nuevo solo
  textos.validacion2 = await nav.js(`${validacion}.innerText`);
  textos.barraLista = await nav.js(`${barra}.innerText`);
  r = await nav.capturar(`${DIR}/15-sin-errores.png`);
  marcas["15-sin-errores"] = [
    await nav.marca(palabra("Sin errores", "[aria-labelledby=titulo-validacion]"), r, "derecha", 14),
    await marcaSi(empieza("Advertencia", `${"[aria-labelledby=titulo-validacion]"} li`), r, "izquierda", 14),
    await nav.marca(boton("Enviar a revisión"), r, "arriba", 12),
  ];
  await nav.clic(boton("Enviar a revisión"), 1200);
  textos.dialogoEnviar = await nav.js(`document.querySelector("[role=alertdialog]")?.innerText`);
  r = await caja(`document.querySelector("[role=alertdialog]")`, 28);
  await nav.capturar(`${DIR}/16-confirmar-envio.png`, { recorte: r });
  await nav.clic(`__porTexto("Enviar", "[role=alertdialog] button")`, 1500);
  textos.trasEnviar = await avisos();
  await nav.esperar(4000);
  r = await nav.capturar(`${DIR}/17-enviado.png`);
  marcas["17-enviado"] = [
    await nav.marca(palabra("Enviado"), r, "abajo", 14),
    await nav.marca(palabra("Solo consulta"), r, "derecha", 14),
  ];
  textos.enviado = (await nav.js(`document.querySelector("#contenido").innerText`)).slice(0, 700);

  console.log(JSON.stringify({ marcas, textos }, null, 2));
} finally {
  await nav.cerrar();
}
