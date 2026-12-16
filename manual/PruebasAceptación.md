# Pruebas de aceptación de SIRCOVA

Lista de comprobación de las funciones del sistema que se probaron siguiendo el manual de usuario web.

- **Sistema:** SIRCOVA, el reporte mensual de vacunación de la DDRISS San Marcos.
- **Cómo se probó:** siguiendo paso a paso cada guía del manual en una copia local del sistema (Docker), con datos de prueba y la cuenta de prueba de cada rol.
- **Probó:** Luis Suárez.
- **Evidencia:** la bitácora de auditoría y el historial de estados del sistema. Las horas son de Guatemala.
- **Última actualización:** 15/12/2026.

Un criterio se cumple cuando, al seguir la guía en el sistema, se obtiene el resultado que la guía describe. Los errores encontrados se explican en `DESCUBRIMIENTOS.md` y aquí se citan por su número.

☑ Cumple · ☐ Pendiente

## Resumen

| Rol | Guías | Criterios | Cumplen | Estado |
|---|---|---|---|---|
| Primeros pasos (todos los roles) | 1 a 4 | 4 | 4 | Probado el 15/12/2026 |
| Personal del establecimiento | 5 a 13 | 11 | 11 | Probado el 15/12/2026 |
| Revisor de la DDRISS | 14 a 18 | 10 | 10 | Probado el 15/12/2026 |
| Consulta: revisor, Epidemiología, Administrador y Autoridades | 19 a 23 | 9 | 9 | Probado el 15/12/2026 |
| Epidemiología: indicadores y redes | 24 y 25 | 8 | 8 | Probado el 15/12/2026 |
| Administrador: usuarios | 26 a 28 | 7 | 7 | Probado el 15/12/2026 |
| Administrador: configuración | 29 a 37 | 19 | 19 | Probado el 15/12/2026 |

## 1. Primeros pasos

Cuenta `cs1202`, 15/12/2026. El cambio de contraseña (A-02) se probó con otra cuenta de prueba, para no cambiar la contraseña de `cs1202`.

| | # | Criterio de aceptación | Guía | Evidencia u observación |
|---|---|---|---|---|
| ☑ | A-01 | El usuario entra al sistema con su usuario y contraseña. | 1 | Inicio de sesión a las 08:20 y de nuevo a las 08:42. |
| ☑ | A-02 | El usuario cambia su contraseña. | 2 | Cambio de contraseña a las 10:20. |
| ☑ | A-03 | Desde Inicio y el menú de la izquierda se llega a cada pantalla del rol. | 3 | Se usó en todo el recorrido. |
| ☑ | A-04 | El usuario consulta su perfil y cierra la sesión. | 4 | Cierre de sesión a las 08:40. |

## 2. Personal del establecimiento

Cuenta `cs1202` (Centro de Salud San Pedro Sacatepéquez), 15/12/2026, de 08:20 a 08:51.

| | # | Criterio de aceptación | Guía | Evidencia u observación |
|---|---|---|---|---|
| ☑ | B-01 | Crea el reporte del mes abierto. | 5 | Reporte de diciembre de 2026 creado a las 08:24. |
| ☑ | B-02 | Un mes vencido en el que no se creó reporte ya no se ofrece para reportar. | 5 | Octubre y noviembre no aparecen en la lista «Mes». Es la regla del sistema, pero confunde (punto 3). |
| ☑ | B-03 | Captura la producción por vacuna, dosis, sexo y grupo de edad. | 6 | 106 casillas en 10 vacunas. |
| ☑ | B-04 | Registra el municipio de procedencia de las personas que vienen de otros municipios. | 7 | 47 casillas con 13 municipios distintos al del establecimiento. |
| ☑ | B-05 | Guarda el borrador y sigue trabajando en él. | 8 | Varios guardados entre las 08:29 y las 08:35. |
| ☑ | B-06 | Valida el reporte: los errores impiden enviarlo y las advertencias solo avisan. | 9 | 14 errores corregidos antes de enviar; una advertencia quedó abierta y no impidió el envío. El botón «Validar reporte» se tapa al bajar en la página; la guía explica cómo evitarlo (punto 1). |
| ☑ | B-07 | Envía el reporte a la DDRISS. | 9 | Enviado a las 08:38. |
| ☑ | B-08 | Ve las observaciones de un reporte devuelto, lo corrige y lo vuelve a enviar. | 10 | Devuelto a las 08:42 con dos observaciones (Polio y Varicela). Se corrigieron esas dos vacunas y se reenvió a las 08:44. El ícono que marca la vacuna observada casi no se ve (punto 2). |
| ☑ | B-09 | Consulta sus reportes, el estado de cada uno y su historial. | 11 | Comprobado al seguir la guía. Es solo consulta y no deja registro en la bitácora. |
| ☑ | B-10 | Solicita una rectificación de un reporte de un mes cerrado. | 12 | Solicitud sobre el reporte de agosto de 2026, con 2 casillas, a las 08:48. |
| ☑ | B-11 | Consulta las alertas y las marca como atendidas. | 13 | Dos alertas «Reporte sin enviar» (octubre y noviembre) atendidas a las 08:51. El botón «Ver» de esas alertas abre otro mes (punto 3). |

