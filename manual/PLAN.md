# Plan del manual de usuario web de SIRCOVA

> Documento de trabajo del equipo y de los agentes de IA que ayuden a construir el manual.
> Antes de trabajar en el manual se lee este archivo completo. Si una decisión cambia, se actualiza aquí con su fecha.

Última actualización: 2026-12-14

---

## 1. Qué es y por qué existe

**SIRCOVA** es el sistema web de la DDRISS San Marcos (MSPAS, Guatemala) para registrar, revisar y analizar la producción mensual de vacunación de los establecimientos del departamento. Solo maneja cantidades de dosis, nunca datos de pacientes.

Este **manual web** es un **aporte adicional** del equipo para la DDRISS y para quienes usan el sistema:

- **No es el manual que exige la universidad.** Ese es un documento de Word (HU-60) que hace otra integrante, y va en el informe final. Este manual web no forma parte del informe.
- **Es un sitio estático.** Se abre con doble clic en `index.html`, sin servidor y sin internet, y también se puede publicar en cualquier hosting.
- **Está organizado por rol.** Cada persona entra a la página de su rol y ve sus guías en el orden en que trabaja.
- **Se basa en el manual de BeCoop** (Cooperativa La Villa R.L.). De ese proyecto se reutilizan el motor del sitio, las herramientas de producción y el método de trabajo. **No** se reutilizan su contenido, su marca, su "Cerebro" ni su chat con IA.

### Qué se toma del manual de BeCoop

| Componente de BeCoop | ¿Se usa? |
|---|---|
| 1. Sitio estático: páginas, motor JS/CSS, capturas | **Sí**, adaptado a SIRCOVA |
| 2. Herramientas de producción: esqueleto, capturas automáticas, diagramas, marcas | **Sí**, adaptadas a Windows y a SIRCOVA |
| 3. Cerebro: las guías en Markdown para una IA | **No, por ahora** |
| 4. Chat con la API de Claude | **No, por ahora** |
| 5. Memoria del proyecto: plan, avance, decisiones | **Sí** (este archivo, `AVANCE.md` y `LEEME.md`) |

El diseño deja listo el terreno para agregar el 3 y el 4 después: las guías siguen la estructura fija que necesita el generador del Cerebro.

---

## 2. Decisiones tomadas

| Fecha | Tema | Decisión |
|---|---|---|
| 2026-12-14 | Dónde se trabaja | En un **fork** del repo original: `WishoSz/SIRCOVA-FORK-manual` (original: `chrisram21/SIRCOVA`). Todo el manual vive en la carpeta `manual/`. |
| 2026-12-14 | Publicación | **Vercel**, publicando solo la carpeta `manual/`, **sin vínculo con el sistema** por ahora. El acceso se da con un **QR** durante la capacitación. |
| 2026-12-14 | Reintegración | Después de la defensa, `manual/` se integra al repo original y el sistema agrega un acceso al manual (ver sección 11). |
| 2026-12-14 | Capturas | **Automáticas**, con guiones, a partir del sistema corriendo en el fork. Si el sistema cambia, se vuelven a tomar con un comando. |
| 2026-12-14 | Tamaño de las capturas | **Escritorio** (1440 px de ancho, como los mockups): el personal usa SIRCOVA en computadora. El manual se adapta solo al celular. |
| 2026-12-14 | Datos en las capturas | Preferir los **datos de prueba ficticios**. Los de `15_produccion_historica_mysql.sql` son reales pero **públicos** y agregados: se pueden mostrar si hacen falta. Los nombres de usuarios de prueba son ficticios. |
| 2026-12-14 | Tratamiento | **"Usted"**, igual que los mensajes del sistema. |
| 2026-12-14 | Nivel de lectura | Para personas que **nunca han usado un sistema así**, incluidas personas mayores. Se explica lo básico: quien ya lo sabe lo salta. |
| 2026-12-14 | Marca | **Solo la marca de SIRCOVA** (el cuadro azul marino con la cruz blanca y su paleta). Sin logos del MSPAS ni de la DDRISS. |
| 2026-12-14 | Aprobación | Luis aprueba **cada rol completo**, siguiendo sus guías paso a paso en el sistema (prueba de aceptación). Antes, la **guía piloto** se aprueba sola. |
| 2026-12-14 | Orden | Primeros pasos (inicio de sesión) → **Personal del establecimiento** → Revisor → Epidemiología → Autoridades → Administrador. |
| 2026-12-14 | Contraseñas de prueba | En **variables de entorno** de la terminal, nunca escritas en un archivo del repo. |

