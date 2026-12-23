/* Repaso espaciado de las tarjetas del taller. Sin dependencias.
   El progreso se guarda en localStorage: { tarjetas: {id: {nivel, vence}}, nuevas: {dia, n} } */
(function () {
  "use strict";

  var INTERVALOS = [3, 7, 14, 30, 60, 90]; // días tras cada «Bien» seguido
  var NUEVAS_POR_DIA = 10;
  var CLAVE = "aprende-fhir-tarjetas-v1";

  // --- Lógica (se prueba con Node en herramientas/sitio/test_tarjetas.js) ---
  function dia(fecha) {
    function dos(n) { return (n < 10 ? "0" : "") + n; }
    return fecha.getFullYear() + "-" + dos(fecha.getMonth() + 1) + "-" + dos(fecha.getDate());
  }

  function sumar(hoy, dias) {
    var p = hoy.split("-").map(Number);
    return dia(new Date(p[0], p[1] - 1, p[2] + dias));
  }

  function calificar(estado, nota, hoy) {
    var nivel = estado ? estado.nivel : 0;
    if (nota === "no") return { nivel: 0, vence: hoy };
    if (nota === "costo") return { nivel: Math.max(0, nivel - 1), vence: sumar(hoy, 1) };
    return { nivel: Math.min(nivel + 1, INTERVALOS.length - 1), vence: sumar(hoy, INTERVALOS[nivel]) };
  }

  // Primero lo que toca repasar (lo más atrasado antes) y después las nuevas permitidas.
  function cola(tarjetas, progreso, hasta, hoy, cupo) {
    var visibles = tarjetas.filter(function (t) { return t.m <= hasta; });
    var repaso = visibles.filter(function (t) {
      return progreso.tarjetas[t.id] && progreso.tarjetas[t.id].vence <= hoy;
    }).sort(function (a, b) {
      return progreso.tarjetas[a.id].vence.localeCompare(progreso.tarjetas[b.id].vence);
    });
    var nuevas = visibles.filter(function (t) { return !progreso.tarjetas[t.id]; });
    return repaso.concat(nuevas.slice(0, Math.max(0, cupo)));
  }

  function normalizar(dato) {
    var limpio = { tarjetas: {}, nuevas: { dia: "", n: 0 }, hasta: 1 };
    if (!dato || typeof dato !== "object") return limpio;
    Object.keys(dato.tarjetas || {}).forEach(function (id) {
      var e = dato.tarjetas[id];
      if (e && Number.isInteger(e.nivel) && e.nivel >= 0 && e.nivel < INTERVALOS.length &&
          /^\d{4}-\d\d-\d\d$/.test(e.vence)) limpio.tarjetas[id] = { nivel: e.nivel, vence: e.vence };
    });
    if (dato.nuevas && Number.isInteger(dato.nuevas.n)) {
      limpio.nuevas = { dia: String(dato.nuevas.dia), n: dato.nuevas.n };
    }
    if (Number.isInteger(dato.hasta)) limpio.hasta = dato.hasta;
    return limpio;
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { calificar: calificar, cola: cola, sumar: sumar, dia: dia, normalizar: normalizar };
    return;
  }

  // --- Página ---
  var caja = document.getElementById("tarjetas");
  if (!caja) return;
  var progreso, datos, pendientes, actual, abierta, guardado = true, extra = 0;

  function leer() {
    try { return normalizar(JSON.parse(localStorage.getItem(CLAVE))); }
    catch (e) { return normalizar(null); }
  }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(progreso)); guardado = true; }
    catch (e) { guardado = false; }
  }
  function crear(etiqueta, texto, clase) {
    var e = document.createElement(etiqueta);
    if (texto) e.textContent = texto;
    if (clase) e.className = clase;
    return e;
  }
  function boton(texto, clase, accion) {
    var b = crear("button", texto, "md-button " + (clase || ""));
    b.type = "button";
    b.addEventListener("click", accion);
    return b;
  }
  function hoy() { return dia(new Date()); }

  function preparar() {
    var h = hoy();
    if (progreso.nuevas.dia !== h) progreso.nuevas = { dia: h, n: 0 };
    pendientes = cola(datos.tarjetas, progreso, progreso.hasta, h,
                      NUEVAS_POR_DIA + extra - progreso.nuevas.n);
    siguiente(false);
  }

  function siguiente(enfocar) {
    actual = pendientes[0];
    abierta = false;
    pintar();
    if (enfocar) {
      var destino = caja.querySelector("[data-foco]");
      if (destino) destino.focus();
    }
  }

  function revelar() {
    if (!actual || abierta) return;
    abierta = true;
    pintar();
    caja.querySelector(".tarjetas__respuesta").focus();
  }

  function responder(nota) {
    if (!actual || !abierta) return;
    var h = hoy();
    if (progreso.nuevas.dia !== h) progreso.nuevas = { dia: h, n: 0 };
    if (!progreso.tarjetas[actual.id]) progreso.nuevas.n += 1;
    progreso.tarjetas[actual.id] = calificar(progreso.tarjetas[actual.id], nota, h);
    guardar();
    pendientes.shift();
    if (nota === "no") pendientes.push(actual);
    siguiente(true);
  }

  function selector() {
    var etiqueta = crear("label", "Ya terminé hasta el módulo ");
    var lista = crear("select");
    datos.modulos.forEach(function (m) {
      var o = crear("option", m.titulo);
      o.value = m.n;
      o.selected = m.n === progreso.hasta;
      lista.appendChild(o);
    });
    lista.addEventListener("change", function () {
      progreso.hasta = Number(lista.value);
      extra = 0;
      guardar();
      preparar();
      caja.querySelector("select").focus();
    });
    etiqueta.appendChild(lista);
    return etiqueta;
  }

  function pintar() {
    var visibles = datos.tarjetas.filter(function (t) { return t.m <= progreso.hasta; });
    var vistas = visibles.filter(function (t) { return progreso.tarjetas[t.id]; }).length;
    caja.textContent = "";
    caja.appendChild(selector());
    caja.appendChild(crear("p", "Quedan " + pendientes.length + " en esta sesión · " + vistas +
      " de " + visibles.length + " tarjetas vistas", "tarjetas__cuenta"));
    if (!guardado) {
      caja.appendChild(crear("p", "Tu navegador no permite guardar el progreso: se perderá al cerrar la página.",
                             "tarjetas__aviso"));
    }
    var ficha = crear("div", "", "tarjetas__ficha");
    var acciones = crear("div", "", "tarjetas__acciones");
    if (!actual) {
      var fin = crear("p", "Por hoy terminaste. Vuelve mañana.", "tarjetas__pregunta");
      fin.tabIndex = -1;
      fin.setAttribute("data-foco", "");
      ficha.appendChild(fin);
      if (vistas < visibles.length) {
        acciones.appendChild(boton("Ver 10 nuevas más", "", function () {
          extra = progreso.nuevas.n; // cupo = 10 + extra - n = 10
          preparar();
          caja.querySelector("[data-foco]").focus();
        }));
      }
    } else {
      var modulo = datos.modulos.filter(function (m) { return m.n === actual.m; })[0];
      var enlace = crear("a", modulo.titulo);
      enlace.href = caja.dataset.modulos + modulo.carpeta + "/";
      ficha.appendChild(enlace);
      var pregunta = crear("div", "", "tarjetas__pregunta");
      pregunta.innerHTML = actual.p; // HTML escapado al construir el sitio
      pregunta.tabIndex = -1;
      pregunta.setAttribute("data-foco", "");
      ficha.appendChild(pregunta);
      if (abierta) {
        var respuesta = crear("div", "", "tarjetas__respuesta");
        respuesta.innerHTML = actual.r;
        respuesta.tabIndex = -1;
        ficha.appendChild(respuesta);
        acciones.appendChild(boton("1 · No la sabía", "", function () { responder("no"); }));
        acciones.appendChild(boton("2 · Me costó", "", function () { responder("costo"); }));
        acciones.appendChild(boton("3 · Bien", "", function () { responder("bien"); }));
      } else {
        acciones.appendChild(boton("Ver la respuesta", "md-button--primary", revelar));
      }
    }
    caja.appendChild(ficha);
    caja.appendChild(acciones);
    if (Object.keys(progreso.tarjetas).length) {
      var borrar = crear("button", "Borrar mi progreso", "tarjetas__borrar");
      borrar.type = "button";
      borrar.addEventListener("click", function () {
        if (!window.confirm("¿Borrar todo tu progreso de las tarjetas en este navegador?")) return;
        progreso = normalizar({ hasta: progreso.hasta });
        extra = 0;
        guardar();
        preparar();
      });
      caja.appendChild(borrar);
    }
  }

  document.addEventListener("keydown", function (e) {
    if (!datos || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    // No robar teclas al buscador, a los controles ni al resto de la página.
    if (e.target.closest("input, textarea, select, button, a, [contenteditable]")) return;
    if (e.target !== document.body && !caja.contains(e.target)) return;
    var nota = { "1": "no", "2": "costo", "3": "bien" }[e.key];
    if (e.key === " " && actual && !abierta) { e.preventDefault(); e.stopPropagation(); revelar(); }
    else if (nota && abierta) { e.preventDefault(); e.stopPropagation(); responder(nota); }
  }, true);

  fetch(caja.dataset.origen).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (d) {
    datos = d;
    progreso = leer();
    preparar();
  }).catch(function () {
    caja.textContent = "";
    caja.appendChild(crear("p", "No se pudieron cargar las tarjetas. Recarga la página o usa la descarga para Anki."));
  });
})();
