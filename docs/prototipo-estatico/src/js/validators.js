/* Validadores puros (sin DOM). Expuestos en window.Validators */
(function (global) {
  'use strict';

  var DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';
  var CIF_CONTROL = 'JABCDEFGHI';

  function clean(nif) {
    return String(nif || '').toUpperCase().replace(/[\s.\-]/g, '');
  }

  function dniLetter(num) {
    return DNI_LETTERS.charAt(Number(num) % 23);
  }

  /** Devuelve 'DNI' | 'NIE' | 'CIF' si es válido; null si no. */
  function nifType(raw) {
    var v = clean(raw);
    var m;
    if ((m = /^(\d{8})([A-Z])$/.exec(v))) {
      return dniLetter(m[1]) === m[2] ? 'DNI' : null;
    }
    if ((m = /^([XYZ])(\d{7})([A-Z])$/.exec(v))) {
      var n = { X: '0', Y: '1', Z: '2' }[m[1]] + m[2];
      return dniLetter(n) === m[3] ? 'NIE' : null;
    }
    if ((m = /^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/.exec(v))) {
      var d = m[2], sum = 0, i;
      for (i = 0; i < 7; i++) {
        var x = Number(d.charAt(i));
        if (i % 2 === 0) { x *= 2; x = Math.floor(x / 10) + (x % 10); }
        sum += x;
      }
      var c = (10 - (sum % 10)) % 10;
      var digit = String(c), letter = CIF_CONTROL.charAt(c);
      var org = m[1], ctl = m[3];
      var mustLetter = 'PQRSNW'.indexOf(org) >= 0;
      var mustDigit = 'ABEH'.indexOf(org) >= 0;
      var ok = mustLetter ? ctl === letter : mustDigit ? ctl === digit : (ctl === letter || ctl === digit);
      return ok ? 'CIF' : null;
    }
    return null;
  }

  function isValidNif(raw) { return nifType(raw) !== null; }
  function normalizeNif(raw) { return clean(raw); }
  function isValidZip(zip) { return /^\d{5}$/.test(String(zip || '').trim()); }

  /** Acepta "12,50" o "12.50". Devuelve número con 2 decimales o NaN. */
  function parseAmount(raw) {
    var s = String(raw == null ? '' : raw).trim().replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
    return Math.round(parseFloat(s) * 100) / 100;
  }

  function isValidDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return false;
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.getFullYear() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]);
  }

  global.Validators = {
    nifType: nifType, isValidNif: isValidNif, normalizeNif: normalizeNif,
    isValidZip: isValidZip, parseAmount: parseAmount, isValidDate: isValidDate, dniLetter: dniLetter
  };
})(window);