---

## 3. Calendario

La capacitación es el **17 y 18 de diciembre de 2026**. La meta es tener los 5 roles. El orden garantiza que, si no alcanza el tiempo, lo más importante para la capacitación esté listo primero.

| Día | Meta |
|---|---|
| **14 (noche)** | Fork listo. Plan escrito. Levantar el sistema con Docker y cargar los datos de prueba. |
| **15 (mañana)** | Base del sitio con la marca de SIRCOVA, índice con los 5 roles, herramientas adaptadas. **Guía piloto: Iniciar sesión** → revisión de Luis. |
| **15 (tarde/noche)** | Primeros pasos completos. **Personal del establecimiento** completo → aprobación del rol. |
| **16 (mañana)** | **Revisor** completo. Guías compartidas de consulta (Indicadores, Mapa, Informes, Alertas), que cubren casi todo **Epidemiología** y **Autoridades**. |
| **16 (tarde)** | Lo propio de Epidemiología y **Administrador**. Página de créditos. |
| **16 (noche)** | Publicar en Vercel, revisar en celular, generar el QR. |
| **17 – 18** | Capacitación. Se anotan las dudas del personal para mejorar el manual. |

**Plan de respaldo:** una guía que no se alcance aparece en el manual con la marca "en preparación". Así la página de cada rol existe desde el inicio aunque falte contenido.

**Para ganar tiempo:** las guías de un mismo rol se pueden repartir entre varios agentes en paralelo, cada uno con su guía, sus capturas y su informe (como las "corridas" de BeCoop). Solo un agente toca el índice y la bitácora.

---

## 4. Estructura del manual

```
manual/
├── index.html              ← portada: elegir rol, primeros pasos
├── roles/<rol>.html        ← página de cada rol (la arma el motor desde el índice)
├── guias/<id>.html         ← una guía por tarea: aquí va el contenido
├── glosario.html, modulos.html, preguntas.html, creditos.html
├── assets/
│   ├── js/indice.js        ← FUENTE ÚNICA: roles, guías, módulos, glosario
│   ├── js/manual.js        ← motor: cabecera, menú, buscador, ficha de cada guía
│   ├── css/manual.css      ← estilos con la paleta de SIRCOVA
│   ├── fonts/              ← IBM Plex Sans en el propio manual (funciona sin internet)
│   └── img/                ← marca de SIRCOVA y favicon
├── capturas/<modulo>/      ← imágenes de pantalla, en minúsculas
├── diagramas/<id>.html     ← original del diagrama de cada guía (no se publica)
├── _herramientas/          ← esqueleto, capturas, diagramas, marcas (no se publica)
├── PLAN.md, AVANCE.md, LEEME.md   ← memoria del proyecto (no se publica)
└── .vercelignore           ← excluye lo que no se publica
```

Diferencias con BeCoop:

- Las guías van en `guias/` en lugar de `tareas/`, y las páginas de rol en `roles/`.
- Se agrega `creditos.html`, con la atribución de los límites del mapa (sección 12).
- El índice guarda también **la ruta del sistema** de cada guía (por ejemplo, `/registro`), para conectar el sistema con el manual en la fase 2.

### Estructura fija de cada guía

1. **El proceso de un vistazo**: un diagrama.
2. **Antes de empezar**: qué se necesita tener listo.
3. **Paso a paso**: pasos numerados, con capturas y marcas numeradas.
4. **Si algo sale mal**: el mensaje del sistema, tal como aparece, y qué hacer.

El título, la ficha (dónde está en el sistema y quién lo hace), el aviso de "dos personas" y el pie los agrega el motor.

---

## 5. Roles y guías

### Roles

| Rol en el manual | Rol en el sistema | Usuario de prueba |
|---|---|---|
| Personal del establecimiento | `ESTABLECIMIENTO` | `cs1201` |
| Estadígrafa / revisor de la DDRISS | `REVISOR` | `estadigrafa` |
| Epidemiología | `EPIDEMIOLOGIA` | `epidemiologia` |
| Administrador | `ADMINISTRADOR` | `admin.prueba` |
| Autoridades (solo consulta) | `AUTORIDAD` | `autoridad.sm` (DDRISS) y `autoridad.nacional` (todo el país) |

### Qué ve cada rol en el menú