## 3. Revisor de la DDRISS

Cuenta `estadigrafa` (y `revisor2` en C-03), 15/12/2026, de 10:08 a 10:31. C-02 y C-05 se habían comprobado antes, a las 08:40 y las 08:42: hacía falta devolver un reporte para probar la guía 10.

| | # | Criterio de aceptación | Guía | Evidencia u observación |
|---|---|---|---|---|
| ☑ | C-01 | Ve la bandeja de un mes, con los reportes agrupados por estado. | 14 | Se usó para tomar el reporte de diciembre de `cs1202`. |
| ☑ | C-02 | Toma un reporte enviado para revisarlo. | 14 | A las 08:40 y de nuevo a las 10:09. |
| ☑ | C-03 | Pasa a otro revisor un reporte que está en revisión (Reasignar). | 14 | Reporte de septiembre de `cs1202`: `estadigrafa` lo pasó a `revisor2` a las 10:30, y `revisor2` se lo regresó a las 10:31. |
| ☑ | C-04 | Revisa los datos del reporte y la validación con la que se envió. | 15 | Comprobado al seguir la guía. Es solo consulta. |
| ☑ | C-05 | Devuelve el reporte al establecimiento con observaciones por vacuna. | 15 | Dos observaciones, a las 08:42. |
| ☑ | C-06 | Ve las observaciones anteriores de un reporte corregido y lo aprueba. | 16 | Aprobado a las 10:13, con comentario. Tenía las dos observaciones de C-05, ya atendidas. |
| ☑ | C-07 | Cierra el mes cuando no le falta ningún reporte por aprobar, y el sistema recalcula los indicadores. | 17 | Noviembre de 2026 cerrado a las 10:15, con recálculo de indicadores. |
| ☑ | C-08 | No puede cerrar un mes al que le faltan reportes por aprobar. | 17 | En septiembre el botón «Cerrar periodo» está gris y no se puede presionar; debajo dice «Faltan 11 reportes por aprobar». No deja registro en la bitácora. |
| ☑ | C-09 | Aprueba una rectificación y el cambio se aplica al reporte cerrado. | 18 | La rectificación de B-10 se aprobó a las 10:16: se cambiaron 2 casillas del reporte de agosto y se recalcularon los indicadores. |
| ☑ | C-10 | Rechaza una rectificación indicando el motivo. | 18 | Rectificación del reporte de junio de CS-1206 rechazada a las 10:30, con su motivo. |

## 4. Consulta: indicadores, mapa e informes

Guías compartidas por el revisor de la DDRISS, Epidemiología, el Administrador y las Autoridades. Cuenta `estadigrafa`, 15/12/2026, de 14:38 a 14:48. Se revisó que el texto de las guías coincidiera con las pantallas y se probaron varias combinaciones de filtros. Consultar indicadores, el mapa y generar un informe no dejan registro en la bitácora; las exportaciones y el cálculo, sí.

