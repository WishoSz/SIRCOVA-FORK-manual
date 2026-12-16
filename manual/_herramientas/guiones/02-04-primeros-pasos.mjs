// Capturas de las guías 2 «Cambiar la contraseña», 3 «Conocer la pantalla principal» y 4 «Mi perfil y cerrar sesión».
// Desde la carpeta manual/:
//   node _herramientas/guiones/02-04-primeros-pasos.mjs [carpeta-de-perfil-temporal]
// Necesita el Docker del fork arriba y MANUAL_CLAVE (ver navegador.mjs). Imprime las posiciones de las marcas
// para copiarlas al HTML de las guías.
//
// Qué deja registrado en el sistema: nada. Corre en modo «solo mirar» (toda llamada que no sea de lectura se bloquea).
// Las contraseñas que se ven en las capturas son de ejemplo y nunca se envían. El cambio en una casilla del reporte
// de octubre (para mostrar el aviso de cambios sin guardar) no se guarda: se descarta al cerrar la sesión.

import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";

const DIR = "capturas/primeros-pasos";
const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const nav = await abrir({ perfil, soloMirar: true });
const marcas = {};
const textos = {};
const id = (x) => `document.getElementById(${JSON.stringify(x)})`;
const spa = (ruta, ms = 3500) => nav.js(`history.pushState({}, "", ${JSON.stringify(ruta)}); dispatchEvent(new PopStateEvent("popstate"));`).then(() => nav.esperar(ms));
const alrededor = async (expr, m = 24) => {
  const c = await nav.caja(expr);
  return { x: Math.max(0, Math.round(c.x - m)), y: Math.max(0, Math.round(c.y - m)), width: Math.round(c.width + 2 * m), height: Math.round(c.height + 2 * m) };
};
// Une varias cajas en un solo recorte.
const union = async (exprs, m = 16) => {
  const cs = (await Promise.all(exprs.map((e) => nav.caja(e)))).filter(Boolean);
  const x1 = Math.min(...cs.map((c) => c.x)), y1 = Math.min(...cs.map((c) => c.y));
  const x2 = Math.max(...cs.map((c) => c.x + c.width)), y2 = Math.max(...cs.map((c) => c.y + c.height));
  return { x: Math.max(0, Math.round(x1 - m)), y: Math.max(0, Math.round(y1 - m)), width: Math.round(x2 - x1 + 2 * m), height: Math.round(y2 - y1 + 2 * m) };
};
// Cambia el alto de la ventana (para páginas largas) sin perder la doble resolución.
const alto = async (h) => { await nav.cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: h, deviceScaleFactor: 2, mobile: false }); await nav.esperar(500); };
const contenido = `document.querySelector("#contenido")`;
// Caja del texto de un elemento (no de todo el bloque): para poner la marca junto a la palabra.
const texto = (expr) => `(() => { const e = ${expr}; if (!e) return null; const r = document.createRange(); r.selectNodeContents(e); return r; })()`;
const tarjetaDe = (expr) => `(${expr}).closest("[data-slot=card]")`;
const cuenta = `document.querySelector('[aria-label^="Cuenta de"]')`;
const item = (t) => `__porTexto(${JSON.stringify(t)}, "[role=menuitem]")`;
const fijar = (expr, valor) => nav.js(`(() => { const e = ${expr}; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  set.call(e, ${JSON.stringify(valor)}); e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("blur", { bubbles: true })); })()`);