Calculado de `backend/db/05_permisos_mysql.sql` y `frontend/src/componentes/layout/opcionesMenu.js`. **Se confirma entrando con cada usuario de prueba antes de escribir sus guías.**

| Rol | Menú |
|---|---|
| Personal del establecimiento | Inicio, Registro de producción, Mis reportes, Rectificaciones, Alertas |
| Revisor | Inicio, Revisión y cierre, Rectificaciones, Indicadores, Mapa territorial, Informes, Alertas; en Administración, consulta de Vacunas, Dimensiones, Esquemas, Periodos y Población |
| Epidemiología | Inicio, Indicadores, Mapa territorial, Informes, Alertas; en Administración, Redes, Configuración de indicadores y Periodos |
| Administrador | Inicio, Rectificaciones, Indicadores, Mapa territorial, Informes, Alertas y toda Administración (Usuarios, Territorio, Redes, Establecimientos, Vacunas, Dimensiones, Esquemas, Reglas de validación, Configuración de indicadores, Periodos, Población, Auditoría) |
| Autoridades | Inicio, Indicadores, Mapa territorial, Informes |

"Roles y permisos" (HU-61) todavía muestra "En construcción": **no se documenta**.

### Lista preliminar de guías

Los números se asignan en **orden de lectura** (primeros pasos y luego cada rol en el orden de la portada). Una vez publicados, **no se cambian ni se reutilizan**: el personal nombra las guías por su número. Hasta la guía piloto, la lista puede ajustarse.

| # | Guía | Rol(es) | Ruta en el sistema | Historias |
|---|---|---|---|---|
| **Primeros pasos** |||||
| 1 | Iniciar sesión | Todos | `/login` | HU-01, HU-62 |
| 2 | Cambiar la contraseña | Todos | Menú de usuario | HU-03 |
| 3 | Conocer la pantalla principal | Todos | `/inicio` | HU-11, HU-40 |
| 4 | Mi perfil y cerrar sesión | Todos | Menú de usuario | HU-02 |
| **Personal del establecimiento** |||||
| 5 | Crear el reporte del mes | Establecimiento | `/registro` | HU-19 |
| 6 | Capturar la producción por vacuna | Establecimiento | `/registro` | HU-20, SPEC 31 |
| 7 | Registrar el municipio de procedencia | Establecimiento | `/registro` | HU-21 |
| 8 | Guardar el borrador y continuar después | Establecimiento | `/registro` | HU-22 |
| 9 | Revisar las validaciones y enviar el reporte | Establecimiento | `/registro` | HU-25, HU-26 |
| 10 | Corregir y reenviar un reporte devuelto | Establecimiento | `/reportes` | HU-29 |
| 11 | Consultar mis reportes y su historial | Establecimiento | `/reportes` | HU-23, HU-34 |
| 12 | Solicitar una rectificación | Establecimiento | `/rectificaciones` | HU-32 |
| 13 | Consultar y atender alertas | Establecimiento, Revisor, Epidemiología, Administrador | `/alertas` | HU-52 |
| **Revisor** |||||
| 14 | Bandeja de revisión y asignación | Revisor | `/revision` | HU-27 |
| 15 | Revisar un reporte y solicitar corrección | Revisor | `/revision/reportes/:id` | HU-28 |
| 16 | Aprobar un reporte | Revisor | `/revision/reportes/:id` | HU-30 |
| 17 | Cerrar el periodo | Revisor | `/revision` | HU-31 |
| 18 | Resolver una rectificación | Revisor | `/rectificaciones` | HU-33 |
| **Consulta (compartidas)** |||||
| 19 | Consultar los indicadores | Revisor, Epidemiología, Administrador, Autoridades | `/indicadores` | HU-41, HU-43, HU-44 |
| 20 | Exportar los indicadores a Excel | Revisor, Epidemiología, Administrador, Autoridades | `/indicadores` | HU-64 |
| 21 | Usar el mapa territorial | Revisor, Epidemiología, Administrador, Autoridades | `/mapa` | HU-42 |
| 22 | Generar un informe | Revisor, Epidemiología, Administrador, Autoridades | `/informes` | HU-45, HU-46, HU-49 |
| 23 | Exportar un informe a Excel o PDF | Revisor, Epidemiología, Administrador, Autoridades | `/informes` | HU-47, HU-48 |
| **Epidemiología** |||||
| 24 | Configurar los indicadores | Epidemiología, Administrador | `/administracion/indicadores` | HU-35 |
| 25 | Gestionar las redes de municipios | Epidemiología, Administrador | `/administracion/redes` | SPEC 59 |
| **Administrador** |||||
| 26 | Registrar personal y crear su cuenta | Administrador | `/administracion/usuarios/nuevo` | HU-04 |
| 27 | Editar, desactivar y restaurar usuarios | Administrador | `/administracion/usuarios` | HU-05, HU-07 |
| 28 | Desbloquear una cuenta o restablecer su contraseña | Administrador | `/administracion/usuarios` | HU-62, HU-63 |
| 29 | Gestionar el territorio | Administrador | `/administracion/territorio` | HU-08 |
| 30 | Gestionar los establecimientos | Administrador | `/administracion/establecimientos` | HU-09 |
| 31 | Gestionar las vacunas y sus dosis | Administrador | `/administracion/vacunas` | HU-10 |
| 32 | Gestionar las dimensiones | Administrador | `/administracion/dimensiones` | HU-15 |
| 33 | Crear y publicar el esquema de captura de una vacuna | Administrador | `/administracion/esquemas` | HU-16, HU-17, HU-18 |
| 34 | Configurar las reglas de validación | Administrador | `/administracion/reglas` | HU-24 |
| 35 | Abrir y gestionar los periodos | Administrador | `/administracion/periodos` | HU-12 |
| 36 | Registrar o importar la población objetivo | Administrador | `/administracion/poblacion` | HU-13, HU-14 |
| 37 | Consultar la auditoría | Administrador | `/administracion/auditoria` | HU-54, HU-55 |

