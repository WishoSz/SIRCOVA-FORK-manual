# Avance del manual

Estado de cada guía (campo `estado` de `indice.js`). **Lista** = Luis la siguió paso a paso en el sistema y funciona (prueba de aceptación por rol).

| Estado | Significado |
|---|---|
| pendiente | Solo existe la página vacía. |
| revision | Escrita con capturas; falta la revisión de Luis. El manual la muestra como «en revisión». |
| lista | Aprobada por Luis. |

## Base del manual (2026-12-14)

- [x] Motor de BeCoop copiado y adaptado: trato de usted, roles, carpeta `guias/`, marca y pie de SIRCOVA.
- [x] Estilos con la paleta y la tipografía IBM Plex del sistema (fuentes incluidas, funciona sin internet).
- [x] Marca de SIRCOVA en SVG (`assets/img/sircova.svg`), copiada de `MarcaSircova.jsx`.
- [x] Índice con 5 roles, 7 módulos, 37 guías numeradas con su ruta del sistema y glosario de 29 términos.
- [x] Portada, glosario, módulos, preguntas frecuentes, créditos (CONRED/OCHA, CC BY 3.0 IGO) y páginas vacías de roles y guías.
- [x] `.vercelignore`, `LEEME.md`, `AVANCE.md`.
- [ ] Confirmar el menú de cada rol entrando con su usuario de prueba.
- [x] Adaptar `_herramientas/navegador.mjs` a Windows (Chrome o Edge), al HTTPS local y al formulario de inicio de sesión de SIRCOVA.
- [x] Menú del personal del establecimiento confirmado con `cs1201`.
- [x] Correcciones de Luis a la guía 1 (2026-12-15): barra lateral con los colores del sistema y etiquetas de «Si algo sale mal» más oscuras.

## Guías

| # | Guía | Estado |
|---|---|---|
| 1 | Iniciar sesión (piloto) | lista (2026-12-15) |
| 2–4 | Primeros pasos | lista (2026-12-15) |
| 5–13 | Personal del establecimiento | lista (2026-12-15) |
| 14–18 | Revisor | lista (2026-12-15) |
| 19–23 | Consulta compartida | lista (2026-12-15) |
| 24–25 | Epidemiología | lista (2026-12-15) |
| 26–28 | Administrador: usuarios | lista (2026-12-15) |
| 29–30 | Administrador: territorio y establecimientos | lista (2026-12-15) |
| 31–37 | Administrador: configuración | lista (2026-12-15) |

Luis siguió las guías del personal del establecimiento con `cs1202` el 2026-12-15: todo funcionó como se esperaba. Después de su prueba se ajustaron tres textos por lo que encontró (ver `DESCUBRIMIENTOS.md`, puntos 2 y 3): guía 5 (mes que no aparece), guía 10 (ícono de observaciones) y guía 13 (alerta que abre otro mes).

Las pruebas se registran en `PruebasAceptación.md` (lista de comprobación por rol para el asesor, con la evidencia de la bitácora) y en `PruebasIntegracionManuales.md` (una fila por prueba del manual). La guía 2 Luis la probó aparte, con otra cuenta de prueba, para no cambiar la contraseña de `cs1202`.

### Revisiones hechas a las guías 1–13

- Cada texto se comparó con el código del sistema (mensajes, botones, permisos, plazos) y con su captura.
- Enlaces, imágenes, marcas contra leyendas, «guía N» y «paso N», nombres prohibidos y HTML cerrado: sin errores.
- `node _herramientas/generar-esqueleto.js`: índice coherente.
- La revisión automática ahora es `python _herramientas/revisar-guias.py [id ...]` (antes eran dos scripts temporales). Sin ids revisa todas las guías que no están pendientes.

### Guías del revisor (14–18)

- Capturas con `node _herramientas/guiones/14-18-revisor.mjs` (fases `bandeja`, `devolver`, `aprobar`, `cerrar`, `rectificacion`; cada una cambia datos una sola vez, ver su encabezado). Entra como `estadigrafa`.
- Cada texto se comparó con el código (mensajes, botones, permisos, reglas del cierre y de las rectificaciones) y con su captura. Las marcas se revisaron renderizadas a 1440 px.
- Los diagramas de las guías 2–18 ahora se generan con `node _herramientas/dibujar-diagramas.mjs [id ...]` (antes era un script temporal); después, `node _herramientas/insertar-diagramas.js`.
- La guía 15 avisa de dos fallas del sistema: el título del panel de validación tapado al bajar y el ícono de observación que casi no se ve (`DESCUBRIMIENTOS.md`, puntos 1 y 2). La guía 16 aclara que «Atendida» no quiere decir «corregida» (punto 19).
- Luis las siguió con `estadigrafa` el 2026-12-15, de 10:08 a 10:18: todo funcionó como se esperaba y quedaron «lista». Después, de 10:30 a 10:31, probó los tres caminos alternativos (reasignar a otro revisor, intentar cerrar un mes con reportes por aprobar y rechazar una rectificación): también funcionaron.

