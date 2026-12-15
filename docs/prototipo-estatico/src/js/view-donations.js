/* Vistas: listado (con filtros) y formulario de donaciones. */
(function (global) {
  'use strict';
  var h = global.UI.h, V = global.Validators, S = global.Store, UI = global.UI;
  var flash = null;
  function takeFlash() { var f = flash; flash = null; return f; }

  function methodOptions() {
    var m = global.LegalTemplate.paymentMethods;
    return [
      { value: '', label: 'Selecciona…' },
      { value: 'transfer', label: 'Transferencia' },
      { value: 'card', label: 'Tarjeta' },
      { value: 'cash', label: 'Efectivo' },
      { value: 'directDebit', label: 'Domiciliación' },
      { value: 'other', label: 'Otro' }
    ].filter(function (o) { return o.value === '' || m[o.value]; });
  }
  function methodLabel(key) {
    var o = methodOptions().filter(function (x) { return x.value === key; })[0];
    return o ? o.label : key;
  }

  function validate(v) {
    var e = {};
    if (!v.donorId || !S.getDonor(v.donorId)) e.donorId = 'Selecciona un donante.';
    if (!V.isValidDate(v.date)) e.date = 'Indica una fecha válida.';
    else if (v.date > UI.todayIso()) e.date = 'La fecha no puede ser futura.';
    var amount = V.parseAmount(v.amount);
    if (isNaN(amount)) e.amount = 'Indica un importe numérico con hasta 2 decimales (ejemplo: 25,50).';
    else if (amount <= 0) e.amount = 'El importe debe ser mayor que 0.';
    if (!methodOptions().some(function (o) { return o.value && o.value === v.method; })) e.method = 'Selecciona la forma de pago.';
    return e;
  }

  global.Views = global.Views || {};

  global.Views.donationList = function (params, query, ctx) {
    var donors = S.listDonors();
    var donorById = {};
    donors.forEach(function (d) { donorById[d.id] = d; });
    var filter = { donorId: query.donor || '', year: query.year || '' };
    var list = S.listDonations(filter);
    var msg = takeFlash();
    var total = S.totalCents(list);

    var donorOpts = [{ value: '', label: 'Todos los donantes' }].concat(donors.map(function (d) { return { value: d.id, label: d.name + ' (' + d.nif + ')' }; }));
    var yearOpts = [{ value: '', label: 'Todos los años' }].concat(S.years().map(function (y) { return { value: y, label: y }; }));

    var filters = h('form', { class: 'card no-print', role: 'search', 'aria-label': 'Filtrar donaciones', onsubmit: function (ev) {
      ev.preventDefault();
      var raw = UI.readForm(ev.target), q = [];
      if (raw.donor) q.push('donor=' + encodeURIComponent(raw.donor));
      if (raw.year) q.push('year=' + encodeURIComponent(raw.year));
      var target = '#/donaciones' + (q.length ? '?' + q.join('&') : '');
      if (global.location.hash === target) ctx.refresh(); else ctx.go(target);
    } }, [
      h('div', { class: 'filters' }, [
        UI.field({ id: 'donor', label: 'Donante', options: donorOpts, value: filter.donorId }),
        UI.field({ id: 'year', label: 'Año', options: yearOpts, value: filter.year }),
        h('div', { class: 'actions', style: 'margin:0' }, [
          h('button', { type: 'submit', class: 'btn' }, 'Filtrar'),
          h('a', { class: 'btn btn-secondary', href: '#/donaciones' }, 'Quitar filtros')
        ])
      ])
    ]);

    var content;
    if (!list.length) {
      content = h('div', { class: 'card' }, h('p', {}, 'No hay donaciones que coincidan.'));
    } else {
      content = h('div', { class: 'table-wrap' }, h('table', { class: 'stack' }, [
        h('caption', {}, 'Donaciones (' + list.length + ')'),
        h('thead', {}, h('tr', {}, ['Fecha', 'Donante', 'Forma de pago', 'Importe', 'Acciones'].map(function (t, i) {
          return h('th', { scope: 'col', class: i === 3 ? 'num' : false }, t);
        }))),
        h('tbody', {}, list.map(function (n) {
          var d = donorById[n.donorId];
          var who = d ? d.name : '(donante eliminado)';
          return h('tr', {}, [
            h('td', { 'data-label': 'Fecha' }, UI.dateEs(n.date)),
            h('td', { 'data-label': 'Donante' }, who),
            h('td', { 'data-label': 'Forma de pago' }, methodLabel(n.method)),
            h('td', { class: 'num', 'data-label': 'Importe' }, UI.money(n.amount)),
            h('td', {}, h('div', { class: 'actions', style: 'margin:0' }, [
              h('a', { class: 'btn', href: '#/certificado/' + n.id, 'aria-label': 'Certificado de ' + UI.dateEs(n.date) + ' de ' + who }, 'Certificado'),
              h('a', { class: 'btn btn-secondary', href: '#/donaciones/' + n.id, 'aria-label': 'Editar donación de ' + UI.dateEs(n.date) + ' de ' + who }, 'Editar'),
              h('button', { type: 'button', class: 'btn btn-danger', 'aria-label': 'Eliminar donación de ' + UI.dateEs(n.date) + ' de ' + who, onclick: function () {
                if (!global.confirm('¿Eliminar esta donación de ' + UI.money(n.amount) + '?')) return;
                S.deleteDonation(n.id); flash = 'Donación eliminada.'; ctx.refresh();
              } }, 'Eliminar')
            ]))
          ]);
        })),
        h('tfoot', {}, h('tr', {}, [
          h('td', { colspan: '3' }, 'Total'),
          h('td', { class: 'num', id: 'total' }, UI.moneyCents(total)),
          h('td')
        ]))
      ]));
    }

    return h('div', {}, [
      h('h1', {}, 'Donaciones'),
      msg ? UI.notice(msg) : null,
      h('div', { class: 'actions' }, h('a', { class: 'btn', href: '#/donaciones/nueva' + (filter.donorId ? '?donor=' + filter.donorId : '') }, 'Nueva donación')),
      filters,
      content
    ]);
  };

  global.Views.donationForm = function (params, query, ctx) {
    var editing = params.id ? S.getDonation(params.id) : null;
    if (params.id && !editing) {
      return h('div', { class: 'card' }, [h('h1', {}, 'Donación no encontrada'), h('a', { href: '#/donaciones' }, 'Volver al listado')]);
    }
    var donors = S.listDonors();
    if (!donors.length) {
      return h('div', { class: 'card' }, [h('h1', {}, 'Nueva donación'),
        h('p', {}, 'Primero debes dar de alta un donante.'), h('a', { class: 'btn', href: '#/donantes/nuevo' }, 'Nuevo donante')]);
    }
    var base = editing
      ? { donorId: editing.donorId, date: editing.date, amount: String(editing.amount).replace('.', ','), method: editing.method }
      : { donorId: query.donor || '', date: UI.todayIso(), amount: '', method: '' };
    var root = h('div');

    function render(values, errors) {
      root.textContent = '';
      var donorOpts = [{ value: '', label: 'Selecciona…' }].concat(donors.map(function (d) { return { value: d.id, label: d.name + ' (' + d.nif + ')' }; }));
      root.appendChild(h('form', { novalidate: true, onsubmit: onSubmit }, [
        UI.errorSummary(errors),
        h('div', { class: 'card' }, [
          UI.field({ id: 'donorId', label: 'Donante', required: true, options: donorOpts, value: values.donorId, error: errors.donorId }),
          UI.field({ id: 'date', label: 'Fecha', type: 'date', required: true, value: values.date, error: errors.date, max: UI.todayIso() }),
          UI.field({ id: 'amount', label: 'Importe (EUR)', required: true, value: values.amount, error: errors.amount, inputmode: 'decimal', hint: 'Mayor que 0, hasta 2 decimales. Ejemplo: 25,50' }),
          UI.field({ id: 'method', label: 'Forma de pago', required: true, options: methodOptions(), value: values.method, error: errors.method })
        ]),
        h('div', { class: 'actions' }, [
          h('button', { type: 'submit', class: 'btn' }, editing ? 'Guardar cambios' : 'Registrar donación'),
          h('a', { class: 'btn btn-secondary', href: '#/donaciones' }, 'Cancelar')
        ])
      ]));
      if (Object.keys(errors).length) UI.focusSummary();
    }

    function onSubmit(ev) {
      ev.preventDefault();
      var raw = UI.readForm(ev.target);
      var values = { donorId: raw.donorId, date: raw.date, amount: raw.amount, method: raw.method };
      var errors = validate(values);
      if (Object.keys(errors).length) return render(values, errors);
      var rec = { donorId: values.donorId, date: values.date, amount: V.parseAmount(values.amount), method: values.method };
      if (editing) rec.id = editing.id;
      S.saveDonation(rec);
      flash = editing ? 'Donación actualizada.' : 'Donación registrada.';
      ctx.go('#/donaciones' + (query.donor ? '?donor=' + encodeURIComponent(query.donor) : ''));
    }

    render(base, {});
    return h('div', {}, [h('h1', {}, editing ? 'Editar donación' : 'Nueva donación'), root]);
  };
})(window);