**Guías de dos personas** (el motor muestra quién hace cada parte):
- Enviar (9) ↔ Revisar (15) ↔ Corregir y reenviar (10) ↔ Aprobar (16) ↔ Cerrar el periodo (17).
- Solicitar una rectificación (12) ↔ Resolver una rectificación (18).

**El diagrama central del manual** es el ciclo del reporte: Borrador → Enviado → En revisión → (Corrección solicitada → Borrador) o Aprobado → Cerrado → (Rectificación → Cerrado). Va en la portada o en "Conocer la pantalla", y las guías del ciclo lo enlazan.

---

## 6. Ambiente para las capturas

### Por qué con Docker y no con las bases compartidas

El sistema también se puede correr en modo desarrollo (`npm run dev` en `backend/` y `frontend/`) contra las bases de prueba en la nube (Aiven y MongoDB Atlas). **No se usa para las capturas**, porque esas bases las comparte todo el equipo: para capturar hay que crear reportes, enviarlos, aprobarlos y **cerrar periodos**, y eso cambiaría los datos con los que trabajan los demás.

Con Docker, el fork tiene **sus propias bases locales**, con una copia de los datos de prueba. Ahí se puede registrar, aprobar y cerrar sin afectar a nadie, y volver a copiar los datos si hace falta.

### Cómo levantarlo (desde la raíz del fork)

1. Los archivos locales ya están copiados del repo original, sin subirse: `.env`, `backend/.env`, `backend/certs/ca.pem`, `certs/mongo-keyfile` y `frontend/.env`.
2. `docker compose up -d --build` → el sistema queda en `https://localhost`. El certificado es interno de Caddy: el navegador avisa la primera vez.
3. Con los contenedores arriba, copiar los datos de prueba: `despliegue/copiar_datos_prueba.sh` (ver su encabezado). Pide la contraseña de Aiven y la URI de Atlas al correrlo, así que **lo corre una persona, no un agente**.
4. `docker compose down` apaga sin borrar los datos. **`docker compose down -v` borra las bases locales.**

**Importante:** el fork y el repo original usan los mismos puertos (443, 3307 y 27018). **Solo puede correr uno a la vez.** Las bases de cada uno son independientes.

### Capturas automáticas

- Se adapta `_herramientas/navegador.mjs` de BeCoop: abre un Chrome aparte y sin ventana, captura a doble resolución y calcula la posición de las marcas numeradas. No usa librerías externas.
- Cambios para SIRCOVA:
  - Ruta de Chrome de **Windows**.
  - Aceptar el certificado interno de `https://localhost`.
  - **Entrar llenando el formulario de login** con el usuario de prueba y la contraseña de una variable de entorno. Los botones de "acceso rápido" del frontend solo existen en desarrollo y no se usan.
  - Base por defecto: `https://localhost`.
