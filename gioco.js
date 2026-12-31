/* Oltreluce: la partita. Il portale conosce lo schema nascosto e risponde a spari e scavi. */
(function () {
  const M = OL.motore, D = OL.disegno, h = OL.h, mem = OL.memoria, C = OL.config.costi;
  const stella = piena => { const s = D.el('svg', { viewBox: '0 0 24 24', class: 'stella' + (piena ? ' piena' : ''), 'aria-hidden': 'true' }); D.el('path', { d: 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z' }, s); return s; };
  OL.stelle = n => h('span', { class: 'stelle', role: 'img', 'aria-label': n + ' stelle su 3' }, ...[1, 2, 3].map(i => stella(i <= n)));
  const nomeCella = (i, w) => `colonna ${i % w + 1}, riga ${Math.floor(i / w) + 1}`;
  OL.pastiglia = u => h('span', { class: 'past' + (u.assorbito ? ' ass' : '') + (u.col ? '' : ' inv'), style: u.assorbito || !u.col ? '' : `background:${M.TINTE[u.col]};color:${M.inchiostro(u.col)}` }, u.assorbito ? '×' : M.SIGLE[u.col]);

  OL.vistaGioco = function (dove, n) {
    let lv = OL.livelli[n - 1];
    let s = mem.partita(n);
    if (!s || s.fine || s.v !== 1) s = nuova();
    // una partita iniziata con entrambe le lampade le conserva fino alla fine
    if (s.lampada === 'bianca' || s.mosse.some(m => m.l === 'bianca')) lv = Object.assign({}, lv, { lampade: ['sonda', 'bianca'] });
    const tipi = [...new Set(s.sol.map(p => M.FORME[p.tipo] ? 'cristallo' : p.tipo))]; if (s.sol.some(p => 'RVB'.includes(p.col) && M.FORME[p.tipo])) tipi.push('colori');
    const pen = !!lv.tempera, chi = pen ? 'pennello' : 'raggio';
    function nuova() {
      const sol = M.genera(lv);
      const st = { v: 1, sol, ipo: sol.map(p => ({ tipo: p.tipo, col: p.col, o: 0, x: 0, y: 0, messo: false })), mosse: [], note: [], errori: 0, fine: null, lampada: lv.lampade[0] };
      mem.partita(n, st); return st;
    }
    const G = M.griglia(lv.w, lv.h, s.sol);
    const energia = () => s.mosse.reduce((a, m) => a + (m.t === 's' ? C.sparo : m.t === 'c' ? C.scavo : C.aiuto), 0) + s.errori * C.errore;
    const nStelle = e => e <= lv.stelle[0] ? 3 : e <= lv.stelle[1] ? 2 : 1;
    let evid = null, annuncio = pen ? 'Tocca un numero sul bordo: il pennello pulito parte da lì.' : 'Tocca un numero sul bordo per sparare il primo raggio.', lettura = '', occupato = false, modo = 'costruisci', timer = 0;

    /* ---------- struttura ---------- */
    const q = {};
    const btnModo = (id, t, tit) => q[id] = h('button', { type: 'button', class: 'btn seg', title: tit, onclick: () => { modo = id; aggiorna(); } }, t);
    dove.replaceChildren(h('section', { class: 'gioco' },
      h('div', { class: 'g-testa' },
        h('div', {}, h('h1', {}, lv.nome), h('p', {}, `Livello ${n}: ${lv.tema.toLowerCase()}`)),
        h('div', { class: 'g-link' }, h('a', { class: 'btn mini', href: '#livello-' + n }, 'Schede'), q.nuova = h('button', { type: 'button', class: 'btn mini', onclick: chiediNuova }, 'Nuova partita'))),
      h('div', { class: 'g-tavolo' }, h('div', { class: 'voce', role: 'status', 'aria-live': 'polite' }, q.voce = h('p', {}), q.lettura = h('p', { class: 'lettura' })), q.tav = h('div', { class: 'piano' })),
      h('div', { class: 'g-lato' },
        q.fine = h('div', { class: 'fine', hidden: true }),
        h('div', { class: 'misure' }, q.en = h('div', { class: 'energia' }), q.vite = h('p', { class: 'vite' })),
        lv.lampade.length > 1 ? q.lamp = h('div', { class: 'gruppo', role: 'group', 'aria-label': 'Lampada' }, ...lv.lampade.map(l => h('button', { type: 'button', class: 'btn seg lamp-' + l, 'data-l': l, onclick: () => { s.lampada = l; mem.salva(); aggiorna(); } }, h('span', {}, l === 'sonda' ? 'Raggio sonda' : 'Luce bianca', h('small', {}, l === 'sonda' ? 'trova i cristalli' : tipi.includes('prisma') ? 'trova filtri e prisma' : 'trova i filtri'))))) : null,
        q.costr = h('div', { class: 'costruzione' },
          h('div', { class: 'gruppo', role: 'group', 'aria-label': 'Che cosa fa il tocco su una casella' }, btnModo('costruisci', 'Costruisci', 'Posa e sposta i pezzi della tua ipotesi'), btnModo('scava', 'Scava', `Solleva una mattonella: costa ${C.scavo} energia`), btnModo('appunta', 'Appunta', 'Segna con una croce le caselle che credi vuote')),
          q.modo = h('p', { class: 'nota' }),
          q.vass = h('div', { class: 'vassoio' }), q.cmd = h('div', { class: 'comandi' })),
        h('label', { class: 'spunta' }, q.spiega = h('input', { type: 'checkbox', id: 'spiega', onchange: e => { mem.imposta('spiega', e.target.checked); aggiorna(); } }), 'Spiegami le risposte'),
        q.azioni = h('div', { class: 'azioni' },
          q.invia = h('button', { type: 'button', class: 'btn forte', onclick: consegna }, 'Consegna la soluzione'),
          q.aiuto = h('button', { type: 'button', class: 'btn', onclick: aiuto }, `Aiuto (${C.aiuto} energia)`)),
        q.ipotesi = h('p', { class: 'ipotesi' }),
        h('div', { class: 'diario' }, h('h2', {}, 'Diario delle misure'), q.diario = h('ol', {})), h('details', { class: 'ripasso' }, h('summary', {}, 'Ripasso: che cosa vuol dire?'), OL.tabellaIndizi(lv), OL.tabellaColori(tipi.includes('filtro'), pen)))));
    q.spiega.checked = mem.dati.spiega;

    const B = new OL.Banco({ tavolo: q.tav, vassoio: q.vass, comandi: q.cmd, w: lv.w, h: lv.h, pezzi: s.ipo, tempera: pen, suPorta: spara, suCella: cella, costruisci: () => { modo = 'costruisci'; aggiorna(); }, cambia: () => { mem.salva(); aggiorna(); } });

    /* ---------- mosse ---------- */
    function spara(p, lampada) {
      if (occupato) return;
      const l = typeof lampada === 'string' ? lampada : s.lampada, tr = M.traccia(G, p, l);
      if (s.fine) { evid = { n: p, l }; B.T.spara(tr); annuncio = D.racconto(tr).join(' '); return aggiorna(); }
      const gia = s.mosse.some(m => m.t === 's' && m.n === p && m.l === l);
      if (!gia) { s.mosse.push({ t: 's', n: p, l }); mem.salva(); }
      evid = { n: p, l };
      const ex = D.esito(tr), dir = tr.assorbito ? 'non esce da nessuna parte: è stato assorbito.' : ex.length === 1 ? (ex[0].porta === p ? 'torna indietro da dove è entrato' : `esce dalla porta ${ex[0].porta}`) + `, ${colore(ex[0].col)}.` : 'esce da ' + ex.map(u => `${u.porta} (${M.NOMI[u.col]})`).join(' e da ') + '.';
      annuncio = `${gia ? 'Già misurato: il' : 'Il'} ${chi} entrato dalla porta ${p} ${dir}`;
      if (D.calmo() || gia) return aggiorna();
      occupato = true; const finale = annuncio; annuncio = `${pen ? 'Pennello' : 'Raggio'} in viaggio dalla porta ${p}…`; aggiorna(true);
      timer = setTimeout(() => { occupato = false; annuncio = finale; aggiorna(); }, 420);
    }
    const somma = c => { const l = [[16, 'rosso'], [32, 'giallo'], [64, 'blu'], [128, 'bianco']].filter(x => c & x[0]).map(x => x[1]); return M.NOMI[c] + (l.length > 1 ? ': ' + l.join(' + ') : ''); };
    const colore = c => c >= 16 ? somma(c) : !c && pen ? 'ancora pulito' : c ? ({ 1: 'rosso', 2: 'verde', 4: 'blu', 3: 'giallo: rosso + verde', 5: 'magenta: rosso + blu', 6: 'ciano: verde + blu', 7: 'bianco' })[c] : 'ancora invisibile';
    function cella(x, y) {
      if (s.fine) return true;
      const i = y * lv.w + x;
      if (modo === 'scava') { scava(i, 'c'); return true; }
      if (modo === 'appunta') { const k = s.note.indexOf(i); k < 0 ? s.note.push(i) : s.note.splice(k, 1); mem.salva(); aggiorna(); return true; }
      return false;
    }
    const scavi = () => s.mosse.filter(m => m.t !== 's').map(m => m.i);
    function scava(i, t) {
      if (scavi().includes(i)) { evid = null; annuncio = 'Questa mattonella è già sollevata.'; return aggiorna(); }
      s.mosse.push({ t, i }); const c = G.g[i]; mem.salva();
      annuncio = `${t === 'a' ? 'Aiuto' : 'Scavo'} in ${nomeCella(i, lv.w)}: ${c ? 'c\'è ' + M.nomePezzo(c) : 'non c\'è nulla'}.`;
      evid = null; aggiorna();
    }
    function aiuto() {
      const noti = scavi(), H = B.stato();
      const l = G.g.map((c, i) => i).filter(i => G.g[i] && !noti.includes(i));
      const utili = l.filter(i => M.contenuto(G.g[i]) !== M.contenuto(H.g[i]));
      const a = utili.length ? utili : l; if (a.length) scava(a[Math.floor(Math.random() * a.length)], 'a');
    }
    /* Quali misure contraddicono l'ipotesi costruita? */
    function controlla() {
      const H = B.stato(), pronta = B.messi().length === s.ipo.length && H.ok; if (!pronta) return null;
      return s.mosse.map(m => m.t === 's' ? M.codice(M.traccia(H, m.n, m.l)) === M.codice(M.traccia(G, m.n, m.l)) : M.contenuto(H.g[m.i]) === M.contenuto(G.g[m.i]));
    }
    function consegna() {
      const c = controlla(); if (!c) return;
      if (c.includes(false)) { evid = null; annuncio = 'La tua ipotesi non spiega tutte le misure: guarda nel diario quelle segnate con la croce.'; return aggiorna(); }
      const v = M.verifica(lv, s.sol, B.messi(), scavi());
      if (v) return chiudi('vinta', v);
      s.errori++;
      const H = B.stato(), giusti = B.messi().filter(p => M.celle(p).every(([x, y]) => M.contenuto(H.g[y * lv.w + x]) === M.contenuto(G.g[y * lv.w + x]))).length;
      if (s.errori >= OL.config.tentativi) return chiudi('persa');
      evid = null; annuncio = `Non è ancora lo schema giusto: ${giusti} ${giusti === 1 ? 'pezzo è' : 'pezzi sono'} al posto esatto su ${s.ipo.length}. Serve qualche misura in più.`;
      mem.salva(); aggiorna();
    }
    function chiudi(come, v) {
      s.fine = come; s.tipo = v; const e = energia(), st = come === 'vinta' ? nStelle(e) : 0;
      mem.finita(n, come === 'vinta', st); mem.partita(n, null); mostraFine(e, st);
      annuncio = 'Ecco lo schema scoperto: tocca un numero per vedere la strada di ogni ' + chi + '.'; evid = null; aggiorna();
      if (innerWidth < 900) q.fine.scrollIntoView({ behavior: D.calmo() ? 'auto' : 'smooth', block: 'center' });
    }
    function mostraFine(e, st) {
      const vinta = s.fine === 'vinta', ultimo = n === OL.livelli.length;
      q.fine.hidden = false; q.fine.className = 'fine ' + (vinta ? 'si' : 'no');
      q.fine.replaceChildren(
        h('h2', {}, vinta ? 'Schema risolto!' : 'Questa volta no'), vinta ? OL.stelle(st) : '',
        h('p', {}, vinta ? `Hai usato ${e} di energia.` + (s.tipo === 'equivalente' ? ' La tua disposizione è diversa dalla nostra, ma dà le stesse risposte a ogni misura possibile: per la scienza vale come soluzione.' : st < 3 ? ` Per tre stelle ne servono al massimo ${lv.stelle[0]}.` : ' È il risultato migliore possibile.') : 'I tentativi sono finiti. Guarda sul tavolo dov\'erano i pezzi e segui i ' + (pen ? 'percorsi del pennello' : 'raggi') + ': è il modo migliore per capire che cosa è sfuggito.'),
        h('div', { class: 'azioni' }, vinta && !ultimo ? h('a', { class: 'btn forte', href: '#livello-' + (n + 1) }, 'Vai al livello ' + (n + 1)) : '', h('button', { type: 'button', class: 'btn' + (vinta && !ultimo ? '' : ' forte'), onclick: ricomincia }, 'Nuova partita'), h('a', { class: 'btn', href: '#livelli' }, 'Tutti i livelli')));
    }
    function ricomincia() { chiudiVista(); mem.partita(n, null); OL.vistaGioco(dove, n); scrollTo(0, 0); }
    function chiediNuova() {
      if (s.fine || !s.mosse.length) return ricomincia();
      if (q.nuova.dataset.ok) return ricomincia();
      q.nuova.dataset.ok = 1; q.nuova.textContent = 'Sì, abbandona questa'; setTimeout(() => { delete q.nuova.dataset.ok; q.nuova.textContent = 'Nuova partita'; }, 3500);
    }

    /* ---------- aggiornamento della pagina ---------- */
    function disegnaScavi() {
      const g = B.T.gScavi; g.replaceChildren();
      scavi().forEach(i => {
        const x = i % lv.w * 100, y = Math.floor(i / lv.w) * 100, c = G.g[i];
        D.el('rect', { x: x + 3, y: y + 3, width: 94, height: 94, rx: 9, class: 'scavo' }, g);
        if (c) { const id = 'cl' + i, cp = D.el('clipPath', { id }, g); D.el('rect', { x: x + 4, y: y + 4, width: 92, height: 92 }, cp); D.pezzo(s.sol[c.i], D.el('g', { 'clip-path': `url(#${id})`, class: 'trovato' }, g)); }
        else D.el('circle', { cx: x + 50, cy: y + 50, r: 7, class: 'vuota' }, g);
      });
      if (!s.fine) s.note.forEach(i => { const x = i % lv.w * 100 + 50, y = Math.floor(i / lv.w) * 100 + 50; D.el('path', { d: `M${x - 14} ${y - 14}l28 28m0 -28l-28 28`, class: 'croce' }, g); });
    }
    function aggiorna(viaggio) {
      lettura = evid && !viaggio && !s.fine && mem.dati.spiega ? OL.leggi(M.traccia(G, evid.n, evid.l), lv.w, lv.h, tipi) : '';
      const e = energia(), max = Math.max(lv.stelle[1] * 1.25, e), spari = s.mosse.filter(m => m.t === 's');
      B.bloccato = !!s.fine; B.modo = modo; dove.firstElementChild.classList.toggle('finita', !!s.fine);
      if (s.fine) { B.T.pezzi(s.sol); B.comandi(); }
      disegnaScavi();
      // porte: mostra l'ultima misura con la lampada in uso
      const st = {};
      spari.forEach(m => { if (viaggio && m === spari.at(-1)) return; if (m.l !== (evid ? evid.l : s.lampada) && lv.lampade.length > 1) return; const r = M.traccia(G, m.n, m.l), k = Object.keys(r.uscite); if (r.assorbito) st[m.n] = { assorbito: true }; else { st[m.n] = st[m.n] || { col: k.length === 1 ? r.uscite[k[0]].col : r.uscite[k[0]].col }; k.forEach(u => st[u] = Object.assign(st[u] || {}, { col: r.uscite[u].col })); } });
      if (evid) { const r = M.traccia(G, evid.n, evid.l); st[evid.n] = Object.assign({ col: 0 }, st[evid.n], { scelta: true }); if (!viaggio) { if (r.assorbito) st[evid.n].assorbito = true; Object.keys(r.uscite).forEach(u => st[u] = { col: r.uscite[u].col, scelta: true }); if (!r.assorbito && !r.uscite[evid.n]) st[evid.n].col = Object.values(r.uscite).length === 1 ? Object.values(r.uscite)[0].col : 0; } }
      B.T.segna(st);
      q.voce.textContent = annuncio; q.lettura.textContent = lettura;
      q.en.replaceChildren(h('p', {}, h('b', {}, String(e)), ' energia usata'), h('div', { class: 'barra' }, h('i', { style: `width:${Math.min(100, e / max * 100)}%` }), ...lv.stelle.map((v, i) => h('span', { style: `left:${v / max * 100}%`, class: e > v ? 'persa' : '' }))), h('p', { class: 'nota' }, e <= lv.stelle[0] ? `Tre stelle fino a ${lv.stelle[0]}` : e <= lv.stelle[1] ? `Due stelle fino a ${lv.stelle[1]}` : 'Una stella se risolvi lo schema'));
      const re = OL.config.tentativi - s.errori; q.vite.textContent = s.fine ? '' : re === 1 ? 'Ultimo tentativo' : `${re} tentativi`;
      if (q.lamp) [...q.lamp.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.l === s.lampada));
      ['costruisci', 'scava', 'appunta'].forEach(m => q[m].setAttribute('aria-pressed', m === modo));
      q.modo.textContent = { costruisci: 'Trascina i pezzi sulla griglia, oppure tocca un pezzo e poi una casella.', scava: `Tocca una casella per sollevarla e vedere che cosa nasconde. Costa ${C.scavo} energia.`, appunta: 'Tocca una casella per segnarla con una croce. Gli appunti non costano nulla.' }[modo];
      B.T.svg.classList.toggle('scavando', modo === 'scava' && !s.fine);
      q.costr.hidden = q.azioni.hidden = !!s.fine;
      const c = s.fine ? null : controlla(), H = B.stato(), mancano = s.ipo.length - B.messi().length;
      q.invia.disabled = !c;
      q.ipotesi.className = 'ipotesi' + (c ? c.includes(false) ? ' no' : ' si' : '');
      q.ipotesi.textContent = s.fine ? '' : !H.ok ? 'I pezzi in rosso si toccano di lato o si sovrappongono: tra loro è ammesso solo il contatto negli angoli.' : mancano ? `Mancano ${mancano} ${mancano === 1 ? 'pezzo' : 'pezzi'} per completare l'ipotesi.`.replace(/^Mancano 1/, 'Manca 1') : !s.mosse.length ? 'Ipotesi completa, ma non hai ancora fatto misure.' : `La tua ipotesi spiega ${c.filter(Boolean).length} misure su ${c.length}.`;
      q.diario.replaceChildren(...s.mosse.map((m, i) => {
        if (viaggio && i === s.mosse.length - 1) return h('li', { class: 'attesa' }, `${m.n}: in viaggio…`);
        const segno = c ? h('span', { class: 'segno ' + (c[i] ? 'ok' : 'ko'), role: 'img', 'aria-label': c[i] ? 'spiegata dalla tua ipotesi' : 'non spiegata dalla tua ipotesi' }, c[i] ? '✓' : '✗') : '';
        if (m.t !== 's') return h('li', {}, h('span', { class: 'riga' }, `${m.t === 'a' ? 'Aiuto' : 'Scavo'}, ${nomeCella(m.i, lv.w)}: `, h('b', {}, G.g[m.i] ? M.nomePezzo(G.g[m.i]) : 'vuota')), segno);
        const r = M.traccia(G, m.n, m.l), sel = evid && evid.n === m.n && evid.l === m.l;
        return h('li', { class: sel ? 'sel' : '' }, h('button', { type: 'button', class: 'riga', onclick: () => spara(m.n, m.l) }, lv.lampade.length > 1 ? h('span', { class: 'lampadina ' + m.l, title: m.l === 'sonda' ? 'Raggio sonda' : 'Luce bianca' }) : '', h('b', {}, String(m.n)), h('span', { class: 'verso', 'aria-hidden': 'true' }), ...D.esito(r).flatMap(u => [u.porta ? h('b', {}, String(u.porta)) : '', OL.pastiglia(u), h('span', { class: 'nomecol' }, u.testo)])), segno);
      }).reverse());
      if (!s.mosse.length) q.diario.replaceChildren(h('li', { class: 'attesa' }, (pen ? 'Ogni pennellata' : 'Ogni raggio') + ' e ogni scavo verranno annotati qui.'));
    }
    function chiudiVista() { clearTimeout(timer); B.chiudi(); }
    aggiorna();
    return OL.pulizia = chiudiVista;
  };
})();
