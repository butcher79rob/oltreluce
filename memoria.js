/* Oltreluce: progressi. Restano solo in questo browser: nessun account, nessun dato inviato. */
(function () {
  const CH = 'oltreluce.v1', vuoto = () => ({ ver: 2, fino: 1, stelle: {}, vinte: {}, giocate: {}, lette: {}, partite: {}, quiz: {}, carta: {}, livello: 1, spiega: true, docente: false });
  /* Prima versione: nove livelli. Con il nuovo livello 2 gli altri scalano di uno, e i progressi li seguono */
  function converti(v) {
    if (!v || v.ver || !Object.keys(v).length) return v || {};
    const scala = o => { const r = {}; for (const k in o || {}) r[+k >= 2 ? +k + 1 : k] = o[k]; return r; };
    const vinti = Object.keys(v.vinte || {}).map(Number), max = Math.min(9, vinti.length ? Math.max(...vinti) + 1 : 1);
    const n = Object.assign({}, v, { ver: 2, fino: max >= 2 ? max + 1 : 1 });
    for (const k of ['stelle', 'vinte', 'giocate', 'lette', 'partite', 'quiz', 'carta']) n[k] = scala(v[k]);
    const nuova = { 0: 1, 1: 2, 2: 0, 3: 3 }; // nel livello delle luci la scheda di confronto ora e' la prima
    if (n.quiz[3]) { const q = {}; for (const k in n.quiz[3]) q[nuova[k]] = n.quiz[3][k]; n.quiz[3] = q; }
    if (n.carta[3] in nuova) n.carta[3] = nuova[n.carta[3]];
    return n;
  }
  let d = vuoto();
  try { d = Object.assign(vuoto(), converti(JSON.parse(localStorage.getItem(CH) || 'null'))); } catch (e) { /* si gioca lo stesso, senza salvataggio */ }
  const salva = () => { try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* idem */ } };
  salva();
  const conCodice = () => !!String(OL.config.codiceDocente || '').trim(); // senza codice lo sblocco non esiste
  OL.memoria = {
    conCodice,
    get dati() { return d; }, salva,
    aperto: n => n <= d.fino || (d.docente && conCodice()) || !!d.vinte[n - 1] || !!d.vinte[n],
    iniziata: () => ['vinte', 'giocate', 'lette', 'partite', 'quiz', 'carta'].some(k => Object.keys(d[k]).length) || d.docente,
    imposta(k, v) { d[k] = v; salva(); },
    risposta(n, i, giusta) { (d.quiz[n] = d.quiz[n] || {})[i] = giusta; salva(); },
    letta(n) { d.lette[n] = true; salva(); },
    finita(n, vinta, stelle) {
      d.giocate[n] = (d.giocate[n] || 0) + 1;
      if (vinta) { d.vinte[n] = (d.vinte[n] || 0) + 1; d.stelle[n] = Math.max(d.stelle[n] || 0, stelle); }
      salva();
    },
    partita(n, stato) { if (stato === undefined) return d.partite[n]; if (stato) d.partite[n] = stato; else delete d.partite[n]; salva(); },
    docente(v) { d.docente = v; salva(); },
    azzera() { d = vuoto(); salva(); } // riparte da zero, anche se i livelli erano stati aperti con il codice
  };
})();
