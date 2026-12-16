/* Índice del manual de SIRCOVA: fuente única del menú lateral, de las páginas de cada rol, de la página
   por módulo y del buscador. Script clásico (sin módulos) para que funcione abriendo los archivos.

   Cómo se usa:
   - Guía nueva: agregarla en `tareas` y en el grupo de cada rol que la hace; luego correr
     `node _herramientas/generar-esqueleto.js` (crea la página vacía en guias/ sin tocar las existentes).
   - `estado`: "pendiente" (solo la página vacía) → "revision" (escrita, falta que Luis la siga en el sistema)
     → "lista" (aprobada). Ver AVANCE.md.
   - `numero`: fijo. Una vez publicado no se cambia ni se reutiliza (el personal nombra las guías por su número).
   - `ruta`: dónde está en el sistema, con los nombres tal como se ven en pantalla, separados por ›.
   - `rutaSistema`: la dirección de la pantalla dentro de SIRCOVA (frontend/src/componentes/layout/opcionesMenu.js).
     No se muestra; sirve para enlazar el sistema con su guía cuando el manual se reintegre (PLAN.md, sección 11).
   - `historias`: historias de usuario que cubre la guía (docs/SPECS/HISTORIAS_DE_USUARIO.md). No se muestra.
   - `contraparte`: guías de la otra persona en las operaciones que completan dos personas.
     `contraparteOrden` las muestra en el orden del proceso.
*/
window.MANUAL = {
  version: "0.1 (borrador)",

  primerosPasos: ["iniciar-sesion", "cambiar-contrasena", "conocer-la-pantalla", "mi-perfil"],

  modulos: [
    { id: "primeros-pasos", nombre: "Primeros pasos", descripcion: "Lo básico para cualquier usuario: entrar, moverse por el sistema y salir." },
    { id: "registro", nombre: "Registro de producción", descripcion: "El reporte mensual de vacunas aplicadas que envía cada establecimiento." },
    { id: "revision", nombre: "Revisión y cierre", descripcion: "La revisión de los reportes en la DDRISS y el cierre de cada periodo." },
    { id: "rectificaciones", nombre: "Rectificaciones", descripcion: "Cómo se corrige un reporte de un periodo ya cerrado." },
    { id: "consulta", nombre: "Indicadores, mapa e informes", descripcion: "Consultar la cobertura de vacunación, verla en el mapa y sacar informes." },
    { id: "alertas", nombre: "Alertas", descripcion: "Avisos del sistema sobre plazos, reportes y coberturas." },
    { id: "administracion", nombre: "Administración", descripcion: "Usuarios, territorio, establecimientos, vacunas, esquemas, periodos, población y auditoría." },
  ],

  roles: [
    {
      id: "establecimiento", nombre: "Personal del establecimiento", icono: "establecimiento", usuarioPrueba: "cs1201",
      corto: "Llena y envía el reporte mensual de vacunación de su establecimiento.",
      resumen: "Es la persona del centro de salud u hospital que cada mes registra cuántas vacunas se aplicaron, envía el reporte a la DDRISS, lo corrige si se lo devuelven y pide una rectificación si encuentra un error después del cierre.",
      menu: ["Inicio", "Registro de producción", "Mis reportes", "Rectificaciones", "Alertas"],
      grupos: [
        { titulo: "El reporte del mes", descripcion: "En este orden, cada mes.", tareas: ["crear-reporte", "capturar-produccion", "municipio-procedencia", "guardar-borrador", "enviar-reporte"] },
        { titulo: "Después de enviar", tareas: ["corregir-reporte-devuelto", "mis-reportes", "solicitar-rectificacion"] },
        { titulo: "Avisos", tareas: ["alertas"] },
      ],
    },
    {
      id: "revisor", nombre: "Revisor de la DDRISS", icono: "revision", usuarioPrueba: "estadigrafa",
      corto: "Revisa los reportes de los establecimientos, los aprueba y cierra cada periodo.",
      resumen: "Es la estadígrafa o la persona de la DDRISS que recibe los reportes de los establecimientos, los revisa, pide correcciones cuando hace falta, los aprueba, cierra el periodo y resuelve las rectificaciones.",
      aviso: "En el menú <strong>Administración</strong> usted también puede gestionar, igual que el Administrador, las vacunas, las dimensiones, los esquemas de captura, los periodos y la población objetivo. Las cuentas, el territorio, los establecimientos, las reglas de validación y la auditoría son solo del Administrador.",
      menu: ["Inicio", "Revisión y cierre", "Rectificaciones", "Indicadores", "Mapa territorial", "Informes", "Alertas", "Administración"],
      grupos: [
        { titulo: "Revisión de reportes", tareas: ["bandeja-revision", "revisar-reporte", "aprobar-reporte"] },
        { titulo: "Cierre y rectificaciones", tareas: ["cerrar-periodo", "resolver-rectificacion"] },
        { titulo: "Consulta", tareas: ["consultar-indicadores", "exportar-indicadores", "mapa-territorial", "generar-informe", "exportar-informe"] },
        { titulo: "Avisos", tareas: ["alertas"] },
        { titulo: "Configuración que comparte con el Administrador", tareas: ["vacunas", "dimensiones", "esquemas-captura", "periodos", "poblacion-objetivo"] },
      ],
    },
    {
      id: "epidemiologia", nombre: "Epidemiología", icono: "pulso", usuarioPrueba: "epidemiologia",
      corto: "Analiza la cobertura de vacunación y configura los indicadores.",
      resumen: "Es el equipo de Epidemiología de la DDRISS. Consulta los indicadores, el mapa y los informes para analizar la cobertura, y configura cómo se calculan los indicadores y qué municipios forman cada red.",
      menu: ["Inicio", "Indicadores", "Mapa territorial", "Informes", "Alertas", "Administración"],
      grupos: [
        { titulo: "Consulta", tareas: ["consultar-indicadores", "exportar-indicadores", "mapa-territorial", "generar-informe", "exportar-informe"] },
        { titulo: "Configuración", tareas: ["configurar-indicadores", "redes-municipios"] },
        { titulo: "Avisos", tareas: ["alertas"] },
      ],
    },
    {
      id: "administrador", nombre: "Administrador del sistema", icono: "ajustes", usuarioPrueba: "admin.prueba",
      corto: "Prepara el sistema: usuarios, territorio, vacunas, esquemas, periodos y población.",
      resumen: "Es la persona de la DDRISS que prepara y mantiene el sistema: crea las cuentas del personal, mantiene el territorio, los establecimientos y las vacunas, publica los esquemas de captura, abre los periodos, carga la población objetivo y revisa la auditoría.",
      menu: ["Inicio", "Rectificaciones", "Indicadores", "Mapa territorial", "Informes", "Alertas", "Administración"],
      grupos: [
        { titulo: "Usuarios", tareas: ["registrar-personal", "editar-usuarios", "desbloquear-cuenta"] },
        { titulo: "Territorio y establecimientos", tareas: ["territorio", "establecimientos", "redes-municipios"] },
        { titulo: "Vacunas y captura", tareas: ["vacunas", "dimensiones", "esquemas-captura", "reglas-validacion"] },
        { titulo: "Periodos, población e indicadores", tareas: ["periodos", "poblacion-objetivo", "configurar-indicadores"] },
        { titulo: "Control", tareas: ["auditoria"] },
        { titulo: "Consulta", tareas: ["consultar-indicadores", "exportar-indicadores", "mapa-territorial", "generar-informe", "exportar-informe"] },
        { titulo: "Avisos", tareas: ["alertas"] },
      ],
    },
    {
      id: "autoridad", nombre: "Autoridades", icono: "columnas", usuarioPrueba: "autoridad.sm",
      corto: "Consulta la cobertura, el mapa y los informes. Solo consulta.",
      resumen: "Son las autoridades de salud que consultan cómo va la vacunación: los indicadores, el mapa del departamento y los informes. Solo pueden consultar; no registran ni cambian datos.",
      aviso: "Las autoridades de la DDRISS ven los datos de su departamento. Las autoridades del nivel central ven los de todo el país.",
      menu: ["Inicio", "Indicadores", "Mapa territorial", "Informes"],
      grupos: [
        { titulo: "Consulta", tareas: ["consultar-indicadores", "exportar-indicadores", "mapa-territorial", "generar-informe", "exportar-informe"] },
      ],
    },
  ],

  tareas: {
    /* ---------- Primeros pasos ---------- */
    "iniciar-sesion": { numero: 1, titulo: "Iniciar sesión", estado: "lista", modulo: "primeros-pasos", ruta: "Iniciar sesión", rutaSistema: "/login", historias: ["HU-01", "HU-62"], resumen: "Cómo entrar al sistema con su usuario y contraseña, y qué hacer si no puede entrar.", claves: ["entrar", "ingresar", "login", "usuario", "contraseña", "clave", "bloqueada", "intentos", "olvidé mi contraseña"] },
    "cambiar-contrasena": { numero: 2, titulo: "Cambiar la contraseña", estado: "lista", modulo: "primeros-pasos", ruta: "Menú de su cuenta › Cambiar contraseña", rutaSistema: "/cuenta/contrasena", historias: ["HU-03"], resumen: "Cómo poner una contraseña nueva, también la primera vez que entra al sistema.", claves: ["contraseña", "clave", "cambiar", "primera vez", "contraseña temporal", "seguridad"] },
    "conocer-la-pantalla": { numero: 3, titulo: "Conocer la pantalla principal", estado: "lista", modulo: "primeros-pasos", ruta: "Inicio", rutaSistema: "/inicio", historias: ["HU-11", "HU-40"], resumen: "Qué hay en la pantalla de Inicio, cómo usar el menú de la izquierda y dónde está su cuenta.", claves: ["inicio", "menú", "pantalla", "tablero", "pendientes", "periodo"] },
    "mi-perfil": { numero: 4, titulo: "Mi perfil y cerrar sesión", estado: "lista", modulo: "primeros-pasos", ruta: "Menú de su cuenta › Mi perfil", rutaSistema: "/cuenta/perfil", historias: ["HU-02"], resumen: "Dónde ver sus datos y su rol, y cómo salir del sistema de forma segura.", claves: ["perfil", "datos", "rol", "salir", "cerrar sesión", "cuenta"] },

    /* ---------- Registro de producción (Personal del establecimiento) ---------- */
    "crear-reporte": { numero: 5, titulo: "Crear el reporte del mes", estado: "lista", modulo: "registro", ruta: "Registro de producción", rutaSistema: "/registro", historias: ["HU-19"], resumen: "Empezar el reporte de vacunación del mes para su establecimiento.", relacionadas: ["capturar-produccion", "guardar-borrador"], claves: ["nuevo reporte", "reporte mensual", "5C", "periodo", "mes", "producción"] },
    "capturar-produccion": { numero: 6, titulo: "Capturar la producción por vacuna", estado: "lista", modulo: "registro", ruta: "Registro de producción", rutaSistema: "/registro", historias: ["HU-20"], resumen: "Anotar cuántas dosis de cada vacuna se aplicaron, por sexo y grupo de edad.", relacionadas: ["municipio-procedencia", "guardar-borrador", "enviar-reporte"], claves: ["dosis", "vacuna", "producción", "cantidades", "sexo", "grupo de edad", "5C"] },
    "municipio-procedencia": { numero: 7, titulo: "Registrar el municipio de procedencia", estado: "lista", modulo: "registro", ruta: "Registro de producción", rutaSistema: "/registro", historias: ["HU-21"], resumen: "Indicar de qué municipio venían las personas vacunadas que no son de su municipio.", relacionadas: ["capturar-produccion"], claves: ["procedencia", "otros municipios", "municipio", "residencia", "atribución"] },
    "guardar-borrador": { numero: 8, titulo: "Guardar el borrador y continuar después", estado: "lista", modulo: "registro", ruta: "Registro de producción", rutaSistema: "/registro", historias: ["HU-22"], resumen: "Guardar lo que lleva del reporte para terminarlo otro día, sin enviarlo todavía.", relacionadas: ["capturar-produccion", "enviar-reporte"], claves: ["borrador", "guardar", "continuar", "después", "sin enviar"] },
    "enviar-reporte": { numero: 9, titulo: "Revisar las validaciones y enviar el reporte", estado: "lista", modulo: "registro", ruta: "Registro de producción", rutaSistema: "/registro", historias: ["HU-25", "HU-26"], resumen: "Ver los avisos del sistema sobre los datos, corregirlos y enviar el reporte a la DDRISS.", contraparte: ["revisar-reporte"], contraparteOrden: ["enviar-reporte", "revisar-reporte", "corregir-reporte-devuelto", "aprobar-reporte", "cerrar-periodo"], contraparteTitulo: "El reporte pasa por dos personas", relacionadas: ["mis-reportes", "corregir-reporte-devuelto"], claves: ["enviar", "validaciones", "errores", "advertencias", "plazo", "fecha límite"] },
    "corregir-reporte-devuelto": { numero: 10, titulo: "Corregir y reenviar un reporte devuelto", estado: "lista", modulo: "registro", ruta: "Mis reportes", rutaSistema: "/reportes", historias: ["HU-29"], resumen: "Qué hacer cuando la DDRISS le devuelve el reporte con una corrección solicitada.", contraparte: ["revisar-reporte"], contraparteOrden: ["enviar-reporte", "revisar-reporte", "corregir-reporte-devuelto", "aprobar-reporte", "cerrar-periodo"], contraparteTitulo: "El reporte pasa por dos personas", relacionadas: ["mis-reportes", "enviar-reporte"], claves: ["devuelto", "corrección solicitada", "corregir", "reenviar", "observaciones"] },
    "mis-reportes": { numero: 11, titulo: "Consultar mis reportes y su historial", estado: "lista", modulo: "registro", ruta: "Mis reportes", rutaSistema: "/reportes", historias: ["HU-23", "HU-34"], resumen: "Ver los reportes de su establecimiento, en qué estado está cada uno y qué pasó con él.", relacionadas: ["corregir-reporte-devuelto", "solicitar-rectificacion"], claves: ["reportes", "estado", "historial", "enviado", "aprobado", "cerrado", "en revisión"] },
    "solicitar-rectificacion": { numero: 12, titulo: "Solicitar una rectificación", estado: "lista", modulo: "rectificaciones", ruta: "Rectificaciones › Nueva solicitud", rutaSistema: "/rectificaciones/nueva", historias: ["HU-32"], resumen: "Pedir permiso para corregir un reporte de un periodo que ya se cerró.", contraparte: ["resolver-rectificacion"], contraparteTitulo: "La completan dos personas", relacionadas: ["mis-reportes"], claves: ["rectificación", "corregir", "periodo cerrado", "error", "solicitud"] },
    "alertas": { numero: 13, titulo: "Consultar y atender las alertas", estado: "lista", modulo: "alertas", ruta: "Alertas", rutaSistema: "/alertas", historias: ["HU-52"], resumen: "Ver los avisos del sistema (plazos, reportes pendientes, coberturas bajas) y marcarlos como atendidos.", claves: ["alertas", "avisos", "notificaciones", "plazo", "pendientes", "cobertura baja"] },

    /* ---------- Revisión y cierre (Revisor) ---------- */
    "bandeja-revision": { numero: 14, titulo: "La bandeja de revisión", estado: "lista", modulo: "revision", ruta: "Revisión y cierre", rutaSistema: "/revision", historias: ["HU-27"], resumen: "Ver los reportes que llegaron de los establecimientos y tomar uno para revisarlo.", relacionadas: ["revisar-reporte", "cerrar-periodo"], claves: ["bandeja", "pendientes", "asignar", "tomar", "recibidos", "revisión"] },
    "revisar-reporte": { numero: 15, titulo: "Revisar un reporte y solicitar corrección", estado: "lista", modulo: "revision", ruta: "Revisión y cierre › Revisar reporte", rutaSistema: "/revision/reportes/:id", historias: ["HU-28"], resumen: "Revisar los datos de un reporte y, si algo está mal, devolverlo al establecimiento con una observación.", contraparte: ["enviar-reporte"], contraparteOrden: ["enviar-reporte", "revisar-reporte", "corregir-reporte-devuelto", "aprobar-reporte", "cerrar-periodo"], contraparteTitulo: "El reporte pasa por dos personas", relacionadas: ["aprobar-reporte", "bandeja-revision"], claves: ["revisar", "devolver", "corrección", "observación", "rechazar"] },
    "aprobar-reporte": { numero: 16, titulo: "Aprobar un reporte", estado: "lista", modulo: "revision", ruta: "Revisión y cierre › Revisar reporte", rutaSistema: "/revision/reportes/:id", historias: ["HU-30"], resumen: "Dar por bueno un reporte revisado.", contraparte: ["enviar-reporte"], contraparteOrden: ["enviar-reporte", "revisar-reporte", "corregir-reporte-devuelto", "aprobar-reporte", "cerrar-periodo"], contraparteTitulo: "El reporte pasa por dos personas", relacionadas: ["revisar-reporte", "cerrar-periodo"], claves: ["aprobar", "aprobado", "visto bueno"] },
    "cerrar-periodo": { numero: 17, titulo: "Cerrar el periodo", estado: "lista", modulo: "revision", ruta: "Revisión y cierre", rutaSistema: "/revision", historias: ["HU-31"], resumen: "Cerrar el mes cuando ya no falta ningún reporte por aprobar, para que sus datos cuenten en los indicadores.", contraparte: ["enviar-reporte"], contraparteOrden: ["enviar-reporte", "revisar-reporte", "corregir-reporte-devuelto", "aprobar-reporte", "cerrar-periodo"], contraparteTitulo: "El reporte pasa por dos personas", relacionadas: ["bandeja-revision", "resolver-rectificacion"], claves: ["cerrar", "cierre", "periodo", "mes", "en cierre", "cerrado"] },

    /* ---------- Rectificaciones ---------- */
    "resolver-rectificacion": { numero: 18, titulo: "Resolver una rectificación", estado: "lista", modulo: "rectificaciones", ruta: "Rectificaciones", rutaSistema: "/rectificaciones/:id", historias: ["HU-33"], resumen: "Aceptar o rechazar la solicitud de un establecimiento para corregir un reporte ya cerrado.", contraparte: ["solicitar-rectificacion"], contraparteTitulo: "La completan dos personas", contraparteAntes: true, relacionadas: ["cerrar-periodo"], claves: ["rectificación", "aceptar", "rechazar", "resolver", "solicitud"] },

    /* ---------- Consulta: indicadores, mapa e informes ---------- */
    "consultar-indicadores": { numero: 19, titulo: "Consultar los indicadores", estado: "lista", modulo: "consulta", ruta: "Indicadores", rutaSistema: "/indicadores", historias: ["HU-41", "HU-43", "HU-44"], resumen: "Ver la cobertura, la brecha y la deserción por vacuna, municipio y periodo.", relacionadas: ["exportar-indicadores", "mapa-territorial", "generar-informe"], claves: ["indicadores", "cobertura", "brecha", "deserción", "meta", "proyección", "tablero"] },
    "exportar-indicadores": { numero: 20, titulo: "Exportar los indicadores a Excel", estado: "lista", modulo: "consulta", ruta: "Indicadores", rutaSistema: "/indicadores", historias: ["HU-64"], resumen: "Descargar en un archivo de Excel los indicadores que está viendo.", relacionadas: ["consultar-indicadores"], claves: ["excel", "exportar", "descargar", "archivo"] },
    "mapa-territorial": { numero: 21, titulo: "Usar el mapa territorial", estado: "lista", modulo: "consulta", ruta: "Mapa territorial", rutaSistema: "/mapa", historias: ["HU-42"], resumen: "Ver en el mapa del departamento la cobertura de cada municipio.", relacionadas: ["consultar-indicadores"], claves: ["mapa", "municipios", "colores", "territorio", "cobertura por municipio"] },
    "generar-informe": { numero: 22, titulo: "Generar un informe", estado: "lista", modulo: "consulta", ruta: "Informes", rutaSistema: "/informes", historias: ["HU-45", "HU-46", "HU-49"], resumen: "Elegir el tipo de informe, el periodo y el territorio, y verlo en pantalla.", relacionadas: ["exportar-informe", "consultar-indicadores"], claves: ["informe", "reporte", "periodo", "comparar", "consolidado"] },
    "exportar-informe": { numero: 23, titulo: "Exportar un informe a Excel o PDF", estado: "lista", modulo: "consulta", ruta: "Informes", rutaSistema: "/informes", historias: ["HU-47", "HU-48"], resumen: "Descargar el informe en Excel o en PDF para guardarlo, imprimirlo o compartirlo.", relacionadas: ["generar-informe"], claves: ["pdf", "excel", "exportar", "descargar", "imprimir"] },

    /* ---------- Administración ---------- */
    "configurar-indicadores": { numero: 24, titulo: "Configurar los indicadores", estado: "lista", modulo: "administracion", ruta: "Administración › Configuración de indicadores", rutaSistema: "/administracion/indicadores", historias: ["HU-35"], resumen: "Ajustar las metas y los rangos con los que el sistema calcula y colorea los indicadores.", relacionadas: ["consultar-indicadores"], claves: ["metas", "umbrales", "rangos", "semáforo", "configuración"] },
    "redes-municipios": { numero: 25, titulo: "Gestionar las redes de municipios", estado: "lista", modulo: "administracion", ruta: "Administración › Redes", rutaSistema: "/administracion/redes", resumen: "Crear y editar las redes que agrupan municipios para consultarlos juntos.", claves: ["redes", "grupos de municipios", "agrupar", "nueva red"] },
    "registrar-personal": { numero: 26, titulo: "Registrar al personal y crear su cuenta", estado: "lista", modulo: "administracion", ruta: "Administración › Usuarios › Registrar personal", rutaSistema: "/administracion/usuarios/nuevo", historias: ["HU-04"], resumen: "Dar de alta a una persona, asignarle su rol y su establecimiento, y entregarle su usuario.", relacionadas: ["editar-usuarios", "desbloquear-cuenta"], claves: ["usuario nuevo", "cuenta", "alta", "rol", "personal", "contraseña temporal"] },
    "editar-usuarios": { numero: 27, titulo: "Editar, desactivar y restaurar usuarios", estado: "lista", modulo: "administracion", ruta: "Administración › Usuarios", rutaSistema: "/administracion/usuarios", historias: ["HU-05", "HU-07"], resumen: "Cambiar los datos de un usuario, quitarle el acceso cuando ya no trabaja y devolvérselo si regresa.", relacionadas: ["registrar-personal", "desbloquear-cuenta"], claves: ["editar", "desactivar", "restaurar", "baja", "usuario", "cambiar rol"] },
    "desbloquear-cuenta": { numero: 28, titulo: "Desbloquear una cuenta o restablecer su contraseña", estado: "lista", modulo: "administracion", ruta: "Administración › Usuarios", rutaSistema: "/administracion/usuarios", historias: ["HU-62", "HU-63"], resumen: "Ayudar a quien no puede entrar: desbloquear su cuenta o darle una contraseña temporal.", relacionadas: ["iniciar-sesion", "editar-usuarios"], claves: ["bloqueada", "desbloquear", "olvidó contraseña", "restablecer", "contraseña temporal", "intentos"] },
    "territorio": { numero: 29, titulo: "Gestionar el territorio", estado: "lista", modulo: "administracion", ruta: "Administración › Territorio", rutaSistema: "/administracion/territorio", historias: ["HU-08"], resumen: "Registrar municipios y distritos de salud, cambiarles el nombre o desactivarlos.", relacionadas: ["establecimientos", "redes-municipios"], claves: ["territorio", "departamento", "municipio", "distrito", "distrito de salud", "código INE", "DDRISS"] },
    "establecimientos": { numero: 30, titulo: "Gestionar los establecimientos", estado: "lista", modulo: "administracion", ruta: "Administración › Establecimientos", rutaSistema: "/administracion/establecimientos", historias: ["HU-09"], resumen: "Registrar, editar y desactivar los centros de salud y hospitales que envían reportes.", relacionadas: ["territorio", "editar-usuarios"], claves: ["establecimiento", "centro de salud", "puesto de salud", "hospital", "CAP", "CAIMI", "registrar", "5C", "externo", "desactivar"] },
    "vacunas": { numero: 31, titulo: "Gestionar las vacunas y sus dosis", estado: "lista", modulo: "administracion", ruta: "Administración › Vacunas", rutaSistema: "/administracion/vacunas", historias: ["HU-10"], resumen: "Registrar las vacunas que se reportan y sus dosis, y desactivar las que ya no se aplican.", relacionadas: ["esquemas-captura"], claves: ["vacuna", "dosis", "biológico", "registrar vacuna", "refuerzo", "trazadora", "completa el esquema"] },
    "dimensiones": { numero: 32, titulo: "Gestionar las dimensiones", estado: "lista", modulo: "administracion", ruta: "Administración › Dimensiones", rutaSistema: "/administracion/dimensiones", historias: ["HU-15"], resumen: "Mantener las categorías con las que se desglosa la producción, como el sexo o el grupo de edad.", relacionadas: ["esquemas-captura"], claves: ["dimensiones", "sexo", "grupo de edad", "categorías", "desglose"] },
    "esquemas-captura": { numero: 33, titulo: "Crear y publicar el esquema de captura de una vacuna", estado: "lista", modulo: "administracion", ruta: "Administración › Esquemas", rutaSistema: "/administracion/esquemas", historias: ["HU-16", "HU-17", "HU-18"], resumen: "Definir qué datos se piden de cada vacuna en el reporte, publicar la versión nueva y ver las anteriores.", relacionadas: ["vacunas", "dimensiones", "reglas-validacion"], claves: ["esquema", "formulario", "versión", "publicar", "borrador de esquema", "vigencia", "historial"] },
    "reglas-validacion": { numero: 34, titulo: "Configurar las reglas de validación", estado: "lista", modulo: "administracion", ruta: "Administración › Reglas de validación", rutaSistema: "/administracion/reglas", historias: ["HU-24"], resumen: "Decidir qué revisa el sistema antes de que un establecimiento envíe su reporte.", relacionadas: ["esquemas-captura", "enviar-reporte"], claves: ["reglas", "validaciones", "errores", "advertencias", "controles"] },
    "periodos": { numero: 35, titulo: "Abrir y gestionar los periodos", estado: "lista", modulo: "administracion", ruta: "Administración › Periodos", rutaSistema: "/administracion/periodos", historias: ["HU-12"], resumen: "Abrir el mes para que los establecimientos reporten y fijar su fecha límite.", relacionadas: ["cerrar-periodo"], claves: ["periodo", "mes", "abrir", "fecha límite", "plazo"] },
    "poblacion-objetivo": { numero: 36, titulo: "Registrar o importar la población objetivo", estado: "lista", modulo: "administracion", ruta: "Administración › Población", rutaSistema: "/administracion/poblacion", historias: ["HU-13", "HU-14"], resumen: "Cargar cuántas personas hay que vacunar en cada municipio, una por una o desde un archivo.", relacionadas: ["consultar-indicadores"], claves: ["población", "población objetivo", "importar", "archivo", "denominador", "metas"] },
    "auditoria": { numero: 37, titulo: "Consultar la auditoría", estado: "lista", modulo: "administracion", ruta: "Administración › Auditoría", rutaSistema: "/administracion/auditoria", historias: ["HU-54", "HU-55"], resumen: "Ver quién hizo cada cambio en el sistema y cuándo.", claves: ["auditoría", "bitácora", "historial", "cambios", "quién", "cuándo"] },
  },

  glosario: [
    { termino: "DDRISS", definicion: "Dirección Departamental de Redes Integradas de Servicios de Salud. En este manual, la de San Marcos, que recibe y revisa los reportes de vacunación del departamento." },
    { termino: "SIRCOVA", definicion: "El sistema web en el que los establecimientos registran la vacunación de cada mes y la DDRISS la revisa, la cierra y la analiza." },
    { termino: "Establecimiento", definicion: "El centro de salud u hospital que envía el reporte mensual de vacunación de su municipio." },
    { termino: "Rol", definicion: "El tipo de usuario que usted es en el sistema. De su rol depende lo que ve en el menú y lo que puede hacer." },
    { termino: "Periodo", definicion: "El mes que se reporta. Primero está abierto para recibir reportes, luego pasa a cierre y al final queda cerrado." },
    { termino: "Fecha límite", definicion: "El último día para enviar el reporte de un periodo." },
    { termino: "Reporte de producción", definicion: "El reporte mensual de un establecimiento con las dosis de cada vacuna que se aplicaron. Reemplaza al formulario 5C en papel." },
    { termino: "5C", definicion: "El formulario en papel (Consolidado Mensual de Vacunación, SIGSA-S5c) que se llenaba cada mes antes del sistema." },
    { termino: "Producción", definicion: "La cantidad de dosis aplicadas. No es lo mismo que la cobertura." },
    { termino: "Municipio de procedencia", definicion: "El municipio donde vive la persona vacunada. Se registra para que la dosis cuente en el municipio correcto." },
    { termino: "Borrador", definicion: "Un reporte guardado que todavía no se envió. Solo lo ve su establecimiento." },
    { termino: "Enviado", definicion: "El reporte ya llegó a la DDRISS y espera que alguien lo revise." },
    { termino: "En revisión", definicion: "Una persona de la DDRISS está revisando el reporte." },
    { termino: "Corrección solicitada", definicion: "La DDRISS devolvió el reporte para que el establecimiento corrija algo. Vuelve a quedar como borrador." },
    { termino: "Aprobado", definicion: "La DDRISS revisó el reporte y lo dio por bueno." },
    { termino: "Cerrado", definicion: "El periodo ya se cerró. Sus datos cuentan en los indicadores y ya no se pueden cambiar, salvo con una rectificación." },
    { termino: "Rectificación", definicion: "El permiso para corregir un reporte de un periodo cerrado. La pide el establecimiento y la resuelve la DDRISS." },
    { termino: "Validación", definicion: "Una revisión que hace el sistema a los datos del reporte antes de enviarlo. Puede ser un error, que impide enviar, o una advertencia, que solo avisa." },
    { termino: "Esquema de captura", definicion: "La lista de datos que el reporte pide para cada vacuna: dosis, sexo, grupo de edad y otros. Tiene versiones y fecha de vigencia." },
    { termino: "Dimensión", definicion: "Una forma de desglosar la producción, como el sexo o el grupo de edad." },
    { termino: "Población objetivo", definicion: "Cuántas personas hay que vacunar en un municipio. Con ella se calcula la cobertura." },
    { termino: "Cobertura", definicion: "Qué parte de la población objetivo ya recibió la vacuna, en porcentaje." },
    { termino: "Meta", definicion: "La cobertura que se espera alcanzar." },
    { termino: "Brecha", definicion: "Cuántas dosis faltan para llegar a la meta." },
    { termino: "Deserción", definicion: "Las personas que recibieron una dosis pero no la siguiente." },
    { termino: "Indicador", definicion: "Un dato que el sistema calcula para medir cómo va la vacunación, como la cobertura, la brecha o la deserción." },
    { termino: "Red de municipios", definicion: "Un grupo de municipios que se consultan juntos." },
    { termino: "Alerta", definicion: "Un aviso del sistema sobre algo que necesita atención: un plazo, un reporte pendiente o una cobertura baja." },
    { termino: "Auditoría", definicion: "El registro de quién hizo cada cambio en el sistema y cuándo." },
  ],
};
