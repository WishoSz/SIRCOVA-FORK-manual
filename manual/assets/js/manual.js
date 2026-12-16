/* Manual de usuario de SIRCOVA: arma la cabecera, el menú lateral, el buscador y las páginas
   que salen del índice (assets/js/indice.js). Script clásico, sin módulos ni fetch:
   funciona abriendo los archivos directamente (file://) y sin internet.
   Motor tomado del manual de BeCoop y adaptado: trato de usted, roles del sistema y carpeta guias/. */
(function () {
  "use strict";

  var M = window.MANUAL;
  var body = document.body;
  var RAIZ = body.getAttribute("data-raiz") || "";
  var TIPO = body.getAttribute("data-tipo") || "general";
  var ID = body.getAttribute("data-id") || "";
  var params = new URLSearchParams(location.search);
  var ROL_CTX = params.get("rol");

  /* ---------- íconos de línea (sin dependencias) ---------- */
  var ICONOS = {
    caja: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    boveda: '<rect x="3" y="4" width="18" height="15" rx="2"/><circle cx="12" cy="11.5" r="3.5"/><path d="M12 8v1.2M12 13.8V15M7 19v2M17 19v2"/>',
    agencia: '<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6M9 10h.01M15 10h.01"/>',
    personas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    escudo2: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 2v20"/>',
    columnas: '<path d="M3 21h18M5 21V11M9.5 21V11M14.5 21V11M19 21V11M2 11h20L12 3z"/>',
    grafica: '<path d="M3 3v18h18"/><path d="M8 16v-4M13 16V7M18 16v-7"/>',
    credito: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 10v4M18 10v4"/>',
    ajustes: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    establecimiento: '<path d="M3 21h18M5 21V7h14v14"/><path d="M9 7V3h6v4M12 10v6M9 13h6"/>',
    revision: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 2h6v4H9zM9 14l2 2 4-4"/>',
    pulso: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    mapa: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    resumen: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    subir: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  };
  function icono(nombre) {
    var d = ICONOS[nombre];
    return d ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>" : "";
  }

  /* ---------- utilidades ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function normalizar(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function rol(id) { return M.roles.filter(function (r) { return r.id === id; })[0]; }
  function modulo(id) { return M.modulos.filter(function (m) { return m.id === id; })[0]; }
  function tarea(id) { return M.tareas[id]; }
  function urlTarea(id, rolId) { return RAIZ + "guias/" + id + ".html" + (rolId ? "?rol=" + rolId : ""); }
  function urlRol(id) { return RAIZ + "roles/" + id + ".html"; }
  function urlModulo(id) { return RAIZ + "modulos.html#" + id; }
  function ruta(texto) {
    if (!texto) return "";
    return '<span class="ruta">' + texto.split("›").map(function (p) { return esc(p.trim()); }).join('<span class="sep">›</span>') + "</span>";
  }
  function tareasDeRol(r) {
    var ids = [];
    r.grupos.forEach(function (g) { g.tareas.forEach(function (t) { if (ids.indexOf(t) < 0) ids.push(t); }); });
    return ids;
  }
  function rolesDeTarea(id) {
    return M.roles.filter(function (r) { return tareasDeRol(r).indexOf(id) >= 0; });
  }
  function tareasDeModulo(mid) {
    return Object.keys(M.tareas).filter(function (k) { return M.tareas[k].modulo === mid; });
  }
  // Cada guía lleva un número fijo (campo `numero` del índice): sirve para nombrarla sin ambigüedad.
  function numGuia(t) { return t && t.numero ? '<span class="num-guia" title="Guía ' + t.numero + '">' + t.numero + "</span>" : ""; }
  function marcaPendiente(t) {
    if (!t || t.estado === "lista") return "";
    return '<span class="estado-pendiente">' + (t.estado === "revision" ? "en revisión" : "en preparación") + "</span>";
  }
  function itemTarea(id, rolId) {
    var t = tarea(id);
    if (!t) return '<li><a href="#"><span class="lt-cuerpo"><span class="lt-titulo">¿' + esc(id) + "?</span></span></a></li>";
    return '<li><a href="' + urlTarea(id, rolId) + '">' + numGuia(t) + '<span class="lt-cuerpo"><span class="lt-titulo">' + esc(t.titulo) + "</span>" +
      marcaPendiente(t) + '<span class="lt-resumen">' + esc(t.resumen || "") + "</span></span></a></li>";
  }

  /* ---------- cabecera ---------- */
  var cabecera = document.createElement("header");
  cabecera.className = "cabecera";
  cabecera.innerHTML =
    '<button class="btn-menu" type="button" aria-label="Ocultar menú" title="Ocultar menú">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>' +
    '<a class="marca" href="' + RAIZ + 'index.html"><img class="emblema" src="' + RAIZ + 'assets/img/sircova.svg" alt="SIRCOVA">' +
    '<span class="titulo">Manual de usuario de SIRCOVA<small>DDRISS San Marcos</small></span></a>' +
    '<div class="buscador" role="search"><input type="search" placeholder="Buscar: contraseña, enviar reporte, mapa…" aria-label="Buscar en el manual" autocomplete="off">' +
    '<div class="resultados" role="listbox"></div></div>' +
    '<div class="zoom" role="group" aria-label="Tamaño del contenido">' +
    '<button type="button" data-zoom="-1" aria-label="Alejar" title="Alejar">−</button>' +
    '<button type="button" class="zoom-valor" data-zoom="0" title="Volver al 100 %">100 %</button>' +
    '<button type="button" data-zoom="1" aria-label="Acercar" title="Acercar">+</button></div>';

  /* ---------- menú lateral ---------- */
  function construirLateral() {
    var rolActivo = TIPO === "rol" ? ID : ROL_CTX;
    var h = '<h4>Empiece aquí</h4>';
    h += '<a href="' + RAIZ + 'index.html"' + (TIPO === "inicio" ? ' class="actual"' : "") + ">Inicio</a>";
    M.primerosPasos.forEach(function (id) {
      var t = tarea(id);
      h += '<a href="' + urlTarea(id) + '"' + (TIPO === "tarea" && ID === id && !ROL_CTX ? ' class="actual"' : "") + ">" + numGuia(t) + esc(t ? t.titulo : id) + "</a>";
    });
    h += "<h4>Por rol</h4>";
    M.roles.forEach(function (r) {
      var abierto = r.id === rolActivo;
      h += "<details" + (abierto ? " open" : "") + "><summary>" + icono(r.icono) + "<span>" + esc(r.nombre) + "</span></summary><div class=\"sub\">";
      h += '<a class="resumen-rol' + (TIPO === "rol" && ID === r.id ? " actual" : "") + '" href="' + urlRol(r.id) + '">' + icono("resumen") + "<span>Resumen del rol</span></a>";
      // Las guías en los mismos grupos del resumen del rol; cada guía sale una sola vez por rol.
      var vistas = [];
      r.grupos.forEach(function (g) {
        var ids = g.tareas.filter(function (tid) {
          return tarea(tid) && M.primerosPasos.indexOf(tid) < 0 && vistas.indexOf(tid) < 0;
        });
        if (!ids.length) return;
        h += '<p class="grupo-lateral">' + esc(g.titulo) + "</p>";
        ids.forEach(function (tid) {
          vistas.push(tid);
          var t = tarea(tid);
          var actual = TIPO === "tarea" && ID === tid && ROL_CTX === r.id;
          h += '<a href="' + urlTarea(tid, r.id) + '"' + (actual ? ' class="actual"' : "") + ">" + numGuia(t) + esc(t.titulo) + "</a>";
        });
      });
      h += "</div></details>";
    });
    h += "<h4>Consulta</h4>";
    h += '<a href="' + RAIZ + 'modulos.html"' + (TIPO === "modulos" ? ' class="actual"' : "") + ">Todas las guías por módulo</a>";
    h += '<a href="' + RAIZ + 'glosario.html"' + (TIPO === "glosario" ? ' class="actual"' : "") + ">Glosario</a>";
    h += '<a href="' + RAIZ + 'preguntas.html"' + (TIPO === "preguntas" ? ' class="actual"' : "") + ">Preguntas frecuentes</a>";
    h += '<a href="' + RAIZ + 'creditos.html"' + (TIPO === "creditos" ? ' class="actual"' : "") + ">Créditos y fuentes de datos</a>";
    var nav = document.createElement("nav");
    nav.className = "lateral";
    nav.setAttribute("aria-label", "Contenido del manual");
    nav.innerHTML = h;
    return nav;
  }

  /* ---------- páginas que salen del índice ---------- */
  function paginaRol(main) {
    var r = rol(ID);
    if (!r) { main.innerHTML = "<p>Rol no encontrado.</p>"; return; }
    document.title = r.nombre + " · Manual de SIRCOVA";
    var h = '<div class="migas"><a href="' + RAIZ + 'index.html">Inicio</a><span class="sep">›</span>Por rol</div>';
    h += '<h1 class="titulo-rol"><span class="icono">' + icono(r.icono) + "</span>" + esc(r.nombre) + "</h1>";
    h += '<p class="lead">' + esc(r.resumen) + "</p>";
    if (r.aviso) h += '<div class="aviso nota"><span class="t">Para tener en cuenta</span><p>' + r.aviso + "</p></div>";
    if (r.menu && r.menu.length) {
      h += "<h2>Lo que usted ve en su menú</h2><p>Al ingresar, el menú de la izquierda del sistema le muestra estas opciones:</p><p>" +
        r.menu.map(ruta).join(" ") + "</p>";
    }
    r.grupos.forEach(function (g) {
      h += "<h2>" + esc(g.titulo) + "</h2>";
      if (g.descripcion) h += "<p>" + esc(g.descripcion) + "</p>";
      h += '<ul class="lista-tareas">' + g.tareas.map(function (t) { return itemTarea(t, r.id); }).join("") + "</ul>";
    });
    main.innerHTML = h + (main.innerHTML || "");
  }

  function paginaModulos(main) {
    var h = '<div class="migas"><a href="' + RAIZ + 'index.html">Inicio</a><span class="sep">›</span>Consulta</div>';
    h += "<h1>Todas las guías por módulo</h1><p class=\"lead\">Las mismas guías de cada rol, ordenadas como el menú del sistema.</p>";
    M.modulos.forEach(function (m) {
      var ids = tareasDeModulo(m.id);
      if (!ids.length) return;
      h += '<h2 id="' + esc(m.id) + '">' + esc(m.nombre) + "</h2>";
      if (m.descripcion) h += "<p>" + esc(m.descripcion) + "</p>";
      h += '<ul class="lista-tareas">' + ids.map(function (t) { return itemTarea(t); }).join("") + "</ul>";
    });
    main.innerHTML = h;
  }

  /* Barra fija bajo la cabecera: aparece cuando el título de la guía sale de la pantalla, para saber
     siempre en qué guía está. Va fuera de .contenido para que el zoom no la mueva. */
  function barraGuia(t, r) {
    var barra = document.createElement("div");
    barra.className = "barra-guia";
    barra.setAttribute("aria-hidden", "true");
    barra.innerHTML = '<div class="barra-guia-dentro">' +
      (r ? '<a class="bg-rol" href="' + urlRol(r.id) + '" tabindex="-1">' + esc(r.nombre) + '</a><span class="bg-sep">›</span>' : "") +
      (t.numero ? '<span class="num-guia">Guía ' + t.numero + "</span>" : "") +
      '<span class="bg-titulo">' + esc(t.titulo) + "</span>" +
      '<button type="button" class="bg-subir" tabindex="-1" title="Volver al inicio de la guía">' + icono("subir") + "<span>Arriba</span></button></div>";
    barra.querySelector(".bg-subir").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(barra);
    document.documentElement.classList.add("con-barra-guia");
    // El título se agrega a la página después de armar la cabecera: se busca cuando ya está.
    setTimeout(function () {
      var titulo = document.querySelector("main h1");
      if (!titulo || !("IntersectionObserver" in window)) return;
      new IntersectionObserver(function (entradas) {
        var fuera = !entradas[0].isIntersecting && entradas[0].boundingClientRect.top < 64;
        barra.classList.toggle("visible", fuera);
      }, { rootMargin: "-64px 0px 0px 0px" }).observe(titulo);
    }, 0);
  }

  function paginaTarea(main) {
    var t = tarea(ID);
    if (!t) return;
    document.title = (t.numero ? "Guía " + t.numero + " · " : "") + t.titulo + " · Manual de SIRCOVA";
    var r = ROL_CTX ? rol(ROL_CTX) : null;
    var m = modulo(t.modulo);
    var migas = '<div class="migas"><a href="' + RAIZ + 'index.html">Inicio</a><span class="sep">›</span>' +
      (r ? '<a href="' + urlRol(r.id) + '">' + esc(r.nombre) + "</a>" : m ? '<a href="' + urlModulo(m.id) + '">' + esc(m.nombre) + "</a>" : "Guías") + "</div>";
    var quienes = rolesDeTarea(ID);
    var ficha = '<div class="ficha">';
    // Dónde: la ruta del rol desde el que se llegó; sin rol, todas las rutas distintas.
    var rutaRol = r && t.rutas && t.rutas[r.id];
    if (rutaRol || t.ruta) {
      var donde = rutaRol ? ruta(rutaRol) : ruta(t.ruta);
      if (!rutaRol && t.rutas) {
        Object.keys(t.rutas).forEach(function (rid) {
          var rr = rol(rid);
          if (t.rutas[rid] !== t.ruta) donde += '<div style="margin-top:6px"><small>' + esc(rr ? rr.nombre : rid) + ":</small> " + ruta(t.rutas[rid]) + "</div>";
        });
      }
      ficha += '<div><span class="etq">Dónde</span>' + donde + "</div>";
    }
    ficha += '<div><span class="etq">Quién lo hace</span>' + (quienes.length ? quienes.map(function (q) {
      return '<a class="chip-rol" href="' + urlRol(q.id) + '">' + esc(q.nombre) + "</a>";
    }).join("") : '<span class="chip-rol">Todos los usuarios</span>') + "</div>";
    ficha += "</div>";
    var cab = migas + (t.numero ? '<p class="guia-numero">Guía ' + t.numero + "</p>" : "") + "<h1>" + esc(t.titulo) + "</h1>" + (t.resumen ? '<p class="lead">' + esc(t.resumen) + "</p>" : "") + ficha;
    barraGuia(t, r);
    if (t.estado !== "lista") {
      // Escrita pero sin aprobar (AVANCE.md): ya tiene pasos, solo falta la revisión.
      cab += main.querySelector("ol.pasos")
        ? '<div class="aviso nota"><span class="t">Guía en revisión</span><p>Esta guía ya está escrita, pero todavía se está revisando en el sistema. Algunos detalles pueden cambiar.</p></div>'
        : '<div class="pendiente"><div><strong>Guía en preparación.</strong> Pronto encontrará aquí el paso a paso con imágenes del sistema. Mientras tanto, consulte al administrador del sistema en la DDRISS.</div></div>';
    }
    if (t.contraparte && t.contraparte.length) {
      // Quién hace cada parte: el rol (o roles) de cada guía, con la de esta página marcada.
      var nombresRoles = function (id) {
        var n = rolesDeTarea(id).filter(function (q) { return !q.sinUsuario; }).map(function (q) { return q.nombre; });
        if (!n.length) return "";
        return n.length > 1 ? n.slice(0, -1).join(", ") + " o " + n[n.length - 1] : n[0];
      };
      var parte = function (id, esta) {
        var ct = tarea(id), quien = nombresRoles(id);
        return "<li>" + (quien ? "<strong>" + esc(quien) + ":</strong> " : "") +
          (esta ? esc(ct.titulo) + ' <span class="aqui">esta guía</span>'
            : ct ? '<a href="' + urlTarea(id) + '">' + esc(ct.titulo) + "</a>" + (ct.numero ? ' <span class="guia-ref">guía ' + ct.numero + "</span>" : "") : esc(id)) + "</li>";
      };
      var otras = t.contraparte.map(function (c) { return parte(c, false); }).join("");
      var propia = parte(ID, true);
      cab += '<div class="aviso dos-personas"><span class="t">' + esc(t.contraparteTitulo || "Esta operación la completan dos personas") + '</span>' +
        '<p>Cada quien hace su parte en el sistema:</p><ul class="partes">' +
        (t.contraparteOrden ? t.contraparteOrden.map(function (c) { return parte(c, c === ID); }).join("")
          : t.contraparteAntes ? otras + propia : propia + otras) + "</ul></div>";
    }
    if (main.querySelector("figure.captura")) {
      cab += '<p class="nota-datos">' + icono("info") + "<span>Las imágenes de esta guía se tomaron en un ambiente de pruebas: los usuarios y algunos datos que aparecen son de ejemplo.</span></p>";
    }
    main.insertAdjacentHTML("afterbegin", cab);

    // pie: relacionadas + anterior/siguiente en el orden del rol (o del módulo)
    var rel = (t.relacionadas || []).filter(tarea);
    var pie = "";
    if (rel.length) {
      pie += '<h2>Guías relacionadas</h2><ul class="lista-tareas">' + rel.map(function (x) { return itemTarea(x, ROL_CTX); }).join("") + "</ul>";
    }
    var orden = r ? tareasDeRol(r) : m ? tareasDeModulo(m.id) : [];
    var i = orden.indexOf(ID);
    if (i >= 0) {
      var ant = orden[i - 1], sig = orden[i + 1];
      pie += '<nav class="pie-tarea" aria-label="Guía anterior y siguiente">';
      if (ant && tarea(ant)) pie += '<a href="' + urlTarea(ant, ROL_CTX) + '"><small>Anterior' + (tarea(ant).numero ? " · guía " + tarea(ant).numero : "") + "</small>" + esc(tarea(ant).titulo) + "</a>";
      if (sig && tarea(sig)) pie += '<a class="sig" href="' + urlTarea(sig, ROL_CTX) + '"><small>Siguiente' + (tarea(sig).numero ? " · guía " + tarea(sig).numero : "") + "</small>" + esc(tarea(sig).titulo) + "</a>";
      pie += "</nav>";
    }
    main.insertAdjacentHTML("beforeend", pie);
  }

  function paginaInicio(main) {
    var cont = main.querySelector("[data-roles]");
    if (cont) {
      cont.innerHTML = M.roles.map(function (r) {
        return '<a class="tarjeta" href="' + urlRol(r.id) + '"><span class="icono">' + icono(r.icono) +
          "</span><strong>" + esc(r.nombre) + "</strong><span>" + esc(r.corto || r.resumen) + "</span></a>";
      }).join("");
    }
    var pp = main.querySelector("[data-primeros-pasos]");
    if (pp) pp.innerHTML = M.primerosPasos.map(function (t) { return itemTarea(t); }).join("");
  }

  function paginaGlosario(main) {
    var cont = main.querySelector("[data-glosario]");
    if (!cont || !M.glosario) return;
    cont.innerHTML = M.glosario.slice().sort(function (a, b) { return a.termino.localeCompare(b.termino, "es"); }).map(function (g) {
      return '<h3 id="' + esc(normalizar(g.termino).replace(/[^a-z0-9]+/g, "-")) + '">' + esc(g.termino) + "</h3><p>" + esc(g.definicion) + "</p>";
    }).join("");
  }

  /* ---------- buscador ---------- */
  function indiceBusqueda() {
    var items = [];
    Object.keys(M.tareas).forEach(function (id) {
      var t = M.tareas[id];
      var m = modulo(t.modulo);
      items.push({
        numero: t.numero,
        titulo: t.titulo, detalle: (t.numero ? "Guía " + t.numero + " · " : "") + (m ? m.nombre : "") + (t.ruta ? " · " + t.ruta : ""), url: urlTarea(id),
        texto: normalizar([t.titulo, t.resumen, t.ruta, (t.claves || []).join(" "), m ? m.nombre : "", t.numero ? "guia " + t.numero : ""].join(" ")),
      });
    });
    M.roles.forEach(function (r) {
      items.push({ titulo: r.nombre, detalle: "Guías del rol", url: urlRol(r.id), texto: normalizar(r.nombre + " " + r.resumen) });
    });
    (M.glosario || []).forEach(function (g) {
      items.push({
        titulo: g.termino, detalle: "Glosario", url: RAIZ + "glosario.html#" + normalizar(g.termino).replace(/[^a-z0-9]+/g, "-"),
        texto: normalizar(g.termino + " " + g.definicion),
      });
    });
    return items;
  }
  function activarBuscador() {
    var input = cabecera.querySelector("input");
    var caja = cabecera.querySelector(".resultados");
    var items = indiceBusqueda();
    var sel = -1;
    function pintar() {
      var q = normalizar(input.value).trim();
      sel = -1;
      // «12» o «guía 12»: va directo a la guía con ese número
      var soloNumero = /^(guia\s*)?(\d{1,3})$/.exec(q);
      if (q.length < 2 && !soloNumero) { caja.classList.remove("abierto"); caja.innerHTML = ""; return; }
      var palabras = q.split(/\s+/);
      var hallados = items.map(function (it) {
        var puntos = 0;
        if (soloNumero) return it.numero === Number(soloNumero[2]) ? { it: it, p: 100 } : null;
        for (var i = 0; i < palabras.length; i++) {
          if (it.texto.indexOf(palabras[i]) < 0) return null;
          if (normalizar(it.titulo).indexOf(palabras[i]) >= 0) puntos += 2; else puntos += 1;
        }
        return { it: it, p: puntos };
      }).filter(Boolean).sort(function (a, b) { return b.p - a.p; }).slice(0, 12);
      caja.innerHTML = hallados.length ? hallados.map(function (h) {
        return '<a href="' + h.it.url + '"><span class="r-titulo">' + esc(h.it.titulo) + '</span><span class="r-detalle">' + esc(h.it.detalle) + "</span></a>";
      }).join("") : '<div class="vacio">No encontramos nada con esas palabras. Pruebe con otra palabra o revise el glosario.</div>';
      caja.classList.add("abierto");
    }
    input.addEventListener("input", pintar);
    input.addEventListener("focus", pintar);
    input.addEventListener("keydown", function (e) {
      var enlaces = caja.querySelectorAll("a");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!enlaces.length) return;
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + enlaces.length) % enlaces.length;
        enlaces.forEach(function (a, i) { a.classList.toggle("activo", i === sel); });
      } else if (e.key === "Enter") {
        var a = enlaces[sel >= 0 ? sel : 0];
        if (a) location.href = a.href;
      } else if (e.key === "Escape") {
        caja.classList.remove("abierto"); input.blur();
      }
    });
    document.addEventListener("click", function (e) { if (!cabecera.querySelector(".buscador").contains(e.target)) caja.classList.remove("abierto"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== input && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
    });
  }

  /* ---------- visor de capturas ---------- */
  function activarVisor() {
    var visor = document.createElement("div");
    visor.className = "visor";
    visor.innerHTML = '<img alt="">';
    document.body.appendChild(visor);
    document.addEventListener("click", function (e) {
      var img = e.target.closest && e.target.closest("figure.captura img");
      if (img) { visor.querySelector("img").src = img.src; visor.querySelector("img").alt = img.alt; visor.classList.add("abierto"); }
      else if (e.target.closest && e.target.closest(".visor")) visor.classList.remove("abierto");
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") visor.classList.remove("abierto"); });
  }

  /* ---------- montaje ---------- */
  var main = document.querySelector("main") || document.createElement("main");
  main.classList.add("pagina");
  var marco = document.createElement("div");
  marco.className = "marco";
  var lateral = construirLateral();
  var contenido = document.createElement("div");
  contenido.className = "contenido";
  contenido.appendChild(main);
  var pie = document.createElement("footer");
  pie.className = "pie";
  pie.innerHTML = "<p>Manual de usuario de SIRCOVA · Dirección Departamental de Redes Integradas de Servicios de Salud (DDRISS) San Marcos" +
    (M.version ? " · Versión " + esc(M.version) : "") + "</p>" +
    '<p><a href="' + RAIZ + 'creditos.html">Créditos y fuentes de datos</a></p>';
  contenido.appendChild(pie);
  marco.appendChild(lateral);
  marco.appendChild(contenido);
  body.insertBefore(marco, body.firstChild);
  body.insertBefore(cabecera, body.firstChild);

  if (TIPO === "rol") paginaRol(main);
  else if (TIPO === "tarea") paginaTarea(main);
  else if (TIPO === "modulos") paginaModulos(main);
  else if (TIPO === "inicio") paginaInicio(main);
  else if (TIPO === "glosario") paginaGlosario(main);

  /* Menú lateral: en pantalla ancha se oculta y se recuerda; en el teléfono se abre encima del contenido. */
  function guardar(clave, valor) { try { localStorage.setItem(clave, valor); } catch (e) { /* sin almacenamiento */ } }
  function leer(clave) { try { return localStorage.getItem(clave); } catch (e) { return null; } }
  var esAncho = window.matchMedia("(min-width: 961px)");
  var btnMenu = cabecera.querySelector(".btn-menu");
  function rotularMenu() {
    var oculto = esAncho.matches ? body.classList.contains("lateral-oculto") : !body.classList.contains("menu-abierto");
    var txt = oculto ? "Mostrar menú" : "Ocultar menú";
    btnMenu.setAttribute("aria-label", txt);
    btnMenu.title = txt;
    btnMenu.setAttribute("aria-expanded", String(!oculto));
  }
  if (leer("manual.lateralOculto") === "1") body.classList.add("lateral-oculto");
  btnMenu.addEventListener("click", function () {
    if (esAncho.matches) {
      body.classList.toggle("lateral-oculto");
      guardar("manual.lateralOculto", body.classList.contains("lateral-oculto") ? "1" : "0");
    } else {
      body.classList.toggle("menu-abierto");
    }
    rotularMenu();
  });
  if (esAncho.addEventListener) esAncho.addEventListener("change", rotularMenu);
  rotularMenu();

  /* Zoom del contenido por porcentaje (80 % a 160 %), recordado entre páginas. */
  var NIVELES = [80, 90, 100, 110, 120, 130, 140, 150, 160];
  var zoomActual = parseInt(leer("manual.zoom"), 10);
  if (NIVELES.indexOf(zoomActual) < 0) zoomActual = 100;
  var etiquetaZoom = cabecera.querySelector(".zoom-valor");
  function aplicarZoom() {
    contenido.style.zoom = zoomActual === 100 ? "" : String(zoomActual / 100);
    etiquetaZoom.textContent = zoomActual + " %";
    cabecera.querySelector('[data-zoom="-1"]').disabled = zoomActual === NIVELES[0];
    cabecera.querySelector('[data-zoom="1"]').disabled = zoomActual === NIVELES[NIVELES.length - 1];
  }
  cabecera.querySelector(".zoom").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var paso = parseInt(b.getAttribute("data-zoom"), 10);
    var i = NIVELES.indexOf(zoomActual);
    zoomActual = paso === 0 ? 100 : NIVELES[Math.min(NIVELES.length - 1, Math.max(0, i + paso))];
    guardar("manual.zoom", String(zoomActual));
    aplicarZoom();
  });
  aplicarZoom();
  contenido.addEventListener("click", function () { body.classList.remove("menu-abierto"); });
  var actual = lateral.querySelector("a.actual");
  if (actual) lateral.scrollTop = Math.max(0, actual.offsetTop - lateral.clientHeight / 2);
  activarBuscador();
  activarVisor();
})();