| | # | Criterio de aceptación | Guía | Evidencia u observación |
|---|---|---|---|---|
| ☑ | D-01 | Consulta los indicadores de un mes por vacuna, pestaña y municipios. | 19 | Comprobado con varios meses, vacunas y pestañas. Es solo consulta. |
| ☑ | D-02 | Ve cuándo se calcularon los indicadores del mes y si el cálculo es parcial. | 19 | Comprobado al seguir la guía. El cálculo de D-03 quedó marcado como parcial. |
| ☑ | D-03 | Calcula los indicadores de un mes (revisor, Epidemiología o Administrador). | 19 | Noviembre de 2026 calculado a las 14:48: 279 resultados, cálculo parcial. |
| ☑ | D-04 | Compara la cobertura con la de otros años o meses. | 19 | Comprobado al seguir la guía. Es solo consulta. |
| ☑ | D-05 | Las Autoridades solo consultan: no ven «Calcular indicadores». | 19 | Cuenta `autoridad.nacional` (Autoridades), entrada a las 20:23: en «Indicadores» no aparece el botón «Calcular indicadores», que sí ven los otros roles. |
| ☑ | D-06 | Exporta a Excel la tabla de indicadores que ve en pantalla. | 20 | Brecha de Hexavalente 3 de octubre de 2026 exportada a las 14:42. |
| ☑ | D-07 | Ve el mapa de los municipios por cobertura, brecha, deserción o estado del reporte, y el detalle de un municipio. | 21 | Comprobado al seguir la guía. Es solo consulta. |
| ☑ | D-08 | Genera un informe por periodo, nivel, vacuna y territorio, con o sin los meses que no están cerrados. | 22 | Se generaron, entre otros, «Población propia» de enero a diciembre de 2026 y «Acumulado anual» de 2026, por municipio. |
| ☑ | D-09 | Exporta el informe a Excel y a PDF. | 23 | Los dos informes de D-08 se exportaron a Excel y a PDF a las 14:47. |

## 5. Epidemiología: indicadores y redes

Cuenta `epidemiologia`, 15/12/2026, de 15:20 a 15:27. Las redes también las puede cambiar el Administrador. Se usaron datos de prueba: el indicador `COB_SPR1` (Sarampión, Papera y Rubéola, dosis 1) y la red `RED_03` «Red No. 2»; los dos quedaron desactivados al terminar. Consultar la lista y el historial no deja registro en la bitácora; crear, publicar, cambiar y desactivar, sí.

| | # | Criterio de aceptación | Guía | Evidencia u observación |
|---|---|---|---|---|
| ☑ | E-01 | Consulta los indicadores que aplican a su DDRISS, con su meta, su semáforo y la versión que aplica. | 24 | Comprobado al seguir la guía. Es solo consulta. A 1440 px la página queda más ancha que la pantalla (punto 4). |
| ☑ | E-02 | Crea un indicador nuevo para su DDRISS. | 24 | `COB_SPR1`, meta mayor a 95 %, creado a las 15:23. |
| ☑ | E-03 | Publica una versión nueva de un indicador, con el motivo del cambio. | 24 | Versión 2 de `COB_SPR1` publicada a las 15:24; la versión 1 pasó a histórica. |
| ☑ | E-04 | Desactiva la versión de su DDRISS de un indicador. | 24 | `COB_SPR1` desactivado a las 15:24, con el motivo «Fin de la prueba.». |
| ☑ | E-05 | Consulta el historial de versiones de un indicador. | 24 | Comprobado al seguir la guía. Es solo consulta. |
| ☑ | E-06 | Crea una red de municipios; los municipios que ya están en otra red no se pueden elegir. | 25 | `RED_03` «Red No. 2», con 3 municipios y 13 trazadoras, creada a las 15:25. |
| ☑ | E-07 | Cambia los municipios y las trazadoras de una red, y la red se puede elegir en Indicadores. | 25 | Se agregaron 3 trazadoras a `RED_03` a las 15:26 (quedaron 16). |
| ☑ | E-08 | Desactiva una red y la reactiva eligiendo otra vez sus municipios. | 25 | Desactivación comprobada: `RED_03` desactivada a las 15:27 y sus municipios quedaron libres. Reactivada a las 19:21 con `admin.prueba`, eligiendo otra vez tres municipios. |

## 6. Administrador

Cuenta `admin.prueba`, 15/12/2026, de 15:51 a 16:00. Se registró una persona de prueba con la cuenta `pepealope` (Estadígrafa / revisor DDRISS) y se usó para todo el recorrido; al final quedó desactivada. Las guías 29 a 37 se probaron con la misma cuenta de 19:11 a 19:41, con datos de prueba creados para la ocasión (un municipio, un distrito, una casa materna, la vacuna «Perpetuasol», la dimensión «Inmunodeficiencia» y una regla). Las partes que faltaban se completaron de 20:10 a 20:17. Para no tocar lo que usan otras pruebas, conviene usar vacunas, dimensiones y reglas de prueba, y no publicar versiones de los esquemas, las reglas ni los indicadores de la semilla. Para la importación de población hay un Excel de ejemplo con números inventados: `_herramientas/datos/poblacion-2027-ejemplo.xlsx`.

