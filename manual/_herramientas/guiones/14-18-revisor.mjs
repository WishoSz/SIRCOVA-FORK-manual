// Capturas de las guías 14 a 18 del Revisor de la DDRISS. Desde la carpeta manual/:
//   node _herramientas/guiones/14-18-revisor.mjs [perfil-temporal] [fases] [carpeta-de-capturas]
// fases: lista separada por comas de bandeja,devolver,aprobar,cerrar,rectificacion (por omisión, todas, en ese orden).
// Por omisión las capturas van a capturas/revision. Entra como «estadigrafa» (María José Ramírez Orozco, ficticia).
// Necesita el Docker del fork arriba, MANUAL_CLAVE y, en diciembre de 2026, los reportes ENVIADOS de CS-1201
// (10-reporte-devuelto.mjs) y de CS-1204 (05-09-reporte-del-mes.mjs con cs1204 y una carpeta temporal).
//
// Qué deja registrado en el sistema (Docker local del fork). Cada fase hace lo suyo una sola vez:
//   bandeja:       asigna a «estadigrafa» el reporte de diciembre de CS-1204 (Comitancillo): En revisión.
//   devolver:      devuelve ese reporte con una observación general y una sobre Neumococo pediátrico
//                  (Corrección solicitada).
//   aprobar:       asigna a «estadigrafa» el reporte de diciembre de CS-1201 (San Marcos) y lo aprueba con un
//                  comentario (Aprobado).
//   cerrar:        cierra el periodo de octubre de 2026 de la DDRISS San Marcos: el mes pasa a Cerrado y su único
//                  reporte aprobado, a Cerrado. Noviembre queda en cierre, para la prueba de aceptación.
//   rectificacion: aprueba y aplica la solicitud de julio de CS-1201 (Hexavalente 132→134) y rechaza la de julio de
//                  CS-1227. Las demás pendientes no se tocan.
// Datos que no deben salir en las capturas: septiembre tiene reportes asignados a una cuenta del equipo (de ese mes
// solo se captura el encabezado), y una solicitud pendiente la pidió una cuenta del equipo: en la captura de la lista
// su nombre se cambia en pantalla por el del usuario ficticio del mismo establecimiento (nav.enmascarar).

import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const FASES = (process.argv[3] || "bandeja,devolver,aprobar,cerrar,rectificacion").split(",");
const DIR = process.argv[4] || "capturas/revision";

const OBS_GENERAL = "Revise la observación de Neumococo pediátrico. Lo demás coincide con el registro diario.";
const OBS_NEUMO = "En la 2.ª dosis de menores de 1 año anotaron 19, pero el registro diario del centro dice 21. Corrija esa cantidad.";
const COMENTARIO_APROBAR = "Revisado contra el registro diario del centro.";
const COMENTARIO_RECT = "Se comprobó con el registro diario de julio.";
const MOTIVO_RECHAZO = "El registro diario de julio confirma las cantidades que ya tiene el reporte.";
const COMITANCILLO = "Centro de Salud Comitancillo";
const SAN_MARCOS = "Centro de Salud San Marcos";
const ANCHO = 1440, ALTO = 900, MENU = 240;
// Pantalla completa de ancho, sin el espacio vacío de abajo.
const arriba = (alto) => ({ x: 0, y: 0, width: ANCHO, height: alto });

const nav = await abrir({ perfil });
const marcas = {};
const textos = {};

