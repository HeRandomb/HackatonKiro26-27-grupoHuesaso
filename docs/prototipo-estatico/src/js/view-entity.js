/* Vista: ficha de la entidad (registro único). */
(function (global) {
  'use strict';
  var h = global.UI.h;

  function validate(v) {
    var e = {};
    if (!v.name.trim()) e.name = 'La denominación es obligatoria.';
    if (!v.nif.trim()) e.nif = 'El NIF es obligatorio.';
    else if (!global.Validators.isValidNif(v.nif)) e.nif = 'El NIF no es válido (revisa la letra o el dígito de control).';
    if (!v.address.trim()) e.address = 'El domicilio es obligatorio.';
    if (v.registryDate && !global.Validators.isValidDate(v.registryDate)) e.registryDate = 'La fecha de inscripción no es válida.';
    return e;
  }

  global.Views = global.Views || {};
  global.Views.entity = function (params, query, ctx) {
    var saved = global.Store.getEntity() || { name: '', nif: '', law49: false, address: '', registryDate: '' };
    var root = h('div');

    function render(values, errors, message) {
      root.textContent = '';
      var form = h('form', { novalidate: true, onsubmit: onSubmit }, [
        message ? global.UI.notice(message) : null,
        global.UI.errorSummary(errors),
        h('div', { class: 'card' }, [
          global.UI.field({ id: 'name', label: 'Denominación', required: true, value: values.name, error: errors.name, autocomplete: 'organization' }),
          global.UI.field({ id: 'nif', label: 'NIF de la entidad', required: true, value: values.nif, error: errors.nif, hint: 'Ejemplo: G28123453' }),
          global.UI.field({ id: 'address', label: 'Domicilio (calle, CP, municipio)', required: true, value: values.address, error: errors.address, autocomplete: 'street-address' }),
          global.UI.field({ id: 'registryDate', label: 'Fecha de inscripción en el registro (opcional)', type: 'date', value: values.registryDate, error: errors.registryDate }),
          global.UI.checkbox({ id: 'law49', checked: values.law49, label: 'Entidad acogida al régimen fiscal de la Ley 49/2002 (beneficiaria del mecenazgo)' })
        ]),
        h('div', { class: 'actions' }, h('button', { type: 'submit', class: 'btn' }, 'Guardar ficha'))
      ]);
      root.appendChild(form);
      if (Object.keys(errors).length) global.UI.focusSummary();
    }

    function onSubmit(ev) {
      ev.preventDefault();
      var raw = global.UI.readForm(ev.target);
      var values = {
        name: raw.name.trim(), nif: global.Validators.normalizeNif(raw.nif), address: raw.address.trim(),
        registryDate: raw.registryDate || '', law49: !!raw.law49
      };
      var errors = validate(values);
      if (Object.keys(errors).length) return render(values, errors);
      global.Store.saveEntity(values);
      render(values, {}, 'Ficha de la entidad guardada.');
    }

    render(saved, {});

    var tools = h('section', { class: 'card no-print', 'aria-labelledby': 'tools-h' }, [
      h('h2', { id: 'tools-h' }, 'Datos de ejemplo'),
      h('p', {}, 'Carga datos ficticios (entidad, donantes y donaciones) para probar la aplicación. Sustituye los datos actuales.'),
      h('div', { class: 'actions' }, [
        h('button', { type: 'button', class: 'btn btn-secondary', onclick: function () {
          if (global.confirm('Se sustituirán todos los datos actuales por datos de ejemplo. ¿Continuar?')) {
            global.Store.loadSeed(global.SEED); ctx.refresh();
          }
        } }, 'Cargar datos de ejemplo'),
        h('button', { type: 'button', class: 'btn btn-danger', onclick: function () {
          if (global.confirm('Se borrarán TODOS los datos. ¿Continuar?')) { global.Store.reset(); ctx.refresh(); }
        } }, 'Borrar todos los datos')
      ])
    ]);

    return h('div', {}, [h('h1', {}, 'Ficha de la entidad'), root, tools]);
  };
})(window);
