// Capturas del sistema a doble resolución, sin depender del monitor ni del navegador del usuario.
// (Tomado del manual de BeCoop y adaptado a SIRCOVA y a Windows.)
//
// Abre un Chrome o Edge aparte, sin ventana, con su propio perfil (no toca la sesión del usuario),
// lo maneja por el protocolo de depuración y captura a 2x. Entra por el formulario de inicio de sesión
// con la contraseña de las variables de entorno: nunca se escribe en un archivo ni se imprime.
//
// Uso desde un guion (ver _herramientas/guiones/), desde la carpeta manual/:
//   import { abrir } from "../navegador.mjs";
//   const nav = await abrir({ perfil: "C:/Users/.../perfil-temporal" });
//   await nav.entrar("cs1201");
//   await nav.ir("/registro");
//   await nav.capturar("capturas/registro/01-registro.png", { recorte: { x: 240, y: 60, width: 1200, height: 340 } });
//   await nav.cerrar();
//
// Variables de entorno (PLAN.md, sección 6):
//   MANUAL_BASE              dirección del sistema local (por defecto https://localhost, el Docker del fork)
//   MANUAL_CLAVE             contraseña de los usuarios de prueba
//   MANUAL_CLAVE_<USUARIO>   contraseña de un usuario en particular, si es distinta (ej. MANUAL_CLAVE_CS1201)
//   MANUAL_NAVEGADOR         ruta de chrome.exe o msedge.exe, si no está en el lugar de siempre
//   SOLO_MIRAR=1             modo «solo mirar» (abajo)
//
// Cuidado: 5 contraseñas equivocadas bloquean la cuenta 15 minutos, y cada usuario tiene una sola sesión
// (entrar con él aquí cierra su sesión en otro navegador).
//
// Modo «solo mirar»: `abrir({ ..., soloMirar: true })` o la variable de entorno SOLO_MIRAR=1. Bloquea en el
// navegador toda llamada a /api que no sea GET/HEAD/OPTIONS (salvo el login, el logout y lo de `permitir`):
// la pantalla recibe un error y nada se registra. Lo bloqueado queda en `nav.bloqueadas` y se avisa en consola.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function buscarNavegador() {
  const candidatos = [
    process.env.MANUAL_NAVEGADOR,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);
  const ruta = candidatos.find((c) => existsSync(c));
  if (!ruta) throw new Error("No encontré Chrome ni Edge. Indique su ruta en la variable MANUAL_NAVEGADOR.");
  return ruta;
}

const PERMITIDAS_SOLO_MIRAR = [/\/api\/v1\/auth\/(login|logout|refrescar)/i];

