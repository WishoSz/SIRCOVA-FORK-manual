// Capturas de las guías 26 (Registrar al personal), 27 (Editar, desactivar y restaurar usuarios) y 28 (Desbloquear una
// cuenta o restablecer su contraseña). Desde la carpeta manual/:
//   node _herramientas/guiones/26-28-usuarios.mjs [perfil-temporal] [fases] [carpeta-de-capturas]
// fases: lista separada por comas de registrar,editar,bloquear,desactivar (por omisión, todas, en ese orden).
// Con la fase «ensayo» sola, corre en modo «solo mirar»: llena el formulario de registro, lo captura y no guarda nada.
// Por omisión las capturas van a capturas/administracion. Entra como «admin.prueba» (Carlos Enrique López Fuentes,
// ficticio). Necesita el Docker del fork arriba y MANUAL_CLAVE.
//
// Qué deja registrado en el sistema (Docker local del fork). Todo sobre una persona ficticia nueva, nunca sobre las
// cuentas de la semilla:
//   registrar:  registra a «Ana Lucía Pérez Gómez» (CUI de ejemplo 1234 56789 1201, correo ana.perez@correo.ejemplo),
//               del Centro de Salud San Pedro Sacatepéquez, con la cuenta «ana.perez» y el rol Personal del
//               establecimiento. La contraseña temporal se tapa en la captura y no se imprime ni se guarda.
//   editar:     abre la edición de «ana.perez», la captura y cancela: no guarda nada.
//   bloquear:   intenta entrar 5 veces como «ana.perez» con una contraseña equivocada (por la API, sin tocar la sesión
//               del administrador): la cuenta queda bloqueada 15 minutos. Abre «Restablecer contraseña» y lo cancela,
//               y después desbloquea la cuenta con «Desbloquear».
//   desactivar: desactiva la cuenta «ana.perez». Queda desactivada, para que en la prueba se pueda restaurar.
// Las listas se capturan filtradas por el Centro de Salud San Pedro Sacatepéquez: la lista completa mezcla, por
// apellido, las cuentas de prueba del equipo, que no deben salir en el manual.
// Las marcas que imprime al final son un punto de partida: revisarlas con las figuras tal como se ven en el manual.
import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrir } from "../navegador.mjs";

const perfil = process.argv[2] || join(tmpdir(), "manual-sircova-perfil");
const FASES = (process.argv[3] || "registrar,editar,bloquear,desactivar").split(",");
const DIR = process.argv[4] || "capturas/administracion";
const ENSAYO = FASES.includes("ensayo");
const ANCHO = 1440, ALTO = 900, MENU = 240;

const PERSONA = {
  nombres: "Ana Lucía", apellidos: "Pérez Gómez", cui: "1234 56789 1201", cargo: "Enfermera auxiliar",
  correo: "ana.perez@correo.ejemplo", usuario: "ana.perez",
};
const SAN_PEDRO = "Centro de Salud San Pedro Sacatepéquez";
const LISTA = "/administracion/usuarios?establecimientoId=2";

const nav = await abrir({ perfil, soloMirar: ENSAYO });
const marcas = {};

