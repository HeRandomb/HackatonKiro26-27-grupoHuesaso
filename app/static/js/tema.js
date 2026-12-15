/* Aplica el tema guardado antes de pintar para evitar parpadeos. */
(function () {
  'use strict';
  try {
    var tema = localStorage.getItem('tema');
    if (tema === 'dark' || tema === 'light') document.documentElement.setAttribute('data-theme', tema);
  } catch (e) { /* sin almacenamiento: se usa la preferencia del sistema */ }
})();
