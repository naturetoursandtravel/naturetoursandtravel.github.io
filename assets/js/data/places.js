/* =============================================================================
   Nature Tours and Travels Paro: places
   Distances and altitudes on the road east (Places page).
   ========================================================================== */
window.AC = window.AC || {};

(function (AC) {
  'use strict';

  /* ---------------------------------------------------------------------------
     The road east (Places page): approximate km & altitude
     ------------------------------------------------------------------------ */
  AC.ROUTE = [
    { km: 0,   m: 2200, name: 'Paro',      stop: 0, label: 'below' },
    { km: 55,  m: 2320, name: 'Thimphu',   stop: 1, label: 'below' },
    { km: 78,  m: 3100, name: 'Dochula',   stop: 2, label: 'above' },
    { km: 120, m: 1250, name: 'Punakha',   stop: 3, label: 'below' },
    { km: 150, m: 1350, name: 'Wangdue' },
    { km: 195, m: 2900, name: 'Phobjikha', stop: 4, label: 'below' },
    { km: 215, m: 3420, name: 'Pele La',   pass: true },
    { km: 285, m: 2200, name: 'Trongsa',   stop: 5, label: 'below' },
    { km: 313, m: 3425, name: 'Yotong La', pass: true },
    { km: 345, m: 2600, name: 'Bumthang',  stop: 6, label: 'below' }
  ];
})(window.AC);