- Variables de entorno (se definen en la terminal antes de correr un guion; **nunca** se escriben en un archivo del repo):
  - `MANUAL_BASE`: dirección del sistema. Por defecto, `https://localhost`.
  - `MANUAL_CLAVE`: contraseña común de los usuarios de prueba.
  - `MANUAL_CLAVE_<USUARIO>`: solo si algún usuario tiene una contraseña distinta (por ejemplo, `MANUAL_CLAVE_CS1201`).
- Un guion por guía en `_herramientas/guiones/<id>.mjs`. Su cabecera dice qué deja registrado en el sistema.
- Las capturas que solo muestran algo se toman en modo **"solo mirar"**, que bloquea cualquier escritura.

---

## 7. Cómo se hace cada guía

1. Agregar la guía al índice (`assets/js/indice.js`), con su número, su rol y su ruta del sistema.
2. Correr el generador de esqueleto: crea la página vacía y revisa el índice. Nunca sobrescribe una guía existente.
3. **Recorrer la pantalla en el sistema** con el usuario del rol y leer el spec y la historia de usuario que la describen (`specs/`, `docs/SPECS/HISTORIAS_DE_USUARIO.md`). Los textos de botones y mensajes se copian **de la pantalla**, no del spec.
4. Escribir el guion de capturas y correrlo.
5. Dibujar el diagrama y copiarlo dentro de la guía.
6. Escribir el contenido con la estructura fija (sección 4).
7. Revisar el resultado como imagen, en escritorio y en celular.
8. Marcar la guía como lista en el índice, con la revisión pendiente.
9. Anotar el avance en `AVANCE.md`.

**Aprobación:** al terminar un rol, Luis sigue cada guía paso a paso en el sistema. Si algo no coincide, se corrige la guía o se reporta el hallazgo. Al aprobarse, se quita la marca de revisión pendiente.

**Hallazgos:** si al documentar algo del sistema no funciona como dicen sus specs, **no se corrige en el fork**. Se anota en `AVANCE.md` (sección de hallazgos) y se reporta al repo original.

---

## 8. Cómo se escribe

- **"Usted"** en todo el texto: "Presione **Guardar**", "Revise que…".
- **Frases cortas**, un paso por acción y un verbo por paso.
- **Para quien nunca ha usado un sistema así**: se explica qué es el menú, dónde está un botón, qué pasa después de presionarlo y cómo saber que salió bien.
- Los **botones, menús y campos** se escriben **tal como se ven en la pantalla**. Los **mensajes del sistema** se copian literales, entre comillas.
- Sin términos técnicos (nada de "endpoint", "JWT", "estado 409", "BD"). Si hace falta un término del dominio (cobertura, brecha, periodo, rectificación), se usa y se define en el glosario.
- Toda captura lleva un **texto alternativo** que describe lo que se ve, para lectores de pantalla y para un futuro Cerebro.
- Las imágenes muestran **datos de prueba**. Cada guía con capturas lleva la nota que lo aclara (la agrega el motor).
- Nada de credenciales, direcciones internas, IP del servidor ni datos de contacto reales.

---

## 9. Diseño visual

- Paleta y tipografía del sistema, según `docs/mockups/descripcion_pantallas.md`:
  - azul marino `#2c4660` (institucional y acción principal);
  - celeste `#5aa0d0`;
  - fondos `#f5f8fb` y `#edf3f9`;
  - texto `#1f3247` y `#5f6e7d`;
  - enlaces `#2f6fa6`;
  - tipografía **IBM Plex Sans** (cifras en IBM Plex Mono), guardada en `assets/fonts/` con su licencia (SIL Open Font License).
- Marca: el cuadro azul marino con la cruz blanca de `frontend/src/componentes/MarcaSircova.jsx`, convertido a SVG estático.
- Los colores de estado del reporte y de la escala de cobertura en los diagramas son los mismos del sistema, para que se reconozcan.
- Se quita todo lo de BeCoop, La Villa y Bespi (textos, logos, pie de página).

---

## 10. Reglas del fork

