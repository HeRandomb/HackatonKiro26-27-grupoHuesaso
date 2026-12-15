/* Repositorio sobre localStorage. Expuesto en window.Store */
(function (global) {
  'use strict';

  var KEY = 'donaciones.v1'; // los tests usan otra clave (useKey)
  var memory = null; // respaldo si localStorage no está disponible

  function empty() { return { entity: null, donors: [], donations: [] }; }

  function load() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        return { entity: d.entity || null, donors: d.donors || [], donations: d.donations || [] };
      }
    } catch (e) { if (memory) return memory; }
    return memory || empty();
  }

  function save(data) {
    memory = data;
    try { global.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* memoria */ }
  }

  function newId(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  var Store = {
    useKey: function (k) { KEY = k; memory = null; },
    reset: function () { save(empty()); },
    loadSeed: function (seed) {
      save({
        entity: JSON.parse(JSON.stringify(seed.entity)),
        donors: JSON.parse(JSON.stringify(seed.donors)),
        donations: JSON.parse(JSON.stringify(seed.donations))
      });
    },

    // Entidad (registro único)
    getEntity: function () { return load().entity; },
    saveEntity: function (e) { var d = load(); d.entity = e; save(d); return e; },

    // Donantes
    listDonors: function () {
      return load().donors.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'es'); });
    },
    getDonor: function (id) { return load().donors.filter(function (x) { return x.id === id; })[0] || null; },
    findDonorByNif: function (nif) {
      var n = global.Validators.normalizeNif(nif);
      return load().donors.filter(function (x) { return x.nif === n; })[0] || null;
    },
    saveDonor: function (donor) {
      var d = load();
      if (!donor.id) { donor.id = newId('d'); d.donors.push(donor); }
      else { d.donors = d.donors.map(function (x) { return x.id === donor.id ? donor : x; }); }
      save(d); return donor;
    },
    countDonationsOf: function (donorId) {
      return load().donations.filter(function (x) { return x.donorId === donorId; }).length;
    },
    /** Devuelve false si el donante tiene donaciones (no se borra). */
    deleteDonor: function (id) {
      var d = load();
      if (d.donations.some(function (x) { return x.donorId === id; })) return false;
      d.donors = d.donors.filter(function (x) { return x.id !== id; });
      save(d); return true;
    },

    // Donaciones
    /** filter: { donorId?, year? } ; orden: fecha descendente */
    listDonations: function (filter) {
      filter = filter || {};
      return load().donations.filter(function (x) {
        if (filter.donorId && x.donorId !== filter.donorId) return false;
        if (filter.year && x.date.slice(0, 4) !== String(filter.year)) return false;
        return true;
      }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    },
    getDonation: function (id) { return load().donations.filter(function (x) { return x.id === id; })[0] || null; },
    saveDonation: function (don) {
      var d = load();
      if (!don.id) { don.id = newId('n'); d.donations.push(don); }
      else { d.donations = d.donations.map(function (x) { return x.id === don.id ? don : x; }); }
      save(d); return don;
    },
    deleteDonation: function (id) {
      var d = load();
      d.donations = d.donations.filter(function (x) { return x.id !== id; });
      save(d);
    },
    years: function () {
      var set = {};
      load().donations.forEach(function (x) { set[x.date.slice(0, 4)] = true; });
      return Object.keys(set).sort().reverse();
    },
    /** Suma en céntimos para evitar errores de coma flotante. */
    totalCents: function (list) {
      return list.reduce(function (s, x) { return s + Math.round(x.amount * 100); }, 0);
    }
  };

  global.Store = Store;
})(window);

