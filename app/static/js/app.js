/* Comportamiento de la interfaz: tema, imprimir, escuchar y validación en cliente. */
(function () {
  'use strict';

  // ---- Tema claro/oscuro
  function temaActual() {
    var forzado = document.documentElement.getAttribute('data-theme');
    if (forzado) return forzado;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function pintarBotonTema() {
    var b = document.getElementById('boton-tema');
    if (!b) return;
    var oscuro = temaActual() === 'dark';
    b.textContent = oscuro ? 'Modo claro' : 'Modo oscuro';
    b.setAttribute('aria-pressed', oscuro ? 'true' : 'false');
  }
  var botonTema = document.getElementById('boton-tema');
  if (botonTema) {
    botonTema.addEventListener('click', function () {
      var nuevo = temaActual() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nuevo);
      try { localStorage.setItem('tema', nuevo); } catch (e) { /* ignorar */ }
      pintarBotonTema();
    });
    pintarBotonTema();
  }

  // ---- Imprimir
  Array.prototype.forEach.call(document.querySelectorAll('[data-accion="imprimir"]'), function (b) {
    b.addEventListener('click', function () { window.print(); });
  });

  // ---- Escuchar (Web Speech API)
  var botonEscuchar = document.getElementById('boton-escuchar');
  if (botonEscuchar && 'speechSynthesis' in window) {
    botonEscuchar.hidden = false;
    botonEscuchar.addEventListener('click', function () {
      if (window.speechSynthesis.speaking) { window.speechSynthesis.cancel(); return; }
      var principal = document.getElementById('contenido').cloneNode(true);
      Array.prototype.forEach.call(principal.querySelectorAll('.no-imprimir, .solo-lector, script'), function (n) { n.remove(); });
      var voz = new SpeechSynthesisUtterance(principal.textContent.replace(/\s+/g, ' ').trim());
      voz.lang = 'es-ES';
      window.speechSynthesis.speak(voz);
    });
  }

  // ---- Validación en cliente (refuerza la del servidor, que es la que manda)
  function mostrarError(campo, mensaje) {
    var error = document.getElementById(campo.id + '-error');
    campo.setAttribute('aria-invalid', 'true');
    if (error) { error.hidden = false; error.textContent = '⚠ ' + mensaje; }
  }
  function limpiarError(campo) {
    var error = document.getElementById(campo.id + '-error');
    campo.removeAttribute('aria-invalid');
    if (error) { error.hidden = true; error.textContent = ''; }
  }
  function mensajeDe(campo) {
    if (campo.type === 'checkbox' && campo.required && !campo.checked) return 'Debes marcar esta casilla.';
    var valor = campo.value.trim();
    if (campo.required && campo.type !== 'checkbox' && !valor) return 'Este campo es obligatorio.';
    if (valor && campo.pattern && !new RegExp('^(?:' + campo.pattern + ')$').test(valor)) {
      return campo.getAttribute('data-msg-patron') || 'El formato no es válido.';
    }
    return '';
  }

  Array.prototype.forEach.call(document.querySelectorAll('form[data-validar]'), function (form) {
    form.addEventListener('submit', function (ev) {
      var primero = null;
      Array.prototype.forEach.call(form.querySelectorAll('input, select'), function (campo) {
        if (campo.type === 'hidden') return;
        var mensaje = mensajeDe(campo);
        if (mensaje) { mostrarError(campo, mensaje); primero = primero || campo; } else { limpiarError(campo); }
      });
      if (primero) { ev.preventDefault(); primero.focus(); }
    });
  });

  // Foco en el resumen de errores devuelto por el servidor
  var resumen = document.getElementById('resumen-errores');
  if (resumen) resumen.focus();
})();
