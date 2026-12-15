/* Mini runner de tests en navegador. Abre src/tests.html */
(function () {
  'use strict';
  var V = window.Validators, S = window.Store, UI = window.UI;
  var passed = 0, failed = 0, list = document.getElementById('results');

  function test(name, fn) {
    var li = document.createElement('li');
    try { fn(); passed++; li.className = 'pass'; li.textContent = 'OK   ' + name; }
    catch (e) { failed++; li.className = 'fail'; li.textContent = 'FAIL ' + name + ' -> ' + e.message; }
    list.appendChild(li);
  }
  function eq(a, b, msg) { if (a !== b) throw new Error((msg || '') + ' esperado ' + JSON.stringify(b) + ' y fue ' + JSON.stringify(a)); }
  function ok(c, msg) { if (!c) throw new Error(msg || 'no es true'); }

  S.useKey('donaciones.test'); // no toca los datos reales
  S.loadSeed(window.SEED);

  // ---- Validadores
  test('DNI válido', function () { eq(V.nifType('12345678Z'), 'DNI'); eq(V.nifType('12345678-z'), 'DNI'); });
  test('DNI letra errónea', function () { eq(V.nifType('12345678A'), null); });
  test('NIE válido X/Y/Z', function () { eq(V.nifType('X1234567L'), 'NIE'); eq(V.nifType('Y7654321G'), 'NIE'); eq(V.nifType('Z0000001Y'), 'NIE'); });
  test('NIE erróneo', function () { eq(V.nifType('X1234567A'), null); });
  test('CIF válido (dígito)', function () { eq(V.nifType('G28123453'), 'CIF'); eq(V.nifType('B76543214'), 'CIF'); eq(V.nifType('A12345674'), 'CIF'); });
  test('CIF válido (letra, tipo Q)', function () { eq(V.nifType('Q2826000H'), 'CIF'); });
  test('CIF control erróneo', function () { eq(V.nifType('G28123454'), null); eq(V.nifType('Q2826000A'), null); });
  test('CIF tipo Q exige letra', function () { eq(V.nifType('Q28260008'), null); });
  test('NIF basura', function () { eq(V.nifType(''), null); eq(V.nifType('123'), null); eq(V.nifType('ABCDEFGHI'), null); });
  test('CP', function () { ok(V.isValidZip('28001')); ok(!V.isValidZip('2800')); ok(!V.isValidZip('2800a')); });
  test('Importe', function () {
    eq(V.parseAmount('12,50'), 12.5); eq(V.parseAmount('10'), 10); eq(V.parseAmount('0.1'), 0.1);
    ok(isNaN(V.parseAmount('abc'))); ok(isNaN(V.parseAmount('1,234'))); ok(isNaN(V.parseAmount('-5')));
  });
  test('Fecha', function () { ok(V.isValidDate('2025-02-28')); ok(!V.isValidDate('2025-02-30')); ok(!V.isValidDate('28/02/2025')); });

  // ---- Store
  test('Seed: NIF ficticios del seed son válidos', function () {
    window.SEED.donors.forEach(function (d) { ok(V.isValidNif(d.nif), d.nif); });
    ok(V.isValidNif(window.SEED.entity.nif));
  });
  test('Store: entidad se guarda y recupera', function () {
    S.saveEntity({ name: 'X', nif: 'G28123453', law49: true, address: 'a' });
    eq(S.getEntity().name, 'X');
  });

  // ---- Vista ficha de entidad
  function mount(node) { var sb = document.getElementById('sandbox'); sb.textContent = ''; sb.appendChild(node); return sb; }
  function submit(root) {
    var form = root.querySelector('form');
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  }
  function setVal(root, id, v) { var el = root.querySelector('#' + id); if (el.type === 'checkbox') el.checked = v; else el.value = v; }

  test('Entidad: NIF inválido no guarda y muestra error', function () {
    S.reset();
    var root = mount(window.Views.entity({}, {}, { refresh: function () {} }));
    setVal(root, 'name', 'ONG'); setVal(root, 'nif', 'G28123450'); setVal(root, 'address', 'Calle 1');
    submit(root);
    eq(S.getEntity(), null, 'no debe guardar');
    ok(root.querySelector('#nif-err'), 'error junto al campo');
    ok(root.querySelector('[role=alert]'), 'resumen de errores');
  });
  test('Entidad: obligatorios', function () {
    S.reset();
    var root = mount(window.Views.entity({}, {}, { refresh: function () {} }));
    submit(root);
    eq(S.getEntity(), null);
    ok(root.querySelector('#name-err') && root.querySelector('#nif-err') && root.querySelector('#address-err'));
  });
  test('Entidad: guarda válida con law49', function () {
    S.reset();
    var root = mount(window.Views.entity({}, {}, { refresh: function () {} }));
    setVal(root, 'name', 'ONG'); setVal(root, 'nif', 'g28123453'); setVal(root, 'address', 'Calle 1'); setVal(root, 'law49', true);
    setVal(root, 'registryDate', '2005-03-14');
    submit(root);
    var e = S.getEntity();
    eq(e.nif, 'G28123453'); eq(e.law49, true); eq(e.registryDate, '2005-03-14');
  });
  test('Entidad: registro único (se sobrescribe)', function () {
    S.saveEntity({ name: 'A', nif: 'G28123453', law49: false, address: 'x' });
    S.saveEntity({ name: 'B', nif: 'G28123453', law49: false, address: 'x' });
    eq(S.getEntity().name, 'B');
  });

  // ---- Fase 2: donantes
  var ctx = { refresh: function () {}, go: function (h) { ctx.last = h; } };
  function fillDonor(root, o) {
    Object.keys(o).forEach(function (k) { setVal(root, k, o[k]); });
  }
  var okDonor = { kind: 'F', name: 'Test Uno', nif: '12345678Z', street: 'Calle 1', zip: '28001', city: 'Madrid', province: 'Madrid', consent: true };

  test('Donante: alta válida', function () {
    S.reset();
    var root = mount(window.Views.donorForm({}, {}, ctx));
    fillDonor(root, okDonor); submit(root);
    eq(S.listDonors().length, 1); eq(S.listDonors()[0].nif, '12345678Z'); eq(ctx.last, '#/donantes');
  });
  test('Donante: NIF inválido', function () {
    S.reset();
    var root = mount(window.Views.donorForm({}, {}, ctx));
    fillDonor(root, Object.assign({}, okDonor, { nif: '12345678A' })); submit(root);
    eq(S.listDonors().length, 0); ok(root.querySelector('#nif-err'));
  });
  test('Donante: sin consentimiento no guarda', function () {
    S.reset();
    var root = mount(window.Views.donorForm({}, {}, ctx));
    fillDonor(root, Object.assign({}, okDonor, { consent: false })); submit(root);
    eq(S.listDonors().length, 0); ok(root.querySelector('#consent-err'));
    ok(!root.querySelector('#consent').checked, 'casilla sin marcar por defecto');
  });
  test('Donante: CP inválido y obligatorios', function () {
    S.reset();
    var root = mount(window.Views.donorForm({}, {}, ctx));
    fillDonor(root, Object.assign({}, okDonor, { zip: '123', city: '' })); submit(root);
    eq(S.listDonors().length, 0); ok(root.querySelector('#zip-err') && root.querySelector('#city-err'));
  });
  test('Donante: jurídica exige CIF; física no admite CIF', function () {
    S.reset();
    var root = mount(window.Views.donorForm({}, {}, ctx));
    fillDonor(root, Object.assign({}, okDonor, { kind: 'J' })); submit(root);
    ok(root.querySelector('#nif-err'), 'J con DNI');
    root = mount(window.Views.donorForm({}, {}, ctx));
    fillDonor(root, Object.assign({}, okDonor, { nif: 'B76543214' })); submit(root);
    ok(root.querySelector('#nif-err'), 'F con CIF');
    root = mount(window.Views.donorForm({}, {}, ctx));
    fillDonor(root, Object.assign({}, okDonor, { kind: 'J', nif: 'B76543214' })); submit(root);
    eq(S.listDonors().length, 1);
  });
  test('Donante: NIF duplicado rechazado', function () {
    S.reset();
    var root = mount(window.Views.donorForm({}, {}, ctx)); fillDonor(root, okDonor); submit(root);
    root = mount(window.Views.donorForm({}, {}, ctx)); fillDonor(root, Object.assign({}, okDonor, { name: 'Otro' })); submit(root);
    eq(S.listDonors().length, 1); ok(root.querySelector('#nif-err'));
  });
  test('Donante: editar conserva id y permite mismo NIF', function () {
    S.reset();
    var root = mount(window.Views.donorForm({}, {}, ctx)); fillDonor(root, okDonor); submit(root);
    var id = S.listDonors()[0].id;
    root = mount(window.Views.donorForm({ id: id }, {}, ctx));
    eq(root.querySelector('#name').value, 'Test Uno', 'precarga');
    ok(!root.querySelector('#consent'), 'sin consentimiento al editar');
    setVal(root, 'name', 'Test Editado'); submit(root);
    eq(S.listDonors().length, 1); eq(S.getDonor(id).name, 'Test Editado');
  });
  test('Donante: no se elimina si tiene donaciones', function () {
    S.loadSeed(window.SEED);
    eq(S.deleteDonor('d1'), false); ok(S.getDonor('d1'));
    S.deleteDonation('n4'); eq(S.deleteDonor('d2'), false, 'd2 aún tiene n8');
    S.deleteDonation('n8'); eq(S.deleteDonor('d2'), true);
  });
  test('Donante: listado renderiza y escapa HTML', function () {
    S.reset();
    S.saveDonor({ kind: 'F', name: '<img src=x onerror=alert(1)>', nif: '12345678Z', street: 'c', zip: '28001', city: 'M', province: 'M' });
    var root = mount(window.Views.donorList({}, {}, ctx));
    ok(!root.querySelector('img'), 'no debe interpretar HTML'); ok(root.textContent.indexOf('<img') >= 0);
  });

  // ---- Fase 3: donaciones
  function fillForm(root, o) { Object.keys(o).forEach(function (k) { setVal(root, k, o[k]); }); }
  var okDon = { donorId: 'd1', date: '2025-01-15', amount: '25,50', method: 'card' };
  function rows(root) { return root.querySelectorAll('tbody tr').length; }

  test('Donación: alta válida con coma decimal', function () {
    S.loadSeed(window.SEED); var before = S.listDonations().length;
    var root = mount(window.Views.donationForm({}, {}, ctx)); fillForm(root, okDon); submit(root);
    eq(S.listDonations().length, before + 1);
    eq(S.listDonations({ year: '2025', donorId: 'd1' }).filter(function (x) { return x.amount === 25.5; }).length, 1);
  });
  test('Donación: importe 0, negativo o texto rechazados', function () {
    ['0', '0,00', '-5', 'abc', '', '1,234'].forEach(function (a) {
      S.loadSeed(window.SEED); var before = S.listDonations().length;
      var root = mount(window.Views.donationForm({}, {}, ctx)); fillForm(root, Object.assign({}, okDon, { amount: a })); submit(root);
      eq(S.listDonations().length, before, 'importe ' + a); ok(root.querySelector('#amount-err'), 'error ' + a);
    });
  });
  test('Donación: fecha futura, forma de pago y donante obligatorios', function () {
    S.loadSeed(window.SEED); var before = S.listDonations().length;
    var root = mount(window.Views.donationForm({}, {}, ctx));
    fillForm(root, { donorId: '', date: '2999-01-01', amount: '10', method: '' }); submit(root);
    eq(S.listDonations().length, before);
    ok(root.querySelector('#donorId-err') && root.querySelector('#date-err') && root.querySelector('#method-err'));
  });
  test('Donación: todas las formas de pago se aceptan', function () {
    ['transfer', 'card', 'cash', 'directDebit', 'other'].forEach(function (m) {
      S.loadSeed(window.SEED); var before = S.listDonations().length;
      var root = mount(window.Views.donationForm({}, {}, ctx)); fillForm(root, Object.assign({}, okDon, { method: m })); submit(root);
      eq(S.listDonations().length, before + 1, m);
    });
  });
  test('Donación: editar y eliminar', function () {
    S.loadSeed(window.SEED);
    var root = mount(window.Views.donationForm({ id: 'n4' }, {}, ctx));
    eq(root.querySelector('#amount').value, '30'); setVal(root, 'amount', '99,99'); submit(root);
    eq(S.getDonation('n4').amount, 99.99); S.deleteDonation('n4'); eq(S.getDonation('n4'), null);
  });
  test('Donación: filtros por donante y año', function () {
    S.loadSeed(window.SEED);
    eq(S.listDonations({ donorId: 'd1' }).length, 3);
    eq(S.listDonations({ year: '2025' }).length, 5);
    eq(S.listDonations({ donorId: 'd1', year: '2025' }).length, 2);
    eq(S.listDonations({ donorId: 'd1', year: '2023' }).length, 0);
  });
  test('Donación: listado filtrado y total exacto (sin errores de coma flotante)', function () {
    S.loadSeed(window.SEED);
    var root = mount(window.Views.donationList({}, { donor: 'd1', year: '2025' }, ctx));
    eq(rows(root), 2);
    ok(/180,50/.test(root.querySelector('#total').textContent), root.querySelector('#total').textContent);
    S.reset(); S.saveDonor({ id: 'x', kind: 'F', name: 'X', nif: '12345678Z', street: 'c', zip: '28001', city: 'M', province: 'M' });
    [0.1, 0.2].forEach(function (a) { S.saveDonation({ donorId: 'x', date: '2025-01-01', amount: a, method: 'cash' }); });
    eq(S.totalCents(S.listDonations()), 30);
  });
  test('Donación: listado ordenado por fecha desc y sin resultados', function () {
    S.loadSeed(window.SEED);
    var l = S.listDonations(); ok(l[0].date >= l[1].date);
    var root = mount(window.Views.donationList({}, { year: '1999' }, ctx));
    eq(rows(root), 0); ok(/No hay donaciones/.test(root.textContent));
  });

  // ---- Fase 4: certificado
  function cert(id) { return mount(window.Views.certificate({ id: id }, {}, ctx)); }

  test('Certificado: contiene los datos exigidos por el art. 24', function () {
    S.loadSeed(window.SEED);
    var t = cert('n3').textContent;
    ok(t.indexOf('G28123453') >= 0, 'NIF entidad'); ok(t.indexOf('Asociación Ejemplo Solidaria') >= 0, 'nombre entidad');
    ok(t.indexOf('12345678Z') >= 0, 'NIF donante'); ok(t.indexOf('Ana Pérez Gómez') >= 0, 'nombre donante');
    ok(t.indexOf('Calle Mayor 1') >= 0 && t.indexOf('28001') >= 0, 'domicilio donante');
    ok(/entidades beneficiarias del mecenazgo/.test(t) && /art[ií]culo 16 de la Ley 49\/2002/.test(t), 'mención mecenazgo art. 16');
    ok(/120,50/.test(t), 'importe'); ok(/1 de junio de 2025/.test(t), 'fecha donación');
    ok(/irrevocable/.test(t), 'irrevocable'); ok(/Firma y sello/.test(t), 'firma');
    ok(/en Madrid, a /.test(t), 'lugar y fecha de emisión');
    ok(!/\{\{/.test(t), 'sin marcadores sin sustituir');
  });
  test('Certificado: botón Imprimir y zona no imprimible', function () {
    S.loadSeed(window.SEED);
    var root = cert('n3');
    var btn = Array.prototype.filter.call(root.querySelectorAll('button'), function (b) { return b.textContent === 'Imprimir'; })[0];
    ok(btn, 'botón Imprimir'); ok(root.querySelector('.no-print .btn') || btn.closest('.no-print'), 'controles en .no-print');
    ok(root.querySelector('article.certificate'));
  });
  test('Certificado: bloqueado si la entidad no es Ley 49/2002', function () {
    S.loadSeed(window.SEED); var e = S.getEntity(); e.law49 = false; S.saveEntity(e);
    var root = cert('n3'); ok(!root.querySelector('.certificate')); ok(/No se puede emitir/.test(root.textContent));
  });
  test('Certificado: sin entidad, donación inexistente', function () {
    S.loadSeed(window.SEED); ok(/no encontrada/.test(cert('zzz').textContent));
    S.saveEntity(null); ok(/Falta la ficha/.test(cert('n3').textContent));
  });
  test('Certificado: escapa HTML de datos', function () {
    S.loadSeed(window.SEED);
    var d = S.getDonor('d1'); d.name = '<b id="xss">Hack</b>'; S.saveDonor(d);
    var root = cert('n3'); ok(!root.querySelector('#xss')); ok(root.textContent.indexOf('<b id="xss">') >= 0);
  });
  test('Certificado: editar plantilla cambia el texto', function () {
    S.loadSeed(window.SEED);
    var orig = window.LegalTemplate.certificate.paragraphs[2];
    window.LegalTemplate.certificate.paragraphs[2] = 'TEXTO PERSONALIZADO {{donorName}}';
    var t = cert('n3').textContent; window.LegalTemplate.certificate.paragraphs[2] = orig;
    ok(/TEXTO PERSONALIZADO Ana Pérez Gómez/.test(t));
  });
  test('Certificado: CSS de impresión A4 presente', function () {
    var xhr = new XMLHttpRequest(); var css = '';
    try { xhr.open('GET', 'css/styles.css', false); xhr.send(); css = xhr.responseText; } catch (e) { return; /* file:// puede bloquear XHR */ }
    if (!css) return;
    ok(/@page\s*\{[^}]*A4/.test(css), '@page A4'); ok(/@media print/.test(css), '@media print');
  });

  S.useKey('donaciones.v1');
  document.getElementById('summary').textContent = 'RESULTADO: ' + passed + ' OK, ' + failed + ' FAIL';
  document.title = failed ? 'FAIL' : 'PASS';
})();
