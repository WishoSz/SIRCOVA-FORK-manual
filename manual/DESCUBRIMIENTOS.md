# Descubrimientos al hacer el manual

Errores y detalles del sistema que se encontraron al escribir y probar el manual de usuario, en el Docker local del fork y con datos de prueba. **No se corrigen en el fork:** se reportan al repositorio original. Cuando el error afecta a quien usa el sistema, el manual explica cómo evitarlo, y eso se indica en cada caso.

Las rutas de código son relativas a la raíz del repositorio.

---

## 1. El botón «Validar reporte» queda escondido debajo de la barra de arriba

**Dónde:** Registro de producción, con un reporte que se puede editar (Borrador), en pantallas de 1280 px de ancho o más.
**Lo encontró:** el equipo del manual, al tomar las capturas de la guía 9 (2026-12-15). Luis lo comprobó al seguir la guía.
**Gravedad:** alta. Sin validar no se puede enviar el reporte, y la persona no ve por qué el botón no responde.

### Cómo reproducirlo

1. Entrar como personal del establecimiento, en una ventana de 1280 px de ancho o más (una computadora de escritorio o una laptop normal).
2. Abrir Registro de producción con un reporte en Borrador.
3. Bajar en la página con la rueda del mouse, por ejemplo hasta la tarjeta B o C de una vacuna.
4. El panel «Validación automática» de la derecha baja junto con la página, pero su parte de arriba queda debajo de la barra de la fecha y la campana.
5. Hacer clic en «Validar reporte». No pasa nada.

### Por qué pasa

Hay dos elementos «pegajosos» (`position: sticky`) que compiten por el mismo espacio:

| Elemento | Código | Dónde se pega | Alto |
|---|---|---|---|
| Barra de arriba (fecha y campana) | `frontend/src/componentes/layout/Encabezado.jsx:43`: `sticky top-0 z-10 h-16 … bg-card/80 backdrop-blur-md` | 0 px del borde de la ventana | 64 px |
| Panel de validación | `frontend/src/paginas/registro/CapturaReporte.jsx:956`: `className="xl:sticky xl:top-4"` | 16 px del borde de la ventana | todo el panel |

Al bajar en la página, el panel se queda fijo a 16 px del borde. La tarjeta tiene 16 px de relleno arriba (`--card-spacing: --spacing(4)` en `frontend/src/components/ui/card.jsx`), y el botón (`size="sm"`, `h-7`, 28 px) va en el encabezado de la tarjeta. Por eso el botón ocupa de los **32 a los 60 px** desde el borde de la ventana, y la barra cubre de los **0 a los 64 px**. El botón queda tapado por completo.

La barra se dibuja encima (`z-10`) y es semitransparente (`bg-card/80` con desenfoque). Por eso la persona alcanza a ver el botón borroso a través de la barra, pero el clic lo recibe la barra y no el botón. También quedan tapados el título «Validación automática» y la hora de la última validación («Validada a las…»).

En pantallas de menos de 1280 px no pasa: ahí el panel va debajo del formulario y no se pega (`xl:grid` en `CapturaReporte.jsx:866`).

### El mismo patrón en la pantalla del revisor

`frontend/src/paginas/revision/PaginaRevisarReporte.jsx:434` usa `xl:sticky xl:top-4` en la columna del panel de validación y de las observaciones anteriores. Ahí el panel es de solo lectura y no tiene botón. Aun así, al bajar se tapa su título («Validación automática» y «Los resultados con que el establecimiento envió el reporte»).

### Arreglo sugerido

- Rápido: cambiar `xl:top-4` por `xl:top-20` en los dos archivos (64 px de la barra + 16 px de separación).
- Mejor: guardar el alto de la barra en una variable CSS, por ejemplo `--alto-encabezado: 4rem`. Usarla en la barra (`h-(--alto-encabezado)`) y en los dos paneles (`xl:top-[calc(var(--alto-encabezado)+1rem)]`). Así, si la barra cambia de alto, los paneles se ajustan solos.
- Al probar el arreglo, revisar también un reporte con muchos errores. Si el panel queda más alto que la pantalla, su parte de abajo no se ve hasta llegar al final del formulario; en ese caso conviene limitarle el alto y darle su propia barra de desplazamiento.

