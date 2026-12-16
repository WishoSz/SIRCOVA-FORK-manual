// Llamadas directas a la API del sistema local, para preparar lo que una captura necesita y que hace otro rol
// (abrir un mes como administrador, devolver un reporte como revisor). Las capturas se siguen tomando con
// navegador.mjs, por la pantalla.
//
// Entra con los mismos usuarios de prueba y las mismas variables de entorno que navegador.mjs (MANUAL_BASE,
// MANUAL_CLAVE, MANUAL_CLAVE_<USUARIO>). La contraseña nunca se imprime ni se escribe.
// Cuidado, igual que en el navegador: cada usuario tiene una sola sesión (entrar aquí cierra la suya en otro lado)
// y 5 contraseñas equivocadas bloquean la cuenta 15 minutos. Un solo intento, sin reintentar.
//
// Uso:
//   import { sesionApi } from "../api.mjs";
//   const admin = await sesionApi("admin.prueba");
//   const periodos = await admin.llamar("GET", "/periodos?anio=2026");
//   await admin.salir();

const base = process.env.MANUAL_BASE || "https://localhost";
// El Docker local usa un certificado propio de Caddy: se acepta solo para localhost.
if (/^https:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

export async function sesionApi(usuario) {
  const variable = "MANUAL_CLAVE_" + usuario.toUpperCase().replace(/[^A-Z0-9]/g, "_");
  const clave = process.env[variable] || process.env.MANUAL_CLAVE;
  if (!clave) throw new Error(`Falta la variable ${variable} o MANUAL_CLAVE`);

  const respuesta = await fetch(`${base}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombreUsuario: usuario, contrasena: clave }),
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) {
    throw new Error(`No pude entrar con ${usuario}: ${datos.error?.mensaje ?? respuesta.status}. No reintento para no bloquear la cuenta.`);
  }
  const { token } = datos;

  /** Llama a /api/v1<ruta>. Devuelve el cuerpo; si la respuesta es un error, lanza con el mensaje del sistema. */
  async function llamar(metodo, ruta, cuerpo) {
    const r = await fetch(`${base}/api/v1${ruta}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${token}`, ...(cuerpo !== undefined && { "Content-Type": "application/json" }) },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
    const texto = await r.text();
    const json = texto ? JSON.parse(texto) : null;
    if (!r.ok) {
      const error = new Error(`${metodo} ${ruta}: ${json?.error?.mensaje ?? r.status}`);
      error.codigo = json?.error?.codigo;
      error.status = r.status;
      throw error;
    }
    return json;
  }

  return {
    usuario: datos.usuario,
    llamar,
    /** Cierra la sesión en el servidor (como «Cerrar sesión»). */
    salir: () => llamar("POST", "/auth/logout", { motivo: "MANUAL" }).catch(() => {}),
  };
}
