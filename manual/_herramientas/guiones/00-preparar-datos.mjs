// Prepara el Docker local del fork para las capturas del Personal del establecimiento (guías 5 a 13).
// Desde la carpeta manual/:  node _herramientas/guiones/00-preparar-datos.mjs
//
// QUÉ DEJA REGISTRADO (solo en las bases locales del fork; nunca correr contra Aiven/Atlas):
//   - Abre diciembre de 2026 en la DDRISS San Marcos, con fecha límite de envío 10/01/2027, como admin.prueba.
//     Sin un mes abierto no se puede crear un reporte nuevo: en los datos de prueba copiados el 14/12/2026,
//     octubre y noviembre ya estaban «en cierre» (sus fechas límite habían vencido) y diciembre sin abrir.
// Si el mes ya está abierto, no hace nada. Se deshace solo volviendo a copiar los datos de prueba.

import { sesionApi } from "../api.mjs";

const ANIO = 2026;
const MES = 12;
const FECHA_LIMITE = "2027-01-10";

const admin = await sesionApi("admin.prueba");
try {
  const respuesta = await admin.llamar("GET", `/periodos?anio=${ANIO}`);
  const periodos = respuesta.elementos ?? respuesta;
  const periodo = periodos.find((p) => p.anio === ANIO && p.mes === MES);
  if (!periodo) throw new Error(`No existe el periodo ${MES}/${ANIO} en el calendario.`);
  if (periodo.estado) {
    console.log(`${MES}/${ANIO} ya está ${periodo.estado} (fecha límite ${periodo.fechaLimiteEnvio}): no se cambia.`);
  } else {
    await admin.llamar("POST", `/periodos/${periodo.id}/abrir`, { fechaLimiteEnvio: FECHA_LIMITE });
    console.log(`Abierto ${MES}/${ANIO} (periodo ${periodo.id}) con fecha límite ${FECHA_LIMITE}.`);
  }
} finally {
  await admin.salir();
}