// ---------- Ayudantes ----------
const contenido = () => nav.js(`document.querySelector("#contenido").innerText`);
const avisos = () => nav.js(`[...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.innerText).join(" | ")`);
const hasta = async (cond, ms = 15000) => { for (let t = 0; t < ms; t += 400) { if (await nav.js(cond)) return true; await nav.esperar(400); } return false; };
const union = async (exprs, m = 16, { xmin = MENU + 8, xmax = ANCHO - 8, ymin = 0, ymax = ALTO } = {}) => {
  const cs = [];
  for (const e of exprs) { const c = await nav.caja(e); if (!c) throw new Error(`No encontré: ${e}`); cs.push(c); }
  const x1 = Math.max(xmin, Math.min(...cs.map((c) => c.x)) - m), y1 = Math.max(ymin, Math.min(...cs.map((c) => c.y)) - m);
  const x2 = Math.min(xmax, Math.max(...cs.map((c) => c.x + c.width)) + m), y2 = Math.min(ymax, Math.max(...cs.map((c) => c.y + c.height)) + m);
  return { x: Math.round(x1), y: Math.round(y1), width: Math.round(x2 - x1), height: Math.round(y2 - y1) };
};
// Texto visible que empieza con t (el nodo de texto, no su contenedor), dentro de una raíz.
const palabra = (t, raiz = "#contenido") => `(() => { const w = document.createTreeWalker(document.querySelector(${JSON.stringify(raiz)}), NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (n.nodeValue.trim().startsWith(${JSON.stringify(t)}) && n.parentElement.offsetParent) { const r = document.createRange(); r.selectNodeContents(n); return r; } return null; })()`;
const fila = (...partes) => `[...document.querySelectorAll("#contenido tbody tr")].find((f) => ${JSON.stringify(partes)}.every((p) => f.textContent.includes(p)))`;
const enFila = (f, t) => `[...(${f})?.querySelectorAll("a, button") ?? []].find((e) => e.textContent.trim() === ${JSON.stringify(t)})`;
const boton = (t, raiz = "") => `__porTexto(${JSON.stringify(t)}, "${raiz ? raiz + " " : ""}button")`;
const dialogo = `document.querySelector("[role=alertdialog]")`;
const enDialogo = (t) => boton(t, "[role=alertdialog]");
const pestana = (t) => `[...document.querySelectorAll("[role=tab]")].find((e) => e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const chip = (t) => `[...document.querySelectorAll("[role=group] button")].find((b) => b.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const contador = `[...document.querySelectorAll("#contenido span")].find((s) => /aprobados o cerrados$/.test(s.textContent.trim()))`;
const h1 = `document.querySelector("#contenido h1")`;
const antetitulo = `document.querySelector("#contenido h1").previousElementSibling`;
const acciones = `document.querySelector("#contenido h1").parentElement.nextElementSibling`;
const barra = `document.querySelector(".sticky.bottom-0")`;
const panelValidacion = `document.querySelector("[aria-labelledby=titulo-validacion]")`;
const anteriores = `document.querySelector("[aria-labelledby=titulo-observaciones-anteriores]")`;
const toast = `document.querySelector("[data-sonner-toast]")`;
const altoPantalla = async (alto) => {
  await nav.cdp("Emulation.setDeviceMetricsOverride", { width: ANCHO, height: alto, deviceScaleFactor: 2, mobile: false });
  await nav.esperar(600);
};
const elegirMes = async (mes) => {
  await nav.clic(`document.querySelector('[aria-label="Mes"]')`, 800);
  await nav.clic(`[...document.querySelectorAll("[role=option]")].find((o) => o.textContent.trim().startsWith(${JSON.stringify(mes)}))`, 3500);
};
const irABandeja = async (mes = "Diciembre") => {
  await nav.clic(`__porTexto("Revisión y cierre", "a")`, 4000);
  await elegirMes(mes);
};

try {
  const ruta = await nav.entrar("estadigrafa");
  if (ruta !== "/inicio") throw new Error(`Esperaba /inicio y llegó a ${ruta}`);
  await nav.esperar(1500);

  // ---------- Guía 14: la bandeja de revisión ----------
  if (FASES.includes("bandeja")) {
    await nav.clic(`__porTexto("Revisión y cierre", "a")`, 4500);
    textos.alEntrar = (await contenido()).slice(0, 300);
    const mes = `document.querySelector('[aria-label="Mes"]')`;
    await nav.clic(mes, 900);
    // Sin la columna «Revisor» de las filas de atrás (septiembre tiene una cuenta del equipo).
    const municipio = `document.querySelector('[aria-label="Municipio"]')`;
    let r = await union([antetitulo, mes, municipio, `document.querySelector("[role=listbox]")`], 20);
    r = { ...r, width: Math.round((await nav.caja(municipio)).x + (await nav.caja(municipio)).width + 20 - r.x) };
    await nav.capturar(`${DIR}/60-elegir-mes.png`, { recorte: r });
    marcas["60-elegir-mes"] = [
      await nav.marca(palabra("Revisión y cierre · Periodo"), r, "derecha", 16),
      await nav.marca(mes, r, "dentro-derecha", 34),
      await nav.marca(`__porTexto("Diciembre", "[role=option]")`, r, "derecha", 40),
    ];
    textos.meses = await nav.js(`document.querySelector("[role=listbox]").innerText`);
    await nav.clic(`__porTexto("Diciembre", "[role=option]")`, 3500);

    textos.bandeja = await contenido();
    r = await nav.capturar(`${DIR}/61-bandeja.png`, { recorte: arriba(600) });
    const filaC = fila(COMITANCILLO);
    marcas["61-bandeja"] = [
      await nav.marca(mes, r, "dentro-derecha", 34),
      await nav.marca(chip("Por atender"), r, "abajo", 14),
      await nav.marca(`${filaC}.querySelectorAll("td")[3]`, r, "centro", 0),
      await nav.marca(`${filaC}.querySelectorAll("td")[5]`, r, "centro", 0),
      await nav.marca(enFila(filaC, "Asignar"), r, "izquierda", 18),
      await nav.marca(contador, r, "abajo", 14),
    ];

    if (!(await nav.js(`!!${enFila(filaC, "Asignar")}`))) throw new Error("La fila de Comitancillo no tiene «Asignar»: ¿ya se asignó?");
    await nav.clic(enFila(filaC, "Asignar"), 1500);
    textos.dialogoAsignar = await nav.js(`${dialogo}.innerText`);
    r = await union([dialogo], 16, { xmin: 0 });
    await nav.capturar(`${DIR}/62-asignar.png`, { recorte: r });
    marcas["62-asignar"] = [
      await nav.marca(enDialogo("Asignármelo"), r, "arriba", 16),
      await nav.marca(`document.getElementById("revisor-elegido")`, r, "dentro-derecha", 34),
      await nav.marca(enDialogo("Asignar"), r, "arriba", 16),
    ];
    await nav.clic(enDialogo("Asignármelo"), 1200);
    textos.trasAsignar = await avisos();
    await nav.esperar(2500);
    r = await union([`document.querySelector("#contenido table")`], 12);
    await nav.capturar(`${DIR}/63-asignado.png`, { recorte: r });
    marcas["63-asignado"] = [
      await nav.marca(`${filaC}.querySelectorAll("td")[2]`, r, "centro", 0),
      await nav.marca(enFila(filaC, "Revisar"), r, "arriba", 14),
      await nav.marca(enFila(filaC, "Reasignar"), r, "arriba", 14),
    ];
    textos.bandejaTrasAsignar = await contenido();
  }

  // ---------- Guía 15: revisar y solicitar corrección ----------
  if (FASES.includes("devolver")) {
    if (!FASES.includes("bandeja")) await irABandeja();
    const filaC = fila(COMITANCILLO);
    if (!(await nav.js(`!!${enFila(filaC, "Revisar")}`))) throw new Error("La fila de Comitancillo no tiene «Revisar»: ¿está asignada a estadigrafa?");
    await nav.clic(enFila(filaC, "Revisar"), 5500);
    textos.revisar = (await contenido()).slice(0, 2500);
    let r = await nav.capturar(`${DIR}/64-revisar.png`);
    marcas["64-revisar"] = [
      await nav.marca(palabra("Volver a la bandeja"), r, "derecha", 16),
      await nav.marca(palabra("Revisor:"), r, "abajo", 16),
      await nav.marca(`document.getElementById("observacion-general")`, r, "dentro-derecha", 24),
      await nav.marca(`document.querySelector("[role=tablist]")`, r, "dentro-derecha", 4),
      await nav.marca(`document.getElementById("titulo-validacion")`, r, "derecha", 16),
    ];

    await nav.escribir(`document.getElementById("observacion-general")`, OBS_GENERAL, 500);
    await nav.clic(pestana("Neumococo"), 1200);
    const campoVacuna = `document.querySelector("[role=tabpanel][data-state=active] textarea")`;
    await nav.escribir(campoVacuna, OBS_NEUMO, 500);
    textos.neumococo = (await nav.js(`document.querySelector("[role=tabpanel][data-state=active]").innerText`)).slice(0, 1500);
    await nav.js(`window.scrollTo(0, 0)`);
    await nav.esperar(400);
    const etiquetaGeneral = `document.querySelector('label[for="observacion-general"]')`;
    r = await union([etiquetaGeneral, `document.querySelector("[role=tablist]")`, campoVacuna, `${campoVacuna}.parentElement`], 14);
    await nav.capturar(`${DIR}/65-observaciones.png`, { recorte: r });
    marcas["65-observaciones"] = [
      await nav.marca(`document.getElementById("observacion-general")`, r, "dentro-derecha", 24),
      await nav.marca(pestana("Neumococo"), r, "abajo", 14),
      await nav.marca(campoVacuna, r, "dentro-derecha", 24),
    ];
    // El ícono de la vacuna con observación, visible al pasar a otra vacuna.
    await nav.clic(pestana("BCG"), 800);
    textos.iconoNeumococo = await nav.js(`!!${pestana("Neumococo")}.querySelector("svg")`);

    // Sin «Cada acción queda en la bitácora…» de la izquierda: así la barra se lee a casi tamaño natural.
    r = await union([barra], 0, { xmin: MENU });
    r = { ...r, x: r.x + 350, width: r.width - 350 };
    await nav.capturar(`${DIR}/66-barra-revision.png`, { recorte: r });
    textos.barra = await nav.js(`${barra}.innerText`);
    marcas["66-barra-revision"] = [
      await nav.marca(palabra("Con observaciones", ".sticky.bottom-0"), r, "abajo", 14),
      await nav.marca(boton("Solicitar corrección"), r, "arriba", 14),
      await nav.marca(boton("Aprobar"), r, "arriba", 14),
    ];

    await nav.clic(boton("Solicitar corrección"), 1500);
    textos.dialogoDevolver = await nav.js(`${dialogo}.innerText`);
    r = await union([dialogo], 16, { xmin: 0 });
    await nav.capturar(`${DIR}/67-devolver.png`, { recorte: r });
    marcas["67-devolver"] = [
      await nav.marca(`${dialogo}.querySelector("ul")`, r, "dentro-derecha", 4),
      await nav.marca(enDialogo("Devolver al establecimiento"), r, "arriba", 16),
    ];
    await nav.clic(enDialogo("Devolver al establecimiento"), 1200);
    textos.trasDevolver = await avisos();
    await hasta(`location.pathname === "/revision"`, 8000);
    await nav.esperar(800);
    r = await nav.capturar(`${DIR}/68-devuelto.png`, { recorte: arriba(550) });
    marcas["68-devuelto"] = [
      ...((await nav.js(`!!${toast}`)) ? [await nav.marca(toast, r, "izquierda", 18)] : []),
      await nav.marca(chip("Corrección solicitada"), r, "abajo", 14),
    ];
    textos.bandejaTrasDevolver = await contenido();
  }

  // ---------- Guía 16: aprobar un reporte ----------
  if (FASES.includes("aprobar")) {
    await irABandeja();
    const filaS = fila(SAN_MARCOS);
    if (await nav.js(`!!${enFila(filaS, "Asignar")}`)) {
      await nav.clic(enFila(filaS, "Asignar"), 1500);
      textos.dialogoAsignarDeNuevo = await nav.js(`${dialogo}.innerText`);
      const r = await union([dialogo], 16, { xmin: 0 });
      await nav.capturar(`${DIR}/69-asignar-de-nuevo.png`, { recorte: r });
      marcas["69-asignar-de-nuevo"] = [await nav.marca(palabra("Lo revisó antes", "[role=alertdialog]"), r, "derecha", 16)];
      await nav.clic(enDialogo("Asignármelo"), 1200);
      await nav.esperar(2500);
    }
    if (!(await nav.js(`!!${enFila(filaS, "Revisar")}`))) throw new Error("La fila de San Marcos no tiene «Revisar».");
    await nav.clic(enFila(filaS, "Revisar"), 5500);
    textos.revisarSanMarcos = (await contenido()).slice(0, 3000);
    // La columna de la derecha completa: validación y observaciones anteriores (pantalla más alta solo para esta toma).
    await altoPantalla(1500);
    await nav.js(`window.scrollTo(0, 0)`);
    let r = await union([panelValidacion, anteriores], 14, { ymax: 1500 - 70 });
    await nav.capturar(`${DIR}/70-validacion-y-anteriores.png`, { recorte: r });
    marcas["70-validacion-y-anteriores"] = [
      await nav.marca(`document.getElementById("titulo-validacion")`, r, "derecha", 16),
      await nav.marca(`document.getElementById("titulo-observaciones-anteriores")`, r, "derecha", 16),
      await nav.marca(palabra("Atendida el", "[aria-labelledby=titulo-observaciones-anteriores]"), r, "derecha", 16),
    ];
    textos.columnaDerecha = await nav.js(`${panelValidacion}.innerText + "\\n---\\n" + (${anteriores}?.innerText ?? "")`);
    await altoPantalla(ALTO);

    await nav.clic(boton("Aprobar"), 1500);
    await nav.escribir(`document.getElementById("comentario-aprobacion")`, COMENTARIO_APROBAR, 500);
    textos.dialogoAprobar = await nav.js(`${dialogo}.innerText`);
    r = await union([dialogo], 16, { xmin: 0 });
    await nav.capturar(`${DIR}/71-aprobar.png`, { recorte: r });
    marcas["71-aprobar"] = [
      ...((await nav.js(`!!${palabra("Tiene ", "[role=alertdialog]")}`)) ? [await nav.marca(palabra("Tiene ", "[role=alertdialog]"), r, "derecha", 16)] : []),
      await nav.marca(`document.getElementById("comentario-aprobacion")`, r, "dentro-derecha", 24),
      await nav.marca(enDialogo("Aprobar"), r, "arriba", 16),
    ];
    await nav.clic(enDialogo("Aprobar"), 1200);
    textos.trasAprobar = await avisos();
    await hasta(`location.pathname === "/revision"`, 8000);
    await nav.esperar(800);
    r = await nav.capturar(`${DIR}/72-aprobado.png`, { recorte: arriba(500) });
    marcas["72-aprobado"] = [
      ...((await nav.js(`!!${toast}`)) ? [await nav.marca(toast, r, "izquierda", 18)] : []),
      await nav.marca(contador, r, "abajo", 14),
      await nav.marca(chip("Aprobado"), r, "abajo", 14),
    ];
    textos.bandejaTrasAprobar = await contenido();
  }

  // ---------- Guía 17: cerrar el periodo ----------
  if (FASES.includes("cerrar")) {
    await irABandeja("Diciembre");
    // Solo la parte derecha del encabezado (contador, botón y nota), para que se lea a tamaño natural en el manual.
    const encabezado = async () => ({ ...(await union([antetitulo, h1, acciones], 16)), x: ANCHO - 8 - 454, width: 454 });
    let r = await encabezado();
    await nav.capturar(`${DIR}/73-cerrar-diciembre.png`, { recorte: r });
    marcas["73-cerrar-diciembre"] = [
      await nav.marca(boton("Cerrar periodo de diciembre"), r, "izquierda", 18),
      await nav.marca(palabra("Se puede cerrar"), r, "izquierda", 18),
    ];
    textos.cerrarDiciembre = await nav.js(`${acciones}.innerText`);

    await elegirMes("Septiembre");
    r = await encabezado();
    await nav.capturar(`${DIR}/74-cerrar-septiembre.png`, { recorte: r });
    marcas["74-cerrar-septiembre"] = [
      await nav.marca(contador, r, "izquierda", 18),
      await nav.marca(palabra("Falta"), r, "izquierda", 18),
    ];
    textos.cerrarSeptiembre = await nav.js(`${acciones}.innerText`);

    await elegirMes("Octubre");
    textos.cerrarOctubre = await nav.js(`${acciones}.innerText`);
    if (!(await nav.js(`!!${boton("Cerrar periodo de octubre")} && !${boton("Cerrar periodo de octubre")}.disabled`))) {
      throw new Error("«Cerrar periodo de octubre» no está disponible: " + textos.cerrarOctubre);
    }
    r = await encabezado();
    await nav.capturar(`${DIR}/75-cerrar-octubre.png`, { recorte: r });
    marcas["75-cerrar-octubre"] = [
      await nav.marca(contador, r, "abajo", 14),
      await nav.marca(boton("Cerrar periodo de octubre"), r, "abajo", 14),
    ];
    await nav.clic(boton("Cerrar periodo de octubre"), 2000);
    await hasta(`!${dialogo}.innerText.includes("Revisando los reportes")`, 8000);
    textos.dialogoCerrar = await nav.js(`${dialogo}.innerText`);
    r = await union([dialogo], 16, { xmin: 0 });
    await nav.capturar(`${DIR}/76-cerrar-dialogo.png`, { recorte: r });
    marcas["76-cerrar-dialogo"] = [
      await nav.marca(`${dialogo}.querySelector("[data-slot=alert-dialog-description], p")`, r, "derecha", 16),
      await nav.marca(enDialogo("Cerrar periodo"), r, "arriba", 16),
    ];
    await nav.clic(enDialogo("Cerrar periodo"), 1500);
    textos.trasCerrar = await avisos();
    await nav.esperar(2000);
    r = await union([antetitulo, h1, acciones, `document.querySelector("[role=group]")`], 16, { ymin: 0 });
    // Incluye el aviso de arriba a la derecha, si sigue a la vista.
    if (await nav.js(`!!${toast}`)) r = await union([antetitulo, h1, acciones, `document.querySelector("[role=group]")`, toast], 16);
    await nav.capturar(`${DIR}/77-cerrado.png`, { recorte: r });
    marcas["77-cerrado"] = [
      ...((await nav.js(`!!${toast}`)) ? [await nav.marca(toast, r, "izquierda", 18)] : []),
      await nav.marca(`[...${acciones}.querySelectorAll("*")].find((e) => e.children.length === 0 && e.textContent.trim() === "Cerrado")`, r, "abajo", 14),
    ];
    textos.trasCerrarEncabezado = await nav.js(`${acciones}.innerText`);
  }

  // ---------- Guía 18: resolver una rectificación ----------
  if (FASES.includes("rectificacion")) {
    await nav.clic(`__porTexto("Rectificaciones", "a")`, 4500);
    const cambiados = await nav.enmascarar("Kenneth Ramirez", "Héctor Fuentes Miranda");
    textos.enmascarados = cambiados;
    textos.lista = await contenido();
    let r = await union([antetitulo, `document.querySelector("#contenido table")`, `document.querySelector("form[role=search]")`], 16);
    await nav.capturar(`${DIR}/78-rectificaciones.png`, { recorte: r });
    const filaJ = fila("Julio de 2026", SAN_MARCOS);
    marcas["78-rectificaciones"] = [
      await nav.marca(`document.querySelector('[aria-label="Filtrar por estado"]')`, r, "dentro-derecha", 34),
      await nav.marca(`${filaJ}.querySelectorAll("td")[5]`, r, "centro", 0),
      await nav.marca(`${filaJ}.querySelector("a")`, r, "izquierda", 18),
    ];
    if (!(await nav.js(`!!${filaJ}`))) throw new Error("No está la solicitud de julio de San Marcos.");
    await nav.clic(`${filaJ}.querySelector("a")`, 4500);
    textos.detalle = await contenido();
    r = await nav.capturar(`${DIR}/79-solicitud.png`, { recorte: arriba(580) });
    const dt = (t) => `[...document.querySelectorAll("#contenido dt")].find((d) => d.textContent.trim() === ${JSON.stringify(t)})`;
    marcas["79-solicitud"] = [
      await nav.marca(`${acciones}.firstElementChild`, r, "abajo", 14),
      await nav.marca(boton("Rechazar"), r, "abajo", 14),
      await nav.marca(boton("Aprobar"), r, "abajo", 14),
      await nav.marca(`${dt("Justificación")}.nextElementSibling`, r, "derecha", 16),
      await nav.marca(`__porTexto("Ver reporte", "a")`, r, "derecha", 16),
      await nav.marca(`[...document.querySelectorAll("#contenido h2")].find((h) => h.textContent.startsWith("Cambios"))`, r, "derecha", 16),
    ];

    await nav.clic(boton("Aprobar"), 1500);
    await nav.escribir(`${dialogo}.querySelector("textarea")`, COMENTARIO_RECT, 500);
    textos.dialogoAprobarRect = await nav.js(`${dialogo}.innerText`);
    r = await union([dialogo], 16, { xmin: 0 });
    await nav.capturar(`${DIR}/80-aprobar-rectificacion.png`, { recorte: r });
    marcas["80-aprobar-rectificacion"] = [
      await nav.marca(`${dialogo}.querySelector("textarea")`, r, "dentro-derecha", 24),
      await nav.marca(enDialogo("Aprobar y aplicar"), r, "arriba", 16),
    ];
    await nav.clic(enDialogo("Aprobar y aplicar"), 1200);
    textos.trasAprobarRect = await avisos();
    await nav.esperar(2500);
    r = await union([antetitulo, h1, acciones, `document.querySelector("#contenido dl")`], 16);
    await nav.capturar(`${DIR}/81-aplicada.png`, { recorte: r });
    marcas["81-aplicada"] = [
      await nav.marca(`${acciones}.firstElementChild`, r, "abajo", 14),
      await nav.marca(`${dt("Resuelta por")}.nextElementSibling`, r, "derecha", 16),
    ];
    textos.detalleAplicada = await contenido();

    // Rechazar la de Esquipulas Palo Gordo
    await nav.clic(`__porTexto("Volver a las solicitudes", "a")`, 4000);
    const filaE = fila("Julio de 2026", "Esquipulas Palo Gordo");
    if (!(await nav.js(`!!${filaE}`))) throw new Error("No está la solicitud de julio de Esquipulas Palo Gordo.");
    await nav.clic(`${filaE}.querySelector("a")`, 4500);
    await nav.clic(boton("Rechazar"), 1500);
    await nav.escribir(`document.getElementById("motivo-rechazo")`, MOTIVO_RECHAZO, 500);
    textos.dialogoRechazar = await nav.js(`${dialogo}.innerText`);
    r = await union([dialogo], 16, { xmin: 0 });
    await nav.capturar(`${DIR}/82-rechazar.png`, { recorte: r });
    marcas["82-rechazar"] = [
      await nav.marca(`document.getElementById("motivo-rechazo")`, r, "dentro-derecha", 24),
      await nav.marca(enDialogo("Rechazar"), r, "arriba", 16),
    ];
    await nav.clic(enDialogo("Rechazar"), 1200);
    textos.trasRechazar = await avisos();
    await nav.esperar(2500);
    textos.detalleRechazada = await contenido();
  }

  console.log(JSON.stringify({ marcas, textos }, null, 2));
} catch (error) {
  console.log(JSON.stringify({ marcas, textos, error: error.message }, null, 2));
  throw error;
} finally {
  await nav.cerrar();
}
