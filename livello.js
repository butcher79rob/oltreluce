/* Oltreluce: la pagina di un livello. Schede con tre gradi di lettura, palestra dei pezzi, istruzioni */
(function () {
  const M = OL.motore, D = OL.disegno, h = OL.h, mem = OL.memoria;

  OL.gradi = [
    ['L\'essenziale', 'da solo, dagli 8 anni', 'Idea chiave in una frase, spiegazione breve ed esempi di ogni giorno. Basta per giocare.'],
    ['Di più', 'per chi vuole capire perché', 'Che cosa succede davvero, altri esempi e un esperimento da fare con materiali comuni.'],
    ['A fondo', 'con un adulto o dai 13 anni', 'Numeri, formule e curiosità, con domande da discutere insieme e la risposta da scoprire.']
  ];

  /* ---------- icone dei luoghi ---------- */
  const LUOGHI = {
    casa: ['A casa', '<path d="M8 23L24 9l16 14v17H8z" fill="#ffd93b"/><path d="M4 25L24 7l20 18" fill="none" stroke="#24132e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 40V28h9v12z" fill="#24132e"/>'],
    scuola: ['A scuola', '<path d="M12 18q0-9 12-9t12 9v22H12z" fill="#4a86ff"/><path d="M19 9q0-5 5-5t5 5" fill="none" stroke="#24132e" stroke-width="3"/><rect x="16" y="26" width="16" height="10" rx="3" fill="#ffd93b"/><path d="M17 17h14" stroke="#24132e" stroke-width="3" stroke-linecap="round"/>'],
    parco: ['Al parco', '<path d="M22 28h5v14h-5z" fill="#8a5a33"/><circle cx="24" cy="18" r="13" fill="#1fa55c"/><circle cx="16" cy="23" r="8" fill="#1fa55c"/><circle cx="33" cy="23" r="8" fill="#178a4b"/>'],
    strada: ['In strada', '<circle cx="12" cy="31" r="8" fill="none" stroke="#24132e" stroke-width="4"/><circle cx="36" cy="31" r="8" fill="none" stroke="#24132e" stroke-width="4"/><path d="M12 31l7-14h12l5 14M19 17l7 14 5-14M16 15h6M31 17l-1-5h5" fill="none" stroke="#e8303f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'],
    libro: ['Libri e stampe', '<path d="M24 13Q15 7 5 10v27q10-3 19 3z" fill="#e8303f"/><path d="M24 13q9-6 19-3v27q-10-3-19 3z" fill="#c2182b"/><path d="M10 17q5-1 9 1M10 24q5-1 9 1M29 18q4-2 9-1M29 25q4-2 9-1" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/>'],
    tempera: ['Con le tempere', '<path d="M24 7C11 7 4 16 5 26s11 16 18 14c5-2 0-7 4-10s13 3 15-6S36 7 24 7z" fill="#d9a877"/><circle cx="15" cy="19" r="4" fill="#e8303f"/><circle cx="25" cy="14" r="4" fill="#ffd93b"/><circle cx="34" cy="20" r="4" fill="#4a86ff"/><circle cx="14" cy="29" r="4" fill="#1fa55c"/>'],
    schermo: ['Sugli schermi', '<rect x="5" y="8" width="38" height="26" rx="4" fill="#24132e"/><path d="M10 13h9v16h-9z" fill="#ff4053"/><path d="M19.500 13h9v16h-9z" fill="#2bdc7f"/><path d="M29 13h9v16h-9z" fill="#4a86ff"/><path d="M17 41h14" stroke="#24132e" stroke-width="4" stroke-linecap="round"/>'],
    cielo: ['In cielo', '<circle cx="19" cy="19" r="10" fill="#ffd93b"/><path d="M16 38h20a7 7 0 0 0 0-14 10 10 0 0 0-19 1 7 7 0 0 0-1 13z" fill="#8fb8e8"/>'],
    acqua: ['Nell\'acqua', '<path d="M24 5q14 17 14 25a14 14 0 0 1-28 0Q10 22 24 5z" fill="#3aa4dc"/><path d="M17 30q1 7 7 8" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>'],
    corpo: ['Nel nostro corpo', '<path d="M3 24Q24 4 45 24 24 44 3 24z" fill="#fff" stroke="#24132e" stroke-width="3"/><circle cx="24" cy="24" r="9" fill="#7a4a22"/><circle cx="24" cy="24" r="4" fill="#24132e"/>']
  };
  const esempi = l => h('ul', { class: 'vita' }, ...l.map(([k, t]) => { const i = h('span', { class: 'luogo', 'aria-hidden': 'true' }); i.innerHTML = `<svg viewBox="0 0 48 48">${LUOGHI[k][1]}</svg>`; return h('li', {}, i, h('div', {}, h('b', {}, LUOGHI[k][0]), h('p', {}, t))); }));

  /* ---------- tabelle di ripasso, usate anche durante la partita ---------- */
  const chip = c => OL.pastiglia({ col: c });
  OL.tabellaIndizi = lv => { const due = lv.lampade.length > 1; return h('dl', { class: 'indizi' }, ...OL.indizi(lv).map(([l, v, s]) => h('div', {}, h('dt', {}, due ? h('span', { class: 'lampadina ' + l }) : '', (due ? (l === 'sonda' ? 'Sonda: ' : 'Bianca: ') : '') + (due ? v[0].toLowerCase() + v.slice(1) : v)), h('dd', {}, s)))); };
  OL.tabellaColori = (filtri, tempera) => tempera ? h('div', { class: 'somme' }, ...[[16, 128], [32, 128], [64, 128], [16, 32], [16, 64], [32, 64], [16, 32, 128], [16, 64, 128], [32, 64, 128], [16, 32, 64]].map(l => h('p', {}, ...l.flatMap((b, i) => i ? ['+', chip(b)] : [chip(b)]), '=', chip(l.reduce((a, b) => a | b)), M.NOMI[l.reduce((a, b) => a | b)]))) : h('div', { class: 'somme' }, ...[[1, 2, 3], [1, 4, 5], [2, 4, 6]].map(([a, b, c]) => h('p', {}, chip(a), '+', chip(b), '=', chip(c), M.NOMI[c])), h('p', {}, chip(1), '+', chip(2), '+', chip(4), '=', chip(7), 'bianco'), ...(filtri ? [[6, 1], [5, 2], [3, 4]].map(([f, t]) => h('p', {}, 'Filtro', chip(f), 'ferma', chip(t), M.NOMI[t])) : []));

  /* ---------- pagina ---------- */
  OL.vistaLivello = function (dove, n) {
    const lv = OL.livelli[n - 1], S = OL.schede[n];
    if (!mem.aperto(n)) return dove.replaceChildren(h('section', { class: 'pagina' }, h('h1', {}, lv.nome), h('p', {}, `Questo livello si apre vincendo una partita al livello ${n - 1}.` + (mem.conCodice() ? ' I docenti possono aprire tutto con il codice.' : '')), h('div', { class: 'azioni' }, h('a', { class: 'btn forte', href: '#livelli' }, 'Torna ai livelli'), mem.conCodice() ? h('a', { class: 'btn', href: '#docenti' }, 'Pagina docenti') : '')));
    const nC = S.carte.length, tot = nC + 2, nomi = S.carte.map(c => c.t).concat('Prova i pezzi', 'Come si gioca');
    let i = 0; const passi = h('ol', { class: 'passi' }), foglio = h('article', { class: 'foglio' });
    dove.replaceChildren(h('section', { class: 'schede' },
      h('header', {}, h('div', {}, h('h1', {}, lv.nome), h('p', {}, `Livello ${n}: ${lv.tema.toLowerCase()}, ${lv.eta}`)), h('a', { class: 'btn', href: '#gioco-' + n }, mem.partita(n) ? 'Riprendi la partita' : mem.dati.lette[n] ? 'Vai alla partita' : 'Salta alla partita')), passi, foglio));

    function mostra(k, sposta) {
      i = k; mem.dati.carta[n] = k; mem.salva();
      const qz = mem.dati.quiz[n] || {};
      passi.replaceChildren(...nomi.map((t, j) => h('li', {}, h('button', { type: 'button', 'aria-current': j === i ? 'step' : false, class: (j < nC ? qz[j] : j < i) ? 'fatto' : '', onclick: () => mostra(j, true) }, h('span', {}, String(j + 1)), h('em', {}, t)))));
      const fig = h('div', { class: 'figura' }), tx = h('div', { class: 'testo' }); foglio.replaceChildren(fig, tx); foglio.className = 'foglio';
      if (i < nC) carta(fig, tx, S.carte[i]);
      else if (i === nC) palestra(fig, tx, lv);
      else { foglio.classList.add('istr'); istruzioni(fig, tx); mem.letta(n); }
      tx.append(h('div', { class: 'azioni' }, i ? h('button', { type: 'button', class: 'btn', onclick: () => mostra(i - 1, true) }, 'Indietro') : '', i === tot - 1 ? h('a', { class: 'btn forte', href: '#gioco-' + n }, mem.partita(n) ? 'Riprendi la partita' : 'Gioca') : h('button', { type: 'button', class: 'btn forte', onclick: () => mostra(i + 1, true) }, 'Avanti: ' + nomi[i + 1])));
      if (sposta) { scrollTo(0, 0); tx.querySelector('h2').focus({ preventScroll: true }); }
    }

    /* una scheda con i tre gradi */
    function carta(fig, tx, c) {
      const dentro = h('div', { class: 'tieni' }); fig.append(dentro);
      if (c.fig[0] === 'banco') dentro.append(h('p', { class: 'invito' }, (c.fig[1].lampade || [])[0] === 'pennello' ? 'Tocca un numero: il pennello parte da lì' : 'Tocca un numero per sparare'));
      OL.figure[c.fig[0]](dentro, c.fig[1]);
      const corpo = h('div', {}), sel = h('div', { class: 'gradi', role: 'group', 'aria-label': 'Quanto vuoi approfondire' }, ...OL.gradi.map(([t, chi], g) => h('button', { type: 'button', 'data-g': g + 1, onclick: () => { grado(g + 1); } }, h('b', {}, t), h('span', {}, chi))));
      const par = l => l.map(t => h('p', {}, t));
      const blocchi = [
        h('div', { class: 'blocco' }, h('p', { class: 'idea' }, c.idea), ...par(c.base), h('h3', {}, 'Nella vita di tutti i giorni'), esempi(c.vita)),
        h('div', { class: 'blocco due-g' }, h('h3', { class: 'capo' }, 'Di più: che cosa succede'), ...par(c.piu), esempi(c.vita2), h('div', { class: 'prova' }, h('h3', {}, 'Provaci tu: ' + c.prova.t[0].toLowerCase() + c.prova.t.slice(1)), h('p', {}, h('b', {}, 'Ti serve: '), c.prova.serve + '.'), h('ol', {}, ...c.prova.passi.map(t => h('li', {}, t))), h('p', {}, h('b', {}, 'Che cosa vedrai: '), c.prova.vedi[0].toLowerCase() + c.prova.vedi.slice(1)))),
        h('div', { class: 'blocco tre-g' }, h('h3', { class: 'capo' }, 'A fondo: numeri e domande'), ...par(c.fondo), h('h3', {}, 'Parlatene insieme'), ...c.insieme.map(([d, r]) => h('details', {}, h('summary', {}, d), h('p', {}, r))))
      ];
      const altro = h('button', { type: 'button', class: 'btn altro' });
      altro.addEventListener('click', () => { const g = mem.dati.livello + 1; grado(g); blocchi[g - 1].scrollIntoView({ block: 'start' }); });
      function grado(g) {
        mem.imposta('livello', g);
        [...sel.children].forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === g));
        blocchi.forEach((b, j) => b.hidden = j >= g); altro.hidden = g === 3; altro.textContent = g === 1 ? 'Voglio saperne di più' : 'Andiamo a fondo';
      }
      corpo.append(...blocchi, altro); tx.append(h('h2', { tabindex: -1 }, c.t), sel, corpo, domanda(c.quiz, i)); grado(Math.min(3, Math.max(1, mem.dati.livello || 1)));
    }
    function domanda([d, op, ok, per], j) {
      const es = h('p', { role: 'status' }), g = h('div', { class: 'opzioni' }, ...op.map((t, k) => h('button', { type: 'button', class: 'opz', onclick: e => {
        const si = k === ok; [...g.children].forEach(b => b.classList.remove('si', 'no')); e.currentTarget.classList.add(si ? 'si' : 'no');
        es.textContent = si ? 'Esatto! ' + per : 'Non ancora: rileggi l\'idea in cima alla scheda e riprova.';
        const gia = (mem.dati.quiz[n] || {})[j]; mem.risposta(n, j, si || !!gia); if (si) passi.children[j].firstChild.classList.add('fatto');
      } }, t)));
      return h('div', { class: 'quiz' }, h('h3', {}, 'Hai capito?'), h('p', {}, h('b', {}, d)), g, es);
    }

    /* palestra: un pezzo alla volta, scoperto, su un banco 5 x 5 */
    function palestra(fig, tx) {
      const cr = lv.cristalli[0], forme = M.CRISTALLI.filter(k => k !== 'scheggia' || n < 7).map((t, k) => { const c = lv.tempera ? ['tR', 'tG', 'tB', 'tW', 'tR'] : lv.cristalli; return { tipo: t, col: c[k % c.length] }; }), str = [...new Set(lv.pezzi)].flatMap(t => t === 'filtro' ? ['C', 'M', 'G'].map(col => ({ tipo: t, col })) : [{ tipo: t }]);
      const nuovi = [...new Set(lv.pezzi)].filter(t => !OL.livelli.slice(0, n - 1).some(l => l.pezzi.includes(t))), lista = [...str.filter(p => nuovi.includes(p.tipo)), ...str.filter(p => !nuovi.includes(p.tipo)), ...forme];
      const box = h('div', { class: 'piano demo' }), txt = h('p', { class: 'racconto', role: 'status' }), tiri = h('div', { class: 'gruppo' }), lamp = h('div', { class: 'gruppo' }), scelta = h('div', { class: 'vassoio' }), info = h('div', { class: 'info' });
      let p, l = lv.lampade[0], ult = 1, T;
      const G = () => M.griglia(5, 5, [p]);
      const vai = k => { ult = k; const r = M.traccia(G(), k, l), st = { [k]: { col: l === 'bianca' ? 7 : 0, scelta: true, assorbito: r.assorbito } }; for (const u in r.uscite) st[u] = { col: r.uscite[u].col, scelta: true }; T.spara(r); T.segna(st); txt.textContent = D.racconto(r).join(' '); };
      const NOMI = { indietro: 'Contro una faccia dritta', svolta: 'Contro una faccia inclinata', specchio: 'Contro lo specchio', nero: 'Contro il corpo nero', filtro: 'Attraverso il filtro', lenti: 'Attraverso le lenti', dritto: 'Per il lungo', semi: 'Contro il vetro', prismac: 'Al centro del prisma', prismap: 'Dalla punta', prismab: 'Dalla base' };
      function posa() {
        const q = M.ORI[p.tipo][p.o]; p.x = (5 - q.w) >> 1; p.y = (5 - q.h) >> 1; T.pezzi([p]);
        const visti = {}; for (let k = 1; k <= 20; k++) { const e = M.traccia(G(), k, l).radice.eventi[0]; if (e) { const c = e.che === 'prisma' ? 'prisma' + e.ruolo : e.che; visti[c] = visti[c] || k; } }
        tiri.replaceChildren(...Object.entries(visti).map(([c, k]) => h('button', { type: 'button', class: 'btn mini', onclick: () => vai(k) }, NOMI[c])), M.haRotazioni(p) ? h('button', { type: 'button', class: 'btn mini', onclick: () => { p.o = q.ruotata; posa(); } }, 'Ruota il pezzo') : '');
        vai(visti.prismac || visti.lenti || Object.values(visti)[0]);
      }
      function scegli(k) {
        p = Object.assign({ o: 0 }, lista[k]); const cri = !!M.FORME[p.tipo], r = OL.regole[cri ? (lv.tempera ? 'vaschetta' : 'cristallo') : p.tipo];
        if (p.tipo === 'prisma' || p.tipo === 'lenti') p.o = M.ORI[p.tipo].findIndex(o => o.h > 1 && (p.tipo === 'lenti' || o.celle[0][2][0] === 'p'));
        if (['filtro', 'prisma'].includes(p.tipo) && lv.lampade.includes('bianca')) l = 'bianca'; else if (cri) l = lv.lampade[0];
        [...scelta.children].forEach((b, j) => { b.classList.toggle('scelto', j === k); b.setAttribute('aria-pressed', j === k); }); lampade();
        const nm = M.nomePezzo(p), ferma = { C: 'il rosso', M: 'il verde', G: 'il blu' }[p.col];
        info.replaceChildren(h('h3', {}, cri ? `${lv.tempera ? 'Vaschetta' : 'Cristallo'} a forma di ${M.FORME[p.tipo].nome.toLowerCase()}` : nm[0].toUpperCase() + nm.slice(1)), h('p', {}, h('b', {}, 'Nel gioco: '), p.tipo === 'filtro' ? `il raggio passa dritto, ma il filtro ferma ${ferma}. Se il raggio non ha ${ferma}, passa senza cambiare.` : r[1][0].toLowerCase() + r[1].slice(1)), h('p', {}, h('b', {}, 'Nella realtà: '), r[2][0].toLowerCase() + r[2].slice(1)), h('p', {}, h('b', {}, 'Come lo riconosci: '), r[3][0].toLowerCase() + r[3].slice(1)));
        posa();
      }
      function lampade() { lamp.replaceChildren(...(lv.lampade.length > 1 ? lv.lampade.map(x => h('button', { type: 'button', class: 'btn seg', 'aria-pressed': String(x === l), onclick: () => { l = x; lampade(); vai(ult); } }, x === 'sonda' ? 'Raggio sonda' : 'Luce bianca')) : [])); }
      const dentro = h('div', { class: 'tieni' }, box, lamp, tiri, txt); fig.append(dentro);
      T = new D.Tavolo(box, { w: 5, h: 5, tempera: lv.tempera, suPorta: vai, etichetta: 'Banco di prova con un solo pezzo' });
      scelta.append(...lista.map((q, k) => h('button', { type: 'button', class: 'pezzo', title: M.nomePezzo(q), 'aria-label': M.nomePezzo(q), onclick: () => scegli(k) }, D.icona(q))));
      tx.append(h('h2', { tabindex: -1 }, 'Prova i pezzi, uno alla volta'), h('p', {}, 'Qui non c\'è niente di nascosto e l\'energia non si consuma. Scegli un pezzo, usa i pulsanti sotto il banco e guarda che cosa succede ' + (lv.tempera ? 'al pennello' : 'al raggio') + '. Quando sai prevedere il risultato, sei pronto.'), nuovi.length ? h('p', {}, h('b', {}, 'Novità di questo livello: '), nuovi.map(t => OL.regole[t][0].toLowerCase()).join(', ') + '.') : '', scelta, info);
      scegli(0);
    }

    function istruzioni(fig, tx) {
      const c = OL.config.costi, p = (a, b) => h('li', {}, h('b', {}, a), ' ', b), qz = mem.dati.quiz[n] || {}, giuste = S.carte.filter((_, j) => qz[j]).length, mancano = S.carte.map((x, j) => j).filter(j => !qz[j]);
      const pezzi = [lv.tempera ? 'tre vaschette di tempera, una bianca e due a sorpresa tra rosso, giallo e blu' : `${lv.cristalli.length} cristalli`].concat([...new Set(lv.pezzi)].map(t => { const q = lv.pezzi.filter(x => x === t).length; return q > 1 ? `${q} ${({ specchio: 'specchi', filtro: 'filtri' })[t] || t}` : OL.regole[t][0].toLowerCase(); }));
      fig.append(h('h3', {}, 'Come leggere le risposte'), OL.tabellaIndizi(lv), lv.cristalli.length > 2 ? h('h3', {}, 'I colori da ricordare') : '', lv.cristalli.length > 2 ? OL.tabellaColori(lv.pezzi.includes('filtro'), lv.tempera) : '', h('p', { class: 'nota' }, 'Ritrovi queste tabelle durante la partita, alla voce «Ripasso».'));
      tx.append(h('h2', { tabindex: -1 }, 'Come si gioca'), h('p', {}, `Nella griglia di ${lv.w} colonne per ${lv.h} righe si nascondono: ${pezzi.join(', ')}. I pezzi non si toccano mai di lato, solo negli angoli.`), h('ol', { class: 'istruzioni' },
        p(lv.tempera ? 'Fai partire il pennello.' : 'Spara.', `Tocca un numero sul bordo: il portale ti dice da dove esce il ${lv.tempera ? 'pennello' : 'raggio'} e di che colore. Costa ${c.sparo} energia; ripetere una misura già fatta è gratis.`),
        p('Scava.', `Solleva una mattonella e guarda che cosa c'è sotto. È una risposta sicura, ma costa ${c.scavo} energia.`),
        p('Costruisci.', 'Trascina i pezzi sulla griglia fino a ricostruire lo schema. Quando ci sono tutti, il diario segna quali misure la tua ipotesi spiega e quali no.'),
        p('Consegna.', `Hai ${OL.config.tentativi} tentativi. Ogni consegna sbagliata costa ${c.errore} energia.`)),
        lv.lampade.length > 1 ? h('p', { class: 'idea' }, 'Due lampade: il raggio sonda trova i cristalli, la luce bianca trova i filtri' + (lv.pezzi.includes('prisma') ? ' e il prisma' : '') + '.') : '',
        h('p', { class: 'premio' }, OL.stelle(3), ` Tre stelle se risolvi con ${lv.stelle[0]} di energia o meno, due fino a ${lv.stelle[1]}, una in tutti gli altri casi.`),
        h('h3', {}, 'Due consigli'), h('ul', {}, ...S.consigli.map(t => h('li', {}, t))),
        h('div', { class: 'quiz' }, h('h3', {}, mancano.length ? `Domande risolte: ${giuste} su ${nC}` : 'Hai risposto a tutte le domande: sei pronto!'), mancano.length ? h('p', {}, 'Prima di giocare ti conviene rispondere alle domande di queste schede:') : '', mancano.length ? h('div', { class: 'opzioni' }, ...mancano.map(j => h('button', { type: 'button', class: 'opz', onclick: () => mostra(j, true) }, S.carte[j].t))) : ''));
    }
    mostra(Math.min(tot - 1, mem.dati.carta[n] || 0));
  };
})();