// ---------- Ayudantes ----------
const hasta = async (cond, ms = 15000) => { for (let t = 0; t < ms; t += 400) { if (await nav.js(`!!(${cond})`)) return true; await nav.esperar(400); } return false; };
const union = async (exprs, m = 16, { xmin = MENU, xmax = ANCHO, ymin = 0, ymax = 6000 } = {}) => {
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
const fila = (t) => `[...document.querySelectorAll("#contenido tbody tr")].find((f) => f.textContent.includes(${JSON.stringify(t)}))`;
const opcion = (t) => `[...document.querySelectorAll("[role=option]")].find((e) => e.textContent.trim().startsWith(${JSON.stringify(t)}))`;
const itemMenu = (t) => `[...document.querySelectorAll("[role=menuitem]")].find((e) => e.textContent.trim() === ${JSON.stringify(t)})`;
const acciones = (u) => `document.querySelector("[aria-label='Acciones de ${u}']")`;
const tarjeta = (t) => `[...document.querySelectorAll("#contenido [data-slot=card]")].find((c) => c.querySelector("[data-slot=card-title]")?.textContent.trim() === ${JSON.stringify(t)})`;
const dialogo = `document.querySelector("[role=alertdialog]")`;
const etiqueta = (id) => `document.querySelector("label[for='${id}']")`;
const rango = (e) => `(() => { const el = ${e}; if (!el) return null; const r = document.createRange(); r.selectNodeContents(el); return r; })()`;
const listo = (t, ms) => hasta(`document.body.innerText.includes(${JSON.stringify(t)})`, ms);
const avisos = () => nav.js(`[...document.querySelectorAll("[data-sonner-toast]")].map((t) => t.innerText).join(" | ")`);
const existe = async () => {
  await nav.ir(`/administracion/usuarios?busqueda=${PERSONA.usuario}`, 3500);
  await hasta(`document.querySelector("#contenido tbody tr") || document.body.innerText.includes("No hay cuentas")`);
  return nav.js(`!!(${fila(PERSONA.usuario)})`);
};

try {
  console.log("Entró a", await nav.entrar("admin.prueba"));

  // ---------- Guía 26: Registrar personal ----------
  if (FASES.includes("registrar") || ENSAYO) {
    if (!ENSAYO && (await existe())) throw new Error(`La cuenta ${PERSONA.usuario} ya existe: la fase «registrar» ya se corrió.`);
    // La lista de usuarios, filtrada por un establecimiento.
    await nav.ir(LISTA, 4000);
    await listo("Mostrando");
    {
      const r = await union([h1, `document.querySelector("#contenido form[role=search]")`, `document.querySelector("#contenido table")`, rango(`[...document.querySelectorAll("#contenido p, #contenido span")].find((e) => e.textContent.trim().startsWith("Mostrando"))`)], 16);
      const recorte = { x: MENU, y: 0, width: ANCHO - MENU, height: r.y + r.height + 10 };
      await nav.capturar(`${DIR}/160-usuarios-lista.png`, { recorte });
      marcas["160"] = [
        await nav.marca(boton("Registrar personal"), recorte, "izquierda"),
        await nav.marca(`document.querySelector("[aria-label='Buscar por nombre o usuario']")`, recorte, "abajo"),
        await nav.marca(`document.querySelector("[aria-label='Filtrar por rol']")`, recorte, "abajo"),
        await nav.marca(`document.querySelector("[aria-label='Filtrar por establecimiento']")`, recorte, "abajo"),
        await nav.marca(`document.querySelector("[aria-label='Filtrar por estado']")`, recorte, "abajo"),
        await nav.marca(`(${fila("cs1202.anterior")}).cells[4]`, recorte, "izquierda", 4),
        await nav.marca(`(${fila("Claudia")}).querySelector("a")`, recorte, "izquierda"),
        await nav.marca(acciones("cs1202"), recorte, "derecha", 12),
      ];
    }
    // El formulario: datos del empleado.
    await nav.clic(boton("Registrar personal"), 3500);
    await listo("Datos del empleado");
    await pantalla(1500);
    await nav.escribir(porId("nombres"), PERSONA.nombres);
    await nav.escribir(porId("apellidos"), PERSONA.apellidos);
    await nav.escribir(porId("cui"), PERSONA.cui);
    await nav.escribir(porId("cargo"), PERSONA.cargo);
    await nav.escribir(porId("correo"), PERSONA.correo);
    await nav.clic(porId("establecimiento"), 900);
    await nav.escribir(`document.querySelector("[cmdk-input]")`, "CS-1202", 900);
    await nav.clic(`[...document.querySelectorAll("[cmdk-item]")].find((e) => e.textContent.includes("San Pedro"))`, 900);
    await nav.clic(porId("crear-cuenta"), 600);
    await nav.escribir(porId("nombre-usuario"), PERSONA.usuario);
    await nav.clic(porId("rol"), 900);
    await nav.clic(opcion("Personal del establecimiento"), 900);
    {
      const recorte = await union([boton("Volver a Usuarios"), h1, tarjeta("Datos del empleado")], 16, { xmin: MENU });
      await nav.capturar(`${DIR}/161-registrar-datos.png`, { recorte });
      marcas["161"] = [
        await nav.marca(etiqueta("nombres"), recorte, "derecha", 40),
        await nav.marca(etiqueta("cui"), recorte, "derecha", 40),
        await nav.marca(etiqueta("correo"), recorte, "derecha", 40),
        await nav.marca(etiqueta("establecimiento"), recorte, "derecha", 40),
        await nav.marca(`document.querySelector("[data-testid=municipio-empleado]")`, recorte, "derecha", 20),
      ];
    }
    {
      const r = await union([tarjeta("Cuenta de acceso"), boton("Registrar"), boton("Cancelar")], 16, { xmin: MENU });
      await nav.capturar(`${DIR}/162-registrar-cuenta.png`, { recorte: r });
      marcas["162"] = [
        await nav.marca(porId("crear-cuenta"), r, "izquierda", 14),
        await nav.marca(etiqueta("nombre-usuario"), r, "derecha", 40),
        await nav.marca(etiqueta("rol"), r, "derecha", 40),
        await nav.marca(boton("Registrar"), r, "derecha"),
      ];
    }
    if (ENSAYO) {
      console.log("  ensayo: no se presiona «Registrar».");
      // Cancelar con datos escritos pide confirmar; si no se sale así, el aviso del navegador detiene el guion.
      await nav.clic(boton("Cancelar"), 1000);
      console.log("  aviso al cancelar:", await nav.js(`${dialogo}?.innerText.replace(/\\s+/g, " ")`));
      await nav.clic(boton("Salir sin guardar", "[role=alertdialog]"), 2500);
    } else {
      await nav.clic(boton("Registrar"), 4000);
      if (!(await listo("Contraseña temporal", 10000))) throw new Error(`No apareció la contraseña temporal: ${await nav.js("document.querySelector('#contenido').innerText.slice(0, 400)")}`);
      // La contraseña generada se tapa antes de capturar y nunca se lee desde aquí.
      await nav.js(`document.querySelector("[data-testid=contrasena-temporal]").textContent = "••••••••••••"`);
      {
        const r = await union([dialogo], 14, { xmin: 0 });
        await nav.capturar(`${DIR}/163-contrasena-temporal.png`, { recorte: r });
        marcas["163"] = [
          await nav.marca(`document.querySelector("[data-testid=contrasena-temporal]")`, r, "abajo", 14),
          await nav.marca(boton("Copiar", "[role=alertdialog]"), r, "derecha"),
          await nav.marca(boton("Ya la anoté", "[role=alertdialog]"), r, "izquierda"),
        ];
      }
      await nav.clic(boton("Ya la anoté", "[role=alertdialog]"), 1500);
      await listo("Se creó la cuenta");
      await pantalla(ALTO);
      {
        const r = await union([h1, boton("Registrar otro"), boton("Volver a Usuarios")], 16, { xmin: MENU });
        const recorte = { ...r, y: Math.max(0, r.y - 30), height: r.height + 30 };
        await nav.capturar(`${DIR}/164-registrar-listo.png`, { recorte });
        marcas["164"] = [
          await nav.marca(boton("Registrar otro"), recorte, "abajo", 14),
          await nav.marca(boton("Volver a Usuarios"), recorte, "abajo", 14),
        ];
      }
    }
    await pantalla(ALTO);
  }

  // ---------- Guía 27: Editar ----------
  if (FASES.includes("editar")) {
    if (!(await existe())) throw new Error(`No existe la cuenta ${PERSONA.usuario}: corra antes la fase «registrar».`);
    await nav.clic(`(${fila(PERSONA.usuario)}).querySelector("a")`, 3500);
    await listo("Guardar cambios");
    await pantalla(1500);
    {
      const recorte = await union([boton("Volver a Usuarios"), h1, tarjeta("Datos del empleado"), tarjeta("Cuenta de acceso"), boton("Guardar cambios")], 16, { xmin: MENU });
      await nav.capturar(`${DIR}/165-editar-usuario.png`, { recorte });
      marcas["165"] = [
        await nav.marca(`[...document.querySelectorAll("#contenido p")].find((p) => p.textContent.includes("${PERSONA.usuario}"))`, recorte, "derecha"),
        await nav.marca(etiqueta("cargo"), recorte, "derecha", 40),
        await nav.marca(boton("Reemplazar CUI"), recorte, "derecha"),
        await nav.marca(etiqueta("establecimiento"), recorte, "derecha", 40),
        await nav.marca(etiqueta("rol"), recorte, "derecha", 40),
        await nav.marca(boton("Guardar cambios"), recorte, "derecha"),
      ];
    }
    await nav.clic(boton("Cancelar"), 2500);
    await pantalla(ALTO);
  }

  // ---------- Guía 28: Cuenta bloqueada, restablecer y desbloquear ----------
  if (FASES.includes("bloquear")) {
    if (!(await existe())) throw new Error(`No existe la cuenta ${PERSONA.usuario}: corra antes la fase «registrar».`);
    // Cinco intentos con una contraseña equivocada, sin cookies: la sesión del administrador no se toca.
    const respuestas = await nav.js(`(async () => { const r = [];
      for (let i = 0; i < 5; i++) {
        const x = await fetch("/api/v1/auth/login", { method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombreUsuario: ${JSON.stringify(PERSONA.usuario)}, contrasena: "equivocada-" + i }) });
        r.push(x.status);
      } return r.join(","); })()`);
    console.log("  intentos fallidos:", respuestas);
    await nav.ir(LISTA, 4000);
    await listo("Bloqueada");
    await nav.clic(acciones(PERSONA.usuario), 900);
    {
      const r = await union([`document.querySelector("#contenido thead")`, fila(PERSONA.usuario), `document.querySelector("[role=menu]")`], 12);
      const recorte = { ...r, x: MENU, width: ANCHO - MENU };
      await nav.capturar(`${DIR}/167-cuenta-bloqueada.png`, { recorte });
      marcas["167"] = [
        await nav.marca(`(${fila(PERSONA.usuario)}).querySelector("[data-slot=badge].bg-destructive, [data-slot=badge][data-variant=destructive]") || [...(${fila(PERSONA.usuario)}).querySelectorAll("[data-slot=badge]")].find((b) => b.textContent.trim() === "Bloqueada")`, recorte, "abajo", 12),
        await nav.marca(acciones(PERSONA.usuario), recorte, "arriba", 12),
        await nav.marca(itemMenu("Desbloquear"), recorte, "izquierda", 4),
        await nav.marca(itemMenu("Restablecer contraseña"), recorte, "izquierda", 4),
      ];
    }
    // Restablecer contraseña: se ve el diálogo y se cancela.
    await nav.clic(itemMenu("Restablecer contraseña"), 1200);
    {
      const r = await union([dialogo], 14, { xmin: 0 });
      await nav.capturar(`${DIR}/168-restablecer-contrasena.png`, { recorte: r });
    }
    await nav.clic(boton("Cancelar", "[role=alertdialog]"), 900);
    // Desbloquear de verdad.
    await nav.clic(acciones(PERSONA.usuario), 900);
    await nav.clic(itemMenu("Desbloquear"), 2500);
    console.log("  aviso:", await avisos());
    await pantalla(ALTO);
  }

  // ---------- Guía 27: Desactivar y restaurar ----------
  if (FASES.includes("desactivar")) {
    await nav.ir(LISTA, 4000);
    await listo(PERSONA.usuario);
    await nav.clic(acciones(PERSONA.usuario), 900);
    {
      const r = await union([fila(PERSONA.usuario), `document.querySelector("[role=menu]")`], 12);
      const recorte = { ...r, x: MENU, width: ANCHO - MENU };
      await nav.capturar(`${DIR}/166-menu-acciones.png`, { recorte });
      marcas["166"] = [
        await nav.marca(acciones(PERSONA.usuario), recorte, "arriba", 12),
        await nav.marca(itemMenu("Desactivar"), recorte, "izquierda", 4),
      ];
    }
    await nav.clic(itemMenu("Desactivar"), 1200);
    {
      const r = await union([dialogo], 14, { xmin: 0 });
      await nav.capturar(`${DIR}/169-desactivar-cuenta.png`, { recorte: r });
    }
    await nav.clic(boton("Desactivar", "[role=alertdialog]"), 2500);
    console.log("  aviso:", await avisos());
    await nav.ir(LISTA, 4000);
    await listo(PERSONA.usuario);
    await nav.clic(acciones(PERSONA.usuario), 900);
    {
      const r = await union([`document.querySelector("#contenido thead")`, fila(PERSONA.usuario), `document.querySelector("[role=menu]")`], 12);
      const recorte = { ...r, x: MENU, width: ANCHO - MENU };
      await nav.capturar(`${DIR}/170-restaurar-cuenta.png`, { recorte });
      marcas["170"] = [
        await nav.marca(`[...(${fila(PERSONA.usuario)}).querySelectorAll("[data-slot=badge]")].find((b) => b.textContent.trim() === "Desactivada")`, recorte, "abajo", 12),
        await nav.marca(itemMenu("Restaurar"), recorte, "izquierda", 4),
      ];
    }
    await nav.js(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
    await nav.esperar(500);
  }

  console.log("\nMarcas:");
  for (const [k, v] of Object.entries(marcas)) console.log(k, JSON.stringify(v));
  if (nav.bloqueadas.length) console.log("Llamadas bloqueadas:", nav.bloqueadas.length);
} finally {
  try { await nav.salir(); } catch {}
  await nav.cerrar();
}
