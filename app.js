/* =========================================================
   Radio Guamá — Lógica del prototipo
   Sin backend, sin servicios externos, sin dependencias.
   ========================================================= */

(function () {
  "use strict";

  const { estado, persistir, fechaISO, sumarDias, fechaLarga, fechaCorta, aMinutos } = RG;

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- iconos ---------- */

  const TRAZOS = {
    inicio: '<path d="M4 10.6 12 4l8 6.6V20a1 1 0 0 1-1 1h-4.6v-6H9.6v6H5a1 1 0 0 1-1-1z"/>',
    agenda: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10.2h17"/>',
    subir: '<path d="M12 16.5V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    usuarios: '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0"/><path d="M16 5.2a3.4 3.4 0 0 1 0 6.6"/><path d="M17.6 14.4A6.2 6.2 0 0 1 21.4 20"/>',
    seguridad: '<path d="M12 3 5 6v5.6c0 4.2 2.9 7.5 7 9.4 4.1-1.9 7-5.2 7-9.4V6z"/><path d="m9 12 2 2 4-4"/>',
    hoy: '<rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="16.4" cy="12.6" r="2.5"/><path d="M7 10.4h5M7 14.2h3.6"/>',
    guiones: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
    reloj: '<circle cx="12" cy="12" r="8.4"/><path d="M12 8v4.4l3 1.8"/>',
    descargar: '<path d="M12 4v11"/><path d="m7.6 10.6 4.4 4.4 4.4-4.4"/><path d="M4.6 20h14.8"/>',
    check: '<path d="m5 12.4 4.6 4.6L19 7"/>',
    ojo: '<path d="M2.6 12S6 5.6 12 5.6 21.4 12 21.4 12 18 18.4 12 18.4 2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="3"/>',
    archivo: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7.2 8 6 8-6"/>',
    usuario: '<circle cx="12" cy="8" r="3.6"/><path d="M4.6 20a7.4 7.4 0 0 1 14.8 0"/>',
    llave: '<circle cx="8" cy="15.4" r="3.4"/><path d="m10.6 12.8 8.2-8.2"/><path d="m16.2 7.2 2.4 2.4M18.6 4.8 21 7.2"/>',
    alerta: '<path d="M12 4.2 3 20h18z"/><path d="M12 10v4M12 17.1v.1"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.4M12 7.9v.1"/>',
    rayo: '<path d="M13 3 5.5 13.5H11l-1 7.5 8-11H12z"/>',
    musica: '<circle cx="7" cy="17.5" r="2.6"/><circle cx="18" cy="15.5" r="2.6"/><path d="M9.6 17.5V7.2l11-2.2v10.5"/>',
    cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
    flecha: '<path d="M5 12h13"/><path d="m13 6.5 5.5 5.5L13 17.5"/>',
    refrescar: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
    nube: '<path d="M7.5 19a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18.6 11a3.9 3.9 0 0 1-.6 8z"/>',
    pulso: '<path d="M3 12.5h3.6L9 6.5l3 11 2.4-5h5.6"/>',
    salir: '<path d="M15 17l5-5-5-5"/><path d="M20 12H9"/><path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6"/>',
    basura: '<path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10.5 11v5.5M13.5 11v5.5"/>',
    editar: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14 6 4 4"/>',
  };

  function ico(nombre, clase) {
    const trazo = TRAZOS[nombre] || TRAZOS.info;
    return '<svg class="' + (clase || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + trazo + "</svg>";
  }

  /* ---------- utilidades ---------- */

  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function iniciales(nombre) {
    return nombre.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  }

  function saludo() {
    const h = new Date().getHours();
    if (h < 12) return "Buenos días";
    if (h < 19) return "Buenas tardes";
    return "Buenas noches";
  }

  function capitalizar(t) {
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function hoyISO() { return fechaISO(new Date()); }

  function estadoPrograma(p) {
    const hoy = hoyISO();
    if (p.fecha > hoy) return { clave: "programado", texto: "Programado", chip: "chip--neutro" };
    if (p.fecha < hoy) return { clave: "finalizado", texto: "Finalizado", chip: "chip--neutro" };
    const ahora = new Date();
    const min = ahora.getHours() * 60 + ahora.getMinutes();
    if (min >= aMinutos(p.inicio) && min < aMinutos(p.fin)) return { clave: "vivo", texto: "Al aire", chip: "chip--vivo" };
    if (min < aMinutos(p.inicio)) return { clave: "programado", texto: "Programado", chip: "chip--neutro" };
    return { clave: "finalizado", texto: "Finalizado", chip: "chip--neutro" };
  }

  function programasDe(fecha) {
    return estado.programas
      .filter((p) => p.fecha === fecha)
      .sort((a, b) => aMinutos(a.inicio) - aMinutos(b.inicio));
  }

  function programasHoy() { return programasDe(hoyISO()); }

  function estaLeido(p) { return Boolean(estado.leidos[p.id]); }

  function conGuion(lista) { return lista.filter((p) => Array.isArray(p.guion) && p.guion.length); }

  function pendientesHoy() { return conGuion(programasHoy()).filter((p) => !estaLeido(p)); }

  function programaEnFoco() {
    const lista = programasHoy();
    if (!lista.length) return null;
    const vivo = lista.find((p) => estadoPrograma(p).clave === "vivo");
    if (vivo) return { programa: vivo, etiqueta: "Al aire ahora" };
    const proximo = lista.find((p) => estadoPrograma(p).clave === "programado");
    if (proximo) return { programa: proximo, etiqueta: "Próximo al aire" };
    return { programa: lista[lista.length - 1], etiqueta: "Último programa del día" };
  }

  function pesoLegible(bytes) {
    if (!bytes || Number.isNaN(bytes)) return "Archivo de demostración";
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1).replace(".", ",") + " MB";
  }

  /* ---------- estructura de vistas ---------- */

  const VISTAS = {
    inicio: { titulo: "Inicio", migaja: "Panel de trabajo", roles: ["director", "locutor"], icono: "inicio" },
    agenda: { titulo: "Agenda de programación", migaja: "Operación diaria", roles: ["director"], icono: "agenda" },
    subir: { titulo: "Subir programa", migaja: "Operación diaria", roles: ["director"], icono: "subir" },
    hoy: { titulo: "Programas de hoy", migaja: "Mi jornada", roles: ["locutor"], icono: "hoy" },
    guiones: { titulo: "Guiones", migaja: "Mi jornada", roles: ["locutor"], icono: "guiones" },
    usuarios: { titulo: "Usuarios e invitaciones", migaja: "Administración", roles: ["director"], icono: "usuarios" },
    seguridad: { titulo: "Seguridad", migaja: "Administración", roles: ["director", "locutor"], icono: "seguridad" },
  };

  const GRUPOS = [
    { nombre: "Panel", vistas: ["inicio"] },
    { nombre: "Operación diaria", vistas: ["agenda", "subir"] },
    { nombre: "Mi jornada", vistas: ["hoy", "guiones"] },
    { nombre: "Administración", vistas: ["usuarios"] },
    { nombre: "Protección", vistas: ["seguridad"] },
  ];

  let vistaActual = "inicio";
  let diaOffset = 0;
  let filtroGuiones = "todos";
  let archivoElegido = null;

  const esDirector = () => estado.sesion && estado.sesion.rol === "director";

  /* ---------- avisos flotantes ---------- */

  function avisar(mensaje, tipo) {
    const cont = $("#avisos");
    if (!cont) return;
    const t = (tipo || "ok");
    const icono = t === "error" ? "alerta" : t === "info" ? "info" : "check";
    const el = document.createElement("div");
    el.className = "toast toast--" + t;
    el.innerHTML = ico(icono) + "<span>" + esc(mensaje) + "</span>";
    cont.appendChild(el);
    setTimeout(() => {
      el.classList.add("saliendo");
      setTimeout(() => el.remove(), 220);
    }, 3800);
  }

  /* ---------- modal ---------- */

  const modal = { el: null, cuerpo: null, pie: null, titulo: null, etiqueta: null };

  function abrirModal(opciones) {
    modal.el = $("#modal");
    modal.cuerpo = $("#modal-cuerpo");
    modal.pie = $("#modal-pie");
    $("#modal-titulo").textContent = opciones.titulo || "";
    $("#modal-etiqueta").textContent = opciones.etiqueta || "";
    modal.cuerpo.innerHTML = opciones.html || "";
    modal.pie.innerHTML = opciones.pie || "";
    modal.el.hidden = false;
    document.body.style.overflow = "hidden";
    const enfocar = modal.el.querySelector("[data-foco]") || modal.el.querySelector(".modal__cerrar");
    if (enfocar) enfocar.focus();
  }

  function cerrarModal() {
    if (!modal.el) return;
    modal.el.hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- acceso ---------- */

  function iniciarSesion(usuario) {
    estado.sesion = usuario;
    $("#pantalla-acceso").hidden = true;
    $("#app").hidden = false;
    $("#sesion-nombre").textContent = usuario.nombre;
    $("#sesion-rol").textContent = usuario.rol === "director" ? "Director · " + usuario.cargo.replace(/^Director(a)?\s*(de\s*)?/i, "") : "Locutor · " + usuario.cargo.replace(/^Locutor(a)?\s*·?\s*/i, "");
    $("#sesion-avatar").textContent = iniciales(usuario.nombre);
    const p = $("#pastilla-rol");
    p.innerHTML = (usuario.rol === "director" ? "Director" : "Locutor");
    $("#pastilla-fecha").textContent = capitalizar(fechaLarga(new Date()));
    pintarNav();
    irA("inicio", true);
    avisar("Bienvenido, " + usuario.nombre.split(" ")[0] + ". Sesión simulada iniciada.", "ok");
  }

  function salir() {
    estado.sesion = null;
    cerrarModal();
    $("#app").hidden = true;
    $("#pantalla-acceso").hidden = false;
    $("#barra").classList.remove("abierta");
    $("#velo").hidden = true;
    document.body.style.overflow = "";
    $("#form-acceso").reset();
    $("#contrasena").type = "password";
    $("#ver-contrasena").textContent = "Ver";
    if (location.hash) {
      try { history.replaceState(null, "", "#"); } catch (e) { /* file:// sin historial */ }
    }
    avisar("Sesión cerrada. Prototipo sin conexión real.", "info");
  }

  function validarAcceso(correo, clave) {
    let ok = true;
    const eCorreo = $("#error-correo");
    const eClave = $("#error-contrasena");
    eCorreo.hidden = true;
    eClave.hidden = true;
    $("#correo").removeAttribute("aria-invalid");
    $("#contrasena").removeAttribute("aria-invalid");

    if (!correo) {
      eCorreo.textContent = "Escribe tu correo institucional.";
      eCorreo.hidden = false;
      $("#correo").setAttribute("aria-invalid", "true");
      ok = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
      eCorreo.textContent = "El correo no tiene un formato válido.";
      eCorreo.hidden = false;
      $("#correo").setAttribute("aria-invalid", "true");
      ok = false;
    }
    if (!clave) {
      eClave.textContent = "Escribe tu contraseña.";
      eClave.hidden = false;
      $("#contrasena").setAttribute("aria-invalid", "true");
      ok = false;
    }
    return ok;
  }

  function manejarAcceso(ev) {
    ev.preventDefault();
    const correo = $("#correo").value.trim().toLowerCase();
    const clave = $("#contrasena").value;
    if (!validarAcceso(correo, clave)) return;

    const usuario = estado.usuarios.find((u) => u.correo.toLowerCase() === correo);
    const eClave = $("#error-contrasena");

    if (!usuario) {
      eClave.textContent = "No encontramos una cuenta con ese correo. Las cuentas se crean solo por invitación.";
      eClave.hidden = false;
      $("#contrasena").setAttribute("aria-invalid", "true");
      return;
    }
    if (usuario.clave !== clave) {
      eClave.textContent = "La contraseña no coincide. Verifica y vuelve a intentarlo.";
      eClave.hidden = false;
      $("#contrasena").setAttribute("aria-invalid", "true");
      return;
    }
    if (usuario.estado === "invitado") {
      eClave.textContent = "Tu invitación todavía no está activada. Pide a la dirección que la reenvíe.";
      eClave.hidden = false;
      return;
    }
    if (usuario.estado === "suspendido") {
      eClave.textContent = "Esta cuenta está suspendida. Contacta con la dirección del centro.";
      eClave.hidden = false;
      return;
    }
    iniciarSesion(usuario);
  }

  /* ---------- navegación ---------- */

  function pintarNav() {
    const rol = estado.sesion.rol;
    const cont = $("#nav-principal");
    let html = "";
    GRUPOS.forEach((grupo) => {
      const visibles = grupo.vistas.filter((v) => VISTAS[v].roles.includes(rol));
      if (!visibles.length) return;
      html += '<p class="nav__grupo">' + esc(grupo.nombre) + "</p>";
      visibles.forEach((v) => {
        let insignia = "";
        if (v === "usuarios") {
          const n = estado.invitaciones.filter((i) => i.estado === "pendiente").length;
          if (n) insignia = '<span class="nav__insignia">' + n + "</span>";
        }
        if (v === "hoy" || v === "guiones") {
          const n = pendientesHoy().length;
          if (n) insignia = '<span class="nav__insignia">' + n + "</span>";
        }
        html += '<button type="button" class="nav__enlace' + (vistaActual === v ? " activo" : "") + '" data-vista="' + v + '">' +
          ico(VISTAS[v].icono) + '<span class="nav__texto">' + esc(VISTAS[v].titulo) + "</span>" + insignia + "</button>";
      });
    });
    cont.innerHTML = html;
  }

  function irA(vista, silencioso) {
    if (!estado.sesion) return;
    const conf = VISTAS[vista];
    if (!conf || !conf.roles.includes(estado.sesion.rol)) {
      avisar("Esa sección no está disponible para tu rol.", "error");
      vista = "inicio";
    }
    vistaActual = vista;
    diaOffset = 0;
    filtroGuiones = "todos";
    const vistaEl = $("#vista");
    vistaEl.innerHTML = PINTAR[vista]();
    $("#titulo-vista").textContent = VISTAS[vista].titulo;
    $("#migaja").textContent = VISTAS[vista].migaja;
    pintarNav();
    cerrarMenu();
    try {
      if (location.hash !== "#/" + vista) history.replaceState(null, "", "#/" + vista);
    } catch (e) { /* algunos navegadores no permiten cambiar el hash en file:// */ }
    if (!silencioso) {
      vistaEl.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function abrirMenu() {
    $("#barra").classList.add("abierta");
    $("#velo").hidden = false;
  }

  function cerrarMenu() {
    $("#barra").classList.remove("abierta");
    $("#velo").hidden = true;
  }

  /* ---------- fragmentos reutilizables ---------- */

  function filaAgenda(p, opciones) {
    const op = opciones || {};
    const e = estadoPrograma(p);
    const leido = estaLeido(p);
    let chipGuion = '<span class="chip chip--neutro">Sin guion</span>';
    if (p.guion) {
      chipGuion = leido
        ? '<span class="chip chip--ok">' + ico("check") + "Leído</span>"
        : '<span class="chip chip--warn">Guion pendiente</span>';
    }
    const acciones = [];
    if (p.guion) {
      acciones.push('<button type="button" class="boton boton--tenue boton--pequeno" data-accion="ver-guion" data-id="' + p.id + '">' + ico("ojo") + "Ver guion</button>");
    }
    if (p.archivo) {
      acciones.push('<button type="button" class="boton boton--tenue boton--pequeno" data-accion="abrir-archivo" data-id="' + p.id + '" title="' + esc(p.archivo.nombre) + '">' + ico("archivo") + "Archivo</button>");
    }
    if (op.acciones !== false && acciones.length === 0) {
      acciones.push('<span class="chip chip--neutro">Pendiente</span>');
    }
    return '<div class="agenda__fila' + (e.clave === "vivo" ? " agenda__fila--vivo" : "") + '">' +
      '<div class="agenda__hora"><strong>' + esc(p.inicio) + "</strong><span>" + esc(p.fin) + "</span></div>" +
      '<div class="agenda__datos">' +
      '<p class="agenda__titulo">' + esc(p.titulo) + "</p>" +
      '<p class="agenda__meta"><span>' + esc(p.conductor) + '</span><span class="sep"></span><span>' + esc(p.categoria) + "</span><span class=\"sep\"></span><span>" + esc(p.descripcion) + "</span></p>" +
      "</div>" +
      '<div class="agenda__estado"><span class="chip ' + e.chip + '">' + (e.clave === "vivo" ? '<span class="punto-vivo"></span>' : "") + e.texto + "</span>" + chipGuion + acciones.join("") + "</div>" +
      "</div>";
  }

  function tarjetaPrograma(p) {
    const e = estadoPrograma(p);
    const leido = estaLeido(p);
    let estadoGuion;
    if (!p.guion) estadoGuion = '<span class="chip chip--neutro">Guion en preparación</span>';
    else if (leido) estadoGuion = '<span class="chip chip--ok">' + ico("check") + "Leído</span>";
    else estadoGuion = '<span class="chip chip--warn">Sin leer</span>';

    const botones = [];
    if (p.guion) {
      botones.push('<button type="button" class="boton boton--primario boton--pequeno" data-accion="ver-guion" data-id="' + p.id + '">' + ico("ojo") + "Abrir guion</button>");
      botones.push('<button type="button" class="boton boton--fantasma boton--pequeno" data-accion="descargar-guion" data-id="' + p.id + '">' + ico("descargar") + "Descargar</button>");
      botones.push('<button type="button" class="boton boton--tenue boton--pequeno" data-accion="alternar-leido" data-id="' + p.id + '">' + ico(leido ? "refrescar" : "check") + (leido ? "Marcar pendiente" : "Marcar leído") + "</button>");
    } else {
      botones.push('<button type="button" class="boton boton--fantasma boton--pequeno" data-accion="abrir-archivo" data-id="' + p.id + '"' + (p.archivo ? "" : " disabled") + ">" + ico("archivo") + "Ver archivo</button>");
    }

    return '<article class="programa' + (e.clave === "vivo" ? " programa--vivo" : "") + '">' +
      '<div class="programa__top"><span class="programa__hora">' + esc(p.inicio) + " <span>· " + esc(p.fin) + "</span></span>" +
      '<span class="chip ' + e.chip + '">' + (e.clave === "vivo" ? '<span class="punto-vivo"></span>' : "") + e.texto + "</span></div>" +
      "<h3>" + esc(p.titulo) + "</h3>" +
      '<p class="programa__desc">' + esc(p.descripcion) + "</p>" +
      '<div class="programa__meta"><span>' + ico("usuario") + esc(p.conductor) + "</span><span>" + ico("musica") + esc(p.categoria) + "</span></div>" +
      '<div class="programa__top">' + estadoGuion + (p.archivo ? '<span class="chip chip--marca">' + ico("archivo") + "Archivo listo</span>" : "") + "</div>" +
      '<div class="programa__acciones">' + botones.join("") + "</div>" +
      "</article>";
  }

  function avisoSeguridadCompacto() {
    return '<div class="aviso aviso--seguridad">' + ico("seguridad") +
      "<span><strong>Acceso restringido.</strong> Solo los directores pueden invitar usuarios nuevos. El resto del equipo entra con la cuenta que recibe por invitación.</span></div>";
  }

  /* ---------- vista: inicio ---------- */

  function vistaInicio() {
    const u = estado.sesion;
    const lista = programasHoy();
    const guionesHoy = conGuion(lista);
    const pendientes = guionesHoy.filter((p) => !estaLeido(p));
    const foco = programaEnFoco();
    const director = u.rol === "director";
    const invitacionesPendientes = estado.invitaciones.filter((i) => i.estado === "pendiente").length;

    const hero = '<section class="hero">' +
      '<div class="hero__texto">' +
      '<p class="hero__saludo">' + capitalizar(fechaLarga(new Date())) + "</p>" +
      "<h2>" + saludo() + ", " + esc(u.nombre.split(" ")[0]) + "</h2>" +
      '<p class="hero__desc">' + (director
        ? "Este es el pulso de la emisora hoy: la parrilla, los guiones y el equipo, en un solo lugar."
        : "Tu jornada al aire, con los guiones listos para leer y el estado de cada programa.") + "</p>" +
      '<div class="hero__acciones">' +
      (director
        ? '<button type="button" class="boton boton--ambar" data-vista="subir">' + ico("subir") + "Subir un programa</button>" +
          '<button type="button" class="boton boton--claro" data-vista="agenda">' + ico("agenda") + "Ver agenda</button>"
        : '<button type="button" class="boton boton--ambar" data-vista="hoy">' + ico("hoy") + "Programas de hoy</button>" +
          '<button type="button" class="boton boton--claro" data-vista="guiones">' + ico("guiones") + "Abrir guiones</button>") +
      "</div></div>" +
      (foco
        ? '<div class="hero__al-aire"><p class="fila-vivo">' +
          (foco.etiqueta === "Al aire ahora" ? '<span class="punto-vivo"></span>' : ico("reloj")) + esc(foco.etiqueta) + "</p>" +
          "<strong>" + esc(foco.programa.titulo) + "</strong>" +
          '<span class="hero__hora">' + esc(foco.programa.inicio) + " – " + esc(foco.programa.fin) + " · " + esc(foco.programa.conductor) + "</span></div>"
        : '<div class="hero__al-aire"><p class="fila-vivo">' + ico("info") + "Sin programación</p><strong>Parrilla libre</strong><span class=\"hero__hora\">No hay programas para hoy.</span></div>") +
      "</section>";

    const kpisDirector = [
      { icono: "hoy", label: "Programas hoy", valor: lista.length, nota: "en la parrilla del día", tono: "" },
      { icono: "guiones", label: "Guiones pendientes", valor: pendientes.length, nota: "de " + guionesHoy.length + " guiones disponibles", tono: "ambar" },
      { icono: "subir", label: "Archivos subidos", valor: estado.subidos.length + 3, nota: "audios y guiones en el servidor simulado", tono: "ok" },
      { icono: "usuarios", label: "Invitaciones", valor: invitacionesPendientes, nota: "pendientes de aceptar", tono: "" },
    ];
    const kpisLocutor = [
      { icono: "hoy", label: "Programas hoy", valor: lista.length, nota: "en la parrilla del día", tono: "" },
      { icono: "guiones", label: "Guiones disponibles", valor: guionesHoy.length, nota: "listos para leer", tono: "ok" },
      { icono: "check", label: "Guiones leídos", valor: guionesHoy.length - pendientes.length, nota: "de " + guionesHoy.length + " disponibles", tono: "ambar" },
      { icono: "reloj", label: "Pendientes", valor: pendientes.length, nota: "por revisar antes de salir al aire", tono: "" },
    ];

    const kpis = (director ? kpisDirector : kpisLocutor).map((k) =>
      '<article class="kpi"><div class="kpi__cabecera"><span class="kpi__label">' + esc(k.label) + "</span>" +
      '<span class="kpi__icono' + (k.tono ? " kpi__icono--" + k.tono : "") + '">' + ico(k.icono) + "</span></div>" +
      '<p class="kpi__valor">' + k.valor + '</p><p class="kpi__nota">' + esc(k.nota) + "</p></article>").join("");

    const agendaHoy = lista.length
      ? '<div class="agenda">' + lista.slice(0, 5).map((p) => filaAgenda(p, { acciones: false })).join("") + "</div>"
      : '<div class="vacio"><span class="vacio__icono">' + ico("agenda") + "</span><strong>Sin programas para hoy</strong><p>La parrilla está libre. Puedes subir un programa nuevo desde la sección correspondiente.</p></div>";

    const panelGuiones = director
      ? '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Guiones pendientes</h3><p>Seguimiento de lectura del equipo</p></div>' +
        '<button type="button" class="boton boton--tenue boton--pequeno" data-vista="agenda">Ver agenda ' + ico("flecha") + "</button></div>" +
        '<div class="panel__cuerpo panel__cuerpo--sin-relleno">' +
        (pendientes.length
          ? '<div class="agenda">' + pendientes.map((p) =>
            '<div class="agenda__fila"><div class="agenda__hora"><strong>' + esc(p.inicio) + "</strong><span>" + esc(p.fin) + "</span></div>" +
            '<div class="agenda__datos"><p class="agenda__titulo">' + esc(p.titulo) + '</p><p class="agenda__meta"><span>' + esc(p.conductor) + '</span><span class="sep"></span><span>Guion sin leer</span></p></div>' +
            '<div class="agenda__estado"><span class="chip chip--warn">Pendiente</span></div></div>').join("") + "</div>"
          : '<div class="vacio"><span class="vacio__icono">' + ico("check") + "</span><strong>Todo al día</strong><p>No quedan guiones pendientes de lectura entre los programas de hoy.</p></div>") +
        "</div></section>"
      : '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Tus guiones de hoy</h3><p>' +
        (guionesHoy.length - pendientes.length) + " de " + guionesHoy.length + " leídos</p></div>" +
        '<button type="button" class="boton boton--tenue boton--pequeno" data-vista="guiones">Ver todos ' + ico("flecha") + "</button></div>" +
        '<div class="panel__cuerpo panel__cuerpo--sin-relleno">' +
        (guionesHoy.length
          ? '<div class="agenda">' + guionesHoy.slice(0, 4).map((p) => {
            const leido = estaLeido(p);
            return '<div class="agenda__fila"><div class="agenda__hora"><strong>' + esc(p.inicio) + "</strong><span>" + esc(p.fin) + "</span></div>" +
              '<div class="agenda__datos"><p class="agenda__titulo">' + esc(p.titulo) + '</p><p class="agenda__meta"><span>' + esc(p.conductor) + '</span><span class="sep"></span><span>' + esc(p.categoria) + "</span></p></div>" +
              '<div class="agenda__estado">' + (leido ? '<span class="chip chip--ok">' + ico("check") + "Leído</span>" : '<span class="chip chip--warn">Sin leer</span>') +
              '<button type="button" class="boton boton--tenue boton--pequeno" data-accion="ver-guion" data-id="' + p.id + '">Abrir</button></div></div>';
          }).join("") + "</div>"
          : '<div class="vacio"><span class="vacio__icono">' + ico("guiones") + "</span><strong>Sin guiones hoy</strong><p>Cuando la dirección publique un guion aparecerá aquí.</p></div>") +
        "</div></section>";

    const panelLateral = director
      ? '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Invitaciones y accesos</h3><p>Solo la dirección puede invitar</p></div>' +
        '<button type="button" class="boton boton--tenue boton--pequeno" data-vista="usuarios">' + ico("usuarios") + "Gestionar</button></div>" +
        '<div class="panel__cuerpo" style="display:flex;flex-direction:column;gap:14px">' +
        '<div class="seguridad-grid">' +
        '<div class="seg-item"><span class="seg-item__icono">' + ico("usuarios") + '</span><div class="seg-item__datos"><strong>' + estado.usuarios.length + " usuarios</strong><p>" + estado.usuarios.filter((x) => x.rol === "director").length + " directores · " + estado.usuarios.filter((x) => x.rol === "locutor").length + " locutores</p></div></div>" +
        '<div class="seg-item"><span class="seg-item__icono seg-item__icono--alerta">' + ico("correo") + '</span><div class="seg-item__datos"><strong>' + invitacionesPendientes + ' invitaciones</strong><p>Pendientes de aceptar</p></div></div>' +
        "</div>" + avisoSeguridadCompacto() + "</div></section>"
      : '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Tu acceso</h3><p>Estado de la cuenta</p></div></div>' +
        '<div class="panel__cuerpo" style="display:flex;flex-direction:column;gap:14px">' +
        '<div class="seguridad-grid">' +
        '<div class="seg-item"><span class="seg-item__icono">' + ico("llave") + '</span><div class="seg-item__datos"><strong>Doble paso</strong><p>' + (u.doblePaso ? "Activado en este dispositivo" : "Recomendado activarlo") + '</p></div></div>' +
        '<div class="seg-item"><span class="seg-item__icono seg-item__icono--neutro">' + ico("reloj") + '</span><div class="seg-item__datos"><strong>Último acceso</strong><p>' + esc(u.ultimoAcceso) + "</p></div></div>" +
        "</div>" + avisoSeguridadCompacto() +
        '<button type="button" class="boton boton--fantasma boton--bloque" data-vista="seguridad">' + ico("seguridad") + "Ver recomendaciones de seguridad</button>" +
        "</div></section>";

    const actividadHtml = '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Actividad reciente</h3><p>Movimientos del equipo en el portal</p></div>' +
      '<span class="chip chip--marca">Simulada</span></div><div class="panel__cuerpo"><div class="recomendaciones">' +
      actividadDemo().map((a) =>
        '<div class="recomendacion"><span class="recomendacion__num">' + ico(a.icono) + "</span>" +
        '<div class="recomendacion__texto"><strong>' + esc(a.texto) + "</strong><br><span style=\"font-size:11.5px;color:var(--tinta-tenue)\">" + esc(a.hora) + "</span></div></div>").join("") +
      "</div></div></section>";

    return hero +
      '<div class="kpis">' + kpis + "</div>" +
      '<div class="rejilla rejilla--2">' +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Agenda de hoy</h3><p>' + lista.length + " programas · " + capitalizar(fechaLarga(new Date())) + "</p></div>" +
      '<button type="button" class="boton boton--tenue boton--pequeno" data-vista="' + (director ? "agenda" : "hoy") + '">Ver completa ' + ico("flecha") + "</button></div>" +
      '<div class="panel__cuerpo panel__cuerpo--sin-relleno">' + agendaHoy + "</div></section>" +
      '<div style="display:flex;flex-direction:column;gap:18px;min-width:0">' + panelGuiones + panelLateral + "</div>" +
      "</div>" +
      '<div class="rejilla">' + actividadHtml + "</div>";
  }

  function actividadDemo() {
    const base = [
      { icono: "ojo", texto: "Daymara Cruz abrió el guion de «Son Pinareño»", hora: "Hace 12 minutos" },
      { icono: "subir", texto: "Se subió el audio de «Buenos días, Pinar»", hora: "Hace 48 minutos" },
      { icono: "agenda", texto: "Ernesto Bravo actualizó la parrilla del jueves", hora: "Hace 2 horas" },
      { icono: "correo", texto: "Invitación enviada a ana.leal@radioguama.cu", hora: "Hace 5 horas" },
    ];
    if (estado.subidos.length) {
      const ultimo = estado.subidos[estado.subidos.length - 1];
      base.unshift({ icono: "check", texto: "Subida registrada: «" + ultimo.titulo + "»", hora: "Ahora mismo" });
    }
    return base.slice(0, 5);
  }

  /* ---------- vista: agenda (director) ---------- */

  function vistaAgenda() {
    const fecha = fechaISO(sumarDias(new Date(), diaOffset));
    const lista = programasDe(fecha);
    const guionesListos = conGuion(lista).length;
    const conArchivo = lista.filter((p) => p.archivo).length;
    const vivos = lista.filter((p) => estadoPrograma(p).clave === "vivo").length;

    const etiquetas = [
      { off: 0, texto: "Hoy" },
      { off: 1, texto: "Mañana" },
      { off: 2, texto: "Pasado mañana" },
    ];

    return '<div class="panel"><div class="panel__cabecera">' +
      '<div class="panel__titulo"><h3>Parrilla de programación</h3><p>' + capitalizar(fechaLarga(sumarDias(new Date(), diaOffset))) + "</p></div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<div class="segmentos" role="tablist" aria-label="Día de la agenda">' +
      etiquetas.map((e) => '<button type="button" role="tab" aria-selected="' + (diaOffset === e.off) + '" class="segmento' + (diaOffset === e.off ? " activo" : "") + '" data-accion="cambiar-dia" data-offset="' + e.off + '">' + e.texto + "</button>").join("") +
      "</div>" +
      '<button type="button" class="boton boton--primario boton--pequeno" data-vista="subir">' + ico("mas") + "Subir programa</button>" +
      "</div></div>" +
      '<div class="resumen-dia"><span><b>' + lista.length + "</b> programas</span><span><b>" + vivos + "</b> al aire</span><span><b>" + guionesListos + "</b> guiones listos</span><span><b>" + conArchivo + "</b> archivos adjuntos</span></div>" +
      '<div class="panel__cuerpo panel__cuerpo--sin-relleno">' +
      (lista.length
        ? '<div class="agenda">' + lista.map((p) => filaAgenda(p)).join("") + "</div>"
         : "<div class=\"vacio\"><span class=\"vacio__icono\">" + ico("agenda") + "</span><strong>No hay programas este día</strong><p>Puedes subir un programa y quedará registrado en esta fecha.</p><div style=\"margin-top:8px\"><button type=\"button\" class=\"boton boton--primario boton--pequeno\" data-vista=\"subir\">" + ico("mas") + "Subir programa</button></div></div>") +
      "</div></div>" +
      '<div class="rejilla rejilla--2">' +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Últimas subidas</h3><p>Formulario simulado de programas y archivos</p></div></div><div class="panel__cuerpo panel__cuerpo--sin-relleno">' +
      (estado.subidos.length
        ? '<div class="agenda">' + estado.subidos.slice().reverse().slice(0, 4).map((p) =>
          '<div class="agenda__fila"><div class="agenda__hora"><strong>' + esc(fechaCorta(p.fecha)) + "</strong><span>" + esc(p.inicio) + "</span></div>" +
          '<div class="agenda__datos"><p class="agenda__titulo">' + esc(p.titulo) + '</p><p class="agenda__meta"><span>' + esc(p.archivo ? p.archivo.nombre : "Sin archivo") + "</span></p></div>" +
          '<div class="agenda__estado"><span class="chip chip--ok">Subido</span></div></div>').join("") + "</div>"
        : '<div class="vacio"><span class="vacio__icono">' + ico("nube") + "</span><strong>Aún no hay subidas</strong><p>Los programas que subas desde el formulario aparecerán aquí y en la agenda.</p></div>") +
      "</div></section>" +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Notas de la dirección</h3><p>Recordatorios para el equipo</p></div></div><div class="panel__cuerpo"><div class="recomendaciones">' +
      '<div class="recomendacion"><span class="recomendacion__num">1</span><div class="recomendacion__texto">Publicar los guiones del día siguiente antes de las <strong>18:00</strong> para que el equipo pueda revisarlos.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">2</span><div class="recomendacion__texto">Los archivos de audio deben subirse con el nombre del programa y la fecha, sin acentos ni espacios.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">3</span><div class="recomendacion__texto">Solo la dirección crea cuentas nuevas. Las invitaciones caducan a los <strong>7 días</strong>.</div></div>' +
      "</div></div></section></div>";
  }

  /* ---------- vista: subir programa ---------- */

  function opcionesConductores(seleccionado) {
    return estado.usuarios
      .filter((u) => u.rol === "locutor" || u.rol === "director")
      .map((u) => '<option value="' + esc(u.nombre) + '"' + (u.nombre === seleccionado ? " selected" : "") + ">" + esc(u.nombre) + " · " + esc(u.rol === "director" ? "Director" : "Locutor") + "</option>")
      .join("");
  }

  const CATEGORIAS = ["Magazine matutino", "Magazine vespertino", "Informativo", "Cultural", "Música", "Salud", "Deportes", "Divulgación", "Social"];

  function vistaSubir() {
    const hoy = hoyISO();
    return '<div class="rejilla rejilla--2" style="margin-top:0">' +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Nuevo programa o archivo</h3><p>Los datos se guardan solo en este navegador</p></div><span class="chip chip--marca">Simulación</span></div>' +
      '<div class="panel__cuerpo">' +
      '<form class="formulario" id="form-subida" novalidate>' +
      '<div class="formulario__rejilla">' +
      '<div class="campo formulario__ancho"><label for="sub-titulo">Nombre del programa *</label><input id="sub-titulo" name="titulo" type="text" maxlength="70" placeholder="Ej.: Buenos días, Pinar" /><p class="campo__error" id="err-sub-titulo" hidden></p></div>' +
      '<div class="campo"><label for="sub-fecha">Fecha de emisión *</label><input id="sub-fecha" name="fecha" type="date" min="' + hoy + '" value="' + hoy + '" /><p class="campo__error" id="err-sub-fecha" hidden></p></div>' +
      '<div class="campo"><label for="sub-hora">Hora de inicio *</label><input id="sub-hora" name="hora" type="time" value="09:00" /><p class="campo__error" id="err-sub-hora" hidden></p></div>' +
      '<div class="campo"><label for="sub-duracion">Duración</label><select id="sub-duracion" name="duracion"><option value="30">30 minutos</option><option value="45">45 minutos</option><option value="60" selected>1 hora</option><option value="90">1 hora 30 min</option><option value="120">2 horas</option></select></div>' +
      '<div class="campo"><label for="sub-conductor">Conductor</label><select id="sub-conductor" name="conductor">' + opcionesConductores(estado.sesion.nombre) + "</select></div>" +
      '<div class="campo formulario__ancho"><label for="sub-categoria">Categoría</label><select id="sub-categoria" name="categoria">' + CATEGORIAS.map((c) => "<option>" + c + "</option>").join("") + "</select></div>" +
      '<div class="campo formulario__ancho"><label for="sub-descripcion">Descripción breve</label><textarea id="sub-descripcion" name="descripcion" maxlength="180" placeholder="De qué trata el programa, invitados o secciones principales…"></textarea><p class="campo__ayuda">Máximo 180 caracteres. Aparecerá en la agenda del equipo.</p></div>' +
      "</div>" +
      '<div class="campo"><label>Archivo del programa</label>' +
      '<div class="archivo" id="zona-archivo">' +
      '<span class="archivo__icono">' + ico("nube") + "</span>" +
      "<strong>Arrastra un audio o guion aquí</strong>" +
      "<span>MP3, WAV, PDF, DOCX o TXT · hasta 50 MB (simulado)</span>" +
      '<input type="file" id="sub-archivo" name="archivo" accept=".mp3,.wav,.m4a,.ogg,.pdf,.doc,.docx,.txt" aria-label="Seleccionar archivo del programa" />' +
      "</div></div>" +
      '<div class="progreso" id="progreso-subida" hidden><div class="progreso__texto"><span id="progreso-etiqueta">Preparando archivo…</span><span id="progreso-porcentaje">0 %</span></div><div class="progreso__pista"><div class="progreso__barra" id="progreso-barra"></div></div></div>' +
      '<label class="check"><input type="checkbox" id="sub-notificar" checked /><span>Notificar al locutor por correo (simulado)</span></label>' +
      '<div class="formulario__acciones">' +
      '<button type="button" class="boton boton--fantasma" data-accion="limpiar-subida">Limpiar</button>' +
      '<button type="submit" class="boton boton--primario" id="btn-subir">' + ico("subir") + "Simular subida</button>" +
      "</div></form></div></section>" +
      '<div style="display:flex;flex-direction:column;gap:18px;min-width:0">' +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Cómo funciona</h3><p>Flujo de la subida en el prototipo</p></div></div><div class="panel__cuerpo"><div class="recomendaciones">' +
      '<div class="recomendacion"><span class="recomendacion__num">1</span><div class="recomendacion__texto"><strong>Completa los datos.</strong> El nombre, la fecha y la hora son obligatorios.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">2</span><div class="recomendacion__texto"><strong>Adjunta el archivo.</strong> Si no eliges uno, se registrará un archivo de demostración.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">3</span><div class="recomendacion__texto"><strong>Al terminar</strong>, el programa aparece en la agenda de esa fecha y queda en «Últimas subidas».</div></div>' +
      "</div></div></section>" +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Subidas recientes</h3><p>En este navegador</p></div></div><div class="panel__cuerpo panel__cuerpo--sin-relleno">' +
      (estado.subidos.length
        ? '<div class="agenda">' + estado.subidos.slice().reverse().slice(0, 5).map((p) =>
          '<div class="agenda__fila"><div class="agenda__hora"><strong>' + esc(fechaCorta(p.fecha)) + "</strong><span>" + esc(p.inicio) + "</span></div>" +
          '<div class="agenda__datos"><p class="agenda__titulo">' + esc(p.titulo) + '</p><p class="agenda__meta"><span>' + esc(p.archivo ? p.archivo.nombre : "Sin archivo") + "</span></p></div>" +
          '<div class="agenda__estado"><span class="chip chip--ok">Listo</span></div></div>').join("") + "</div>"
        : '<div class="vacio" style="padding:26px 18px"><span class="vacio__icono">' + ico("archivo") + "</span><strong>Sin subidas todavía</strong><p>Tu primera subida aparecerá aquí.</p></div>") +
      "</div></section>" +
      '<div class="aviso aviso--ambar">' + ico("info") + "<span>Prototipo sin backend: no se envía nada a internet ni se almacenan archivos reales.</span></div>" +
      "</div></div>";
  }

  /* ---------- vista: programas de hoy (locutor) ---------- */

  function vistaHoy() {
    const lista = programasHoy();
    const guionesHoy = conGuion(lista);
    const leidos = guionesHoy.filter(estaLeido).length;
    const pendientes = guionesHoy.length - leidos;
    const propias = lista.filter((p) => p.conductor === estado.sesion.nombre);

    return '<div class="panel" style="margin-bottom:18px"><div class="panel__cabecera">' +
      '<div class="panel__titulo"><h3>Jornada de hoy</h3><p>' + capitalizar(fechaLarga(new Date())) + " · " + lista.length + " programas al aire</p></div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
      '<span class="chip chip--ok">' + ico("check") + leidos + " leídos</span>" +
      '<span class="chip chip--warn">' + pendientes + " pendientes</span>" +
      "</div></div>" +
      '<div class="resumen-dia"><span>Tus programas hoy: <b>' + propias.length + "</b></span><span>Guiones disponibles: <b>" + guionesHoy.length + "</b></span><span>Sin leer: <b>" + pendientes + "</b></span></div>" +
      '<div class="panel__cuerpo"><div class="segmentos" role="tablist" aria-label="Filtrar por estado de lectura">' +
      [["todos", "Todos"], ["pendientes", "Sin leer"], ["leidos", "Leídos"]].map((f) =>
        '<button type="button" role="tab" aria-selected="' + (filtroGuiones === f[0]) + '" class="segmento' + (filtroGuiones === f[0] ? " activo" : "") + '" data-accion="filtrar-guiones" data-filtro="' + f[0] + '">' + f[1] + "</button>").join("") +
      "</div></div></div>" +
      (function () {
        let visibles = lista;
        if (filtroGuiones === "pendientes") visibles = lista.filter((p) => p.guion && !estaLeido(p));
        if (filtroGuiones === "leidos") visibles = lista.filter((p) => p.guion && estaLeido(p));
        if (!visibles.length) {
          return '<div class="panel"><div class="vacio"><span class="vacio__icono">' + ico("check") + "</span><strong>Nada por aquí</strong><p>No hay programas que coincidan con este filtro. Prueba con «Todos».</p></div></div>";
        }
        return '<div class="programas">' + visibles.map(tarjetaPrograma).join("") + "</div>";
      })();
  }

  /* ---------- vista: guiones (locutor) ---------- */

  function vistaGuiones() {
    const lista = conGuion(programasHoy());
    const pendientes = lista.filter((p) => !estaLeido(p));
    let visibles = lista;
    if (filtroGuiones === "pendientes") visibles = pendientes;
    if (filtroGuiones === "leidos") visibles = lista.filter(estaLeido);

    const filas = visibles.map((p) => {
      const leido = estaLeido(p);
      return '<div class="agenda__fila">' +
        '<div class="agenda__hora"><strong>' + esc(p.inicio) + "</strong><span>" + esc(p.fin) + "</span></div>" +
        '<div class="agenda__datos"><p class="agenda__titulo">' + esc(p.titulo) + "</p>" +
        '<p class="agenda__meta"><span>' + esc(p.conductor) + '</span><span class="sep"></span><span>' + esc(p.categoria) + "</span></p></div>" +
        '<div class="agenda__estado">' + (leido ? '<span class="chip chip--ok">' + ico("check") + "Leído</span>" : '<span class="chip chip--warn">Sin leer</span>') +
        '<button type="button" class="boton boton--primario boton--pequeno" data-accion="ver-guion" data-id="' + p.id + '">' + ico("ojo") + "Abrir</button>" +
        '<button type="button" class="boton boton--tenue boton--pequeno" data-accion="descargar-guion" data-id="' + p.id + '">' + ico("descargar") + "Descargar</button>" +
        '<button type="button" class="boton boton--tenue boton--pequeno" data-accion="alternar-leido" data-id="' + p.id + '">' + ico(leido ? "refrescar" : "check") + (leido ? "Pendiente" : "Leído") + "</button>" +
        "</div></div>";
    }).join("");

    return '<section class="panel"><div class="panel__cabecera">' +
      '<div class="panel__titulo"><h3>Guiones de hoy</h3><p>' + lista.length + " guiones · " + pendientes.length + " sin leer</p></div>" +
      '<div class="segmentos" role="tablist" aria-label="Filtrar guiones">' +
      [["todos", "Todos"], ["pendientes", "Sin leer"], ["leidos", "Leídos"]].map((f) =>
        '<button type="button" role="tab" aria-selected="' + (filtroGuiones === f[0]) + '" class="segmento' + (filtroGuiones === f[0] ? " activo" : "") + '" data-accion="filtrar-guiones" data-filtro="' + f[0] + '">' + f[1] + "</button>").join("") +
      "</div></div>" +
      '<div class="panel__cuerpo panel__cuerpo--sin-relleno">' +
      (visibles.length ? '<div class="agenda">' + filas + "</div>"
        : '<div class="vacio"><span class="vacio__icono">' + ico("guiones") + "</span><strong>Sin guiones en este filtro</strong><p>Cambia el filtro para ver el resto de los guiones del día.</p></div>") +
      "</div>" +
      '<div class="panel__pie"><span>Los guiones se publican desde la dirección del centro.</span><span class="chip chip--marca">' + ico("check") + (lista.length - pendientes.length) + " de " + lista.length + " leídos</span></div>" +
      "</section>" +
      '<div class="rejilla rejilla--iguales">' +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Antes de salir al aire</h3><p>Lista rápida para locutores</p></div></div><div class="panel__cuerpo"><div class="recomendaciones">' +
      '<div class="recomendacion"><span class="recomendacion__num">1</span><div class="recomendacion__texto">Lee el guion completo y confirma las <strong>horas de entrada y salida</strong>.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">2</span><div class="recomendacion__texto">Verifica los nombres de invitados y las cuñas musicales.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">3</span><div class="recomendacion__texto">Marca el guion como leído para que la dirección sepa que está revisado.</div></div>' +
      "</div></div></section>" +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Archivos del día</h3><p>AUDIOS Y DOCUMENTOS ADJUNTOS</p></div></div><div class="panel__cuerpo panel__cuerpo--sin-relleno">' +
      (function () {
        const conArchivo = programasHoy().filter((p) => p.archivo);
        if (!conArchivo.length) return '<div class="vacio" style="padding:26px 18px"><span class="vacio__icono">' + ico("archivo") + "</span><strong>Sin archivos</strong><p>Hoy no hay archivos adjuntos.</p></div>";
        return '<div class="agenda">' + conArchivo.map((p) =>
          '<div class="agenda__fila"><div class="agenda__hora"><strong>' + esc(p.inicio) + "</strong><span>" + esc(p.fin) + "</span></div>" +
          '<div class="agenda__datos"><p class="agenda__titulo">' + esc(p.archivo.nombre) + '</p><p class="agenda__meta"><span>' + esc(p.archivo.tipo) + '</span><span class="sep"></span><span>' + esc(p.archivo.tamano) + "</span></p></div>" +
          '<div class="agenda__estado"><button type="button" class="boton boton--tenue boton--pequeno" data-accion="abrir-archivo" data-id="' + p.id + '">' + ico("archivo") + "Abrir</button></div></div>").join("") + "</div>";
      })() +
      "</div></section></div>";
  }

  /* ---------- vista: usuarios e invitaciones (director) ---------- */

  function vistaUsuarios() {
    const pendientes = estado.invitaciones.filter((i) => i.estado === "pendiente");
    const filas = estado.usuarios.map((u) => {
      const chip = u.estado === "activo" ? "chip--ok" : u.estado === "invitado" ? "chip--warn" : "chip--neutro";
      const etiqueta = u.estado === "activo" ? "Activo" : u.estado === "invitado" ? "Invitación pendiente" : "Suspendido";
      const propio = u.id === estado.sesion.id;
      return "<tr>" +
        '<td><div class="celda-persona"><span class="avatar" style="background:#edf5f1;border-color:#cfe4d9;color:#0d453d">' + iniciales(u.nombre) + "</span><div><strong>" + esc(u.nombre) + (propio ? ' <span style="font-size:11px;color:var(--tinta-tenue)">(tú)</span>' : "") + "</strong><span>" + esc(u.correo) + "</span></div></div></td>" +
        "<td>" + esc(u.rol === "director" ? "Director" : "Locutor") + "</td>" +
        "<td>" + esc(u.cargo) + "</td>" +
        '<td><span class="chip ' + chip + '">' + etiqueta + "</span></td>" +
        '<td style="white-space:nowrap;color:var(--tinta-tenue);font-size:12.5px">' + esc(u.ultimoAcceso) + "</td>" +
        '<td><div class="celda-acciones">' +
        (propio ? '<span style="font-size:11.5px;color:var(--tinta-tenue)">Sesión actual</span>'
          : '<button type="button" class="boton boton--tenue boton--pequeno" data-accion="alternar-usuario" data-id="' + u.id + '">' + (u.estado === "activo" ? "Suspender" : "Activar") + "</button>") +
        "</div></td></tr>";
    }).join("");

    const invitacionesHtml = estado.invitaciones.length
      ? '<div class="lista-invitaciones">' + estado.invitaciones.map((i) => {
        const pendiente = i.estado === "pendiente";
        return '<div class="invitacion">' +
          '<span class="invitacion__icono">' + ico("correo") + "</span>" +
          '<div class="invitacion__datos"><strong>' + esc(i.correo) + "</strong><span>" + esc(i.rol === "director" ? "Director" : "Locutor") + " · enviada " + esc(i.enviada.toLowerCase()) + " · " + esc(i.caduca) + "</span></div>" +
          '<span class="chip ' + (pendiente ? "chip--warn" : "chip--neutro") + '">' + (pendiente ? "Pendiente" : "Caducada") + "</span>" +
          '<div class="celda-acciones">' +
          (pendiente
            ? '<button type="button" class="boton boton--tenue boton--pequeno" data-accion="reenviar-invitacion" data-id="' + i.id + '">' + ico("refrescar") + "Reenviar</button>" +
              '<button type="button" class="boton boton--tenue boton--pequeno boton--peligro" data-accion="revocar-invitacion" data-id="' + i.id + '">Revocar</button>'
            : '<button type="button" class="boton boton--tenue boton--pequeno" data-accion="revocar-invitacion" data-id="' + i.id + '">' + ico("basura") + "Eliminar</button>") +
          "</div></div>";
      }).join("") + "</div>"
      : '<div class="vacio"><span class="vacio__icono">' + ico("correo") + "</span><strong>Sin invitaciones</strong><p>Cuando invites a alguien, la invitación aparecerá aquí hasta que la acepte.</p></div>";

    return '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Usuarios del equipo</h3><p>' + estado.usuarios.length + " cuentas · " + estado.usuarios.filter((u) => u.estado === "activo").length + " activas</p></div>" +
      '<span class="chip chip--marca">' + ico("seguridad") + "Solo dirección</span></div>" +
      '<div class="tabla-envoltura"><table class="tabla"><thead><tr><th>Persona</th><th>Rol</th><th>Cargo</th><th>Estado</th><th>Último acceso</th><th style="text-align:right">Acciones</th></tr></thead><tbody>' + filas + "</tbody></table></div>" +
      "</section>" +
      '<div class="rejilla rejilla--2">' +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Invitar a un usuario</h3><p>Solo los directores pueden enviar invitaciones</p></div></div>' +
      '<div class="panel__cuerpo"><form class="formulario" id="form-invitacion" novalidate>' +
      '<div class="campo"><label for="inv-correo">Correo electrónico *</label><div class="campo__envoltorio">' + ico("correo", "campo__icono") + '<input id="inv-correo" name="correo" type="email" placeholder="nombre@radioguama.cu" autocomplete="off" /></div><p class="campo__error" id="err-inv-correo" hidden></p></div>' +
      '<div class="campo"><label for="inv-rol">Rol que tendrá</label><select id="inv-rol" name="rol"><option value="locutor">Locutor — consulta guiones y agenda del día</option><option value="director">Director — gestiona programas y usuarios</option></select></div>' +
      '<div class="campo"><label for="inv-mensaje">Mensaje de la invitación (opcional)</label><textarea id="inv-mensaje" name="mensaje" maxlength="200" placeholder="Ej.: Bienvenida al equipo de Radio Guamá. Tu usuario estará activo al aceptar la invitación."></textarea></div>' +
      '<div class="aviso">' + ico("info") + "<span>La invitación se simula: no se envía ningún correo real. Caduca a los 7 días.</span></div>" +
      '<div class="formulario__acciones"><button type="submit" class="boton boton--primario">' + ico("correo") + "Enviar invitación</button></div>" +
      "</form></div></section>" +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Invitaciones enviadas</h3><p>' + pendientes.length + " pendientes</p></div></div>" +
      '<div class="panel__cuerpo panel__cuerpo--sin-relleno">' + invitacionesHtml + "</div></section>" +
      '</div><div class="rejilla">' + avisoSeguridadCompacto() + "</div>";
  }

  /* ---------- vista: seguridad ---------- */

  function vistaSeguridad() {
    const u = estado.sesion;
    const invitacionesPendientes = estado.invitaciones.filter((i) => i.estado === "pendiente").length;
    const puntos = [
      { icono: "llave", estado: u.doblePaso ? "Activado" : "Pendiente", tono: u.doblePaso ? "" : "alerta", titulo: "Verificación en dos pasos", texto: u.doblePaso ? "Protege tu cuenta con un segundo factor al iniciar sesión." : "Actívala para reducir el riesgo de accesos no autorizados." },
      { icono: "reloj", estado: "Hace 34 días", tono: "alerta", titulo: "Contraseña", texto: "Se recomienda cambiarla cada 90 días y no reutilizarla en otros servicios." },
      { icono: "usuario", estado: "Activa", tono: "", titulo: "Sesión actual", texto: "Red interna del centro · navegador de este equipo." },
      { icono: "alerta", estado: "0 intentos", tono: "", titulo: "Intentos fallidos", texto: "Sin intentos fallidos en las últimas 24 horas." },
    ];

    if (esDirector()) {
      puntos.push({ icono: "correo", estado: invitacionesPendientes + " pendientes", tono: invitacionesPendientes ? "alerta" : "", titulo: "Invitaciones", texto: "Solo la dirección puede crear cuentas nuevas en el portal." });
    }
    puntos.push({ icono: "nube", estado: "Disponible", tono: "", titulo: "Respaldo de guiones", texto: "Copia de seguridad simulada de los guiones publicados." });

    return '<div class="rejilla rejilla--2" style="margin-top:0">' +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Estado de seguridad</h3><p>Revisión del acceso al portal</p></div><span class="chip chip--ok">' + ico("check") + "Nivel bueno" + "</span></div>" +
      '<div class="panel__cuerpo">' +
      '<div class="progreso" style="background:#f1f7f4"><div class="progreso__texto"><span>Protección de la cuenta</span><span>82 %</span></div><div class="progreso__pista"><div class="progreso__barra" style="width:82%"></div></div></div>' +
      '<div class="seguridad-grid" style="margin-top:16px">' +
      puntos.map((p) => '<div class="seg-item"><span class="seg-item__icono' + (p.tono ? " seg-item__icono--" + p.tono : "") + '">' + ico(p.icono) + "</span>" +
        '<div class="seg-item__datos"><strong>' + esc(p.titulo) + "</strong><p>" + esc(p.texto) + '</p><span class="seg-item__estado seg-item__estado--' + (p.tono === "alerta" ? "alerta" : "ok") + '">' + esc(p.estado) + "</span></div></div>").join("") +
      "</div></div></section>" +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Recomendaciones</h3><p>Buenas prácticas para el equipo</p></div></div><div class="panel__cuerpo"><div class="recomendaciones">' +
      '<div class="recomendacion"><span class="recomendacion__num">1</span><div class="recomendacion__texto"><strong>Activa la verificación en dos pasos</strong> en todas las cuentas con permisos de dirección.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">2</span><div class="recomendacion__texto"><strong>Usa contraseñas largas y únicas</strong>; nunca las compartas por teléfono ni por mensajería.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">3</span><div class="recomendacion__texto"><strong>No compartas tu sesión.</strong> Cada locutor debe entrar con su propia cuenta.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">4</span><div class="recomendacion__texto"><strong>Las invitaciones solo las envía la dirección.</strong> Desconfía de cualquier otro pedido de acceso.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">5</span><div class="recomendacion__texto"><strong>Cierra sesión</strong> al terminar en equipos compartidos de la cabina.</div></div>' +
      '<div class="recomendacion"><span class="recomendacion__num">6</span><div class="recomendacion__texto"><strong>Descarga guiones solo en dispositivos del centro</strong> y elimínalos cuando ya no los necesites.</div></div>' +
      "</div></div></section></div>" +
      '<div class="rejilla rejilla--2">' +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Acceso y roles</h3><p>Quién puede hacer qué</p></div></div><div class="panel__cuerpo panel__cuerpo--sin-relleno">' +
      '<div class="agenda">' +
      '<div class="agenda__fila"><div class="agenda__hora"><strong>Director</strong><span>2 cuentas</span></div><div class="agenda__datos"><p class="agenda__titulo">Control total</p><p class="agenda__meta"><span>Subir programas y archivos</span><span class="sep"></span><span>Ver y editar la agenda</span><span class="sep"></span><span>Invitar usuarios</span></p></div><span class="chip chip--ok">Habilitado</span></div>' +
      '<div class="agenda__fila"><div class="agenda__hora"><strong>Locutor</strong><span>3 cuentas</span></div><div class="agenda__datos"><p class="agenda__titulo">Trabajo al aire</p><p class="agenda__meta"><span>Programas de hoy</span><span class="sep"></span><span>Abrir y descargar guiones</span><span class="sep"></span><span>Marcar como leído</span></p></div><span class="chip chip--ok">Habilitado</span></div>' +
      '<div class="agenda__fila"><div class="agenda__hora"><strong>Invitado</strong><span>0 cuentas</span></div><div class="agenda__datos"><p class="agenda__titulo">Sin acceso</p><p class="agenda__meta"><span>Debe aceptar la invitación de un director</span></p></div><span class="chip chip--neutro">Bloqueado</span></div>' +
      "</div></div></section>" +
      '<section class="panel"><div class="panel__cabecera"><div class="panel__titulo"><h3>Acciones de protección</h3><p>Simuladas en este prototipo</p></div></div><div class="panel__cuerpo" style="display:flex;flex-direction:column;gap:11px">' +
      '<div class="aviso aviso--seguridad">' + ico("seguridad") + "<span><strong>Solo los directores pueden invitar usuarios.</strong> El registro público está desactivado: sin invitación no se puede crear una cuenta.</span></div>" +
      (esDirector()
        ? '<button type="button" class="boton boton--fantasma boton--bloque" data-accion="cerrar-sesiones">' + ico("refrescar") + "Cerrar todas las sesiones del equipo</button>" +
          '<button type="button" class="boton boton--fantasma boton--bloque" data-accion="revisar-invitaciones">' + ico("correo") + "Revisar invitaciones caducadas</button>"
         : '<button type="button" class="boton boton--fantasma boton--bloque" data-accion="cerrar-sesiones">' + ico("refrescar") + "Cerrar mi sesión en otros equipos</button>") +
      '<div class="aviso aviso--ambar">' + ico("info") + "<span>Este prototipo no aplica medidas reales de seguridad ni guarda credenciales en un servidor.</span></div>" +
      "</div></section></div>";
  }

  const PINTAR = {
    inicio: vistaInicio,
    agenda: vistaAgenda,
    subir: vistaSubir,
    hoy: vistaHoy,
    guiones: vistaGuiones,
    usuarios: vistaUsuarios,
    seguridad: vistaSeguridad,
  };

  /* =========================================================
     Interacciones
     ========================================================= */

  function repintar() {
    const el = $("#vista");
    if (!el) return;
    el.innerHTML = PINTAR[vistaActual]();
    pintarNav();
  }

  /* ---------- guiones ---------- */

  function textoGuion(p) {
    const lineas = [];
    lineas.push("RADIO GUAMÁ — LA RADIO DE LA FAMILIA PINAREÑA");
    lineas.push("GUION DE PROGRAMA · DOCUMENTO DE DEMOSTRACIÓN");
    lineas.push("");
    lineas.push("Programa:  " + p.titulo);
    lineas.push("Fecha:     " + p.fecha);
    lineas.push("Horario:   " + p.inicio + " – " + p.fin);
    lineas.push("Conductor: " + p.conductor);
    lineas.push("Categoría: " + p.categoria);
    lineas.push("");
    lineas.push("--------------------------------------------------");
    (p.guion || []).forEach((b) => {
      lineas.push("");
      lineas.push("[" + b.bloque.toUpperCase() + "]");
      lineas.push(b.texto);
    });
    if (p.nota) {
      lineas.push("");
      lineas.push("--------------------------------------------------");
      lineas.push("NOTA DE DIRECCIÓN: " + p.nota);
    }
    lineas.push("");
    lineas.push("Generado desde el prototipo interno de Radio Guamá.");
    lineas.push("Documento ficticio, sin datos reales.");
    return lineas.join("\n");
  }

  function nombreArchivo(p) {
    const base = p.titulo.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return "guion-" + base + "-" + p.fecha + ".txt";
  }

  function descargarGuion(p) {
    try {
      const blob = new Blob([textoGuion(p)], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nombreArchivo(p);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      avisar("Guion descargado: " + nombreArchivo(p), "ok");
    } catch (e) {
      avisar("El navegador no permitió la descarga simulada.", "error");
    }
  }

  function abrirGuion(p) {
    const leido = estaLeido(p);
    const meta = '<div class="guion__meta"><span><b>Horario:</b> ' + esc(p.inicio) + " – " + esc(p.fin) + "</span>" +
      "<span><b>Conductor:</b> " + esc(p.conductor) + "</span>" +
      "<span><b>Categoría:</b> " + esc(p.categoria) + "</span>" +
      "<span><b>Fecha:</b> " + esc(fechaCorta(p.fecha)) + "</span>" +
      "<span><b>Estado:</b> " + (leido ? "Leído" : "Sin leer") + "</span></div>";
    const bloques = (p.guion || []).map((b) =>
      '<div class="guion__bloque"><h4>' + esc(b.bloque) + "</h4><p>" + esc(b.texto) + "</p></div>").join("");
    const nota = p.nota ? '<p class="guion__nota">Nota de dirección: ' + esc(p.nota) + "</p>" : "";
    const html = '<div class="guion" data-guion-id="' + p.id + '">' + meta + '<div class="guion__cuerpo">' + bloques + "</div>" +
      (p.archivo ? '<p class="guion__nota">Archivo adjunto: ' + esc(p.archivo.nombre) + " (" + esc(p.archivo.tipo) + ", " + esc(p.archivo.tamano) + ").</p>" : "") + nota + "</div>";
    const pie = '<button type="button" class="boton boton--tenue" data-cerrar-modal>Cerrar</button>' +
      '<button type="button" class="boton boton--fantasma" data-accion="descargar-guion" data-id="' + p.id + '">' + ico("descargar") + "Descargar .txt</button>" +
      '<button type="button" class="boton ' + (leido ? "boton--fantasma" : "boton--primario") + '" data-accion="alternar-leido" data-id="' + p.id + '" data-foco>' +
      ico(leido ? "refrescar" : "check") + (leido ? "Marcar como pendiente" : "Marcar como leído") + "</button>";
    abrirModal({ etiqueta: "Guion del programa", titulo: p.titulo, html: html, pie: pie });
  }

  function alternarLeido(id) {
    const p = estado.programas.find((x) => x.id === id);
    if (!p || !p.guion) return;
    const nuevo = !estaLeido(p);
    if (nuevo) estado.leidos[p.id] = true;
    else delete estado.leidos[p.id];
    persistir();
    const modalAbierto = !$("#modal").hidden && $("#modal-cuerpo [data-guion-id='" + id + "']");
    repintar();
    if (modalAbierto) abrirGuion(p);
    avisar(nuevo ? "«" + p.titulo + "» marcado como leído." : "«" + p.titulo + "» vuelve a pendientes.", nuevo ? "ok" : "info");
  }

  /* ---------- subida simulada ---------- */

  const TIPOS = { mp3: "Audio MP3", wav: "Audio WAV", m4a: "Audio M4A", ogg: "Audio OGG", pdf: "Documento PDF", doc: "Documento Word", docx: "Documento Word", txt: "Texto plano" };

  function tipoArchivo(nombre) {
    const ext = (nombre.split(".").pop() || "").toLowerCase();
    return TIPOS[ext] || "Archivo";
  }

  function pintarZonaArchivo(file) {
    const zona = $("#zona-archivo");
    if (!zona) return;
    if (!file) {
      zona.innerHTML = '<span class="archivo__icono">' + ico("nube") + "</span>" +
        "<strong>Arrastra un audio o guion aquí</strong>" +
        "<span>MP3, WAV, PDF, DOCX o TXT · hasta 50 MB (simulado)</span>" +
        '<input type="file" id="sub-archivo" name="archivo" accept=".mp3,.wav,.m4a,.ogg,.pdf,.doc,.docx,.txt" aria-label="Seleccionar archivo del programa" />';
    } else {
      zona.innerHTML = '<div class="archivo__seleccion">' + ico("check") +
        "<div><strong>" + esc(file.name) + "</strong><span>" + pesoLegible(file.size) + " · " + esc(tipoArchivo(file.name)) + " seleccionado</span></div></div>" +
        '<span style="font-size:11.5px;color:var(--tinta-tenue)">Haz clic para cambiar el archivo</span>' +
        '<input type="file" id="sub-archivo" name="archivo" accept=".mp3,.wav,.m4a,.ogg,.pdf,.doc,.docx,.txt" aria-label="Cambiar archivo del programa" />';
    }
  }

  function marcarError(id, mensaje) {
    const el = $("#" + id);
    const err = $("#err-" + id);
    if (el) el.setAttribute("aria-invalid", "true");
    if (err) { err.textContent = mensaje; err.hidden = false; }
  }

  function limpiarErroresSubida() {
    ["sub-titulo", "sub-fecha", "sub-hora"].forEach((id) => {
      const el = $("#" + id);
      const err = $("#err-" + id);
      if (el) el.removeAttribute("aria-invalid");
      if (err) { err.hidden = true; err.textContent = ""; }
    });
  }

  function simularSubida(form) {
    limpiarErroresSubida();
    const titulo = form.elements.titulo.value.trim();
    const fecha = form.elements.fecha.value;
    const hora = form.elements.hora.value;
    let valido = true;

    if (titulo.length < 3) { marcarError("sub-titulo", "Escribe el nombre del programa (mínimo 3 caracteres)."); valido = false; }
    if (!fecha) { marcarError("sub-fecha", "Selecciona la fecha de emisión."); valido = false; }
    else if (fecha < hoyISO()) { marcarError("sub-fecha", "La fecha no puede ser anterior a hoy."); valido = false; }
    if (!hora) { marcarError("sub-hora", "Indica la hora de inicio."); valido = false; }

    if (archivoElegido && archivoElegido.size > 50 * 1024 * 1024) {
      avisar("El archivo supera los 50 MB simulados. Elige uno más pequeño.", "error");
      valido = false;
    }
    if (!valido) {
      avisar("Revisa los campos marcados antes de continuar.", "error");
      return;
    }

    const boton = $("#btn-subir");
    const progreso = $("#progreso-subida");
    const barra = $("#progreso-barra");
    const etiqueta = $("#progreso-etiqueta");
    const porcentaje = $("#progreso-porcentaje");
    if (boton) boton.disabled = true;
    if (progreso) progreso.hidden = false;

    const duracion = Number(form.elements.duracion.value) || 60;
    const inicioMin = aMinutos(hora);
    const finMin = Math.min(inicioMin + duracion, 23 * 60 + 59);
    const fin = String(Math.floor(finMin / 60)).padStart(2, "0") + ":" + String(finMin % 60).padStart(2, "0");

    const pasos = [
      { p: 16, t: "Validando datos del programa…" },
      { p: 38, t: "Preparando archivo en la cabina…" },
      { p: 62, t: "Subiendo archivo al servidor simulado…" },
      { p: 84, t: "Registrando en la agenda…" },
      { p: 100, t: "Subida completada" },
    ];

    let i = 0;
    const avanzar = () => {
      if (i >= pasos.length) {
        finalizarSubida(form, { titulo, fecha, hora, fin, duracion });
        return;
      }
      const paso = pasos[i++];
      if (barra) barra.style.width = paso.p + "%";
      if (porcentaje) porcentaje.textContent = paso.p + " %";
      if (etiqueta) etiqueta.textContent = paso.t;
      setTimeout(avanzar, paso.p === 100 ? 320 : 360);
    };
    avanzar();
  }

  function finalizarSubida(form, datos) {
    const archivo = archivoElegido
      ? { nombre: archivoElegido.name, tipo: tipoArchivo(archivoElegido.name), tamano: pesoLegible(archivoElegido.size) }
      : { nombre: "archivo-demo-" + datos.fecha + ".mp3", tipo: "Audio MP3", tamano: "12,6 MB" };

    const programa = {
      id: "p-sub-" + Date.now(),
      fecha: datos.fecha,
      inicio: datos.hora,
      fin: datos.fin,
      titulo: datos.titulo,
      conductor: form.elements.conductor.value,
      categoria: form.elements.categoria.value,
      descripcion: form.elements.descripcion.value.trim() || "Programa registrado desde el formulario de demostración.",
      guion: null,
      nota: "Subido por " + estado.sesion.nombre + " desde el formulario simulado.",
      archivo: archivo,
      subidoPor: estado.sesion.nombre,
    };

    estado.programas.push(programa);
    estado.subidos.push(programa);
    persistir();

    if (form.elements.notificar && form.elements.notificar.checked) {
      avisar("Aviso simulado enviado a " + programa.conductor + ".", "info");
    }
    avisar("Programa «" + programa.titulo + "» subido y agregado a la agenda.", "ok");

    archivoElegido = null;
    form.reset();
    $("#sub-fecha").value = hoyISO();
    $("#sub-hora").value = "09:00";
    diaOffset = 0;
    setTimeout(() => {
      repintar();
      $("#vista").scrollIntoView({ block: "start", behavior: "smooth" });
    }, 420);
  }

  /* ---------- invitaciones ---------- */

  function enviarInvitacion(form) {
    const correo = form.elements.correo.value.trim().toLowerCase();
    const err = $("#err-inv-correo");
    err.hidden = true;
    form.elements.correo.removeAttribute("aria-invalid");

    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
      err.textContent = "Escribe un correo válido, por ejemplo nombre@radioguama.cu.";
      err.hidden = false;
      form.elements.correo.setAttribute("aria-invalid", "true");
      form.elements.correo.focus();
      return;
    }
    if (estado.usuarios.some((u) => u.correo.toLowerCase() === correo)) {
      err.textContent = "Ese correo ya tiene una cuenta en el portal.";
      err.hidden = false;
      form.elements.correo.setAttribute("aria-invalid", "true");
      return;
    }
    if (estado.invitaciones.some((i) => i.correo.toLowerCase() === correo && i.estado === "pendiente")) {
      err.textContent = "Ya existe una invitación pendiente para ese correo.";
      err.hidden = false;
      form.elements.correo.setAttribute("aria-invalid", "true");
      return;
    }

    estado.invitaciones.unshift({
      id: "i-" + Date.now(),
      correo: correo,
      rol: form.elements.rol.value,
      enviada: "Ahora",
      caduca: "En 7 días",
      estado: "pendiente",
      invitadaPor: estado.sesion.nombre,
    });
    persistir();
    repintar();
    avisar("Invitación simulada enviada a " + correo + ".", "ok");
  }

  /* ---------- delegación de eventos ---------- */

  function manejarClic(ev) {
    const destino = ev.target.closest("[data-vista]");
    if (destino && estado.sesion) {
      irA(destino.getAttribute("data-vista"));
      return;
    }
    const boton = ev.target.closest("[data-accion]");
    if (!boton) return;
    const accion = boton.getAttribute("data-accion");
    const id = boton.getAttribute("data-id");
    const p = id ? estado.programas.find((x) => x.id === id) : null;

    switch (accion) {
      case "ver-guion": if (p) abrirGuion(p); break;
      case "descargar-guion": if (p) descargarGuion(p); break;
      case "alternar-leido": if (id) alternarLeido(id); break;
      case "abrir-archivo":
        if (p && p.archivo) avisar("Vista previa simulada de «" + p.archivo.nombre + "» (" + p.archivo.tamano + "). El prototipo no almacena archivos reales.", "info");
        else avisar("Este programa no tiene archivo adjunto.", "info");
        break;
      case "filtrar-guiones":
        filtroGuiones = boton.getAttribute("data-filtro");
        repintar();
        break;
      case "cambiar-dia":
        diaOffset = Number(boton.getAttribute("data-offset")) || 0;
        repintar();
        break;
      case "limpiar-subida": {
        const form = $("#form-subida");
        if (form) form.reset();
        const fecha = $("#sub-fecha");
        const hora = $("#sub-hora");
        if (fecha) fecha.value = hoyISO();
        if (hora) hora.value = "09:00";
        archivoElegido = null;
        pintarZonaArchivo(null);
        limpiarErroresSubida();
        avisar("Formulario limpio.", "info");
        break;
      }
      case "reenviar-invitacion": {
        const inv = estado.invitaciones.find((x) => x.id === id);
        if (inv) {
          inv.enviada = "Ahora";
          inv.caduca = "En 7 días";
          inv.estado = "pendiente";
          persistir();
          repintar();
          avisar("Invitación reenviada a " + inv.correo + " (simulado).", "ok");
        }
        break;
      }
      case "revocar-invitacion": {
        const inv = estado.invitaciones.find((x) => x.id === id);
        estado.invitaciones = estado.invitaciones.filter((x) => x.id !== id);
        persistir();
        repintar();
        avisar(inv ? "Invitación de " + inv.correo + " eliminada." : "Invitación eliminada.", "info");
        break;
      }
      case "alternar-usuario": {
        const u = estado.usuarios.find((x) => x.id === id);
        if (!u) break;
        if (u.id === estado.sesion.id) { avisar("No puedes suspender tu propia cuenta.", "error"); break; }
        u.estado = u.estado === "activo" ? "suspendido" : "activo";
        repintar();
        avisar(u.nombre + (u.estado === "activo" ? " vuelve a tener acceso." : " ha sido suspendido."), u.estado === "activo" ? "ok" : "info");
        break;
      }
      case "cerrar-sesiones":
        avisar("Acción simulada: se cerrarían las demás sesiones del equipo.", "info");
        break;
      case "revisar-invitaciones": {
        const caducas = estado.invitaciones.filter((i) => i.estado === "caducada").length;
        avisar(caducas ? "Hay " + caducas + " invitación(es) caducada(s) listas para eliminar." : "No hay invitaciones caducadas.", "info");
        break;
      }
      default: break;
    }
  }

  function manejarEnvio(ev) {
    const form = ev.target;
    if (form.id === "form-acceso") { manejarAcceso(ev); return; }
    if (form.id === "form-subida") { ev.preventDefault(); simularSubida(form); return; }
    if (form.id === "form-invitacion") { ev.preventDefault(); enviarInvitacion(form); return; }
  }

  function manejarCambio(ev) {
    if (ev.target && ev.target.id === "sub-archivo") {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      if (file.size > 50 * 1024 * 1024) {
        avisar("El archivo supera el límite simulado de 50 MB.", "error");
        ev.target.value = "";
        onFileReset();
        return;
      }
      archivoElegido = file;
      pintarZonaArchivo(file);
      avisar("Archivo seleccionado: " + file.name, "ok");
    }
  }

  function onFileReset() {
    if (window.File && $("#sub-archivo")) $("#sub-archivo").value = "";
    archivoElegido = null;
    pintarZonaArchivo(null);
  }

  /* ---------- arranque ---------- */

  function arrancar() {
    estado.subidos.forEach((p) => {
      if (!estado.programas.some((x) => x.id === p.id)) estado.programas.push(p);
    });

    $("#form-acceso").addEventListener("submit", manejarAcceso);

    $("#ver-contrasena").addEventListener("click", () => {
      const campo = $("#contrasena");
      const visible = campo.type === "text";
      campo.type = visible ? "password" : "text";
      $("#ver-contrasena").textContent = visible ? "Ver" : "Ocultar";
      campo.focus();
    });

    $$("[data-demo]").forEach((b) => {
      b.addEventListener("click", () => {
        $("#correo").value = b.getAttribute("data-demo");
        $("#contrasena").value = "Guama2026";
        $("#error-correo").hidden = true;
        $("#error-contrasena").hidden = true;
        $("#form-acceso").requestSubmit();
      });
    });

    $("#btn-olvido").addEventListener("click", () => {
      avisar("La recuperación de contraseña la gestiona la dirección del centro (simulado).", "info");
    });

    $("#btn-salir").addEventListener("click", salir);
    $("#abrir-menu").addEventListener("click", abrirMenu);
    $("#cerrar-menu").addEventListener("click", cerrarMenu);
    $("#velo").addEventListener("click", cerrarMenu);

    document.addEventListener("click", (ev) => {
      if (ev.target.closest("[data-cerrar-modal]")) cerrarModal();
    });

    document.addEventListener("click", manejarClic);
    $("#vista").addEventListener("submit", manejarEnvio);
    $("#vista").addEventListener("change", manejarCambio);

    $("#vista").addEventListener("dragover", (ev) => {
      const zona = ev.target.closest("#zona-archivo");
      if (!zona) return;
      ev.preventDefault();
      zona.classList.add("archivo--encima");
    });
    $("#vista").addEventListener("dragleave", (ev) => {
      const zona = ev.target.closest("#zona-archivo");
      if (zona) zona.classList.remove("archivo--encima");
    });
    $("#vista").addEventListener("drop", (ev) => {
      const zona = ev.target.closest("#zona-archivo");
      if (!zona) return;
      ev.preventDefault();
      zona.classList.remove("archivo--encima");
      const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (!file) return;
      if (file.size > 50 * 1024 * 1024) { avisar("El archivo supera el límite simulado de 50 MB.", "error"); return; }
      archivoElegido = file;
      pintarZonaArchivo(file);
      avisar("Archivo seleccionado: " + file.name, "ok");
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        if (!$("#modal").hidden) cerrarModal();
        else if ($("#barra").classList.contains("abierta")) cerrarMenu();
      }
    });

    window.addEventListener("hashchange", () => {
      if (!estado.sesion) return;
      const destino = location.hash.replace("#/", "");
      if (destino && VISTAS[destino] && destino !== vistaActual) irA(destino, true);
    });

    $("#correo").focus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }
})();