try {
  const ruta = await nav.entrar("cs1201");
  if (ruta !== "/inicio") throw new Error(`Esperaba /inicio y llegó a ${ruta}`);
  await nav.esperar(2000);

  // ---------- Guía 3: la pantalla de Inicio ----------
  let r = await nav.capturar(`${DIR}/10-inicio-partes.png`);
  marcas["10-inicio-partes"] = [
    await nav.marca(`__porTexto("Registro de producción", "a")`, r, "dentro-derecha", 20),
    await nav.marca(`document.querySelector('[aria-label="Mostrar u ocultar el menú"]')`, r, "abajo", 14),
    await nav.marca(`document.querySelector('[aria-label="Ubicación"]')`, r, "derecha", 16),
    await nav.marca(`[...document.querySelectorAll("header *")].filter((e) => e.offsetParent && /\\d{4}$/.test(e.textContent.trim())).pop()`, r, "abajo", 18),
    await nav.marca(`document.querySelector('header a[href="/alertas"]')`, r, "abajo", 16),
    await nav.marca(texto(`__porTexto("Resumen", "h2")`), r, "derecha", 18),
    await nav.marca(cuenta, r, "arriba", 14),
  ];
  textos.inicio = await nav.js(`${contenido}.innerText`);

  // Resumen y accesos rápidos completos
  await alto(1250);
  r = await union([`__porTexto("Resumen", "h2")`, `[...document.querySelectorAll("#contenido section, #contenido > div > *")].pop()`], 16);
  await nav.capturar(`${DIR}/11-inicio-resumen.png`, { recorte: r });
  const tarjeta = (t) => `[...document.querySelectorAll("#contenido *")].find((e) => e.textContent.trim() === ${JSON.stringify(t)} && e.children.length === 0)`;
  marcas["11-inicio-resumen"] = [
    await nav.marca(tarjeta("Estado y fecha límite de mi reporte"), r, "derecha", 14),
    await nav.marca(tarjeta("Validaciones pendientes"), r, "derecha", 14),
    await nav.marca(`[...document.querySelectorAll("#contenido *")].filter((e) => e.textContent.trim() === "Alertas" && e.children.length === 0)[0]`, r, "derecha", 14),
    await nav.marca(tarjeta("Cobertura de mi municipio"), r, "derecha", 14),
    await nav.marca(texto(`__porTexto("Accesos rápidos", "h2")`), r, "derecha", 18),
  ];
  await alto(900);

  // Menú escondido
  await nav.clic(`document.querySelector('[aria-label="Mostrar u ocultar el menú"]')`, 900);
  r = await nav.capturar(`${DIR}/12-menu-oculto.png`, { recorte: { x: 0, y: 0, width: 720, height: 420 } });
  marcas["12-menu-oculto"] = [await nav.marca(`document.querySelector('[aria-label="Mostrar u ocultar el menú"]')`, r, "abajo", 14)];
  await nav.clic(`document.querySelector('[aria-label="Mostrar u ocultar el menú"]')`, 900);

  // ---------- Guías 2 y 4: el menú de su cuenta ----------
  await nav.clic(cuenta, 900);
  r = await union([cuenta, `document.querySelector("[role=menu]")`], 12);
  await nav.capturar(`${DIR}/13-menu-cuenta.png`, { recorte: r });
  marcas["13-menu-cuenta"] = [
    await nav.marca(cuenta, r, "dentro-derecha", 34),
    await nav.marca(item("Mi perfil"), r, "dentro-derecha", 8),
    await nav.marca(item("Cambiar contraseña"), r, "dentro-derecha", 8),
    await nav.marca(item("Cerrar sesión"), r, "dentro-derecha", 8),
  ];
  textos.menu = await nav.js(`document.querySelector("[role=menu]").innerText`);

  // ---------- Guía 2: Cambiar contraseña ----------
  await nav.clic(item("Cambiar contraseña"), 2500);
  textos.contrasena = await nav.js(`${contenido}.innerText`);
  const pagina = [`document.querySelector("#contenido h1")`, tarjetaDe(`document.querySelector("#contenido form")`)];
  r = await union(pagina, 20);
  await nav.capturar(`${DIR}/14-contrasena-vacia.png`, { recorte: r });

  // Lleno con contraseñas de ejemplo (nunca se envían; además, «solo mirar» bloquearía el envío).
  await nav.escribir(id("contrasena-actual"), "ejemplo123");
  await nav.escribir(id("contrasena-nueva"), "mango verde junto a la ventana", 2500);
  await nav.escribir(id("contrasena-confirmacion"), "mango verde junto a la ventana");
  r = await union(pagina, 20);
  await nav.capturar(`${DIR}/15-contrasena-llena.png`, { recorte: r });
  marcas["15-contrasena-llena"] = [
    await nav.marca(id("contrasena-actual"), r, "dentro-derecha", 50),
    await nav.marca(id("contrasena-nueva"), r, "dentro-derecha", 50),
    await nav.marca(id("medidor-contrasena"), r, "dentro-derecha", 4),
    await nav.marca(id("contrasena-confirmacion"), r, "dentro-derecha", 50),
    await nav.marca(`__porTexto("Cambiar contraseña", "button")`, r, "derecha", 16),
  ];
  textos.medidorBueno = await nav.js(`${id("medidor-contrasena")}.innerText`);

  // Contraseña débil y confirmación distinta
  await fijar(id("contrasena-nueva"), "");
  await nav.escribir(id("contrasena-nueva"), "hector2026", 2000);
  await fijar(id("contrasena-confirmacion"), "");
  await nav.escribir(id("contrasena-confirmacion"), "hector2025");
  r = await union(pagina, 20);
  await nav.capturar(`${DIR}/16-contrasena-debil.png`, { recorte: r });
  textos.medidorDebil = await nav.js(`${id("medidor-contrasena")}.innerText`);
  textos.errores = await nav.js(`[...document.querySelectorAll(".text-destructive")].map((e) => e.innerText).join(" | ")`);

  // Campos vacíos: el formulario lo revisa sin llamar al servidor
  await spa("/inicio", 1500);
  await spa("/cuenta/contrasena", 2500);
  await nav.clic(`__porTexto("Cambiar contraseña", "button")`, 800);
  textos.vacios = await nav.js(`[...document.querySelectorAll(".text-destructive")].map((e) => e.innerText).join(" | ")`);

  // ---------- Guía 4: Mi perfil ----------
  await spa("/inicio", 1500);
  await nav.clic(cuenta, 900);
  await nav.clic(item("Mi perfil"), 3000);
  textos.perfil = await nav.js(`${contenido}.innerText`);
  const largo = await nav.js(`document.documentElement.scrollHeight`);
  await alto(Math.min(largo + 40, 2400));
  r = await union([`document.querySelector("#contenido h1")`, tarjetaDe(`document.getElementById("titulo-acceso")`)], 24);
  await nav.capturar(`${DIR}/17-mi-perfil.png`, { recorte: r });
  const seccion = (t) => texto(`__porTexto(${JSON.stringify(t)}, "h2")`);
  marcas["17-mi-perfil"] = [
    await nav.marca(seccion("Datos personales"), r, "derecha", 16),
    await nav.marca(seccion("Contacto"), r, "derecha", 16),
    await nav.marca(seccion("Lugar de trabajo"), r, "derecha", 16),
    await nav.marca(seccion("Cuenta"), r, "derecha", 16),
    await nav.marca(texto(`document.getElementById("titulo-acceso")`), r, "derecha", 16),
  ];
  await alto(900);

  // Cerrar sesión con cambios sin guardar (reporte de octubre: un cambio que no se guarda)
  await spa("/registro", 4500);
  textos.registroOctubre = (await nav.js(`${contenido}.innerText`)).slice(0, 300);
  await nav.js(`(() => { const c = document.querySelector('[role=tabpanel][data-state=active] input[data-celda]');
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    set.call(c, String((Number(c.value) || 0) + 1)); c.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  await nav.esperar(500);
  await nav.clic(cuenta, 900);
  await nav.clic(item("Cerrar sesión"), 1200);
  textos.dialogoSalir = await nav.js(`document.querySelector("[role=alertdialog]")?.innerText`);
  r = await alrededor(`document.querySelector("[role=alertdialog]")`, 28);
  await nav.capturar(`${DIR}/18-cerrar-con-cambios.png`, { recorte: r });
  // Sale sin guardar: el cambio se pierde.
  await nav.clic(`__porTexto("Cerrar sesión sin guardar", "button")`, 3000);
  textos.trasSalir = await nav.js(`location.pathname + " · " + document.body.innerText.slice(0, 200)`);

  console.log(JSON.stringify({ marcas, textos }, null, 2));
  if (nav.bloqueadas.length) console.warn("Bloqueadas:", nav.bloqueadas);
} finally {
  await nav.cerrar();
}