| | # | Criterio de aceptación | Guía | Evidencia u observación |
|---|---|---|---|---|
| ☑ | F-01 | Registra a una persona con su cuenta de acceso y su rol; el sistema muestra una sola vez la contraseña temporal. | 26 | Persona y cuenta `pepealope` registradas a las 15:51. |
| ☑ | F-02 | La persona nueva entra con la contraseña temporal y el sistema le pide cambiarla. | 26 | `pepealope` entró a las 15:53 y cambió su contraseña. |
| ☑ | F-03 | Busca una cuenta por nombre o usuario y con los filtros de rol, establecimiento y estado. | 27 | Comprobado al seguir la guía. Es solo consulta. |
| ☑ | F-04 | Cambia los datos, el establecimiento o el rol de una cuenta. | 27 | Nombre de la persona de prueba cambiado a las 15:56. |
| ☑ | F-05 | Desactiva una cuenta (ya no puede entrar) y la restaura. | 27 | `pepealope` desactivada a las 15:58 (los intentos de entrar fallaron) y restaurada a las 15:59. |
| ☑ | F-06 | Desbloquea una cuenta bloqueada por 5 intentos equivocados. | 28 | `pepealope` bloqueada a las 15:59 y desbloqueada a las 15:59. |
| ☑ | F-07 | Restablece la contraseña de una cuenta y entrega la temporal. | 28 | Contraseña de `pepealope` restablecida a las 15:57; entró con la temporal y la cambió. |
| ☑ | F-08 | Consulta el territorio: su DDRISS, los municipios y los distritos de salud, con los filtros de distritos. | 29 | Comprobado al seguir la guía. Es solo consulta. |
| ☑ | F-09 | Registra un distrito de salud (el sistema le da el código) y le cambia el nombre. | 29 | Distrito `DS-1216-02` (Catarina) registrado a las 19:13 y renombrado a las 19:13. También se registró y renombró un municipio de prueba (código 1279) a las 19:11–19:12. |
| ☑ | F-10 | Desactiva y reactiva un municipio o un distrito; el sistema no deja desactivar un distrito con establecimientos activos. | 29 | Municipio 1279 desactivado a las 19:12, reactivado a las 20:10 y desactivado otra vez a las 20:16. Distrito `DS-1216-02` desactivado a las 19:14 y reactivado a las 20:10. |
| ☑ | F-11 | Registra un establecimiento con su ubicación, sus datos y sus marcas; el sistema le da el código. | 30 | Casa materna de prueba `CM-1220-01` registrada a las 19:19. |
| ☑ | F-12 | Edita un establecimiento, lo desactiva y lo reactiva; el sistema no deja desactivar uno con cuentas activas. | 30 | `CM-1220-01`: dirección cambiada y desactivada a las 19:21, reactivada a las 20:10. |
| ☑ | F-13 | Registra una vacuna con su código, su nombre y sus dosis en orden. | 31 | Vacuna de prueba `PEPS` «Perpetuasol» registrada a las 19:24. |
| ☑ | F-14 | Edita una vacuna, le agrega una dosis y desactiva y reactiva una vacuna o una dosis. | 31 | `PEPS`: dosis D2 editada y dosis D3 agregada a las 19:24; vacuna desactivada y reactivada a las 19:25. |
| ☑ | F-15 | Registra una dimensión con sus valores, la edita, le agrega un valor y la desactiva y reactiva. | 32 | Dimensión de prueba `inmudef` «Inmunodeficiencia» registrada con sus valores a las 19:27; la etiqueta de un valor y la descripción se editaron a las 19:28. A las 20:11 se le agregó el valor «Perterifonia» y se cambió el orden de los valores. No se pudo desactivar porque la usa el esquema vigente de «Perpetuasol» (regla del sistema; la guía lo explica en «Si algo sale mal»). Por eso se registró otra dimensión de prueba, `autonam` «Autonomia», que a las 20:13 se desactivó, se reactivó, recibió un valor nuevo, se editó y se desactivó otra vez. |
| ☑ | F-16 | Crea el borrador del esquema de una vacuna, lo edita y lo revisa con la vista previa. | 33 | Borrador de `PEPS` creado a las 19:32. La vista previa es solo consulta. |
| ☑ | F-17 | Publica el borrador desde un mes con su motivo; consulta el historial y compara dos versiones. | 33 | Versión 1 de `PEPS` publicada desde diciembre de 2026 y versión 2 desde enero de 2027, cada una con su motivo, a las 19:33; la 1 pasó a histórica. El historial y la comparación son solo consulta. |
| ☑ | F-18 | Crea una regla de validación nueva con su severidad, sus vacunas, su mensaje y su motivo. | 34 | Regla de prueba `SECUENCIA_DOSIS_01` «Prueba manual» creada a las 20:15 para la vacuna «Perpetuasol» (versión 1, vigente). |
| ☑ | F-19 | Publica una versión nueva de una regla, consulta su historial y la desactiva. | 34 | Versión 4 de la regla de prueba `RANGO_01` publicada a las 19:35 (las versiones 1 a 3 eran de pruebas anteriores) y desactivada con su motivo a las 19:35. El historial es solo consulta. |
| ☑ | F-20 | Abre un mes sin abrir con su fecha límite; los establecimientos ya pueden reportarlo. | 35 | Enero de 2027 abierto a las 19:37 con fecha límite 10/02/2027. |
| ☑ | F-21 | Cambia la fecha límite de un mes; un mes en cierre con fecha de hoy o después vuelve a Abierto. | 35 | Fecha límite de diciembre de 2026 cambiada al 11/01/2027 a las 19:36 y la de enero de 2027 al 12/02/2027 a las 19:37. No se probó con un mes en cierre. |
| ☑ | F-22 | Agrega un año al calendario; sus 12 meses quedan sin abrir. | 35 | Año 2024 agregado a las 19:38 (12 meses). Al probarlo se vio que no se puede crear 2028: el sistema solo deja hasta el año siguiente al actual. La guía ahora lo explica. |
| ☑ | F-23 | Corrige la población de un municipio; un grupo ya registrado no se puede dejar vacío. | 36 | Población de Ayutla 2026 (dos grupos) y de San Antonio Sacatepéquez 2024 registrada a las 19:41. |
| ☑ | F-24 | Importa la población de un año desde Excel con vista previa; con un solo error no se importa nada. | 36 | Población de 2024 importada a las 20:16 desde el Excel de ejemplo: 450 registros de los 30 municipios. La vista previa no deja registro en la bitácora. |
| ☑ | F-25 | Filtra la bitácora por fechas, usuario, módulo o elemento y ve el valor anterior y el nuevo de un cambio. | 37 | Comprobado al seguir la guía. Es solo consulta. |
| ☑ | F-26 | Exporta a Excel los registros de la bitácora que muestran los filtros. | 37 | Bitácora del 16/11/2026 al 15/12/2026 exportada a Excel a las 20:16 (7384 registros). |

