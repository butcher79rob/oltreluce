/* Oltreluce: motore ottico. Nessuna dipendenza dalla pagina: si puo' provare anche con Node.

   La griglia e' fatta di celle. Un raggio ha una direzione (N, S, E, O) e porta con se':
   - son: true se c'e' il raggio sonda invisibile
   - col: colori visibili, un bit per ogni primario (1 rosso, 2 verde, 4 blu)                       */
(function () {
  const DIR = { N: [0, -1], S: [0, 1], E: [1, 0], O: [-1, 0] };
  const OPP = { N: 'S', S: 'N', E: 'O', O: 'E' };
  // le tempere usano bit separati, cosi' non si confondono mai con la luce: 16 rosso, 32 giallo, 64 blu, 128 bianco
  const BIT = { R: 1, V: 2, B: 4, W: 7, tR: 16, tG: 32, tB: 64, tW: 128, tV: 96 };
  // cosa lascia passare ogni filtro: il ciano ferma il rosso, il magenta il verde, il giallo il blu
  const PASSA = { C: 6, M: 5, G: 3 };
  const NOMI = ['invisibile', 'rosso', 'verde', 'giallo', 'blu', 'magenta', 'ciano', 'bianco'];
  const SIGLE = ['–', 'R', 'V', 'G', 'B', 'M', 'C', 'Bi'];
  const TINTE = ['#b9a3c9', '#ff4053', '#2bdc7f', '#ffd93b', '#4a86ff', '#ff5fd2', '#3fe0f0', '#ffffff'];

  [['rosso', 'R', '#d8263a'], ['giallo', 'G', '#f7cf1d'], ['arancione', 'Ar', '#ee7a22'], ['blu', 'B', '#2450a8'], ['viola', 'Vi', '#6b3a80'], ['verde', 'Ve', '#3c8a4c'], ['marrone', 'Ma', '#5e4030'], ['bianco', 'Bi', '#ffffff'],
    ['rosa', 'Ro', '#f39ab5'], ['giallo chiaro', 'Gc', '#fcea94'], ['pesca', 'Pe', '#f9b98a'], ['celeste', 'Ce', '#84b6ea'], ['lilla', 'Li', '#b99ad0'], ['verde chiaro', 'Vc', '#9fd3a3'], ['beige', 'Be', '#b89f8b']
  ].forEach(([n, s, t], i) => { const k = (i + 1) << 4; NOMI[k] = n; SIGLE[k] = s; TINTE[k] = t; });
  const inchiostro = c => [4, 16, 64, 80, 96, 112].includes(c) ? '#fff' : '#1c0f25'; // testo leggibile sopra il colore

  /* ---------- Forme. Le mezze celle hanno il nome dell'angolo PIENO: NE = pieno in alto a destra ---------- */
  const FORME = {
    barca:    { nome: 'Barca',    celle: [[0, 0, 'NE'], [1, 0, 'P'], [2, 0, 'NO']] },
    casa:     { nome: 'Casa',     celle: [[0, 0, 'SE'], [1, 0, 'SO'], [0, 1, 'P'], [1, 1, 'P']] },
    esagono:  { nome: 'Esagono',  celle: [[0, 0, 'SE'], [1, 0, 'P'], [0, 1, 'P'], [1, 1, 'NO']] },
    dente:    { nome: 'Dente',    celle: [[0, 0, 'P'], [1, 0, 'SO']] },
    scheggia: { nome: 'Scheggia', celle: [[0, 0, 'SO']] }
  };
  const CRISTALLI = Object.keys(FORME);
  const STRUMENTI = {
    specchio: { nome: 'Specchio', celle: [[0, 0, '/']] },
    semi:     { nome: 'Vetro semiriflettente', celle: [[0, 0, '/']] },
    nero:     { nome: 'Corpo nero', celle: [[0, 0, 'P']] },
    filtro:   { nome: 'Filtro', celle: [[0, 0, 'P']] },
    lenti:    { nome: 'Coppia di lenti', celle: [[0, 0, [0, 1]], [0, 1, [0, -1]]] },               // vettore verso la cella gemella
    prisma:   { nome: 'Prisma', celle: [[0, 0, ['p', 0, -1]], [0, 1, ['c', 0, -1]], [0, 2, ['b', 0, -1]]] } // ruolo + vettore verso la punta
  };
  const TUTTI = Object.assign({}, FORME, STRUMENTI);

  const ROT = { NO: 'NE', NE: 'SE', SE: 'SO', SO: 'NO', P: 'P', '/': '\\', '\\': '/' };
  const SPEC = { NO: 'NE', NE: 'NO', SE: 'SO', SO: 'SE', P: 'P', '/': '\\', '\\': '/' };
  const rv = ([x, y]) => [-y || 0, x], sv = ([x, y]) => [-x || 0, y];
  function giraStato(s, tab, vet) {
    if (typeof s === 'string') return tab[s];
    return s.length === 2 ? vet(s) : [s[0], ...vet([s[1], s[2]])];
  }
  function normalizza(c) {
    const mx = Math.min(...c.map(a => a[0])), my = Math.min(...c.map(a => a[1]));
    return c.map(([x, y, s]) => [x - mx, y - my, s]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }
  const ruota = c => normalizza(c.map(([x, y, s]) => [-y, x, giraStato(s, ROT, rv)]));
  const specchia = c => normalizza(c.map(([x, y, s]) => [-x, y, giraStato(s, SPEC, sv)]));

  const ORI = {};
  for (const k in TUTTI) {
    const base = normalizza(TUTTI[k].celle), viste = new Map();
    for (const m of [0, 1]) {
      let c = m ? specchia(base) : base;
      for (let r = 0; r < 4; r++) { const j = JSON.stringify(c); if (!viste.has(j)) viste.set(j, c); c = ruota(c); }
    }
    const lista = [...viste.values()], ch = lista.map(c => JSON.stringify(c));
    ORI[k] = lista.map(c => ({
      celle: c, w: Math.max(...c.map(a => a[0])) + 1, h: Math.max(...c.map(a => a[1])) + 1,
      ruotata: ch.indexOf(JSON.stringify(ruota(c))), riflessa: ch.indexOf(JSON.stringify(specchia(c)))
    }));
  }

  /* Un pezzo in gioco: { tipo, col, o: orientamento, x, y } (x, y = angolo in alto a sinistra) */
  const celle = p => ORI[p.tipo][p.o].celle.map(([a, b, s]) => [a + p.x, b + p.y, s]);
  const nomePezzo = p => {
    if (FORME[p.tipo] && p.col[0] === 't') return 'vaschetta ' + ({ tR: 'rossa', tG: 'gialla', tB: 'blu', tW: 'bianca', tV: 'verde' })[p.col];
    if (FORME[p.tipo]) return 'cristallo ' + ({ R: 'rosso', V: 'verde', B: 'blu', W: 'bianco' })[p.col];
    if (p.tipo === 'filtro') return 'filtro ' + ({ C: 'ciano', M: 'magenta', G: 'giallo' })[p.col];
    return STRUMENTI[p.tipo].nome.toLowerCase();
  };
  const haRotazioni = p => ORI[p.tipo][0].ruotata !== 0;
  const haRiflessione = p => ORI[p.tipo].length === 8;

  /* Griglia dai pezzi. ok = false se qualcosa esce, si sovrappone o si tocca di lato */
  function griglia(w, h, pezzi) {
    const g = new Array(w * h).fill(null), male = new Set();
    pezzi.forEach((p, i) => {
      for (const [x, y, s] of celle(p)) {
        if (x < 0 || y < 0 || x >= w || y >= h) { male.add(i); continue; }
        const c = g[y * w + x];
        if (c) { male.add(i); male.add(c.i); } else g[y * w + x] = { s, i, tipo: p.tipo, col: p.col };
      }
    });
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = g[y * w + x]; if (!a) continue;
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        if (x + dx >= w || y + dy >= h) continue;
        const b = g[(y + dy) * w + x + dx];
        if (b && b.i !== a.i) { male.add(a.i); male.add(b.i); }
      }
    }
    return { w, h, g, pezzi, ok: !male.size, male };
  }

  /* Porte numerate in senso orario partendo dall'angolo in alto a sinistra */
  const nPorte = (w, h) => 2 * (w + h);
  function porta(w, h, n) { // -> cella d'ingresso e direzione
    let k = n - 1;
    if (k < w) return { x: k, y: 0, d: 'S' }; k -= w;
    if (k < h) return { x: w - 1, y: k, d: 'O' }; k -= h;
    if (k < w) return { x: w - 1 - k, y: h - 1, d: 'N' }; k -= w;
    return { x: 0, y: h - 1 - k, d: 'E' };
  }
  function uscita(w, h, x, y, d) { // cella di bordo e direzione di uscita -> numero
    if (d === 'N') return x + 1;
    if (d === 'E') return w + y + 1;
    if (d === 'S') return w + h + (w - 1 - x) + 1;
    return 2 * w + h + (h - 1 - y) + 1;
  }

  const lato = (s, d) => s === 'P' || s.includes(d);
  const SVOLTA = { NO: { N: 'E', O: 'S' }, NE: { N: 'O', E: 'S' }, SE: { S: 'O', E: 'N' }, SO: { S: 'E', O: 'N' } };
  const DIAG = { '/': { E: 'N', N: 'E', O: 'S', S: 'O' }, '\\': { E: 'S', S: 'E', O: 'N', N: 'O' } };

  /* Segue un raggio.
     Restituisce: uscite (porta -> {son, col}), assorbito, tratti da disegnare, rami per il racconto */
  function traccia(G, n, lampada) {
    const { w, h, g } = G, ing = porta(w, h, n), tratti = [], uscite = {}, visti = new Set();
    const radice = { eventi: [], figli: [], fine: null };
    const inizio = { x: ing.x, y: ing.y, d: ing.d, son: lampada !== 'bianca', col: lampada === 'bianca' ? 7 : 0, ramo: radice, t: 0, forza: 1 };
    const [ix, iy] = DIR[ing.d];
    inizio.px = ing.x + .5 - ix * .5; inizio.py = ing.y + .5 - iy * .5;
    const coda = [inizio];
    const va = (r, x, y) => {
      const l = Math.abs(x - r.px) + Math.abs(y - r.py);
      if (l > 1e-6) tratti.push({ x1: r.px, y1: r.py, x2: x, y2: y, son: r.son, col: r.col, t: r.t, l, forza: r.forza });
      r.t += l; r.px = x; r.py = y;
    };
    let passi = 0;
    while (coda.length && passi < 5000) {
      const r = coda.shift();
      let vivo = true;
      while (vivo && ++passi < 5000) {
        const [dx, dy] = DIR[r.d];
        if (r.x < 0 || r.y < 0 || r.x >= w || r.y >= h) {
          const ux = r.x - dx, uy = r.y - dy, k = uscita(w, h, ux, uy, r.d);
          va(r, ux + .5 + dx * .5, uy + .5 + dy * .5);
          const u = uscite[k] || (uscite[k] = { son: false, col: 0 });
          u.son = u.son || r.son; u.col |= r.col;
          r.ramo.fine = { porta: k, son: r.son, col: r.col };
          break;
        }
        const c = g[r.y * w + r.x];
        if (!c) { r.x += dx; r.y += dy; continue; }
        const chiave = [r.x, r.y, r.d, r.son ? 1 : 0, r.col].join();
        if (visti.has(chiave)) { r.ramo.fine = { giro: true }; break; }
        visti.add(chiave);
        const cx = r.x + .5, cy = r.y + .5, prima = r.col;
        const ev = (che, extra) => r.ramo.eventi.push(Object.assign({ che, tipo: c.tipo, pc: c.col, x: r.x, y: r.y, prima, dopo: r.col, son: r.son }, extra));

        if (FORME[c.tipo]) {
          if (lato(c.s, OPP[r.d])) { va(r, cx - dx * .5, cy - dy * .5); r.col |= BIT[c.col]; ev('indietro'); r.d = OPP[r.d]; }
          else { va(r, cx, cy); r.col |= BIT[c.col]; ev('svolta'); r.d = SVOLTA[c.s][r.d]; }
        } else if (c.tipo === 'specchio') {
          va(r, cx, cy); ev('specchio'); r.d = DIAG[c.s][r.d];
        } else if (c.tipo === 'nero') {
          va(r, cx - dx * .22, cy - dy * .22); ev('nero'); r.ramo.fine = { assorbito: true }; vivo = false; break;
        } else if (c.tipo === 'filtro') {
          va(r, cx, cy); r.col &= PASSA[c.col]; ev('filtro');
          if (!r.col && !r.son) { r.ramo.fine = { spento: true }; vivo = false; break; }
        } else if (c.tipo === 'semi') {
          va(r, cx, cy); ev('semi');
          const nd = DIAG[c.s][r.d], [a, b] = DIR[nd];
          const f1 = { eventi: [], figli: [], fine: null, nome: 'passa' }, f2 = { eventi: [], figli: [], fine: null, nome: 'riflessa' };
          r.ramo.figli.push(f1, f2);
          coda.push(Object.assign({}, r, { d: nd, x: r.x + a, y: r.y + b, ramo: f2, forza: r.forza / 2 }));
          r.ramo = f1; r.forza /= 2;
        } else if (c.tipo === 'lenti') {
          const [vx, vy] = c.s;
          if (dx * vx + dy * vy === 0) { // attraversa le lenti: entra da una fila, esce dall'altra
            va(r, cx - dx * .28, cy - dy * .28); ev('lenti');
            r.x += vx; r.y += vy;
            const qx = r.x + .5 + dx * .28, qy = r.y + .5 + dy * .28;
            tratti.push({ x1: r.px, y1: r.py, x2: qx, y2: qy, son: r.son, col: r.col, t: r.t, l: 1.1, forza: r.forza }); r.t += 1.1; r.px = qx; r.py = qy;
          } else ev('dritto');
        } else if (c.tipo === 'prisma') {
          const [ruolo, ux, uy] = c.s;
          if (dx * ux + dy * uy !== 0) ev('dritto');
          else {
            const vie = [ // [figlio, spostamento]
              { col: r.col & 1, son: false, k: ruolo === 'c' ? 1 : ruolo === 'p' ? -1 : 0 },
              { col: r.col & 2, son: r.son, k: 0 },
              { col: r.col & 4, son: false, k: ruolo === 'c' ? -1 : ruolo === 'b' ? 1 : 0 }
            ].filter(v => v.col || v.son);
            const per = {}; for (const v of vie) { const q = per[v.k] || (per[v.k] = { col: 0, son: false }); q.col |= v.col; q.son = q.son || v.son; }
            const ks = Object.keys(per).map(Number);
            va(r, cx - dx * .2, cy - dy * .2); ev('prisma', { ruolo, vie: ks.length, sposta: ks.length === 1 ? ks[0] : null });
            const orig = Object.assign({}, r), multi = ks.length > 1;
            ks.forEach((k, i) => {
              const q = i ? Object.assign({}, orig) : r;
              q.col = per[k].col; q.son = per[k].son;
              if (multi) { const f = { eventi: [], figli: [], fine: null, nome: 'colore', col: q.col, son: q.son }; orig.ramo.figli.push(f); q.ramo = f; }
              q.x = orig.x + ux * k; q.y = orig.y + uy * k;
              const qx = q.x + .5 + dx * .3, qy = q.y + .5 + dy * .3;
              tratti.push({ x1: orig.px, y1: orig.py, x2: qx, y2: qy, son: q.son, col: q.col, t: orig.t, l: k ? 1.1 : .5, forza: q.forza });
              q.t = orig.t + (k ? 1.1 : .5); q.px = qx; q.py = qy;
              if (i) { q.x += dx; q.y += dy; coda.push(q); }
            });
          }
        }
        const [ex, ey] = DIR[r.d]; r.x += ex; r.y += ey;
      }
    }
    return { da: n, lampada, uscite, assorbito: !Object.keys(uscite).length, tratti, radice };
  }

  const codice = r => Object.keys(r.uscite).map(Number).sort((a, b) => a - b).map(k => k + ':' + (r.uscite[k].son ? 's' : '') + r.uscite[k].col).join(' ') || 'x';
  function firma(G, lampade) {
    const out = [], n = nPorte(G.w, G.h);
    for (const l of lampade) for (let k = 1; k <= n; k++) out.push(codice(traccia(G, k, l)));
    return out;
  }

  /* ---------- Generatore di schemi ---------- */
  const caso = n => Math.floor(Math.random() * n), scegli = a => a[caso(a.length)];
  function corredo(lv) { // quali pezzi si usano in questa partita
    const f = CRISTALLI.filter(k => k !== 'scheggia' || lv.n < 7).sort(() => Math.random() - .5), filtri = ['C', 'M', 'G'].sort(() => Math.random() - .5);
    const colori = lv.scelta ? ['tW', ...lv.scelta.slice().sort(() => Math.random() - .5).slice(0, 2)] : lv.cristalli;
    return colori.map((col, i) => ({ tipo: f[i], col })).concat(lv.pezzi.map(t => t === 'filtro' ? { tipo: t, col: filtri.pop() } : { tipo: t }));
  }
  function posa(lv, set) {
    const ord = set.map((p, i) => i).sort((a, b) => ORI[set[b].tipo][0].celle.length - ORI[set[a].tipo][0].celle.length);
    const messi = [];
    for (const i of ord) {
      let ok = false;
      for (let t = 0; t < 40 && !ok; t++) {
        const o = caso(ORI[set[i].tipo].length), q = ORI[set[i].tipo][o];
        const p = Object.assign({}, set[i], { o, x: caso(lv.w - q.w + 1), y: caso(lv.h - q.h + 1), _i: i });
        if (griglia(lv.w, lv.h, messi.concat(p)).ok) { messi.push(p); ok = true; }
      }
      if (!ok) return null;
    }
    return messi.sort((a, b) => a._i - b._i).map(({ _i, ...p }) => p);
  }
  function genera(lv) {
    for (let t = 0; t < 4000; t++) {
      const pezzi = posa(lv, corredo(lv)); if (!pezzi) continue;
      const G = griglia(lv.w, lv.h, pezzi), f = firma(G, lv.lampade).join('|');
      // ogni pezzo deve lasciare un segno nelle misure, altrimenti non sarebbe deducibile
      if (pezzi.some((p, i) => firma(griglia(lv.w, lv.h, pezzi.filter((_, j) => j !== i)), lv.lampade).join('|') === f)) continue;
      if (lv.misti) { // il livello deve mostrare davvero la mescolanza dei colori
        let m = 0;
        for (let k = 1; k <= nPorte(lv.w, lv.h); k++) if (Object.values(traccia(G, k, 'sonda').uscite).some(u => u.col & (u.col - 1))) m++;
        if (m < lv.misti) continue;
      }
      return pezzi;
    }
    throw new Error('Nessuno schema trovato per il livello ' + lv.n);
  }
  const contenuto = c => c ? c.tipo.replace(/^(barca|casa|esagono|dente|scheggia)$/, 'cr') + (c.col || '') + JSON.stringify(c.s) : '';
  /* 'esatta', 'equivalente' (stesse risposte a ogni misura possibile e agli scavi fatti) o false */
  function verifica(lv, sol, ipo, scavi) {
    const A = griglia(lv.w, lv.h, sol), B = griglia(lv.w, lv.h, ipo);
    if (!B.ok) return false;
    if (A.g.every((c, i) => contenuto(c) === contenuto(B.g[i]))) return 'esatta';
    if (scavi.some(i => contenuto(A.g[i]) !== contenuto(B.g[i]))) return false;
    return firma(A, lv.lampade).join('|') === firma(B, lv.lampade).join('|') ? 'equivalente' : false;
  }

  OL.motore = { inchiostro, FORME, STRUMENTI, CRISTALLI, ORI, NOMI, SIGLE, TINTE, BIT, PASSA, DIR, celle, nomePezzo, haRotazioni, haRiflessione,
    griglia, nPorte, porta, uscita, traccia, codice, firma, genera, verifica, contenuto };
})();