export async function abrir({ base = process.env.MANUAL_BASE || "https://localhost", perfil, ancho = 1440, alto = 900, puerto = 9377, soloMirar = process.env.SOLO_MIRAR === "1", permitir = [] }) {
  const chrome = spawn(buscarNavegador(), [
    "--headless=new", `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`,
    `--window-size=${ancho},${alto}`, "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
    // El Docker local sirve HTTPS con un certificado propio de Caddy: se acepta solo en este navegador aparte.
    "--ignore-certificate-errors",
    "about:blank",
  ], { stdio: "ignore" });

  let destinos;
  for (let i = 0; i < 60 && !destinos; i++) {
    try { destinos = await (await fetch(`http://127.0.0.1:${puerto}/json`)).json(); } catch { await esperar(250); }
  }
  if (!destinos) { chrome.kill(); throw new Error("Chrome no respondió"); }
  const ws = new WebSocket(destinos.find((d) => d.type === "page").webSocketDebuggerUrl);
  await new Promise((r, e) => { ws.onopen = r; ws.onerror = e; });

  let id = 0;
  const pendientes = new Map();
  const oyentes = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pendientes.has(d.id)) { pendientes.get(d.id)(d); pendientes.delete(d.id); }
    else if (d.method && oyentes.has(d.method)) oyentes.get(d.method)(d.params);
  };
  const cdp = (method, params = {}) => new Promise((res, rej) => {
    const n = ++id;
    pendientes.set(n, (d) => (d.error ? rej(new Error(`${method}: ${d.error.message}`)) : res(d.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });

  /** Evalúa una expresión en la página y devuelve su valor. */
  const js = async (expr) => {
    const r = await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`${r.exceptionDetails.text} ${r.exceptionDetails.exception?.description ?? ""}\n→ ${expr.slice(0, 200)}`);
    return r.result.value;
  };

  await cdp("Page.enable");
  const bloqueadas = [];
  if (soloMirar) {
    const permitidas = [...PERMITIDAS_SOLO_MIRAR, ...permitir];
    oyentes.set("Fetch.requestPaused", ({ requestId, request }) => {
      const lectura = ["GET", "HEAD", "OPTIONS"].includes(request.method);
      if (lectura || permitidas.some((re) => re.test(request.url))) {
        cdp("Fetch.continueRequest", { requestId }).catch(() => {});
        return;
      }
      bloqueadas.push(`${request.method} ${request.url}`);
      console.warn(`[solo mirar] bloqueado: ${request.method} ${request.url}`);
      cdp("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }).catch(() => {});
    });
    await cdp("Fetch.enable", { patterns: [{ urlPattern: "*/api/*", requestStage: "Request" }] });
  }
  await cdp("Emulation.setDeviceMetricsOverride", { width: ancho, height: alto, deviceScaleFactor: 2, mobile: false });
  // Antes de que cargue la página: impresión bloqueada (no abre ventanas) y ayudantes. SIRCOVA solo tiene tema claro.
  await cdp("Page.addScriptToEvaluateOnNewDocument", {
    source: `
      window.open = () => null;
      window.__porTexto = (texto, sel = "button, a, [role=button], [role=tab], [role=option], li, label") =>
        [...document.querySelectorAll(sel)].filter((e) => e.offsetParent !== null)
          .find((e) => e.textContent.replace(/\\s+/g, " ").trim().toLowerCase() === String(texto).toLowerCase());
      window.__campo = (etiqueta) => {
        const l = [...document.querySelectorAll("label")].filter((e) => e.offsetParent !== null)
          .find((e) => e.textContent.replace(/\\s+/g, " ").trim().toLowerCase().startsWith(String(etiqueta).toLowerCase()));
        if (!l) return null;
        return (l.htmlFor && document.getElementById(l.htmlFor)) || l.parentElement.querySelector("input, textarea, [role=combobox]");
      };
      window.__caja = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
    `,
  });

  const nav = {
    cdp, js, esperar, bloqueadas, soloMirar,

    async ir(ruta, ms = 3500) { await cdp("Page.navigate", { url: base + ruta }); await esperar(ms); },

    /** Sale de cualquier sesión y deja el formulario de inicio de sesión vacío en pantalla. */
    async salir() {
      // La sesión vive en memoria y en una cookie HttpOnly del refresh token: sin cookies no hay sesión.
      await cdp("Network.clearBrowserCookies");
      await nav.ir("/login", 3000);
    },

    /**
     * Entra con un usuario de prueba por el formulario real. La contraseña sale de MANUAL_CLAVE_<USUARIO>
     * o de MANUAL_CLAVE y no se imprime. Devuelve la ruta a la que llegó (ej. "/inicio").
     * Un solo intento: si falla, avisa y no reintenta (5 fallos bloquean la cuenta).
     */
    async entrar(usuario) {
      const variable = "MANUAL_CLAVE_" + usuario.toUpperCase().replace(/[^A-Z0-9]/g, "_");
      const clave = process.env[variable] || process.env.MANUAL_CLAVE;
      if (!clave) throw new Error(`Falta la variable ${variable} o MANUAL_CLAVE`);
      await nav.salir();
      await nav.escribir(`document.getElementById("nombre-usuario")`, usuario);
      await nav.escribir(`document.getElementById("contrasena")`, clave);
      await nav.clic(`__porTexto("Ingresar", "button")`, 4000);
      const ruta = await js("location.pathname");
      if (ruta === "/login") {
        const aviso = await js(`[...document.querySelectorAll("[role=alert], #nombre-usuario-error, #contrasena-error")].map((e) => e.textContent.trim()).filter(Boolean).join(" · ")`);
        throw new Error(`No pude entrar con ${usuario}: ${aviso || "sigue en /login"}. No reintento para no bloquear la cuenta.`);
      }
      return ruta;
    },

    /** Caja (x, y, width, height) del elemento que devuelve la expresión, o null. */
    caja: (expr) => js(`__caja(${expr})`),

    /** Clic real del ratón en el centro del elemento (abre también las listas de MUI). */
    async clic(expr, ms = 700) {
      await js(`(${expr})?.scrollIntoView({ block: "center", inline: "center" })`);
      await esperar(150);
      const c = await nav.caja(expr);
      if (!c) throw new Error(`No encontré: ${expr}`);
      const x = c.x + c.width / 2, y = c.y + c.height / 2;
      await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
      await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
      await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
      await esperar(ms);
    },

    /** Escribe en un campo como lo haría el teclado (React recibe el cambio). */
    async escribir(expr, texto, ms = 300) {
      await nav.clic(expr, 150);
      await cdp("Input.insertText", { text: texto });
      await esperar(ms);
    },

    /** Pone un archivo en un <input type="file"> (formulario firmado, documentos). */
    async subirArchivo(expr, ruta, ms = 3000) {
      const r = await cdp("Runtime.evaluate", { expression: expr });
      if (!r.result.objectId) throw new Error(`No encontré el campo de archivo: ${expr}`);
      await cdp("DOM.setFileInputFiles", { files: [ruta], objectId: r.result.objectId });
      await esperar(ms);
    },

    /** Lleva el ratón a una esquina vacía para que no queden avisos flotantes ni resaltados. */
    async soltarRaton() {
      await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: ancho - 2, y: alto - 2 });
      await js("document.activeElement?.blur?.()");
      await esperar(250);
    },

    /** Cambia en pantalla un texto por otro (correos de prueba). Se pierde al recargar. */
    enmascarar: (de, a) => js(`(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n, c = 0;
      while ((n = w.nextNode())) if (n.nodeValue.includes(${JSON.stringify(de)})) { n.nodeValue = n.nodeValue.replaceAll(${JSON.stringify(de)}, ${JSON.stringify(a)}); c++; } return c; })()`),

    /** Guarda la pantalla (o un recorte en px de pantalla) a 2x. Devuelve el recorte usado. */
    async capturar(archivo, { recorte } = {}) {
      await nav.soltarRaton();
      // El recorte llega en coordenadas de pantalla (getBoundingClientRect), pero el protocolo lo toma en coordenadas
      // del documento: si la página está desplazada hay que sumar el desplazamiento, o la captura sale corrida.
      const d = recorte ? await js("({ x: window.scrollX, y: window.scrollY })") : null;
      const clip = recorte ? { ...recorte, x: recorte.x + d.x, y: recorte.y + d.y, scale: 1 } : undefined;
      const foto = await cdp("Page.captureScreenshot", { format: "png", ...(clip && { clip }) });
      mkdirSync(dirname(archivo), { recursive: true });
      writeFileSync(archivo, Buffer.from(foto.data, "base64"));
      return recorte ?? { x: 0, y: 0, width: ancho, height: alto };
    },

    /** Posición de una marca numerada, en % del recorte: junto al elemento, del lado que se pida. */
    async marca(expr, recorte, lado = "derecha", separacion = 18) {
      const c = await nav.caja(expr);
      if (!c) throw new Error(`No encontré para marcar: ${expr}`);
      const p = {
        derecha: [c.x + c.width + separacion, c.y + c.height / 2],
        izquierda: [c.x - separacion, c.y + c.height / 2],
        arriba: [c.x + c.width / 2, c.y - separacion],
        abajo: [c.x + c.width / 2, c.y + c.height + separacion],
        centro: [c.x + c.width / 2, c.y + c.height / 2],
        "dentro-derecha": [c.x + c.width - separacion - 10, c.y + c.height / 2],
      }[lado];
      const pct = (v, o, t) => Math.round(((v - o) / t) * 1000) / 10;
      return `left:${pct(p[0], recorte.x, recorte.width)}%;top:${pct(p[1], recorte.y, recorte.height)}%`;
    },

    async cerrar() { try { ws.close(); } catch {} chrome.kill(); },
  };
  return nav;
}