### Guías de consulta (19–23)

- Capturas con `node _herramientas/guiones/19-23-consulta.mjs`. Entra como `epidemiologia` (ficticia) en modo «solo mirar»: no cambia nada en el sistema. Solo quedan en la bitácora las dos exportaciones a Excel, y los archivos van a la carpeta temporal, no al manual. El diálogo «Calcular indicadores» se abre y se cancela.
- Datos: agosto de 2026 (enero a agosto cerrados, así que el cálculo no es parcial) y noviembre para el aviso «Cálculo parcial». En 2026 solo hay dosis de Hexavalente, por eso los informes se piden solo de esa vacuna.
- No se captura el «Historial de corridas del año»: muestra quién calculó cada vez.
- Cada texto se comparó con el código (mensajes, botones, permisos y lo que exporta cada botón) y con los archivos descargados (Excel y PDF). Las marcas se revisaron renderizadas a 1440 px; las de las figuras 90, 110, 120 y 121 se movieron a mano para no tapar texto.
- Nuevos hallazgos: Informes trata de «tú» (punto 20, la guía 22 copia el texto como sale), el año 2010 en sus listas (punto 21) y un «Desde» posterior a «Hasta» que se corrige sin aviso (punto 22).
- Para las autoridades nacionales (sin DDRISS), las guías 19, 21 y 22 avisan que primero aparece la lista «DDRISS».
- Luis las siguió con `estadigrafa` el 2026-12-15, de 14:38 a 14:48, revisando sobre todo que el texto coincidiera con las pantallas y probando varias combinaciones de filtros: todo funcionó y quedaron «lista». Con `autoridad.nacional` (20:23) comprobó que las Autoridades no ven «Calcular indicadores» (criterio D-05, PIM-15).

### Guías de Epidemiología (24–25)

- Capturas con `node _herramientas/guiones/24-25-epidemiologia.mjs`, en `capturas/administracion/` (140–145 y 150–154). Entra como `epidemiologia` en modo «solo mirar» y no guarda nada: los paneles y formularios se llenan, se capturan y se cancelan. Al final deshace lo escrito en «Nueva red», porque con cambios sin guardar el aviso del navegador detiene la salida.
- Solo Epidemiología edita los indicadores; el Administrador los consulta (`INDICADOR_CONFIG_CONSULTAR` sin `EDITAR`). Las redes las editan Epidemiología y el Administrador.
- Las notas del sistema piden no publicar versiones de los indicadores de la semilla: por eso no hay captura del diálogo «Desactivar» de un indicador (solo existe para versiones de la DDRISS) y el paso se describe con sus textos del código.
- En pantalla se oculta el indicador inactivo «Prueba manual HU-35»; la red inactiva `RED_02` no aparece porque «Mostrar inactivas» queda sin marcar (`DESCUBRIMIENTOS.md`, punto 25).
- A 1440 px la página de indicadores mide 1514 px (punto 23): la lista se captura con 1520 px de ancho y la guía 24 explica cómo deslizar la pantalla. Otros hallazgos: códigos de población en la lista (24) y la X del historial encima del título (26).
- Cada texto se comparó con el código (permisos, campos por tipo de indicador, mensajes del backend y del formulario, clave de duplicados con el prorrateo). Las marcas se revisaron renderizadas a 1440 px y se movieron a mano las que tapaban texto (140, 141, 142, 143, 150, 151 y 153).
- Luis las siguió con `epidemiologia` el 15/12/2026, de 15:20 a 15:27, y están «lista». Creó `COB_SPR1`, publicó su versión 2 y lo desactivó («Fin de la prueba.»); creó la red `RED_03` «Red No. 2» (id 140) con 3 municipios, le agregó trazadoras y la desactivó. Falta solo reactivar una red (E-08). Datos que quedaron: `COB_SPR1` con sus dos versiones en histórico y `RED_03` inactiva, sin municipios.