1. **Solo se edita `manual/`.** El resto del repo es una copia del sistema para correrlo y leer su contexto. Esto evita conflictos al traer cambios del original.
2. **Traer cambios del original** cuando el sistema cambie: `git fetch upstream` y `git merge upstream/main`. Después, volver a tomar las capturas de las guías afectadas.
3. **Nunca se suben secretos.** `.env`, los certificados y las contraseñas de prueba quedan fuera del repo. El `.gitignore` del sistema ya los excluye.
4. Los nombres de archivo van **en minúsculas y sin espacios ni tildes**: Windows no distingue mayúsculas, pero Vercel sí.
5. Commits y push solo cuando el equipo lo pida.
6. Las reglas de `AGENTS.md` y `CLAUDE.md` del sistema aplican si alguna vez se toca código del sistema. Para el manual no hace falta, porque no se toca.

---

## 11. Publicación y reintegración

### Fase 1: Vercel (antes de la capacitación)

- Proyecto de Vercel conectado al fork, con la **carpeta raíz** en `manual/`. Sin build: es un sitio estático. No hace falta un repo aparte. Si se quiere uno, se genera con `git subtree split --prefix=manual`, que conserva el historial.
- `.vercelignore` excluye `_herramientas/`, `diagramas/`, `PLAN.md`, `AVANCE.md` y `LEEME.md`.
- Antes de generar el QR: confirmar que la dirección pública va a durar. Si después el manual cambia de lugar, la dirección de Vercel se mantiene con una redirección (`vercel.json`) para no romper los QR impresos.
- **Pendiente:** confirmar con la DDRISS que está de acuerdo con que el manual sea público. Opcional: pedir a los buscadores que no lo indexen.

### Fase 2: reintegración (después de la defensa)

Lo que se cuida **desde ya** para que sea solo mover una carpeta:

- **Solo rutas relativas** (`../capturas/…`, nunca `/capturas/…`). El manual debe funcionar igual en la raíz de Vercel, en `/manual` dentro del sistema y con doble clic.
- **Cero dependencias del código de SIRCOVA.** El manual no importa nada del frontend.
- **Ruta del sistema de cada guía en el índice**, para el botón de ayuda por pantalla.

Pasos previstos:

1. Un spec en el repo original, según su `AGENTS.md` (por ejemplo, en `specs/plataforma/`), con su rama.
2. Copiar `manual/` al repo original.
3. Servirlo con Caddy en `/manual` (cambio en `frontend/Caddyfile`, que requiere acuerdo del equipo).
4. Agregar "Ayuda" al menú del sistema y, si se quiere, un enlace por pantalla a su guía.
5. Redirigir la dirección de Vercel al nuevo lugar.

---

## 12. Créditos obligatorios

El mapa territorial usa los límites municipales de **CONRED**, publicados por **OCHA** en **HDX**, con licencia **CC BY 3.0 IGO** (detalle en `frontend/public/geo/FUENTES.md`). Toda guía o página que muestre el mapa, y la página `creditos.html`, deben:

1. dar crédito a CONRED como autor y a OCHA/HDX como fuente, con el enlace al conjunto de datos;
2. enlazar la licencia;
3. indicar que los datos fueron modificados (recortados a San Marcos);
4. no sugerir que CONRED, OCHA, HDX o la ONU respaldan el sistema, y no usar sus logos.

---

## 13. Riesgos

| Riesgo | Qué hacemos |
|---|---|
| No alcanzar los 5 roles antes del 17 | Orden por prioridad. Lo que falte sale "en preparación". Varios agentes en paralelo por rol. |
| El sistema cambia y las capturas se desactualizan | Capturas automáticas. Se traen cambios del original y se vuelven a correr los guiones. |
| Las capturas cambian datos compartidos | Solo se captura contra el Docker local del fork, nunca contra Aiven/Atlas. |
| Cerrar un periodo no se deshace | Se hace solo en el Docker local. Si hace falta repetirlo, se vuelven a copiar los datos de prueba. |
| Una imagen se ve en Windows y no en Vercel | Nombres en minúsculas, sin espacios ni tildes. Revisión en Vercel antes del QR. |
| La dirección del QR cambia | Redirección desde Vercel (sección 11). |
| Se filtra algo interno | `.vercelignore`, sin contraseñas en los guiones y revisión de cada captura. |

---

## 14. Pendientes

- [ ] Confirmar en el sistema el menú de cada rol (sección 5).
- [ ] Levantar el sistema con Docker y copiar los datos de prueba.
- [ ] Guía piloto "Iniciar sesión" y su aprobación.
- [ ] Confirmar con la DDRISS la publicación del manual.
- [ ] Descargar IBM Plex Sans y Mono para `assets/fonts/`.
- [ ] Definir la dirección final del QR.
