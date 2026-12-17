# SIRCOVA: pruebas de humo en preproducción

**Ambiente:** preproducción, https://pre.sircova.net.gt
**Plan:** Pruebas de humo

## 1. Estado del ambiente

- Un Droplet de DigitalOcean (Basic Regular, 1 vCPU y 2 GB de RAM, región SFO2, Ubuntu 24.04, respaldos semanales, USD 14.40 al mes) con 2 GB de swap.
- Docker Compose levanta cuatro contenedores: `web` (Caddy), `backend` (Node/Express), `mysql` (8.4) y `mongo` (7, réplica de un nodo `rs0`).
- Cloudflare como proxy, con SSL Full (strict) y un certificado de origen en Caddy. Solo existe el registro DNS `pre`.
- Hay datos copiados de las bases de pruebas (Aiven y Atlas) y las contraseñas de las cuentas de demostración ya se cambiaron.
- Las actualizaciones ya se probaron con éxito: `git pull` y luego `docker compose up -d --build`.

## 2. Pruebas realizadas

Se recorrieron a mano los flujos principales en el navegador: inicio de sesión, registro y envío de un reporte, revisión y aprobación, y descarga de informes. Mientras tanto se observó el servidor con `docker stats`, `free -h` y `vmstat 1 5`.

| Medición | Resultado |
|---|---|
| Descarga de informe Excel | 2.43 s |
| Descarga de informe PDF | 4 s |
| Descarga del informe anual en PDF | 18.5 s (≈ 7 s en una computadora local) |
| Memoria máxima del backend | ≈ 311 MiB |
| Memoria disponible del servidor | ≈ 800 MiB |
| CPU del backend al generar el PDF anual | ≈ 98 % |
| Paginación a swap (`si`/`so` en `vmstat`) | 0, no hay paginación activa |
| CPU en reposo | 86 % a 99 % libre |
| IP registrada en la bitácora | Es la IP real del usuario, la misma que reporta Cloudflare |

En general el sistema funcionó correctamente.

## 3. Hallazgos

1. **La memoria es suficiente.** Con 2 GB queda margen. El swap ocupado proviene de la construcción de las imágenes y no se está usando activamente.
2. **El CPU es el cuello de botella.** Con 1 vCPU, el PDF anual satura el procesador y tarda 18.5 s. Queda dentro del límite de 100 s de Cloudflare, pero mientras se genera, Node.js no atiende otras peticiones, y en la demostración esto puede percibirse como un congelamiento.
3. **Hay un error intermitente de conexión.** En un par de ocasiones, sobre todo al aprobar un reporte enviado, apareció "No se pudo conectar con el servidor". La aplicación se detuvo cerca de un segundo y al reintentar funcionó. Los contenedores seguían en estado *healthy*. Según `frontend/src/api/cliente.js`, ese mensaje (`SIN_CONEXION`) aparece solo cuando el navegador no recibe ninguna respuesta HTTP, así que no es un rechazo del backend sino un corte en el trayecto navegador → Cloudflare → Caddy. La causa sigue en diagnóstico.
4. **La IP real llega correctamente al backend.** La configuración de proxy de confianza funciona.

### Diagnóstico pendiente del error intermitente

Cuando vuelva a ocurrir:

- En el navegador, abrir DevTools (F12 → Network) y anotar la petición marcada en rojo: URL, método y el código `net::ERR_…` que aparece en Console.
- En el servidor:
  ```
  cd /opt/sircova
  docker compose ps
  docker compose logs --since 30m backend | tail -n 80
  docker compose logs --since 30m web | grep -i -E "error|reset|timeout|eof"
  ```
  Si el tiempo "Up" del backend es menor que el de los demás contenedores, el backend se reinició.
- Hipótesis por confirmar: si el código es `ERR_QUIC_PROTOCOL_ERROR` o `ERR_HTTP2_PROTOCOL_ERROR`, puede deberse al HTTP/3 de Cloudflare. Se probaría desactivándolo en Speed → Optimization → Protocol Optimization.

## 4. Clasificación de las pruebas (para el informe)

- **Pruebas de integración:** son las pruebas automáticas con Vitest y supertest en `backend/tests`. Verifican que los módulos del backend funcionen en conjunto con las bases de datos, en el ambiente de desarrollo. No son las de esta sesión.
- **Pruebas de sistema o de extremo a extremo (E2E):** prueban el sistema completo tal como lo usaría una persona. Las de esta sesión pertenecen a este nivel, hechas a mano en preproducción, y en particular son **pruebas de humo**: una verificación rápida, posterior al despliegue, de que las funciones principales operan en el servidor real.
- **Medición de rendimiento:** son los tiempos de generación de informes y el consumo de recursos. No equivalen a pruebas de carga o de estrés, que simulan muchos usuarios concurrentes.

## 5. Siguientes pasos

1. **8B.** Configurar los respaldos automáticos (`respaldar.sh` con cron) y la copia fuera del servidor.
2. **8C.** Restringir los puertos 80 y 443 del firewall a las IP de Cloudflare.
3. Dar acceso SSH a otro integrante del equipo.
4. Diagnosticar el error intermitente (sección 3).
