/* Utilidades de UI. Sin innerHTML con datos de usuario (anti-XSS). window.UI */
(function (global) {
  'use strict';

  /** h('div', {class:'x', onclick:fn}, 'texto' | nodo | [..]) */
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v == null) return;
      if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    });
    (function add(c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) return c.forEach(add);
      el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
    })(children);
    return el;
  }

  function money(n) {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);
  }
  function moneyCents(c) { return money(c / 100); }

  function dateEs(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }
  function dateLong(iso) {
    var p = iso.split('-');
    return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
      .format(new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])));
  }
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /**
   * Campo de formulario accesible.
   * opts: {id,label,type,value,required,hint,error,options:[{value,label}],autocomplete,inputmode,maxlength}
   */
  function field(opts) {
    var describedBy = [];
    var hintId = opts.id + '-hint', errId = opts.id + '-err';
    if (opts.hint) describedBy.push(hintId);
    if (opts.error) describedBy.push(errId);
    var common = {
      id: opts.id, name: opts.id, required: !!opts.required,
      'aria-required': opts.required ? 'true' : false,
      'aria-invalid': opts.error ? 'true' : false,
      'aria-describedby': describedBy.length ? describedBy.join(' ') : false,
      autocomplete: opts.autocomplete || 'off'
    };
    var control;
    if (opts.options) {
      control = h('select', common, opts.options.map(function (o) {
        return h('option', { value: o.value, selected: String(o.value) === String(opts.value == null ? '' : opts.value) }, o.label);
      }));
    } else {
      control = h('input', Object.assign(common, {
        type: opts.type || 'text', value: opts.value == null ? '' : opts.value,
        inputmode: opts.inputmode, maxlength: opts.maxlength, max: opts.max
      }));
    }
    return h('div', { class: 'field' }, [
      h('label', { for: opts.id }, [opts.label, opts.required ? h('span', { class: 'req', 'aria-hidden': 'true' }, ' *') : null]),
      opts.hint ? h('p', { class: 'hint', id: hintId }, opts.hint) : null,
      control,
      opts.error ? h('p', { class: 'error', id: errId }, opts.error) : null
    ]);
  }

  function checkbox(opts) {
    var errId = opts.id + '-err';
    return h('div', { class: 'field check' }, [
      h('input', { type: 'checkbox', id: opts.id, name: opts.id, checked: !!opts.checked,
        'aria-invalid': opts.error ? 'true' : false, 'aria-describedby': opts.error ? errId : false }),
      h('label', { for: opts.id }, opts.label),
      opts.error ? h('p', { class: 'error', id: errId }, opts.error) : null
    ]);
  }

  /** Resumen de errores: foco en él para que lo lea el lector de pantalla. */
  function errorSummary(errors) {
    var keys = Object.keys(errors);
    if (!keys.length) return null;
    return h('div', { class: 'alert alert-error', role: 'alert', tabindex: '-1', id: 'error-summary' }, [
      h('h2', {}, 'Revisa el formulario'),
      h('ul', {}, keys.map(function (k) {
        return h('li', {}, h('a', { href: '#' + k, onclick: function (e) {
          e.preventDefault(); // evita que el router interprete el ancla
          var t = document.getElementById(k); if (t) t.focus();
        } }, errors[k]));
      }))
    ]);
  }

  function focusSummary() {
    var s = document.getElementById('error-summary');
    if (s) s.focus();
  }

  function notice(text) {
    return h('div', { class: 'alert alert-ok', role: 'status' }, text);
  }

  function readForm(form) {
    var out = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      out[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    });
    return out;
  }

  global.UI = {
    h: h, money: money, moneyCents: moneyCents, dateEs: dateEs, dateLong: dateLong, todayIso: todayIso,
    field: field, checkbox: checkbox, errorSummary: errorSummary, focusSummary: focusSummary,
    notice: notice, readForm: readForm
  };
})(window);
