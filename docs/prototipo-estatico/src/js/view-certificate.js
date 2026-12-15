/* Vista: certificado individual de donación (art. 24 Ley 49/2002), imprimible en A4. */
(function (global) {
  'use strict';
  var h = global.UI.h, S = global.Store, UI = global.UI;

  /** Sustituye {{clave}} por su valor. Las claves desconocidas se dejan vacías. */
  function fill(text, data) {
    return text.replace(/\{\{(\w+)\}\}/g, function (_, k) { return data[k] == null ? '' : data[k]; });
  }

  function guess(entity) {
    var m = /\d{5}\s+([^,]+)$/.exec(entity.address || '');
    return m ? m[1].trim() : '';
  }

  /** Construye los datos de sustitución. Exportado para tests. */
  function buildData(entity, donor, donation, issuePlace, issueIso) {
    var T = global.LegalTemplate;
    return {
      entityName: entity.name, entityNif: entity.nif, entityAddress: entity.address,
      entityRegistry: entity.registryDate ? ', inscrita en el registro correspondiente desde el ' + UI.dateLong(entity.registryDate) : '',
      donorName: donor.name, donorNif: donor.nif,
      donorAddress: donor.street + ', ' + donor.zip + ' ' + donor.city + ' (' + donor.province + ')',
      amount: UI.money(donation.amount), donationDate: UI.dateLong(donation.date),
      paymentMethod: T.paymentMethods[donation.method] || donation.method,
      issuePlace: issuePlace || '__________', issueDate: UI.dateLong(issueIso)
    };
  }

  function warn(title, text, linkHref, linkText) {
    return h('div', { class: 'card' }, [h('h1', {}, title), h('p', {}, text), h('a', { class: 'btn', href: linkHref }, linkText)]);
  }

  global.Views = global.Views || {};
  global.Views.certificate = function (params) {
    var donation = S.getDonation(params.id);
    if (!donation) return warn('Donación no encontrada', 'No existe la donación solicitada.', '#/donaciones', 'Volver a donaciones');
    var donor = S.getDonor(donation.donorId);
    if (!donor) return warn('Donante no encontrado', 'La donación no tiene un donante válido.', '#/donantes', 'Ir a donantes');
    var entity = S.getEntity();
    if (!entity) return warn('Falta la ficha de la entidad', 'Completa la ficha de la entidad para emitir certificados.', '#/entidad', 'Ir a la ficha de la entidad');
    if (!entity.law49) {
      return warn('No se puede emitir el certificado',
        'La entidad no está marcada como acogida al régimen fiscal de la Ley 49/2002. Solo estas entidades pueden emitir certificados de donativo deducibles.',
        '#/entidad', 'Revisar la ficha de la entidad');
    }

    var T = global.LegalTemplate.certificate;
    var state = { place: guess(entity), date: UI.todayIso() };
    var sheet = h('article', { class: 'certificate', 'aria-labelledby': 'cert-title' });

    function paint() {
      var data = buildData(entity, donor, donation, state.place, state.date);
      sheet.textContent = '';
      sheet.appendChild(h('h1', { id: 'cert-title' }, T.title));
      sheet.appendChild(h('p', { class: 'subtitle' }, T.subtitle));
      T.paragraphs.forEach(function (p) { sheet.appendChild(h('p', {}, fill(p, data))); });
      sheet.appendChild(h('p', {}, fill(T.closing, data)));
      sheet.appendChild(h('div', { class: 'signature' }, h('div', { class: 'signature-box' }, T.signatureLabel)));
    }

    var controls = h('section', { class: 'card no-print', 'aria-labelledby': 'cert-opts' }, [
      h('h2', { id: 'cert-opts' }, 'Datos de emisión'),
      h('div', { class: 'grid' }, [
        UI.field({ id: 'place', label: 'Lugar de emisión', value: state.place, autocomplete: 'off' }),
        UI.field({ id: 'issue', label: 'Fecha de emisión', type: 'date', value: state.date })
      ]),
      h('div', { class: 'actions' }, [
        h('button', { type: 'button', class: 'btn', onclick: function () { global.print(); } }, 'Imprimir'),
        h('a', { class: 'btn btn-secondary', href: '#/donaciones?donor=' + donor.id }, 'Volver a donaciones')
      ])
    ]);
    controls.addEventListener('input', function (ev) {
      if (ev.target.id === 'place') state.place = ev.target.value;
      if (ev.target.id === 'issue' && global.Validators.isValidDate(ev.target.value)) state.date = ev.target.value;
      paint();
    });

    paint();
    // El h1 de la página es el del certificado (un solo h1 por pantalla).
    return h('div', {}, [controls, sheet]);
  };
  global.Views._certData = buildData;
  global.Views._certFill = fill;
})(window);
