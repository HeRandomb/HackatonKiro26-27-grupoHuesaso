/* Router por hash y arranque. */
(function (global) {
  'use strict';
  var Views = global.Views || {};
  var app = document.getElementById('app');

  // [patrón, nombre de vista, sección del menú]
  var routes = [
    [/^\/entidad$/, 'entity', 'entidad'],
    [/^\/donantes$/, 'donorList', 'donantes'],
    [/^\/donantes\/nuevo$/, 'donorForm', 'donantes'],
    [/^\/donantes\/([\w-]+)$/, 'donorForm', 'donantes'],
    [/^\/donaciones$/, 'donationList', 'donaciones'],
    [/^\/donaciones\/nueva$/, 'donationForm', 'donaciones'],
    [/^\/donaciones\/([\w-]+)$/, 'donationForm', 'donaciones'],
    [/^\/certificado\/([\w-]+)$/, 'certificate', 'donaciones'],
    [/^\/aviso-legal$/, 'legalNotice', null],
    [/^\/privacidad$/, 'privacy', null]
  ];

  function parseHash() {
    var raw = (global.location.hash || '').replace(/^#/, '') || '/donantes';
    var q = raw.split('?');
    var query = {};
    (q[1] || '').split('&').forEach(function (kv) {
      if (!kv) return;
      var p = kv.split('=');
      query[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
    });
    return { path: q[0], query: query };
  }

  function render() {
    var loc = parseHash();
    var match = null, i;
    for (i = 0; i < routes.length; i++) {
      var m = routes[i][0].exec(loc.path);
      if (m) { match = { m: m, view: routes[i][1], section: routes[i][2] }; break; }
    }
    app.textContent = '';
    var title = 'Donaciones y certificados';
    if (!match || !Views[match.view]) {
      app.appendChild(global.UI.h('div', { class: 'card' }, [
        global.UI.h('h1', {}, 'Página no encontrada'),
        global.UI.h('p', {}, global.UI.h('a', { href: '#/donantes' }, 'Volver al inicio'))
      ]));
    } else {
      var ctx = { refresh: render, go: function (hash) { global.location.hash = hash; } };
      var node = Views[match.view]({ id: match.m[1] }, loc.query, ctx);
      app.appendChild(node);
      var h1 = app.querySelector('h1');
      if (h1) title = h1.textContent + ' · ' + title;
    }
    document.title = title;
    Array.prototype.forEach.call(document.querySelectorAll('#nav a'), function (a) {
      if (match && a.getAttribute('data-route') === match.section) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  global.addEventListener('hashchange', function () {
    render();
    app.focus(); // mueve el foco al contenido al cambiar de página
    global.scrollTo(0, 0);
  });
  render();
})(window);
