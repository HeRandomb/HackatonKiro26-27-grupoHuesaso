/* Vistas: listado y formulario de donantes (CRUD). */
(function (global) {
  'use strict';
  var h = global.UI.h, V = global.Validators, S = global.Store;
  var flash = null; // mensaje a mostrar tras redirigir

  function takeFlash() { var f = flash; flash = null; return f; }

  function validate(v, editingId) {
    var e = {};
    if (!v.name.trim()) e.name = v.kind === 'J' ? 'La razón social es obligatoria.' : 'El nombre y apellidos son obligatorios.';
    var type = V.nifType(v.nif);
    if (!v.nif.trim()) e.nif = 'El NIF es obligatorio.';
    else if (!type) e.nif = 'El NIF/NIE/CIF no es válido (revisa la letra o el dígito de control).';
    else if (v.kind === 'J' && type !== 'CIF') e.nif = 'Una persona jurídica debe tener un CIF.';
    else if (v.kind === 'F' && type === 'CIF') e.nif = 'Una persona física debe tener DNI o NIE.';
    if (!e.nif) {
      var dup = S.findDonorByNif(v.nif);
      if (dup && dup.id !== editingId) e.nif = 'Ya existe un donante con ese NIF.';
    }
    if (!v.street.trim()) e.street = 'La calle es obligatoria.';
    if (!V.isValidZip(v.zip)) e.zip = 'El código postal debe tener 5 dígitos.';
    if (!v.city.trim()) e.city = 'El municipio es obligatorio.';
    if (!v.province.trim()) e.province = 'La provincia es obligatoria.';
    return e;
  }

  global.Views = global.Views || {};

  global.Views.donorList = function (params, query, ctx) {
    var donors = S.listDonors();
    var msg = takeFlash();
    var content;
    if (!donors.length) {
      content = h('div', { class: 'card' }, [
        h('p', {}, 'Todavía no hay donantes.'),
        h('p', {}, ['Crea el primero o ', h('a', { href: '#/entidad' }, 'carga los datos de ejemplo'), ' desde la ficha de la entidad.'])
      ]);
    } else {
      content = h('div', { class: 'table-wrap' }, h('table', { class: 'stack' }, [
        h('caption', {}, 'Donantes registrados (' + donors.length + ')'),
        h('thead', {}, h('tr', {}, ['Nombre / razón social', 'NIF', 'Tipo', 'Municipio', 'Acciones'].map(function (t) { return h('th', { scope: 'col' }, t); }))),
        h('tbody', {}, donors.map(function (d) {
          return h('tr', {}, [
            h('td', { 'data-label': 'Nombre' }, d.name),
            h('td', { 'data-label': 'NIF' }, d.nif),
            h('td', { 'data-label': 'Tipo' }, d.kind === 'J' ? 'Jurídica' : 'Física'),
            h('td', { 'data-label': 'Municipio' }, d.city + ' (' + d.province + ')'),
            h('td', {}, h('div', { class: 'actions', style: 'margin:0' }, [
              h('a', { class: 'btn btn-secondary', href: '#/donantes/' + d.id, 'aria-label': 'Editar ' + d.name }, 'Editar'),
              h('a', { class: 'btn btn-secondary', href: '#/donaciones?donor=' + d.id, 'aria-label': 'Ver donaciones de ' + d.name }, 'Donaciones'),
              h('button', { type: 'button', class: 'btn btn-danger', 'aria-label': 'Eliminar ' + d.name, onclick: function () {
                if (!global.confirm('¿Eliminar a ' + d.name + '?')) return;
                if (S.deleteDonor(d.id)) flash = 'Donante eliminado.';
                else flash = 'No se puede eliminar: ' + d.name + ' tiene donaciones asociadas. Elimina antes sus donaciones.';
                ctx.refresh();
              } }, 'Eliminar')
            ]))
          ]);
        }))
      ]));
    }
    return h('div', {}, [
      h('h1', {}, 'Donantes'),
      msg ? h('div', { class: 'alert ' + (msg.indexOf('No se puede') === 0 ? 'alert-warn' : 'alert-ok'), role: 'status' }, msg) : null,
      h('div', { class: 'actions' }, h('a', { class: 'btn', href: '#/donantes/nuevo' }, 'Nuevo donante')),
      content
    ]);
  };

  global.Views.donorForm = function (params, query, ctx) {
    var editing = params.id ? S.getDonor(params.id) : null;
    if (params.id && !editing) {
      return h('div', { class: 'card' }, [h('h1', {}, 'Donante no encontrado'), h('a', { href: '#/donantes' }, 'Volver al listado')]);
    }
    var base = editing || { kind: 'F', name: '', nif: '', street: '', zip: '', city: '', province: '' };
    var root = h('div');

    function render(values, errors, consentError) {
      root.textContent = '';
      var allErrors = Object.assign({}, errors, consentError ? { consent: consentError } : {});
      root.appendChild(h('form', { novalidate: true, onsubmit: onSubmit }, [
        global.UI.errorSummary(allErrors),
        h('div', { class: 'card' }, [
          global.UI.field({ id: 'kind', label: 'Tipo de persona', required: true, value: values.kind,
            options: [{ value: 'F', label: 'Persona física' }, { value: 'J', label: 'Persona jurídica' }] }),
          global.UI.field({ id: 'name', label: 'Nombre y apellidos o razón social', required: true, value: values.name, error: errors.name, autocomplete: 'name' }),
          global.UI.field({ id: 'nif', label: 'NIF (DNI, NIE o CIF)', required: true, value: values.nif, error: errors.nif, hint: 'Ejemplo: 12345678Z' })
        ]),
        h('fieldset', { class: 'card' }, [
          h('legend', {}, 'Domicilio fiscal'),
          global.UI.field({ id: 'street', label: 'Calle y número', required: true, value: values.street, error: errors.street, autocomplete: 'street-address' }),
          h('div', { class: 'grid' }, [
            global.UI.field({ id: 'zip', label: 'Código postal', required: true, value: values.zip, error: errors.zip, inputmode: 'numeric', maxlength: 5, autocomplete: 'postal-code' }),
            global.UI.field({ id: 'city', label: 'Municipio', required: true, value: values.city, error: errors.city, autocomplete: 'address-level2' }),
            global.UI.field({ id: 'province', label: 'Provincia', required: true, value: values.province, error: errors.province, autocomplete: 'address-level1' })
          ])
        ]),
        editing ? null : h('div', { class: 'card' }, [
          h('h2', {}, 'Protección de datos'),
          h('p', {}, global.LegalTemplate.donorForm.basicInfo + ' '),
          h('p', {}, [h('a', { href: '#/privacidad' }, 'Política de privacidad')]),
          global.UI.checkbox({ id: 'consent', checked: false, label: global.LegalTemplate.donorForm.consent, error: consentError })
        ]),
        h('div', { class: 'actions' }, [
          h('button', { type: 'submit', class: 'btn' }, editing ? 'Guardar cambios' : 'Crear donante'),
          h('a', { class: 'btn btn-secondary', href: '#/donantes' }, 'Cancelar')
        ])
      ]));
      if (Object.keys(allErrors).length) global.UI.focusSummary();
    }

    function onSubmit(ev) {
      ev.preventDefault();
      var raw = global.UI.readForm(ev.target);
      var values = {
        kind: raw.kind === 'J' ? 'J' : 'F', name: raw.name.trim(), nif: V.normalizeNif(raw.nif),
        street: raw.street.trim(), zip: raw.zip.trim(), city: raw.city.trim(), province: raw.province.trim()
      };
      var errors = validate(values, editing && editing.id);
      var consentError = !editing && !raw.consent ? 'Debes marcar la casilla de información y consentimiento.' : null;
      if (Object.keys(errors).length || consentError) return render(values, errors, consentError);
      if (editing) values.id = editing.id;
      S.saveDonor(values);
      flash = editing ? 'Donante actualizado.' : 'Donante creado.';
      ctx.go('#/donantes');
    }

    render(base, {}, null);
    return h('div', {}, [h('h1', {}, editing ? 'Editar donante' : 'Nuevo donante'), root]);
  };

  global.Views._donorFlash = function (m) { flash = m; };
})(window);