### Guías de usuarios del Administrador (26–28)

- Guion `_herramientas/guiones/26-28-usuarios.mjs` con `admin.prueba`, capturas en `capturas/administracion/` 160–170 (no hay 164). Fases `registrar,editar,bloquear,desactivar`; `ensayo` corre en modo «solo mirar».
- Deja datos (corrido el 15/12/2026, 15:34–15:45): registró a la persona ficticia «Ana Lucía Pérez Gómez» (CUI de ejemplo 1234 56789 1201, correo `ana.perez@correo.ejemplo`, Centro de Salud San Pedro Sacatepéquez) con la cuenta `ana.perez`, rol Personal del establecimiento; la bloqueó con 5 intentos equivocados por la API, la desbloqueó y la desactivó. Queda **desactivada**, para probar «Restaurar». La contraseña temporal se tapó en la captura 163 y no se imprimió.
- Las listas se capturan filtradas por el Centro de Salud San Pedro Sacatepéquez (`?establecimientoId=2`): ordenadas por apellido, las cuentas del equipo salen mezcladas en cualquier página.
- La captura 164 (pantalla «Se registró a …») salió cortada y no se puede repetir sin registrar a otra persona: el mensaje va en el texto de la guía.
- Hallazgo 27 de `DESCUBRIMIENTOS.md`: un empleado registrado sin cuenta queda inaccesible. La guía 26 lo advierte.
- Las marcas se revisaron renderizadas a 1440 px; se movieron la 1 de 160 (guía 26) y la 1 de 170.
- Luis las siguió con `admin.prueba` el 15/12/2026, de 15:51 a 16:00, y están «lista» (F-01 a F-07). Registró a una persona de prueba con la cuenta `pepealope` (rol revisor) y la usó para todo; quedó desactivada. **También restableció la contraseña de `cs1212`** (cuenta de la semilla, Centro de Salud Nuevo Progreso) a las 15:56: ya no entra con la contraseña común y debe cambiarla al entrar. Ningún guion usa `cs1212`.
- Luis notó que el texto de la marca 4 del paso 2 de la guía 26 se encimaba con el de la 5: un nombre de botón largo (`.ui` con `white-space: nowrap`) se salía de su columna de la leyenda. Se corrigió en `manual.css` (dentro de `ol.leyenda-marcas`, `.ui` se parte como texto); un escaneo de todas las guías a 1440 y 1024 px encontró el mismo caso en la guía 25 (marca 1 de «Cambie una red»), que quedó arreglado con el mismo cambio.

### Guías de territorio y establecimientos (29–30)

- Guion `_herramientas/guiones/29-30-territorio.mjs` con `admin.prueba`, capturas en `capturas/administracion/` 180–189. Corre en modo «solo mirar»: **no deja nada registrado** (los diálogos y el formulario se llenan, se capturan y se cancelan).
- Se ocultan en pantalla el municipio inactivo «Prueba manual SPEC 77 editada» (0999) y el distrito inactivo «Prueba HU-08 Tacaná Alto» (DS-1207-02); la lista de establecimientos se filtra por «Activos» para no mostrar los de prueba (171, 172 y 1046).
- Hallazgo 28 de `DESCUBRIMIENTOS.md`: a 1440 px la página Establecimientos mide 1556 px. El guion mide el ancho y captura con él (185 y 186 miden 2648 px); la guía 30 explica cómo deslizar la pantalla.
- Las marcas se revisaron renderizadas a 1440 px; en las capturas de tablas, las marcas de los menús van a la derecha del menú, porque las opciones quedan muy juntas para una marca cada una.
- Luis las probó el 2026-12-15 (PIM-12) y quedaron «lista».

### Guías de configuración (31–37)