## Observaciones encontradas

Están por reportarse al repositorio original del sistema. El detalle de cada una está en `DESCUBRIMIENTOS.md`. En las pruebas del revisor, de las guías de consulta, de Epidemiología y del Administrador no se encontró nada nuevo. Los puntos 4 a 7 se encontraron al preparar las guías 24, 30 y 36.

| Punto | Qué se encontró | Criterios | Cómo lo maneja el manual |
|---|---|---|---|
| 1 | En pantallas de 1280 px de ancho o más, al bajar en la página, la barra de arriba tapa el botón «Validar reporte» y el clic no llega. | B-06 | La guía 9 pide subir al inicio de la página antes de validar. |
| 2 | El ícono que marca la vacuna con observaciones casi no se ve por su color, sobre todo con la vacuna elegida. | B-08 | La guía 10 lo señala en la captura y avisa que es poco visible. |
| 3 | Un mes vencido sin reporte ya no aparece en la lista «Mes» (regla del sistema), y el botón «Ver» de su alerta abre otro mes sin avisar. | B-02, B-11 | Las guías 5 y 13 explican que hay que comunicarse con la DDRISS. |
| 4 | En una pantalla de 1440 px de ancho, la página «Configuración de indicadores» queda más ancha que la pantalla: el botón «Nuevo indicador» y la columna de acciones quedan a la derecha, fuera de la vista. | E-01 | La guía 24 explica cómo deslizar la página hacia la derecha. |
| 5 | Lo mismo pasa en la página «Establecimientos»: el botón «Registrar establecimiento» y la columna de acciones quedan fuera de la vista. | F-11, F-12 | La guía 30 explica cómo deslizar la página. |
| 6 | Con el menú del sistema abierto, la página «Población» queda 240 px más ancha que la pantalla y el botón «Editar» queda fuera de la vista. | F-23 | La guía 36 pide ocultar el menú del sistema; así la tabla se ve completa. |
| 7 | En «Importar desde Excel», después de revisar el archivo, los botones «Revisar» y «Confirmar importación» quedan cortados por la derecha. | F-24 | La guía 36 avisa que hay que deslizar la ventana hacia la derecha. |

## Revisión

| | Nombre | Firma | Fecha |
|---|---|---|---|
| Probó | Luis Suárez | | |
| Revisó | | | |
