/* Oltreluce: le pagine del portale (mappa dei livelli, schede, laboratorio, glossario, docenti) */
(function () {
  const M = OL.motore, D = OL.disegno, h = OL.h, mem = OL.memoria, $ = s => document.querySelector(s);

  /* ---------- pagina iniziale ---------- */
  const scenaIniziale = [['barca', 'R', 2, 1, 0], ['casa', 'B', 6, 3, 0], ['esagono', 'V', 1, 4, 0], ['specchio', null, 4, 3, 0], ['prisma', null, 4, 5, 1], ['dente', 'R', 7, 0, 1]];
  OL.vistaCasa = function () {
    const box = $('#palco'); box.replaceChildren();
    const w = 9, hh = 7, pz = scenaIniziale.map(a => OL.P(...a)), G = M.griglia(w, hh, pz);
    const T = new D.Tavolo(box, { w, h: hh, suPorta: n => { fermo = true; vai(n); }, etichetta: 'Tavolo di prova: tocca un numero per sparare un raggio' }); T.pezzi(pz);
    const belle = []; for (const l of ['sonda', 'bianca']) for (let n = 1; n <= M.nPorte(w, hh); n++) { const r = M.traccia(G, n, l); if (r.radice.eventi.length > 1 && Object.values(r.uscite).some(u => u.col)) belle.push([r.tratti.length + r.radice.eventi.length + Object.keys(r.uscite).length * 2 + (l === 'sonda' ? 1 : 0), n, l]); }
    belle.sort((a, b) => b[0] - a[0]); let i = 0, fermo = D.calmo();
    const vai = (n, l = 'sonda') => { const r = M.traccia(G, n, l); T.spara(r); const st = { [n]: { col: l === 'bianca' ? 7 : 0, scelta: true, assorbito: r.assorbito } }; for (const k in r.uscite) st[k] = { col: r.uscite[k].col, scelta: true }; T.segna(st); };
    const passo = () => { const [, n, l] = belle[i++ % Math.min(8, belle.length)]; vai(n, l); };
    passo(); const t = setInterval(() => { if (!fermo && !document.hidden) passo(); }, 2800);
    mappa(); nuovoGiocatore();
    const ro = new ResizeObserver(filo); ro.observe($('#mappa'));
    OL.pulizia = () => { clearInterval(t); ro.disconnect(); };
  };
  /* azzera tutto, con una conferma scritta nella pagina */
  function nuovoGiocatore() {
    const box = $('#nuovo'), b = (t, c, f) => h('button', { type: 'button', class: 'btn mini' + c, onclick: f }, t);
    const base = msg => box.replaceChildren(b('Nuovo giocatore', '', chiedi), h('span', { role: 'status' }, msg || ''));
    const chiedi = () => { box.replaceChildren(h('span', { role: 'status' }, 'Cancello stelle, partite e risposte da questo dispositivo?'), b('Sì, ricomincia da zero', ' forte', () => { mem.azzera(); mappa(); base('Fatto: si riparte dal livello 1.'); }), b('Annulla', '', () => base())); box.children[1].focus(); };
    base();
  }
  function mappa() {
    const tutti = OL.livelli.length, vinti = OL.livelli.filter(l => mem.dati.vinte[l.n]).length, prossimo = (OL.livelli.find(l => !mem.dati.vinte[l.n]) || OL.livelli.at(-1)).n;
    $('#inizia').textContent = vinti ? 'Continua dal livello ' + prossimo : 'Comincia dal livello 1';
    $('#inizia').href = '#livello-' + prossimo;
    const tot = Object.values(mem.dati.stelle).reduce((a, b) => a + b, 0);
    $('#riepilogo').textContent = vinti ? `${vinti} livelli superati su ${tutti}, ${tot} stelle su ${tutti * 3}.`.replace('1 livelli superati', '1 livello superato') : 'Vinci una partita per aprire il livello successivo.';
    $('#tappe').replaceChildren(...OL.livelli.map(l => {
      const ap = mem.aperto(l.n), v = mem.dati.vinte[l.n];
      return h('li', { class: 'tappa' + (ap ? '' : ' chiusa') + (v ? ' vinta' : '') + (l.n === prossimo && !v ? ' attuale' : '') },
        h(ap ? 'a' : 'div', ap ? { href: '#livello-' + l.n } : {},
          h('span', { class: 'nodo' }, D.icona(Object.assign({}, l.novita, l.n === tutti ? { o: 1 } : {}))),
          h('span', { class: 'tx' }, h('b', { class: 'num' }, String(l.n)), h('strong', {}, l.nome), h('span', {}, l.tema), h('small', {}, ap ? l.eta : `Si apre vincendo il livello ${l.n - 1}`), v ? OL.stelle(mem.dati.stelle[l.n]) : '')));
    }));
    filo();
  }
  function filo() { // il raggio che collega le tappe
    const s = $('#filo'), box = $('#mappa'); if (!s || !box) return; const r = box.getBoundingClientRect();
    const p = [...document.querySelectorAll('.nodo')].map(n => { const q = n.getBoundingClientRect(); return [q.left + q.width / 2 - r.left, q.top + q.height / 2 - r.top]; }); if (!p.length) return;
    s.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); s.replaceChildren();
    const k = OL.livelli.filter(l => mem.aperto(l.n)).length, col = ['#ffffff', '#ee7a22', '#ff4053', '#ffd93b', '#2bdc7f', '#3fe0f0', '#4a86ff', '#ff5fd2', '#ffffff'];
    p.slice(1).forEach((b, i) => { const a = p[i], on = i + 1 < k; D.el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: on ? col[i] : '#5d4370', 'stroke-width': on ? 7 : 4, 'stroke-dasharray': on ? 'none' : '3 12', 'stroke-linecap': 'round' }, s); });
  }

  /* ---------- laboratorio libero ---------- */
  const esempi = {
    'Periscopio': [['specchio', null, 2, 1, 1], ['specchio', null, 2, 5, 1]],
    'Bianco da tre cristalli': [['barca', 'R', 3, 0, 0], ['dente', 'V', 2, 3, 0], ['scheggia', 'B', 6, 3, 2]],
    'Newton, andata e ritorno': [['prisma', null, 1, 2, 0], ['prisma', null, 5, 2, 0]],
    'Un raggio, quattro parti': [['semi', null, 2, 4, 0], ['semi', null, 2, 1, 1], ['semi', null, 5, 4, 1]]
  }, partenza = { 'Periscopio': [29, 'sonda'], 'Bianco da tre cristalli': [30, 'sonda'], 'Newton, andata e ritorno': [27, 'bianca'], 'Un raggio, quattro parti': [26, 'bianca'] };
  const tempere = { 'Rosa': [['barca', 'tR', 3, 0, 0], ['dente', 'tW', 2, 3, 0]], 'Verde': [['barca', 'tG', 3, 0, 0], ['dente', 'tB', 2, 3, 0]], 'Marrone da tre vaschette': [['barca', 'tR', 3, 0, 0], ['dente', 'tG', 2, 3, 0], ['scheggia', 'tB', 6, 3, 2]] };
  OL.vistaLaboratorio = function (dove, conTempere = false) {
    const q = {}; let l = conTempere ? 'pennello' : 'bianca', ult = null; const pronti = conTempere ? tempere : esempi;
    const cambiaBanco = t => { OL.pulizia(); OL.vistaLaboratorio(dove, t); };
    const libero = conTempere ? [['barca', 'tR'], ['casa', 'tG'], ['esagono', 'tB'], ['dente', 'tW'], ['scheggia', 'tR'], ['scheggia', 'tG'], ['scheggia', 'tB']].map(([tipo, col]) => ({ tipo, col })) : [...['R', 'V', 'B', 'W'].map((c, i) => ({ tipo: ['barca', 'casa', 'esagono', 'dente'][i], col: c })), { tipo: 'scheggia', col: 'B' }, { tipo: 'specchio' }, { tipo: 'semi' }, { tipo: 'nero' }, { tipo: 'filtro', col: 'C' }, { tipo: 'filtro', col: 'M' }, { tipo: 'filtro', col: 'G' }, { tipo: 'lenti' }, { tipo: 'prisma' }];
    dove.replaceChildren(h('section', { class: 'gioco lab' },
      h('div', { class: 'g-testa' }, h('div', {}, h('h1', {}, 'Laboratorio'), h('p', {}, conTempere ? 'Qui nulla è nascosto: disponi le vaschette e guarda come si sporca il pennello.' : 'Qui nulla è nascosto: componi il tuo banco ottico e guarda dove va la luce.'), h('div', { class: 'gruppo', role: 'group', 'aria-label': 'Banco' }, ...[['Luce', false], ['Tempere', true]].map(([t, v]) => h('button', { type: 'button', class: 'btn seg', 'aria-pressed': String(v === conTempere), onclick: () => v !== conTempere && cambiaBanco(v) }, t))))),
      h('div', { class: 'g-tavolo' }, q.voce = h('p', { class: 'voce', role: 'status' }), q.tav = h('div', { class: 'piano' })),
      h('div', { class: 'g-lato' },
        q.lamp = h('div', { class: 'gruppo', role: 'group', 'aria-label': 'Lampada', hidden: conTempere }, ...[['bianca', 'Luce bianca'], ['sonda', 'Raggio sonda']].map(([k, t]) => h('button', { type: 'button', class: 'btn seg', 'data-l': k, onclick: () => { l = k; agg(); } }, t))),
        h('h2', {}, 'Pezzi'), h('p', { class: 'nota' }, 'Trascina un pezzo sulla griglia, oppure toccalo e poi tocca una casella. Puoi usarne quanti vuoi.'), q.vass = h('div', { class: 'vassoio' }), q.cmd = h('div', { class: 'comandi' }), q.avv = h('p', { class: 'ipotesi no' }),
        h('h2', {}, 'Esperimenti pronti'), h('div', { class: 'azioni' }, ...Object.keys(pronti).map(k => h('button', { type: 'button', class: 'btn mini', onclick: () => carica(k) }, k)), h('button', { type: 'button', class: 'btn mini', onclick: () => { B.foto(); B.pezzi.splice(0); B.scelto = -1; ult = null; B.dopo(); } }, 'Svuota il banco')))));
    const B = new OL.Banco({ tavolo: q.tav, vassoio: q.vass, comandi: q.cmd, w: 8, h: 7, pezzi: [], libero, tempera: conTempere, suPorta: n => { ult = n; agg(); }, cambia: () => agg() });
    function carica(k) { B.foto(); B.pezzi.splice(0, B.pezzi.length, ...pronti[k].map(a => Object.assign(OL.P(...a), { messo: true }))); B.scelto = -1; [ult, l] = conTempere ? [30, 'pennello'] : partenza[k]; B.dopo(); }
    function agg() {
      [...q.lamp.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
      const G = B.stato(); q.avv.textContent = G.ok ? '' : 'I pezzi in rosso si toccano di lato o si sovrappongono: spostali per continuare.';
      if (!ult || !G.ok) { B.T.pulisci(); B.T.segna({}); q.voce.textContent = conTempere ? 'Tocca un numero sul bordo: il pennello parte da lì.' : 'Tocca un numero sul bordo per sparare un raggio.'; return; }
      const r = M.traccia(G, ult, l), st = { [ult]: { col: l === 'bianca' ? 7 : 0, scelta: true, assorbito: r.assorbito } }; for (const k in r.uscite) st[k] = { col: r.uscite[k].col, scelta: true };
      B.T.spara(r); B.T.segna(st); q.voce.textContent = D.racconto(r).join(' ');
    }
    carica(conTempere ? 'Rosa' : 'Newton, andata e ritorno'); B.storia = []; B.comandi();
    OL.pulizia = () => B.chiudi();
  };

  /* ---------- glossario ---------- */
  OL.vistaGlossario = function (dove) {
    const dl = h('dl', { class: 'voci' }), inp = h('input', { type: 'search', id: 'cerca-voce', placeholder: 'Cerca una parola', oninput: () => agg() });
    const agg = () => { const k = inp.value.trim().toLowerCase(), l = OL.glossario.filter(v => (v[0] + ' ' + v[1]).toLowerCase().includes(k)); dl.replaceChildren(...(l.length ? l.map(([t, d, n]) => h('div', {}, h('dt', {}, t), h('dd', {}, d + ' ', mem.aperto(n) ? h('a', { href: '#livello-' + n }, 'Livello ' + n) : h('small', {}, 'Livello ' + n)))) : [h('p', {}, 'Nessuna voce trovata: prova con una parola più breve.')])); };
    dove.replaceChildren(h('section', { class: 'pagina' }, h('h1', {}, 'Glossario'), h('div', { class: 'campo' }, h('label', { for: 'cerca-voce' }, 'Parola'), inp), dl)); agg();
  };

  /* ---------- docenti ---------- */
  OL.vistaDocenti = function (dove) {
    const esito = h('p', { class: 'ipotesi', role: 'status' }), cod = h('input', { type: 'text', id: 'codice', autocomplete: 'off', spellcheck: 'false' });
    const stato = h('div', {}), dis = () => { if (!mem.conCodice()) return stato.replaceChildren(h('p', {}, 'In questa versione i livelli si aprono solo vincendo una partita al livello precedente.')); const d = mem.dati.docente; stato.replaceChildren(d ? h('div', {}, h('p', {}, 'Tutti i livelli sono aperti su questo dispositivo.'), h('button', { type: 'button', class: 'btn', onclick: () => { mem.docente(false); esito.textContent = 'Sblocco progressivo ripristinato.'; esito.className = 'ipotesi'; dis(); } }, 'Ripristina lo sblocco progressivo')) : h('form', { onsubmit: e => { e.preventDefault(); const ok = cod.value.trim().toUpperCase() === OL.config.codiceDocente.toUpperCase(); if (ok) mem.docente(true); esito.className = 'ipotesi ' + (ok ? 'si' : 'no'); esito.textContent = ok ? 'Codice corretto: i dieci livelli sono aperti.' : 'Il codice non corrisponde. Controlla di averlo scritto per intero.'; cod.value = ''; dis(); } }, h('div', { class: 'campo' }, h('label', { for: 'codice' }, 'Codice docente'), cod, h('button', { class: 'btn forte' }, 'Apri tutti i livelli')))); };
    let conf = false; const az = h('button', { type: 'button', class: 'btn', onclick: () => { if (!conf) { conf = true; az.textContent = 'Conferma: cancella stelle e partite'; return; } mem.azzera(); conf = false; az.textContent = 'Nuovo giocatore: azzera tutto'; esito.className = 'ipotesi si'; esito.textContent = 'Progressi cancellati: si riparte dal livello 1.'; dis(); } }, 'Nuovo giocatore: azzera tutto');
    dove.replaceChildren(h('section', { class: 'pagina doc' }, h('h1', {}, 'Per i docenti'), h('p', { class: 'intro' }, 'Oltreluce accompagna dagli 8 ai 16 anni. Ogni livello introduce un fenomeno, lo fa provare in una scheda interattiva e poi lo mette in gioco.'),
      h('h2', {}, 'Tre livelli di lettura in ogni scheda'), h('ol', { class: 'percorso gradi' }, ...OL.gradi.map((g, i) => h('li', {}, h('div', {}, h('b', {}, `${i + 1}. ${g[0]}`), h('span', {}, g[1])), h('p', {}, g[2])))),
      h('div', { class: 'due' }, h('div', {}, h('h2', {}, 'Apri i livelli'), stato, esito), h('div', {}, h('h2', {}, 'Dispositivi condivisi'), h('p', {}, 'Stelle e partite restano nel browser, senza account e senza dati inviati. Se il computer passa a un altro alunno, azzera tutto da qui o con il tasto «Nuovo giocatore» sopra la mappa dei livelli.' + (mem.conCodice() ? ' Si chiudono anche i livelli aperti con il codice.' : '')), az)),
      h('h2', {}, 'Il percorso'), h('ol', { class: 'percorso' }, ...OL.livelli.map(l => h('li', {}, h('div', {}, h('b', {}, `${l.n}. ${l.nome}`), h('span', {}, `${l.tema}, ${l.eta}`)), h('ul', {}, ...OL.schede[l.n].obiettivi.map(o => h('li', {}, o)))))),
      h('div', { class: 'due' },
        h('div', {}, h('h2', {}, 'Idee per la lezione'), h('ul', {}, ...['Alla LIM: leggete insieme le schede, poi a turno ogni gruppo propone un raggio e spiega che cosa si aspetta prima di spararlo.', 'A coppie: uno guida la costruzione, l\'altro tiene il diario e cerca la misura che può smentire l\'ipotesi.', 'Dopo il livello 2: dipingete davvero rosa, celeste e verde, poi confrontate con i fari del livello 3. È il momento in cui la differenza tra tempere e luci si fissa.', 'A fine partita: scegliete un raggio, raccontatene il percorso a voce, poi controllate con la spiegazione sotto il tavolo.', 'Nel laboratorio: chiedete di ottenere il bianco, un periscopio o quattro raggi da uno solo.'].map(t => h('li', {}, t)))),
        h('div', {}, h('h2', {}, 'Dove il gioco semplifica'), h('ul', {}, ...['Il pennello che rimbalza è un\'invenzione. Le mescolanze sono quelle vere, ma con dosi sempre uguali: due tocchi sullo stesso colore non lo rinforzano.', 'I cristalli riflettono tutto e aggiungono luce propria. Gli oggetti reali, invece, assorbono una parte della luce.', 'Tutti gli angoli sono di 45° o 90°, e lenti e prisma spostano la luce di una casella esatta.', 'La luce ha solo tre componenti (rosso, verde, blu) e i filtri sono perfetti.', 'Intensità, interferenza e diffrazione non entrano nel calcolo delle uscite.', 'Il raggio sonda passa dritto nel prisma, mentre un vero infrarosso verrebbe deviato un po\' meno del rosso.'].map(t => h('li', {}, t))))))); dis();
  };
})();