- Guiones `31-vacunas.mjs`, `32-dimensiones.mjs`, `33-esquemas.mjs`, `34-reglas.mjs`, `35-periodos.mjs`, `36-poblacion.mjs` y `37-auditoria.mjs`, todos con `admin.prueba` y en modo «solo mirar»: **no dejan nada registrado** (solo los inicios y cierres de sesión). Capturas en `capturas/administracion/` 190–196, 200–203, 205–215, 220–225, 230–234, 240–244 y 250–252.
- Datos: la vacuna de ejemplo «Meningococo» y la regla nueva de la 34 se llenan y se descartan; la 33 usa los borradores de prueba HEXA v3 y NEUMO v2; la 34 oculta en pantalla la regla de prueba RANGO_01; la 35 usa el año 2026 (meses cerrados, septiembre en cierre, diciembre abierto) y 2027 (sin abrir); la 37 filtra la bitácora por Configuración › Población objetivo del 01/11 al 15/12/2026 (solo aparece `admin.prueba`) y recorta el detalle antes de la IP y el agente.
- La 36 necesita un Excel: `_herramientas/datos/poblacion-2027-ejemplo.xlsx`, con números inventados para los 30 municipios, generado con `generar-poblacion-ejemplo.mjs` dentro del contenedor del backend (trae exceljs). El guion solo deja pasar la vista previa (`POST …/importaciones/vista-previa`, que lee el archivo y consulta la base) y cancela sin confirmar.
- Hallazgos 29 y 30 de `DESCUBRIMIENTOS.md` (la página Población y la ventana de importación son más anchas que la pantalla); la guía 36 los explica.
- Las marcas se revisaron renderizadas a 1440 px y las leyendas a 1440 y 1024 px (las dos alertas del revisor de desbordes en 1024 son el relleno de las etiquetas, no texto cortado).
- La página del rol Revisor decía que en Administración solo consultaba esa configuración. Según los permisos (`backend/db/05_permisos_mysql.sql`, SPEC 16 y 17) también gestiona las vacunas, las dimensiones, los esquemas, los periodos y la población: se corrigió el aviso y se agregó el grupo «Configuración que comparte con el Administrador» (guías 31, 32, 33, 35 y 36).
- Luis las probó el 2026-12-15 de 19:11 a 19:41 (PIM-12) y quedaron «lista». Las partes que faltaban (F-10, F-12, F-15, F-24 y F-26) las completó de 20:10 a 20:17 (PIM-14); los 19 criterios del Administrador cumplen.

### Ajustes de navegación pedidos por Luis (2026-12-15)

- **Barra fija de la guía** (`assets/js/manual.js`, `barraGuia`; estilos `.barra-guia` en `manual.css`): al bajar, cuando el título sale de la pantalla, aparece bajo la cabecera una barra de 46 px con el rol (si se llegó desde uno), «Guía N», el título y un botón «Arriba». Va fuera de `.contenido` para que el zoom no la mueva; en el teléfono solo muestra el número y el título; no se imprime. Las anclas dejan espacio para ella (`scroll-padding-top`).
- **Menú lateral agrupado**: dentro de cada rol, las guías salen con los mismos grupos del resumen del rol (cada guía una sola vez por rol). «Resumen del rol» es ahora un botón con ícono al inicio de cada rol.
- **Guía 35**: se explica que solo se pueden crear años desde 2020 hasta el año siguiente al actual (regla del sistema, `PaginaPeriodos.jsx` y `periodos.service.js`); el ejemplo del mensaje pasó de 2028 a 2025 y hay un caso nuevo en «Si algo sale mal».

### Tamaño real de las marcas numeradas

Una marca mide 30 px de pantalla (24 px más el borde blanco). En una figura a todo el ancho (unos 807 px a 1440 de pantalla) eso equivale a unos 54 px de la imagen en capturas de 2880 de ancho, y a unos 44 px en las de 2360. Las primeras posiciones se calcularon con un tamaño menor y varias marcas tapaban texto: se movieron en las guías 2–5 y 9–13. Antes de dar por buena una figura, mírela renderizada en el manual a 1440 px, no sobre la captura sola.

### Cambios en las capturas

- `capturas/registro/30-mis-reportes.png` se recortó a 2360×930 para quitar el espacio vacío de abajo.
- `capturas/revision/61`, `68`, `72` y `79` se recortaron por abajo (sin el espacio vacío); `66` y `73`–`75` se recortaron a su parte derecha, para que el texto se lea a tamaño natural. El guion ya hace esos mismos recortes.

## Datos de prueba que quedaron registrados (Docker local del fork)

