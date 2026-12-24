/* =============================================================================
   Nature Tours and Travels Paro: the saved trip plan
   The visitor's plan is kept in this browser (localStorage), so any page can
   add to it ("Add to the planner" on Places) and the Plan page picks it up.
   If storage is blocked, the plan lasts until the page is closed.
   ========================================================================== */
(function (NT) {
  'use strict';

  const KEY = 'nature-tours-trip-v1'; // unchanged since the first version, so saved plans still load
  let memory = {};

  // Returns a copy of the saved plan; the Plan page checks each field before using it.
  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      const s = raw ? JSON.parse(raw) : {};
      return s && typeof s === 'object' && !Array.isArray(s) ? s : {};
    } catch (e) {
      return JSON.parse(JSON.stringify(memory));
    }
  }

  function write(plan) {
    memory = JSON.parse(JSON.stringify(plan));
    try { localStorage.setItem(KEY, JSON.stringify(plan)); } catch (e) { /* kept in memory instead */ }
  }

  const musts = s => (Array.isArray(s.musts) ? s.musts.filter(k => typeof k === 'string') : []);

  NT.trip = {
    read,
    write,
    hasMust: key => musts(read()).includes(key),
    // Adds or removes a must-see; returns true if it is now in the plan.
    toggleMust(key) {
      const s = read();
      const list = musts(s);
      const on = !list.includes(key);
      s.musts = on ? list.concat(key) : list.filter(k => k !== key);
      write(s);
      return on;
    }
  };
})(window.NT);
