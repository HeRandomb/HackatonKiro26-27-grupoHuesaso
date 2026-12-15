/* Vistas: aviso legal y privacidad (texto desde LegalTemplate). */
(function (global) {
  'use strict';
  var h = global.UI.h;
  function page(key) {
    return function () {
      var t = global.LegalTemplate[key];
      return h('div', { class: 'card' }, [h('h1', {}, t.title), t.paragraphs.map(function (p) { return h('p', {}, p); })]);
    };
  }
  global.Views = global.Views || {};
  global.Views.legalNotice = page('legalNotice');
  global.Views.privacy = page('privacy');
})(window);