### Prueba después de arreglarlo

En una ventana de 1440 × 900, abrir un borrador, bajar hasta el final de la primera vacuna y presionar «Validar reporte»: el botón debe verse completo y responder. Repetir en la pantalla del revisor y comprobar que se lee el título del panel.

### Cómo lo maneja el manual

La guía 9 (`guias/enviar-reporte.html`) empieza con el paso «Suba al inicio de la página» y un aviso que explica el problema. En «Si algo sale mal» incluye el caso «Presiona Validar reporte o Validar de nuevo y no pasa nada». Cuando el sistema se arregle, hay que quitar ese paso y ese aviso.

La guía 15 (`guias/revisar-reporte.html`), en el paso 2, tiene el aviso «El título del panel queda tapado al bajar». También hay que quitarlo cuando se arregle.

---

## 2. El ícono de «tiene observaciones» en el botón de la vacuna casi no se ve

**Dónde:** Registro de producción, en un reporte que la DDRISS devolvió con observaciones (Corrección solicitada, y después de presionar «Corregir reporte»). Al lado del nombre de la vacuna observada aparece un ícono de mensaje con signo de exclamación.
**Lo encontró:** Luis, al seguir la guía 10 (2026-12-15).
**Gravedad:** media. El ícono es el único aviso, en la fila de vacunas, de cuál tiene la corrección. Si no se ve, la persona tiene que abrir las vacunas una por una para encontrarla.

### Qué pasa

El ícono está bien elegido, pero su color no resalta:

