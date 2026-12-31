/* Oltreluce: disegno in SVG di pezzi, raggi e tavolo. Una cella misura 100 unita'. */
(function () {
  const M = OL.motore, U = 100;
  const ns = 'http://www.w3.org/2000/svg';
  const el = (t, a, padre) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); if (padre) padre.appendChild(e); return e; };
  const CR = { // base, chiaro, scuro, testo
    R: ['#ff4053', '#ff9aa0', '#b3142f', '#4a0412'], V: ['#2bdc7f', '#a5f7c9', '#0f8f52', '#03381f'],
    B: ['#4a86ff', '#a9c6ff', '#1c48b8', '#061a4d'], W: ['#e9e0f2', '#ffffff', '#a794ba', '#3a2349']
  };
  const FI = { C: ['#3fe0f0', 'C'], M: ['#ff5fd2', 'M'], G: ['#ffd93b', 'G'] };

  /* ---------- contorno dei cristalli ---------- */
  function contorno(celle) {
    const seg = new Map(), k = (a, b) => a + '>' + b;
    for (const [x, y, s] of celle) {
      const a = [x, y], b = [x + 1, y], c = [x + 1, y + 1], d = [x, y + 1];
      const v = s === 'P' ? [a, b, c, d] : s === 'NO' ? [a, b, d] : s === 'NE' ? [a, b, c] : s === 'SE' ? [b, c, d] : [a, c, d];
      v.forEach((p, i) => { const q = v[(i + 1) % v.length]; if (seg.has(k(q, p))) seg.delete(k(q, p)); else seg.set(k(p, q), [p, q]); });
    }
    const l = [...seg.values()], giro = [l[0][0]]; let cur = l[0][1];
    while (String(cur) !== String(giro[0])) { giro.push(cur); cur = l.find(s => String(s[0]) === String(cur))[1]; }
    return giro.filter((p, i) => { const a = giro[(i + giro.length - 1) % giro.length], b = giro[(i + 1) % giro.length]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); });
  }
  const pt = l => l.map(p => p.map(n => +(n * U).toFixed(1)).join()).join(' ');

  /* vaschetta di tempera: bordo chiaro e colore dentro, senza faccette */
  function vaschetta(p, g, v) {
    const n = v.length, cx = v.reduce((a, q) => a + q[0], 0) / n, cy = v.reduce((a, q) => a + q[1], 0) / n, c = M.TINTE[M.BIT[p.col]], pic = p.tipo === 'scheggia', dentro = k => v.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
    el('polygon', { points: pt(v), fill: '#f4efe6', stroke: '#24132e', 'stroke-width': 5, 'stroke-linejoin': 'round' }, g);
    el('polygon', { points: pt(dentro(pic ? .7 : .8)), fill: c, stroke: '#24132e', 'stroke-width': 3, 'stroke-opacity': .45, 'stroke-linejoin': 'round' }, g);
    const t = el('text', { x: cx * U, y: cy * U + (pic ? 9 : 12), 'text-anchor': 'middle', class: 'sig', fill: M.inchiostro(M.BIT[p.col]), 'font-size': pic ? 25 : 34 }, g); t.textContent = ({ tW: 'Bi', tV: 'Ve' })[p.col] || p.col[1];
    return g;
  }

  function pezzo(p, padre, o = {}) {
    const g = el('g', { class: 'pz pz-' + p.tipo }, padre), cel = M.celle(p);
    if (M.FORME[p.tipo] && p.col[0] === 't') return vaschetta(p, g, contorno(cel));
    if (M.FORME[p.tipo]) {
      const [base, chiaro, scuro, testo] = CR[p.col], v = contorno(cel);
      const n = v.length, cx = v.reduce((a, q) => a + q[0], 0) / n, cy = v.reduce((a, q) => a + q[1], 0) / n;
      const kk = p.tipo === 'scheggia' ? .45 : .58, int = v.map(([x, y]) => [cx + (x - cx) * kk, cy + (y - cy) * kk]);
      el('polygon', { points: pt(v), fill: base }, g);
      v.forEach((a, i) => { // faccette: la luce arriva dall'alto a sinistra
        const b = v[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, luce = -(nx * .6 + ny * .8);
        el('polygon', { points: pt([a, b, int[(i + 1) % n], int[i]]), fill: luce > 0 ? chiaro : scuro, opacity: (Math.abs(luce) * .75 + .12).toFixed(2) }, g);
      });
      el('polygon', { points: pt(v), fill: 'none', stroke: chiaro, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      const t = el('text', { x: cx * U, y: cy * U + 11, 'text-anchor': 'middle', class: 'sig', fill: testo, 'font-size': p.tipo === 'scheggia' ? 24 : 32 }, g);
      t.textContent = p.col === 'W' ? 'Bi' : p.col;
      return g;
    }
    const x = Math.min(...cel.map(c => c[0])) * U, y = Math.min(...cel.map(c => c[1])) * U;
    if (p.tipo === 'specchio' || p.tipo === 'semi') {
      const r = el('g', { transform: `translate(${x + 50} ${y + 50}) rotate(${cel[0][2] === '/' ? -45 : 45})` }, g);
      if (p.tipo === 'specchio') {
        el('rect', { x: -62, y: -9, width: 124, height: 18, rx: 5, fill: '#8a93b8' }, r);
        el('rect', { x: -62, y: -9, width: 124, height: 6, rx: 3, fill: '#fff' }, r);
        el('rect', { x: -62, y: 3, width: 124, height: 6, rx: 3, fill: '#fff' }, r);
        for (const k of [-62, 50]) el('rect', { x: k, y: -14, width: 12, height: 28, rx: 4, fill: '#ffd93b' }, r);
      } else {
        el('rect', { x: -62, y: -11, width: 124, height: 22, rx: 5, fill: '#bfe9ff', opacity: .38 }, r);
        el('rect', { x: -62, y: -11, width: 124, height: 22, rx: 5, fill: 'none', stroke: '#d8f3ff', 'stroke-width': 4 }, r);
        el('line', { x1: -54, x2: 54, y1: 0, y2: 0, stroke: '#fff', 'stroke-width': 5, 'stroke-dasharray': '12 10' }, r);
      }
    } else if (p.tipo === 'nero') {
      el('rect', { x: x + 9, y: y + 9, width: 82, height: 82, rx: 20, fill: '#050207', stroke: '#8d74a1', 'stroke-width': 5 }, g);
      el('path', { d: `M${x + 50} ${y + 50}m0 -6a6 6 0 1 1 -6 6a13 13 0 1 0 13 -13a20 20 0 1 0 20 20`, fill: 'none', stroke: '#6b5480', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    } else if (p.tipo === 'filtro') {
      const [c, s] = FI[p.col];
      el('rect', { x: x + 8, y: y + 8, width: 84, height: 84, rx: 10, fill: c, opacity: .5 }, g);
      el('rect', { x: x + 8, y: y + 8, width: 84, height: 84, rx: 10, fill: 'none', stroke: c, 'stroke-width': 9 }, g);
      el('path', { d: `M${x + 22} ${y + 44}L${x + 44} ${y + 22}M${x + 22} ${y + 62}L${x + 62} ${y + 22}`, stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .8 }, g);
      el('text', { x: x + 64, y: y + 80, 'text-anchor': 'middle', class: 'sig', fill: '#fff', 'font-size': 34 }, g).textContent = s;
    } else if (p.tipo === 'lenti') {
      const vert = cel[0][0] === cel[1][0]; // coppia alta due celle
      const r = el('g', { transform: vert ? `translate(${x} ${y})` : `translate(${x + 200} ${y}) rotate(90)` }, g);
      el('rect', { x: 5, y: 5, width: 90, height: 190, rx: 14, fill: '#7fd2ff', opacity: .13 }, r);
      for (const k of [20, 80]) {
        el('path', { d: `M${k} 8Q${k + 26} 100 ${k} 192Q${k - 26} 100 ${k} 8Z`, fill: '#a9e2ff', opacity: .55 }, r);
        el('path', { d: `M${k} 8Q${k + 26} 100 ${k} 192Q${k - 26} 100 ${k} 8Z`, fill: 'none', stroke: '#e6f8ff', 'stroke-width': 4 }, r);
      }
    } else if (p.tipo === 'prisma') {
      const cen = cel.find(c => c[2][0] === 'c'), [, ux, uy] = cen[2], ang = Math.atan2(ux, -uy) * 180 / Math.PI;
      const r = el('g', { transform: `translate(${cen[0] * U + 50} ${cen[1] * U + 50}) rotate(${ang})` }, g);
      el('path', { d: 'M0 -142L46 138H-46Z', fill: '#d9eeff', opacity: .3, 'stroke-linejoin': 'round' }, r);
      el('path', { d: 'M0 -142L46 138H10Z', fill: '#fff', opacity: .22 }, r);
      el('path', { d: 'M0 -142L46 138H-46Z', fill: 'none', stroke: '#f2faff', 'stroke-width': 6, 'stroke-linejoin': 'round' }, r);
      for (const [yy, c] of [[-88, '#ff4053'], [0, '#2bdc7f'], [96, '#4a86ff']]) el('circle', { cx: 0, cy: yy, r: 9, fill: c, stroke: '#fff', 'stroke-width': 3 }, r);
    }
    return g;
  }

  /* Miniatura di un pezzo da solo */
  function icona(p, cls = '') {
    const q = Object.assign({ o: 0 }, p, { x: 0, y: 0 }), d = M.ORI[q.tipo][q.o];
    const s = el('svg', { viewBox: `-8 -8 ${d.w * U + 16} ${d.h * U + 16}`, class: 'ico ' + cls, 'aria-hidden': 'true' });
    s.style.aspectRatio = `${d.w * U + 16} / ${d.h * U + 16}`;
    pezzo(q, s); return s;
  }

  /* ---------- raggi ---------- */
  const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* pennellate: colore pieno e opaco. Il pennello pulito lascia solo un velo d'acqua */
  function pennellate(tratti, padre, animati) {
    const vel = .075;
    for (const t of tratti) {
      const pos = { x1: t.x1 * U, y1: t.y1 * U, x2: t.x2 * U, y2: t.y2 * U }, linea = (c, w, o) => { const e = el('line', { ...pos, stroke: c, 'stroke-width': w, opacity: o, class: 'rg' }, padre); if (animati) { e.setAttribute('pathLength', 1); e.classList.add('corre'); e.style.animationDelay = t.t * vel + 's'; e.style.animationDuration = Math.max(.03, t.l * vel) + 's'; } };
      if (!t.col) linea('#eaf7ff', 9, .85); else { linea('#24132e', 32, 1); linea(M.TINTE[t.col], 25, 1); linea('#ffffff', 4, .3); }
    }
    return Math.max(0, ...tratti.map(t => (t.t + t.l) * vel));
  }
  function raggi(tratti, padre, animati = true, pennello = false) {
    if (pennello) return pennellate(tratti, padre, animati && !calmo());
    const vel = .055; // secondi per cella
    animati = animati && !calmo();
    // luci che percorrono lo stesso tratto nello stesso verso si sommano (il prisma che ricompone il bianco)
    const uniti = new Map();
    for (const t of tratti) {
      const k = [t.x1, t.y1, t.x2, t.y2].map(n => n.toFixed(2)).join(), v = uniti.get(k);
      if (v) { v.col |= t.col; v.son = v.son || t.son; v.t = Math.max(v.t, t.t); v.forza = Math.max(v.forza, t.forza); } else uniti.set(k, Object.assign({}, t));
    }
    for (const t of uniti.values()) {
      const invis = t.col === 0, c = M.TINTE[t.col], larg = t.forza >= 1 ? 1 : t.forza >= .5 ? .72 : .5;
      const pos = { x1: t.x1 * U, y1: t.y1 * U, x2: t.x2 * U, y2: t.y2 * U, stroke: c };
      const att = (e, alone) => {
        if (invis) { e.setAttribute('stroke-dasharray', '4 15'); if (animati) { e.classList.add('app'); e.style.animationDelay = t.t * vel + 's'; } }
        else if (animati) { e.setAttribute('pathLength', 1); e.classList.add('corre'); e.style.animationDelay = t.t * vel + 's'; e.style.animationDuration = Math.max(.03, t.l * vel) + 's'; }
      };
      if (!invis) att(el('line', { ...pos, 'stroke-width': 26 * larg, opacity: .28, class: 'rg' }, padre));
      att(el('line', { ...pos, 'stroke-width': (invis ? 7 : 11) * larg, class: 'rg' + (invis ? ' tondo' : '') }, padre));
      if (!invis && t.col !== 7) att(el('line', { ...pos, stroke: '#fff', 'stroke-width': 3 * larg, opacity: .75, class: 'rg' }, padre));
    }
    return Math.max(0, ...tratti.map(t => (t.t + t.l) * vel));
  }

  /* ---------- tavolo ---------- */
  class Tavolo {
    /* opz: w, h, porte (true), suPorta(n), suCella(x, y), etichetta */
    constructor(dove, opz) {
      Object.assign(this, { w: opz.w, h: opz.h, opz });
      const m = opz.porte === false ? .12 : .92;
      this.svg = el('svg', { viewBox: `${-m * U} ${-m * U} ${(this.w + 2 * m) * U} ${(this.h + 2 * m) * U}`, class: 'tavolo' + (opz.tempera ? ' carta' : ''), role: 'group', 'aria-label': opz.etichetta || 'Griglia di gioco' });
      this.svg.style.setProperty('--r', (this.w + 2 * m) / (this.h + 2 * m));
      const s = this.svg;
      el('rect', { x: -10, y: -10, width: this.w * U + 20, height: this.h * U + 20, rx: 16, class: 'bordo' }, s);
      const f = el('g', { class: 'mattonelle' }, s); this.matt = [];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        this.matt.push(el('rect', { x: x * U + 3, y: y * U + 3, width: 94, height: 94, rx: 9, class: 'mt' + ((x + y) % 2 ? ' alt' : '') }, f));
      }
      this.gScavi = el('g', {}, s); this.gPezzi = el('g', {}, s); this.gRaggi = el('g', { class: 'raggi' }, s); this.gSopra = el('g', {}, s); this.gPorte = el('g', {}, s);
      this.porte = {};
      if (opz.porte !== false) for (let n = 1; n <= M.nPorte(this.w, this.h); n++) this._porta(n);
      dove.appendChild(s);
    }
    pos(n) { const q = M.porta(this.w, this.h, n), [dx, dy] = M.DIR[q.d]; return [(q.x + .5 - dx * .98) * U, (q.y + .5 - dy * .98) * U, dx, dy]; }
    _porta(n) {
      const [x, y, dx, dy] = this.pos(n);
      const g = el('g', { class: 'porta', transform: `translate(${x} ${y})`, tabindex: this.opz.suPorta ? 0 : -1, role: 'button', 'aria-label': `Porta ${n}` }, this.gPorte);
      el('rect', { x: -50, y: -50, width: 100, height: 100, fill: 'transparent' }, g);
      el('path', { d: 'M-15 -5L0 13L15 -5Z', transform: `rotate(${Math.atan2(-dx, dy) * 180 / Math.PI}) translate(0 27)`, class: 'freccia' }, g);
      el('circle', { r: 31, class: 'tondo-porta' }, g);
      const t = el('text', { y: 11, 'text-anchor': 'middle', 'font-size': 31 }, g); t.textContent = n;
      this.porte[n] = g;
      if (this.opz.suPorta) {
        g.addEventListener('click', () => this.opz.suPorta(n));
        g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.opz.suPorta(n); } });
      }
    }
    /* stati: { porta: { col, son, assorbito, scelta } } */
    segna(stati) {
      for (const n in this.porte) {
        const g = this.porte[n], s = stati[n], c = g.children[2], t = g.children[3];
        g.classList.toggle('usata', !!s); g.classList.toggle('inv', !!s && !s.assorbito && !s.col); g.classList.toggle('scelta', !!(s && s.scelta));
        c.style.fill = !s ? '' : s.assorbito ? '#050207' : s.col ? M.TINTE[s.col] : '#1a0c22';
        t.style.fill = !s ? '' : s.assorbito || !s.col ? '#fff' : M.inchiostro(s.col);
        g.setAttribute('aria-label', `Porta ${n}` + (s ? `, ${s.assorbito ? 'raggio assorbito' : s.col ? M.NOMI[s.col] : this.opz.tempera ? 'pennello pulito' : M.NOMI[0]}` : ''));
      }
    }
    pezzi(lista, opz = {}) {
      this.gPezzi.replaceChildren();
      return lista.map((p, i) => {
        const g = pezzo(p, this.gPezzi);
        if (opz.classe) { const c = opz.classe(i); if (c) g.setAttribute('class', g.getAttribute('class') + ' ' + c); }
        if (opz.scelto === i || (opz.male && opz.male.has(i))) for (const [x, y] of M.celle(p))
          el('rect', { x: x * U + 3, y: y * U + 3, width: 94, height: 94, rx: 9, class: opz.male && opz.male.has(i) ? 'q-male' : 'q-scelto' }, this.gPezzi);
        return g;
      });
    }
    spara(tr, animati = true) { this.gRaggi.replaceChildren(); return raggi(tr.tratti, this.gRaggi, animati, tr.lampada === 'pennello'); }
    pulisci() { this.gRaggi.replaceChildren(); }
    cella(ev) { // coordinate del puntatore in celle, anche fuori dalla griglia
      const m = this.svg.getScreenCTM(); if (!m) return null;
      const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
      return { fx: p.x / U, fy: p.y / U, x: Math.floor(p.x / U), y: Math.floor(p.y / U), dentro: p.x >= 0 && p.y >= 0 && p.x < this.w * U && p.y < this.h * U };
    }
  }

  /* ---------- racconto di un raggio, in parole ---------- */
  function racconto(tr) {
    const pen = tr.lampada === 'pennello', chi = pen ? 'Il pennello' : 'Il raggio', nCol = c => c ? M.NOMI[c] : pen ? 'pulito' : 'invisibile';
    const art = e => ({ specchio: 'uno specchio', semi: 'il vetro semiriflettente', nero: 'il corpo nero', lenti: 'la coppia di lenti', prisma: 'il prisma' })[e.tipo] || ((pen ? 'la ' : 'il ') + M.nomePezzo({ tipo: e.tipo, col: e.pc }));
    const cambia = e => e.dopo !== e.prima ? (e.prima ? ` e il suo colore diventa ${nCol(e.dopo)}` : ` e si ${pen ? 'sporca' : 'accende'} di ${nCol(e.dopo)}`) : '';
    const frase = e => {
      if (e.che === 'indietro') return `colpisce di fronte ${art(e)}${cambia(e)}, poi torna indietro`;
      if (e.che === 'svolta') return `colpisce di sbieco ${art(e)}${cambia(e)}, poi svolta`;
      if (e.che === 'specchio') return 'rimbalza su uno specchio e svolta';
      if (e.che === 'nero') return 'finisce nel corpo nero';
      if (e.che === 'filtro') return `attraversa ${art(e)}` + (e.dopo === e.prima ? ' senza cambiare colore' : e.dopo || e.son ? `: resta ${e.dopo ? 'il ' : ''}${nCol(e.dopo)}` : ', che ferma tutta la luce rimasta');
      if (e.che === 'lenti') return 'attraversa la coppia di lenti e passa nella fila accanto';
      if (e.che === 'dritto') return `percorre ${art(e)} per il lungo e va dritto`;
      if (e.che === 'semi') return 'incontra il vetro semiriflettente e si divide in due';
      if (e.che === 'prisma') return e.vie > 1 ? 'entra nel prisma e si apre nei suoi colori' : e.sposta ? 'attraversa il prisma e passa nella fila accanto' : 'attraversa il prisma e va dritto';
    };
    const fine = f => !f ? '' : f.porta ? `esce dalla porta ${f.porta} (${nCol(f.col)})` : f.assorbito ? 'viene assorbito' : f.spento ? 'si spegne' : 'continua a girare tra i vetri e si spegne';
    const out = [];
    const visita = (r, inizio) => {
      const l = r.eventi.map(frase); let t = inizio;
      if (r.fine && !(r.fine.assorbito && l.length)) l.push(fine(r.fine));
      if (!r.eventi.length && r.fine && r.fine.porta && inizio.startsWith(chi)) l[0] = 'non incontra nulla ed ' + l[0];
      t += ' ' + l.join('; ').replace(/; ([^;]*)$/, (m, a) => (l.length > 1 ? '; infine ' : ' ') + a);
      out.push(t.trim() + '.');
      r.figli.forEach(f => visita(f, f.nome === 'passa' ? 'La parte che attraversa il vetro' : f.nome === 'riflessa' ? 'La parte riflessa' : f.son && !f.col ? 'Il raggio sonda' : `La luce ${({ rosso: 'rossa', giallo: 'gialla', bianco: 'bianca' })[M.NOMI[f.col]] || M.NOMI[f.col]}`));
    };
    visita(tr.radice, `${chi} entra dalla porta ${tr.da};`);
    return out.map(s => s.replace(';;', ';').replace(/^(Il (?:raggio|pennello) entra dalla porta \d+);/, '$1:'));
  }
  const esito = tr => tr.assorbito ? [{ testo: 'assorbito', assorbito: true }] : Object.keys(tr.uscite).map(k => ({ porta: +k, col: tr.uscite[k].col, testo: tr.lampada === 'pennello' && !tr.uscite[k].col ? 'pulito' : M.NOMI[tr.uscite[k].col] }));

  OL.disegno = { el, pezzo, icona, raggi, Tavolo, racconto, esito, contorno, calmo, U };
})();