- `cs1201`: reporte de diciembre de 2026 Aprobado (guía 16); reporte de octubre en Borrador, que quedó en un mes cerrado; la rectificación de julio (Hexavalente 132→134, solicitud 489) quedó Aplicada (guía 18); alertas críticas de noviembre activas; las de octubre las descartó el sistema el 2026-12-15, con el mes ya cerrado.
- `cs1226`–`cs1230`: usuarios desechables que se modificaron al tomar capturas.
- `cs1202`: lo usó Luis en su prueba de aceptación (2026-12-15, de 08:20 a 08:51, hora de Guatemala). Diciembre quedó Aprobado: Luis lo devolvió como `estadigrafa` con dos observaciones, lo corrigió y lo reenvió, y en su prueba del revisor lo aprobó. Pidió la rectificación 490 (agosto), que después aprobó como revisor (Aplicada) y marcó como atendidas sus alertas de octubre y noviembre (101 y 1502). Octubre y noviembre no tienen reporte (ver `DESCUBRIMIENTOS.md`, punto 3).
- `cs1204` (Comitancillo): reporte de diciembre creado y enviado para las capturas; la guía 15 lo devolvió con dos observaciones (Corrección solicitada).
- `cs1205` (San Miguel Ixtahuacán): reporte de diciembre creado y enviado, sin revisor (Enviado).
- Octubre de 2026: Cerrado por la guía 17 (1 reporte cerrado). Noviembre: Cerrado por Luis en su prueba de la guía 17; en su prueba de la guía 19 lo volvió a calcular (corrida 844, manual, parcial), que es el cálculo vigente de noviembre. Septiembre sigue en cierre con 11 reportes por aprobar.
- Rectificaciones: la 488 (CS-1227, julio) quedó Rechazada (guía 18). En la prueba de Luis, la 490 (CS-1202, agosto) quedó Aplicada y la 377 (CS-1206, junio), Rechazada. Sigue Pendiente la 186 (CS-1201, agosto; la pidió una cuenta del equipo, no capturarla).

- Prueba de Luis de las guías 29–37 (`admin.prueba`, 2026-12-15, 19:11–19:41): municipio de prueba 1279 «MunicipioPruebaEditado» y distrito `DS-1216-02` «Distrito de salud especial para extranjeros en SM» (Catarina), los dos inactivos; casa materna `CM-1220-01` «Casa Materna Prueba» (El Quetzal), inactiva; `RED_03` reactivada (activa) y `RED_02` reactivada y desactivada otra vez; vacuna `PEPS` «Perpetuasol» (activa, con la dosis D3 agregada) con su esquema versión 2 vigente desde enero de 2027 (la 1, de diciembre de 2026, histórica); dimensión `inmudef` «Inmunodeficiencia» (activa); regla `RANGO_01` «Prueba manual» (histórica); diciembre de 2026 con fecha límite 11/01/2027; enero de 2027 Abierto hasta el 12/02/2027; año 2024 en el calendario (12 meses sin abrir); población 2026 de Ayutla (dos grupos) y 2024 de San Antonio Sacatepéquez (un grupo, cantidad 1).
- Segunda ronda de Luis (`admin.prueba`, 2026-12-15, 20:10–20:17): `CM-1220-01` reactivada (activa; el sistema le creó dos alertas «Reporte sin enviar»); `DS-1216-02` reactivado (activo); municipio 1279 reactivado y desactivado otra vez (inactivo); «Inmunodeficiencia» con el valor nuevo `PERFO` «Perterifonia»; dimensión de prueba `autonam` «Autonomia» (inactiva, con tres valores); regla de prueba `SECUENCIA_DOSIS_01` «Prueba manual» vigente para `PEPS` (advertencia); población 2024 de los 30 municipios importada del Excel de ejemplo (450 registros); una exportación de la bitácora. `RANGO_01` es la versión 4 de un código que ya existía (las 1 a 3 son de pruebas anteriores).

El reporte de septiembre de `cs1202` (250) pasó a `revisor2` y volvió a `estadigrafa` en la prueba de Luis: sigue En revisión con `estadigrafa`. `cs1205` (diciembre) sigue Enviado sin revisor.

## Hallazgos para reportar al repositorio original

Están en `DESCUBRIMIENTOS.md`, con el detalle de cada uno, cómo reproducirlo, el arreglo sugerido y cómo lo maneja el manual. Ahí se agregan los nuevos.

## Publicación (2026-12-15)

- Publicado en Vercel: https://manual-sircova.vercel.app (Root Directory `manual`, preset «Other», sin variables). Revisado: las 213 rutas publicadas cargan, lo excluido por `.vercelignore` da 404, el sitio no pide inicio de sesión y en celular (390 px) no se desborda.
- Código QR en `_herramientas/qr/`: `qr-manual-sircova.png` (solo el código) y `qr-manual-sircova-tarjeta.png` (con título y dirección, para imprimir). Corrección de errores alta (H); comprobado que se lee y abre la dirección.