- **Código:** `frontend/src/paginas/registro/CapturaReporte.jsx:886`, `<MessageSquareWarning aria-hidden="true" className="text-advertencia-foreground" />`. El color es `--advertencia-foreground: #7a4a06`, un café oscuro (`frontend/src/index.css:102`).
- **Con la vacuna sin elegir** (botón blanco): el café tiene buen contraste con el blanco (7.5:1), pero se parece mucho al color del texto (#1f3247). Se lee como parte del nombre y no como un aviso.
- **Con la vacuna elegida** (botón azul oscuro, `--primary: #2c4660`): el contraste es **1.3:1**, casi invisible. Las pautas de accesibilidad (WCAG 1.4.11) piden al menos 3:1 para íconos que dan información. Justo cuando la persona está en esa vacuna, el ícono desaparece.

Se ve en las capturas del manual: `capturas/registro/21-reporte-devuelto.png` (Hexavalente sin elegir) y `capturas/registro/23-corrigiendo.png` (Hexavalente elegida).

En la misma fila, el ícono de «cantidades no válidas» ya resuelve esto: lleva un círculo blanco detrás (`rounded-full bg-card text-destructive`, `CapturaReporte.jsx:895`) y se ve sobre los dos fondos.

**En la pantalla del revisor pasa lo mismo, y peor.** En «Revisar reporte», cuando el revisor escribe una observación sobre una vacuna, aparece el mismo ícono en el botón de esa vacuna (`frontend/src/paginas/revision/PaginaRevisarReporte.jsx:412`). Ahí usa `text-estado-correccion-foreground` (#6b3311). Como el revisor escribe la observación con la vacuna elegida, el ícono aparece sobre el botón azul oscuro, con un contraste de **1.02:1**: no se ve. Solo aparece cuando el revisor pasa a otra vacuna.

### Arreglo sugerido

Usar los colores de la etiqueta «Corrección solicitada», que la persona ya asocia con la devolución: el ícono en `--estado-correccion-foreground` (#6b3311) dentro de un círculo `--estado-correccion` (#f6d4bb). Por ejemplo:

```jsx
<MessageSquareWarning
  aria-hidden="true"
  className="rounded-full bg-estado-correccion p-0.5 text-estado-correccion-foreground ring-2 ring-card"
/>
```

Contrastes calculados: ícono contra el círculo 7.2:1, y círculo contra el botón azul elegido 7.0:1. Sobre el botón blanco, el círculo de color hace que el ícono destaque del texto. Conviene verlo en pantalla antes de decidir el tamaño (`size-4` o `size-5`).

### Cómo lo maneja el manual

La guía 10 (`guias/corregir-reporte-devuelto.html`) señala el ícono con un número en la captura 21 (marca 4). En el paso 2 avisa que es pequeño y café oscuro, y que casi no se ve con la vacuna elegida (frase agregada el 2026-12-15). Cuando el sistema se arregle, hay que quitar esa frase y, si cambia el color, volver a tomar las capturas 21 y 23.

La guía 15 (`guias/revisar-reporte.html`) lo señala en la captura 65 (marca 2, con la vacuna elegida) y en el paso 3 dice que el ícono es pequeño, café oscuro y casi no se ve en la vacuna elegida. Al arreglarlo, quitar esa frase y volver a tomar la captura 65 (`_herramientas/guiones/14-18-revisor.mjs`, fase «devolver»).

---

## 3. Octubre y noviembre no aparecen en la lista «Mes» de Registro de producción

**Dónde:** Registro de producción, lista «Mes», con el usuario de prueba `cs1202`.
**Lo encontró:** Luis, al seguir las guías del personal del establecimiento (2026-12-15).
**Gravedad:** el comportamiento es intencional, pero confunde. Además, el botón «Ver» de las alertas lleva al mes equivocado (ver abajo).

### Por qué pasa

No tiene que ver con que el reporte de diciembre esté enviado. Estos son los datos del Docker local, consultados el 2026-12-15 (solo lectura):

| Mes de 2026 | Estado del mes | Fecha límite | Reporte de `cs1202` |
|---|---|---|---|
| septiembre | En cierre | 10/10/2026 | En revisión |
| octubre | En cierre | 10/11/2026 | **no tiene** |
| noviembre | En cierre | 10/12/2026 | **no tiene** |
| diciembre | Abierto | 10/01/2027 | Enviado |

La lista «Mes» se arma en `frontend/src/paginas/registro/mesesAbiertos.js` (`cargarMesesAbiertos`). Incluye:

- los meses **Abiertos**;
- los meses **En cierre** solo si el establecimiento tiene ahí un reporte en **Borrador** o **Corrección solicitada** (`EDITABLES_EN_CIERRE`).

Octubre y noviembre pasaron su fecha límite, quedaron En cierre y `cs1202` nunca creó su reporte. Por eso no aparecen. Septiembre tampoco aparece, porque su reporte ya está En revisión y se consulta en Mis reportes. Para `cs1202`, la lista solo tiene diciembre.

Es la regla del SPEC 39 (`specs/revision/39-hu-31-cerrar-periodo.md`, líneas 18, 26 y 32): en un mes En cierre «solo no se crean reportes nuevos». Si se intenta por la API, `POST /reportes` responde 409 `PERIODO_NO_ABIERTO`. **No es un error de programación.**

### Lo que sí es un problema: las alertas llevan al mes equivocado

`cs1202` tenía alertas críticas «Reporte sin enviar» de octubre (id 101) y de noviembre (id 1502); Luis las marcó como atendidas en su prueba. La DDRISS recibe su propia copia de cada una (ids 100 y 1501, para el rol revisor). En Alertas, el botón «Ver» de esas alertas lleva a `/registro?periodo=<id del mes>` (`frontend/src/paginas/alertas/PaginaAlertas.jsx:71`). Como ese mes no está en la lista, `frontend/src/paginas/registro/PaginaRegistro.jsx:107` cae en `mesPendiente(...)` sin avisar y abre **diciembre**.

La persona presiona «Ver» en una alerta de octubre, llega a diciembre y no entiende por qué. Desde el establecimiento no hay forma de resolver la alerta: sigue activa hasta que la DDRISS cierre el mes, o hasta que alguien la marque como atendida.

### Arreglo sugerido

- En Registro de producción, si `?periodo=` pide un mes que no está en la lista, no cambiar de mes en silencio. Mostrar un aviso, por ejemplo: «La fecha límite de octubre de 2026 venció el 10/11/2026 y ya no se puede crear su reporte. Comuníquese con la DDRISS.»
- En la alerta «Reporte sin enviar» de un mes sin reporte y ya En cierre, decir en el mensaje que hay que comunicarse con la DDRISS, en lugar de ofrecer «Ver».
- Decidir con la DDRISS qué pasa cuando un establecimiento no envió a tiempo: ¿la DDRISS puede autorizar un reporte atrasado? Hoy el sistema no ofrece ningún camino.

### Cómo lo maneja el manual

Se ajustaron dos guías el 2026-12-15:

- **Guía 5** (`guias/crear-reporte.html`): el problema «El mes que busca no está en la lista Mes» ahora dice que, si la fecha límite pasó sin crear el reporte, el mes ya no aparece y hay que comunicarse con la DDRISS.
- **Guía 13** (`guias/alertas.html`): nuevo problema «Presiona Ver en una alerta Reporte sin enviar y el sistema abre otro mes», con la misma indicación. Reemplaza al anterior «La alerta es de un mes que ya no puede crear ni enviar», que describía lo mismo con palabras menos reconocibles.

---

## 31. Arreglar el cálculo de indicadores para los datos históricos

**Dónde:** Indicadores, al calcular los indicadores de los datos históricos, en el ambiente de preproducción.
**Lo encontró:** Christian Ramírez (reportado a Luis el 2026-12-16).
**Gravedad:** alta. Sin este cálculo no se pueden consultar ni comparar los indicadores del año histórico.
**Estado:** por verificar. Todavía no se ha calculado nada en preproducción; esto es lo que reportó Christian, contado de memoria.

### Qué pasa

- En preproducción, los datos históricos de 2025 quedaron registrados en el año **2010**.
- Al querer calcular los indicadores de esos datos, el sistema solo deja calcular **hasta junio**.
- Para los demás meses, avisa que los meses anteriores **no están cerrados**.

### Posible relación con lo que ya se vio en el Docker local (por confirmar)

- En los datos de prueba del Docker local hay un **junio de 2010 cerrado**, que se preparó por SQL para la prueba manual del SPEC 39. La API no crea años antes de 2020. Ese mismo mes es el que hace aparecer 2010 en los filtros de año (hallazgos 18 y 21).
- El cálculo de indicadores marca la corrida como parcial cuando algún mes de enero al mes de corte no está cerrado (HU-36).
- Si los datos de 2025 se cargaron en 2010, sus meses pueden haber quedado sin el estado «Cerrado», o mezclados con ese junio de prueba. Eso explicaría el aviso.

### Qué falta

- Confirmar con Christian en qué año deben quedar los datos históricos: en 2025, o en 2010 a propósito.
- Revisar el estado de los 12 meses de ese año en preproducción, solo consultando y sin tocar la base compartida.
- Decidir el arreglo: mover los datos a 2025 con sus meses cerrados (el script `backend/db/11_comparacion_2025_mysql.js` ya prepara un 2025 ficticio en local) o permitir el cálculo de un año histórico completo.

---

## Otros hallazgos más pequeños

| # | Hallazgo | Dónde |
|---|---|---|
| 4 | El resultado de la validación se pierde al recargar la página o volver a abrir el reporte; hay que validar otra vez. | Registro de producción |
| 5 | La hora tiene dos formatos en la misma pantalla: «Validada a las 11:58 p. m.» y «Guardado a las 23:58». | Registro de producción |
| 6 | Plurales con 1: «1 combinaciones sin registrar», «1 resultados corregidos». | Validación |
| 7 | En la solicitud de rectificación, «Cambie al menos una cantidad.» sigue visible después de cambiar una casilla, hasta volver a presionar «Enviar solicitud». | Rectificaciones › Nueva solicitud |
| 8 | El estado «Autorizada» de una rectificación nunca se ve: al aprobarla pasa directo a «Aplicada». | Rectificaciones |
| 9 | Las tarjetas de Inicio «Cobertura de mi municipio» y «Tendencia mensual» siempre dicen «Sin datos todavía». | Inicio del establecimiento |
| 10 | El filtro de año de Mis reportes ofrece 2010 y 2027. | Mis reportes |
| 11 | Los botones de cerrar de los diálogos tienen el texto oculto «Close», en inglés (lo leen los lectores de pantalla). | Todos los diálogos |
| 12 | El rol se llama «Estadígrafa / revisor DDRISS» en el sistema y «Revisor de la DDRISS» en el manual. Hay que decidir un solo nombre. | Menú de la cuenta, manual |
| 13 | Datos de prueba: una sección se llama «Prueba covid» y hay un hombre con el cargo «Enfermera auxiliar». | Datos de prueba |
| 14 | Datos de prueba: el reporte 228 (CS-1211, agosto de 2026) está en estado «Rectificación» desde el 11/09/2026. En el sistema ese estado solo existe dentro de la transacción que aplica una rectificación (pasa de Cerrado a Rectificación y vuelve a Cerrado), así que el reporte quedó a medias. Sale en la bandeja, dentro del grupo «Cerrado», con la etiqueta «Rectificación». | Datos de prueba, bandeja de revisión |
| 15 | Concordancia: el diálogo de aprobar una rectificación dice «Se cambiarán 1 celda…» cuando es una sola (`frontend/src/paginas/rectificaciones/DialogoAprobarRectificacion.jsx:53`). | Rectificaciones |
| 16 | Los revisores de prueba y las cuentas del equipo (`luis.revisor`, `prueba.*`, `vitest-*`) son revisores activos de la DDRISS San Marcos en los datos de prueba: salen en la lista «Otro revisor» al asignar un reporte, y `luis.revisor` es revisor de reportes de septiembre de 2026. Conviene quitarlos de los datos que se usen en la capacitación. | Datos de prueba, bandeja de revisión |
| 17 | En el diálogo de rechazar una rectificación, «Escriba el motivo del rechazo.» sigue visible después de escribir el motivo, hasta volver a presionar «Rechazar» (`frontend/src/paginas/rectificaciones/DialogoRechazarRectificacion.jsx:32`). Es el mismo caso del 7. | Rectificaciones › Rechazar |
| 18 | El filtro «Año» de la bandeja de revisión ofrece 2010, porque en los datos de prueba hay un mes de 2010 cerrado (junio de 2010, de la prueba manual del SPEC 39). Parecido al 10. | Datos de prueba, bandeja de revisión |
| 19 | Sugerencia: en «Observaciones anteriores», «Atendida el …» se marca cuando el establecimiento vuelve a enviar el reporte, aunque no haya cambiado la cantidad (`backend/src/modulos/revision/transiciones.service.js:229`). El revisor puede creer que ya se corrigió. Un texto como «Reenviado el …» sería más claro. El manual lo aclara en la guía 16. | Revisión y cierre › Revisar reporte |
| 20 | Informes trata de «tú» y el resto del sistema de «usted»: «Elige el informe y los filtros y pulsa «Generar».» (`frontend/src/paginas/informes/PaginaInformes.jsx:305`) y «… Marca «Incluir aprobados sin cerrar» para verlos como preliminares.» (`frontend/src/paginas/informes/informes.js:218` y `backend/src/modulos/informes/textosInforme.js:43`; este último sale también en el Excel y el PDF). El manual copia el texto tal como sale en la guía 22. | Informes |
| 21 | Las listas de año «Desde» y «Hasta» de Informes ofrecen 2010, por el mismo mes de prueba de 2010 del 18. | Datos de prueba, Informes |
| 22 | Sugerencia: en Informes, si «Desde» queda después de «Hasta», «Generar» no avisa: el sistema usa solo el mes de «Hasta» y el formulario vuelve con «Desde» igual a «Hasta» (`frontend/src/paginas/informes/informes.js:80`). Un aviso sería más claro. La guía 22 lo explica en «Si algo sale mal». | Informes |
| 23 | Con una ventana de 1440 px, la página Configuración de indicadores mide 1514 px: los 74 px de la derecha (el botón «Nuevo indicador», la columna «Acciones» con los tres puntos, la fecha y la campana) quedan fuera y hay que deslizar la pantalla hacia los lados. La tabla ya está dentro de un contenedor con desplazamiento propio (`overflow-x-auto`), pero la columna principal crece en vez de encogerse. Sugerencia: `min-w-0` en la columna de contenido (`<main>`). La guía 24 explica cómo deslizar la pantalla. | Administración › Configuración de indicadores |
| 24 | La lista de indicadores y su historial muestran los códigos de población y de edad («Población MENOR_1 · Edad MENOR_1», «NACIDOS_VIVOS», «BCG · UNICA»), mientras que el panel de edición muestra sus nombres («Menores de 1 año», «< 1 año») (`frontend/src/paginas/configuracion/presentacionIndicador.jsx`, `poblacionYEdad`). La guía 24 explica los dos códigos más comunes. | Administración › Configuración de indicadores |
| 25 | Datos de prueba: el indicador inactivo «Prueba manual HU-35» (`COB_ZVM_HU352`) sale siempre en la lista de Configuración de indicadores, y la red inactiva «Prueba manual SPEC 59 editada» (`RED_02`) sale en Redes al marcar «Mostrar inactivas». Conviene quitarlos de los datos que se usen en la capacitación. Las capturas no los muestran. | Datos de prueba, Configuración de indicadores, Redes |
| 26 | En el historial de un indicador, el botón de cerrar (X) queda encima del final de un título largo («… 3.ª dosis»). | Administración › Configuración de indicadores › Historial |
| 27 | Un empleado registrado sin marcar «Crear cuenta de acceso» no aparece en ninguna pantalla: la lista de Usuarios solo muestra cuentas (`GET /usuarios` une `usuario` con `empleado`) y no hay `GET /empleados`. Después no se le puede crear la cuenta: «Crear cuenta» solo existe en el mismo formulario cuando falló la cuenta, y registrarlo otra vez responde «Ya hay un empleado registrado con ese CUI.». Arreglo sugerido: listar también el personal sin cuenta (o filtrarlo) con una acción «Crear cuenta», o quitar la casilla y crear siempre la cuenta. | Administración › Usuarios › Registrar personal. La guía 26 pide marcar siempre la casilla si la persona usará el sistema, y su «Si algo sale mal» explica el CUI repetido. |
| 28 | Con una ventana de 1440 px, la página Establecimientos mide 1556 px (con el filtro «Activos»): el botón «Registrar establecimiento», la columna «Acciones» con los tres puntos, la fecha y la campana quedan fuera y hay que deslizar la pantalla hacia los lados. Es el mismo caso del 23 (la columna de contenido crece en vez de encogerse). Sugerencia: `min-w-0` en `<main>`, que arregla las dos páginas. La guía 30 explica cómo deslizar la pantalla; sus capturas se tomaron con el ancho que mide la página. | Administración › Establecimientos |
| 29 | Con el menú de la izquierda a la vista, la página Población mide 240 px más que la ventana (1680 px con una de 1440, y así con cualquier ancho): la tabla queda cortada a la derecha y, para llegar a «Editar», hay que deslizar la tabla y además la página; al deslizar la página, el menú (fijo) tapa la columna «Municipio». Con el menú oculto la página mide lo mismo que la ventana y todo funciona. Es el mismo caso del 23 y el 28 (sugerencia: `min-w-0` en `<main>`). La guía 36 pide ocultar el menú. | Administración › Población |
| 30 | En «Importar desde Excel» de Población, después de «Revisar» la tabla de la vista previa hace que el contenido de la ventana mida 1203 px en una ventana de 1152: los botones «Revisar» y «Confirmar importación» quedan cortados por la derecha y hay que deslizar la ventana hacia el lado (`frontend/src/paginas/configuracion/DialogoImportarPoblacion.jsx`, `DialogContent` con `overflow-y-auto`). Sugerencia: que solo la tabla se deslice (`min-w-0` en su contenedor). La guía 36 lo avisa en una nota. | Administración › Población › Importar desde Excel |
