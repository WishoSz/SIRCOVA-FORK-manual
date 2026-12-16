// Capturas de la guía 1 «Iniciar sesión». Desde la carpeta manual/:
//   node _herramientas/guiones/01-iniciar-sesion.mjs [carpeta-de-perfil-temporal]
// Necesita el Docker del fork arriba y MANUAL_CLAVE (ver navegador.mjs). Imprime las posiciones de las marcas
// para copiarlas al HTML de la guía.
//
// No suma intentos fallidos a ninguna cuenta real: el error se muestra con un usuario que no existe, y el
// formulario lleno de la captura usa una contraseña de ejemplo (no la real, ni siquiera su largo).

import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";

const DIR = "capturas/primeros-pasos";
const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const nav = await abrir({ perfil, soloMirar: true });
const marcas = {};
const id = (x) => `document.getElementById(${JSON.stringify(x)})`;
// Recorte alrededor de un elemento, con margen, en px de pantalla.
const alrededor = async (expr, m = 24) => {
  const c = await nav.caja(expr);
  return { x: Math.max(0, Math.round(c.x - m)), y: Math.max(0, Math.round(c.y - m)), width: Math.round(c.width + 2 * m), height: Math.round(c.height + 2 * m) };
};
const tarjeta = `document.querySelector("form")`;

try {
  // 1. Pantalla completa de inicio de sesión
  await nav.salir();
  await nav.capturar(`${DIR}/01-login.png`);

  // 2. Formulario lleno (contraseña de ejemplo, sin enviar)
  await nav.escribir(id("nombre-usuario"), "cs1201");
  await nav.escribir(id("contrasena"), "ejemplo123");
  let r = await alrededor(tarjeta, 16);
  await nav.capturar(`${DIR}/02-formulario-lleno.png`, { recorte: r });
  marcas["02-formulario-lleno"] = [
    await nav.marca(id("nombre-usuario"), r, "dentro-derecha"),
    await nav.marca(id("contrasena"), r, "dentro-derecha", 110),
    await nav.marca(`${id("contrasena")}.parentElement.querySelector("button")`, r, "arriba", 16),
    await nav.marca(`__porTexto("Ingresar", "button")`, r, "dentro-derecha"),
  ];

  // 3. Ayuda de «¿Olvidó su contraseña?»
  await nav.salir();
  await nav.clic(`__porTexto("¿Olvidó su contraseña?", "button")`);
  r = await alrededor(tarjeta, 16);
  await nav.capturar(`${DIR}/03-olvido-contrasena.png`, { recorte: r });

  // 4. Campos vacíos (lo revisa el propio formulario, no llega al servidor)
  await nav.salir();
  await nav.clic(`__porTexto("Ingresar", "button")`, 800);
  r = await alrededor(tarjeta, 16);
  await nav.capturar(`${DIR}/04-campos-vacios.png`, { recorte: r });

  // 5. Usuario o contraseña incorrectos (usuario que no existe)
  await nav.salir();
  await nav.escribir(id("nombre-usuario"), "usuario.de.ejemplo");
  await nav.escribir(id("contrasena"), "ejemplo123");
  await nav.clic(`__porTexto("Ingresar", "button")`, 2500);
  r = await alrededor(tarjeta, 16);
  await nav.capturar(`${DIR}/05-datos-incorrectos.png`, { recorte: r });

  // 6. Dentro del sistema
  const ruta = await nav.entrar("cs1201");
  if (ruta !== "/inicio") throw new Error(`Esperaba /inicio y llegó a ${ruta}`);
  await nav.esperar(1500);
  r = await nav.capturar(`${DIR}/06-inicio.png`);
  marcas["06-inicio"] = [
    await nav.marca(`[...document.querySelectorAll("a")].find((a) => a.textContent.trim() === "Alertas")`, r, "dentro-derecha", 40),
    await nav.marca(`[...document.querySelectorAll("button")].find((b) => /Personal del establecimi/.test(b.textContent))`, r, "arriba", 30),
  ];

  console.log(JSON.stringify(marcas, null, 2));
  if (nav.bloqueadas.length) console.warn("Bloqueadas:", nav.bloqueadas);
} finally {
  await nav.cerrar();
}
