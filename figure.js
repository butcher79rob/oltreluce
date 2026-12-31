/* Oltreluce: illustrazioni interattive delle schede. Ogni funzione riceve il contenitore e lo riempie. */
(function () {
  const M = OL.motore, D = OL.disegno, h = OL.h, el = D.el;
  const F = OL.figure = {};
  let uid = 0;
  const scena = (dove, vb = '0 0 480 330', nome = '') => { const s = el('svg', { viewBox: vb, class: 'scena', role: 'img', 'aria-label': nome }); dove.append(s); return s; };
  const testo = (s, x, y, t, a = {}) => { const e = el('text', Object.assign({ x, y, class: 'et', 'text-anchor': 'middle' }, a), s); e.textContent = t; return e; };
  const riga = (s, x1, y1, x2, y2, c, w = 6, a = {}) => el('line', Object.assign({ x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, a), s);
  const freccia = (s, x1, y1, x2, y2, c, w = 6) => { riga(s, x1, y1, x2, y2, c, w); const a = Math.atan2(y2 - y1, x2 - x1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, k = w * 1.9; el('path', { d: `M${mx + Math.cos(a) * k} ${my + Math.sin(a) * k}L${mx + Math.cos(a + 2.4) * k} ${my + Math.sin(a + 2.4) * k}L${mx + Math.cos(a - 2.4) * k} ${my + Math.sin(a - 2.4) * k}Z`, fill: c }, s); };
  const cursore = (dove, etichetta, min, max, val, f, passo = 1) => { const id = 'cur' + (++uid), o = h('output', { for: id }); const i = h('input', { type: 'range', id, min, max, step: passo, value: val, oninput: () => { o.textContent = f(+i.value) || ''; } }); dove.append(h('div', { class: 'cursore' }, h('label', { for: id }, etichetta), i, o)); o.textContent = f(+val) || ''; return i; };
  const scelte = (dove, nomi, att, f, molti) => { const g = h('div', { class: 'gruppo', role: 'group' }); const bb = nomi.map((n, i) => h('button', { type: 'button', class: 'btn seg', onclick: () => { if (molti) att[i] = !att[i]; else att = nomi.map((_, j) => j === i); agg(); } }, n)); const agg = () => { bb.forEach((b, i) => b.setAttribute('aria-pressed', !!att[i])); f(molti ? att : att.indexOf(true)); }; g.append(...bb); dove.append(g); agg(); };
  const rad = g => g * Math.PI / 180, dec = (n, c = 0) => n.toFixed(c).replace('.', ',');

  /* Tavolo dimostrativo: pezzi visibili, si tocca un numero e si vede la strada del raggio */
  F.banco = (dove, o) => {
    const lamp = o.lampade || ['sonda']; let l = o.lampada || lamp[0], ult = o.porta, T = null;
    const box = h('div', { class: 'piano demo' }), txt = h('p', { class: 'racconto', role: 'status' });
    dove.append(box);
    if (lamp.length > 1) scelte(dove, ['Raggio sonda', 'Luce bianca'], [l === 'sonda', l !== 'sonda'], i => { l = lamp[i]; if (T) vai(ult); });
    dove.append(txt);
    const G = M.griglia(o.w, o.h, o.pezzi); T = new D.Tavolo(box, { w: o.w, h: o.h, tempera: lamp[0] === 'pennello', suPorta: n => vai(n), etichetta: 'Banco di prova' });
    if (!G.ok) console.error('Banco dimostrativo non valido', o);
    T.pezzi(o.pezzi);
    function vai(n) { ult = n; const r = M.traccia(G, n, l); T.spara(r); const st = { [n]: { col: 0, scelta: true, assorbito: r.assorbito } }; for (const k in r.uscite) st[k] = { col: r.uscite[k].col, scelta: true }; T.segna(st); txt.textContent = D.racconto(r).join(' '); }
    vai(ult);
  };

  F.ombra = dove => {
    const s = scena(dove, undefined, 'Una lampada illumina una palla che proietta la sua ombra su un muro'), g = el('g', {}, s);
    cursore(dove, 'Sposta la lampada', 40, 290, 110, y => {
      g.replaceChildren(); const lx = 60, bx = 240, by = 165, r = 38, wx = 440;
      el('rect', { x: wx, y: 0, width: 40, height: 330, fill: '#fff3b8' }, g);
      const d = Math.hypot(bx - lx, by - y), a = Math.atan2(by - y, bx - lx), b = Math.asin(r / d), tl = Math.sqrt(d * d - r * r);
      const p = sg => { const an = a + sg * b; return { tx: lx + Math.cos(an) * tl, ty: y + Math.sin(an) * tl, wy: y + Math.tan(an) * (wx - lx) }; }, u = p(-1), v = p(1);
      el('path', { d: `M${lx} ${y}L${wx} ${y - 420}V${y + 420}Z`, fill: '#ffd93b', opacity: .2 }, g);
      el('path', { d: `M${u.tx} ${u.ty}L${wx} ${u.wy}V${v.wy}L${v.tx} ${v.ty}Z`, fill: '#1c0f25' }, g);
      el('rect', { x: wx, y: u.wy, width: 40, height: v.wy - u.wy, fill: '#5d4370' }, g);
      for (const q of [u, v]) riga(g, lx, y, wx, q.wy, '#ffd93b', 3);
      el('circle', { cx: bx, cy: by, r, fill: '#ff5fd2' }, g); el('path', { d: `M${bx - 24} ${by - 14}q10 -16 26 -14`, stroke: '#ffd5f4', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g);
      el('circle', { cx: lx, cy: y, r: 21, fill: '#ffd93b' }, g); el('circle', { cx: lx, cy: y, r: 32, fill: 'none', stroke: '#ffd93b', 'stroke-width': 3, 'stroke-dasharray': '3 11' }, g);
      testo(g, 340, Math.max(24, Math.min(320, (u.wy + v.wy + u.ty + v.ty) / 4 + 6)), 'ombra');
    });
  };

  F.rgb = dove => {
    const s = scena(dove, undefined, 'Tre fari, rosso, verde e blu, che si sovrappongono'), g = el('g', { class: 'somma' }, s), t = el('g', {}, s), out = h('p', { class: 'racconto', role: 'status' });
    const c = [[240, 118, '#f00', 1], [190, 204, '#0f0', 2], [290, 204, '#00f', 4]];
    scelte(dove, ['Rosso', 'Verde', 'Blu'], [true, true, false], a => {
      g.replaceChildren(); t.replaceChildren(); el('rect', { width: 480, height: 330, fill: '#000' }, g);
      let k = 0; c.forEach(([x, y, f, b], i) => { if (a[i]) { k |= b; el('circle', { cx: x, cy: y, r: 98, fill: f, class: 'fascio' }, g); } else el('circle', { cx: x, cy: y, r: 98, fill: 'none', stroke: '#5d4370', 'stroke-width': 3, 'stroke-dasharray': '6 9' }, t); });
      const n = [a[0] && 'rosso', a[1] && 'verde', a[2] && 'blu'].filter(Boolean);
      out.textContent = !k ? 'Tutti i fari spenti: buio.' : n.length === 1 ? `Solo ${n[0]}: accendi un altro faro.` : `${n.join(' + ')} = ${M.NOMI[k]}`;
    }, true); dove.append(out);
  };

  F.tempere = dove => {
    const s = scena(dove, undefined, 'A sinistra luci rossa e verde che danno giallo, a destra tempere rossa e verde che danno marrone');
    el('rect', { width: 240, height: 330, fill: '#000' }, s); el('rect', { x: 240, width: 240, height: 330, fill: '#fff' }, s);
    const g = el('g', { class: 'somma' }, s); el('rect', { width: 240, height: 330, fill: '#000' }, g);
    el('circle', { cx: 92, cy: 150, r: 66, fill: '#f00', class: 'fascio' }, g); el('circle', { cx: 148, cy: 150, r: 66, fill: '#0f0', class: 'fascio' }, g);
    const m = el('g', { class: 'somma' }, s); el('rect', { x: 240, width: 240, height: 330, fill: '#fff' }, m);
    el('path', { d: 'M272 150q-4 -66 62 -66q66 4 62 66t-66 66q-60 -2 -58 -66z', fill: '#e8505b', class: 'pigm' }, m); el('path', { d: 'M326 146q4 -64 66 -62q62 4 60 68t-64 64q-62 -4 -62 -70z', fill: '#4fb86a', class: 'pigm' }, m);
    testo(s, 120, 40, 'Luci', { fill: '#fff' }); testo(s, 360, 40, 'Tempere', { fill: '#1c0f25' });
    testo(s, 120, 262, 'rosso + verde', { fill: '#fff' }); testo(s, 120, 288, 'giallo, più chiaro', { fill: '#ffd93b' });
    testo(s, 360, 262, 'rosso + verde', { fill: '#1c0f25' }); testo(s, 360, 288, 'marrone, più scuro', { fill: '#6b3f1c' });
  };

  F.angolo = dove => {
    const s = scena(dove, undefined, 'Raggio che colpisce uno specchio: angolo di incidenza e di riflessione uguali'), g = el('g', {}, s);
    cursore(dove, 'Angolo di incidenza', 0, 80, 45, i => {
      g.replaceChildren(); const x = 240, y = 270, L = 225, a = rad(i), sx = x - Math.sin(a) * L, sy = y - Math.cos(a) * L, dx = x + Math.sin(a) * L;
      el('rect', { x: 40, y, width: 400, height: 12, fill: '#fff' }, g); el('rect', { x: 40, y: y + 12, width: 400, height: 16, fill: '#8a93b8' }, g);
      riga(g, x, y, x, 34, '#b9a3c9', 3, { 'stroke-dasharray': '4 11' }); testo(g, x, 24, 'normale');
      if (i > 0) { const arco = (R, sg) => el('path', { d: `M${x} ${y - R}A${R} ${R} 0 0 ${sg > 0 ? 1 : 0} ${x + sg * Math.sin(a) * R} ${y - Math.cos(a) * R}L${x} ${y}Z`, fill: sg > 0 ? '#3fe0f0' : '#ffd93b', opacity: .32 }, g); arco(70, -1); arco(70, 1); }
      freccia(g, sx, sy, x, y, '#ffd93b', 8); freccia(g, x, y, dx, sy, '#3fe0f0', 8);
      if (i > 14) { testo(g, x - Math.sin(a / 2) * 100, y - Math.cos(a / 2) * 100 + 6, i + '°'); testo(g, x + Math.sin(a / 2) * 100, y - Math.cos(a / 2) * 100 + 6, i + '°'); }
      return i === 0 ? '0°: torna indietro' : i === 45 ? '45°: svolta ad angolo retto' : `${i}° e ${i}°`;
    });
  };

  F.diffusa = dove => {
    const s = scena(dove, undefined, 'Riflessione su uno specchio liscio e su un muro ruvido'), g = el('g', {}, s);
    scelte(dove, ['Specchio liscio', 'Muro ruvido'], [true, false], k => {
      g.replaceChildren(); const y = 262;
      if (!k) { el('rect', { x: 30, y, width: 420, height: 14, fill: '#fff' }, g); el('rect', { x: 30, y: y + 14, width: 420, height: 18, fill: '#8a93b8' }, g); }
      else { let p = `M30 ${y + 34}V${y}`; for (let i = 0; i <= 28; i++) p += `L${30 + i * 15} ${y + (i % 2 ? 9 : -5) + (i % 3) * 3}`; el('path', { d: p + `L450 ${y + 34}Z`, fill: '#b98d6e' }, g); }
      [120, 180, 240, 300].forEach((x, i) => { freccia(g, x - 130, 60, x, y, '#ffd93b', 5); const a = k ? [-68, -148, -40, -112][i] : -57.2; const L = k ? 170 : 240; freccia(g, x, y, x + Math.cos(rad(a)) * L, y + Math.sin(rad(a)) * L, '#3fe0f0', 5); });
    });
  };

  F.assorbe = dove => {
    const s = scena(dove, undefined, 'Luce bianca su superfici di colore diverso'), g = el('g', {}, s), out = h('p', { class: 'racconto', role: 'status' });
    const S = [['#ffffff', 7, 'La superficie bianca riflette tutti i colori e si scalda poco.'], ['#e8303f', 1, 'La superficie rossa riflette la parte rossa e assorbe verde e blu: per questo la vediamo rossa.'], ['#22b565', 2, 'La superficie verde riflette la parte verde e assorbe rosso e blu.'], ['#0a0410', 0, 'La superficie nera assorbe quasi tutto: non torna luce ai nostri occhi, e l\'oggetto si scalda.']];
    scelte(dove, ['Bianca', 'Rossa', 'Verde', 'Nera'], [false, true, false, false], k => {
      g.replaceChildren(); const [c, r, t] = S[k], y = 250;
      el('rect', { x: 60, y, width: 360, height: 46, rx: 8, fill: c, stroke: '#8d74a1', 'stroke-width': 3 }, g);
      [[1, -26], [2, 0], [4, 26]].forEach(([b, d]) => { freccia(g, 60 + d, 40 - d * .4, 226 + d, y, M.TINTE[b], 9); if (r & b) freccia(g, 254 + d, y, 420 + d, 40 + d * .4, M.TINTE[b], 9); else for (const q of [0, 1, 2]) el('circle', { cx: 226 + d + q * 7, cy: y + 14 + q * 11, r: 5 - q, fill: M.TINTE[b] }, g); });
      const cal = 3 - [1, 2, 4].filter(b => r & b).length; testo(g, 240, 320, 'calore: ' + ['minimo', 'poco', 'medio', 'tanto'][cal]);
      out.textContent = t;
    }); dove.append(out);
  };

  F.termometri = dove => {
    const s = scena(dove, undefined, 'Due bicchieri al Sole, uno nero e uno bianco: quello nero si scalda di più'), g = el('g', {}, s);
    cursore(dove, 'Minuti al Sole', 0, 60, 30, t => {
      g.replaceChildren(); el('circle', { cx: 240, cy: 0, r: 58, fill: '#ffd93b' }, g); for (let i = -4; i <= 4; i++) { const a = rad(90 + i * 20); riga(g, 240 + Math.cos(a) * 72, Math.sin(a) * 72, 240 + Math.cos(a) * 92, Math.sin(a) * 92, '#ffd93b', 5); }
      [[90, '#0a0410', 21, 'nero'], [300, '#ffffff', 10, 'bianco']].forEach(([x, c, A, n]) => {
        const T = 20 + A * (1 - Math.exp(-t / 28)), H = (T - 10) * 5;
        el('path', { d: `M${x} 130H${x + 90}L${x + 78} 290H${x + 12}Z`, fill: c, stroke: '#8d74a1', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g); el('ellipse', { cx: x + 45, cy: 130, rx: 45, ry: 9, fill: '#5fb7e8' }, g);
        el('rect', { x: x + 110, y: 108, width: 18, height: 172, rx: 9, fill: '#fff' }, g); el('circle', { cx: x + 119, cy: 278, r: 16, fill: '#ff4053' }, g); el('rect', { x: x + 114, y: 270 - H, width: 8, height: H + 6, rx: 4, fill: '#ff4053' }, g);
        testo(g, x + 45, 318, n); testo(g, x + 119, 318, Math.round(T) + ' °C');
      });
      return t + ' minuti';
    });
    dove.append(h('p', { class: 'nota' }, 'Temperature di esempio: le tue dipenderanno dal Sole, dal vento e dai bicchieri.'));
  };

  F.cmy = dove => {
    const s = scena(dove, undefined, 'Filtri ciano, magenta e giallo sovrapposti sulla luce bianca'), g = el('g', { class: 'somma' }, s), out = h('p', { class: 'racconto', role: 'status' });
    const c = [[240, 118, '#0ff', 6], [190, 204, '#f0f', 5], [290, 204, '#ff0', 3]];
    scelte(dove, ['Ciano', 'Magenta', 'Giallo'], [true, true, false], a => {
      g.replaceChildren(); el('rect', { width: 480, height: 330, fill: '#fff' }, g); let k = 7;
      c.forEach(([x, y, f, b], i) => { if (a[i]) { k &= b; el('circle', { cx: x, cy: y, r: 98, fill: f, class: 'pigm' }, g); } else el('circle', { cx: x, cy: y, r: 98, fill: 'none', stroke: '#c9b8d6', 'stroke-width': 3, 'stroke-dasharray': '6 9' }, g); });
      const n = [a[0] && 'ciano', a[1] && 'magenta', a[2] && 'giallo'].filter(Boolean);
      out.textContent = !n.length ? 'Nessun filtro: passa tutta la luce bianca.' : n.length === 3 ? 'Tre filtri insieme: non passa più nulla, resta il nero.' : n.length === 1 ? `Il filtro ${n[0]} ferma ${({ ciano: 'il rosso', magenta: 'il verde', giallo: 'il blu' })[n[0]]}.` : `Attraverso ${n.join(' e ')} passa solo il ${M.NOMI[k]}.`;
    }, true); dove.append(out);
  };

  F.snell = (dove, o = {}) => {
    const s = scena(dove, undefined, 'Raggio che passa dall\'aria a un altro materiale e cambia direzione'), g = el('g', {}, s);
    const mat = [['acqua', 1.33, '#2f7fb8'], ['vetro', 1.5, '#5fa8b5'], ['diamante', 2.42, '#8f9ad6']]; let m = o.m || 0, i = o.i || 50, esce = !!o.esce, cur;
    const dis = () => {
      g.replaceChildren(); const [nome, n, c] = mat[m], x = 240, y = 165, L = 190, a = rad(i), sn = esce ? n * Math.sin(a) : Math.sin(a) / n, tot = sn > 1, b = tot ? 0 : Math.asin(sn), sg = esce ? -1 : 1;
      el('rect', { y, width: 480, height: 165, fill: c }, g); testo(g, 14, 30, 'aria', { 'text-anchor': 'start' }); testo(g, 14, 316, `${nome}, n = ${dec(n, 2)}`, { 'text-anchor': 'start' });
      riga(g, x, 14, x, 316, '#fff', 2, { 'stroke-dasharray': '4 10', opacity: .7 });
      if (!tot) riga(g, x, y, x + Math.sin(a) * 140, y + sg * Math.cos(a) * 140, '#ffd93b', 3, { 'stroke-dasharray': '3 11', opacity: .8 });
      freccia(g, x - Math.sin(a) * L, y - sg * Math.cos(a) * L * .8, x, y, '#ffd93b', 8);
      if (tot) freccia(g, x, y, x + Math.sin(a) * L, y - sg * Math.cos(a) * L * .8, '#ffd93b', 8); else freccia(g, x, y, x + Math.sin(b) * L, y + sg * Math.cos(b) * L * .8, '#fff', 8);
      return tot ? `${i}°: riflessione totale, il raggio non esce` : `da ${i}° a ${dec(b * 180 / Math.PI)}°`;
    };
    cur = cursore(dove, 'Angolo di incidenza', 0, 80, i, v => { i = v; return dis(); });
    const ag = () => cur && cur.dispatchEvent(new Event('input'));
    scelte(dove, ['Acqua', 'Vetro', 'Diamante'], [m === 0, m === 1, m === 2], k => { m = k; ag(); });
    scelte(dove, ['Dall\'aria al materiale', 'Dal materiale all\'aria'], [!esce, esce], k => { esce = !!k; ag(); });
  };

  F.lente = dove => {
    const s = scena(dove, undefined, 'Due lenti convergenti: i raggi si incrociano ed escono scambiati di fila'), g = el('g', {}, s);
    scelte(dove, ['Una lente', 'Due lenti'], [false, true], k => {
      g.replaceChildren(); const y = 165, l1 = 130, f = 110, l2 = l1 + 2 * f, R = [[-70, '#ff4053'], [0, '#ffd93b'], [70, '#3fe0f0']];
      riga(g, 10, y, 470, y, '#8d74a1', 2, { 'stroke-dasharray': '4 9' });
      R.forEach(([d, c]) => { freccia(g, 14, y + d, l1, y + d, c); if (k) { riga(g, l1, y + d, l2, y - d, c); freccia(g, l2, y - d, 466, y - d, c); } else riga(g, l1, y + d, 466, y + d - d / f * (466 - l1), c); });
      for (const x of k ? [l1, l2] : [l1]) { const p = `M${x} 50Q${x + 34} ${y} ${x} 280Q${x - 34} ${y} ${x} 50Z`; el('path', { d: p, fill: '#a9e2ff', opacity: .4 }, g); el('path', { d: p, fill: 'none', stroke: '#e6f8ff', 'stroke-width': 4 }, g); }
      el('circle', { cx: l1 + f, cy: y, r: 7, fill: '#fff' }, g); testo(g, l1 + f, y - 22, 'fuoco');
    });
  };

  F.vetro = dove => {
    const s = scena(dove, undefined, 'Un raggio si divide su un vetro: una parte passa, una parte si riflette'), g = el('g', {}, s);
    cursore(dove, 'Luce riflessa dal vetro', 5, 95, 50, p => {
      g.replaceChildren(); const x = 240, y = 180, w = q => 3 + 18 * Math.sqrt(q / 100);
      riga(g, 30, y, x, y, '#ffd93b', w(100)); riga(g, x, y, 450, y, '#ffd93b', w(100 - p)); riga(g, x, y, x, 34, '#ffd93b', w(p));
      const v = el('g', { transform: `rotate(-45 ${x} ${y})` }, g); el('rect', { x: x - 100, y: y - 9, width: 200, height: 18, rx: 4, fill: '#bfe9ff', opacity: .6 }, v); el('rect', { x: x - 100, y: y - 9, width: 200, height: 18, rx: 4, fill: 'none', stroke: '#fff', 'stroke-width': 3 }, v);
      testo(g, 90, y + 40, 'entra 100'); testo(g, 390, y + 40, `passa ${100 - p}`); testo(g, x + 72, 48, `riflessa ${p}`);
      return p === 50 ? 'metà e metà' : `${p} + ${100 - p} = 100`;
    }, 5);
  };

  const lambda = l => { // colore approssimato di una lunghezza d'onda in nanometri
    let r = 0, v = 0, b = 0; if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { v = (l - 440) / 50; b = 1; } else if (l < 510) { v = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; v = 1; } else if (l < 645) { r = 1; v = (645 - l) / 65; } else r = 1;
    const k = l < 420 ? .5 + .5 * (l - 380) / 40 : l > 680 ? .55 + .45 * (720 - l) / 40 : 1; return `rgb(${[r, v, b].map(c => Math.round(255 * Math.pow(Math.max(0, c * k), .8))).join()})`;
  };
  F.prisma = dove => {
    const s = scena(dove, undefined, 'La luce bianca attraversa un prisma e si apre nei colori dell\'arcobaleno');
    const L = [690, 610, 580, 530, 480, 450, 410], y0 = 118, dy = 25;
    el('path', { d: 'M20 235L176 178L188 186L188 176L176 170Z', fill: 'none' }, s);
    riga(s, 14, 236, 184, 168, '#fff', 9);
    L.forEach((l, i) => { const a = 262 + i * 5, b = 164 + i * 5, e = y0 + 14 + i * dy; el('path', { d: `M184 168L${a} ${b}L${a + 4} ${b + 6}Z`, fill: lambda(l), opacity: .95 }, s); el('path', { d: `M${a - 1} ${b - 3}L470 ${e - 1}V${e + dy}L${a + 3} ${b + 4}Z`, fill: lambda(l) }, s); });
    el('path', { d: 'M222 48L330 262H114Z', fill: '#d9eeff', opacity: .2 }, s); el('path', { d: 'M222 48L330 262H114Z', fill: 'none', stroke: '#f2faff', 'stroke-width': 5, 'stroke-linejoin': 'round' }, s);
    testo(s, 62, 290, 'luce bianca'); testo(s, 420, 108, 'rosso'); testo(s, 420, 324, 'violetto');
  };

  F.onda = dove => {
    const s = scena(dove, '0 0 480 250', 'Onda luminosa: cambiando la lunghezza d\'onda cambia il colore'), g = el('g', {}, s);
    cursore(dove, 'Lunghezza d\'onda', 400, 700, 620, l => {
      g.replaceChildren(); const c = lambda(l), per = l / 700 * 150; let p = ''; for (let x = 0; x <= 480; x += 3) p += (x ? 'L' : 'M') + x + ' ' + (140 - Math.sin(x / per * 2 * Math.PI) * 62).toFixed(1);
      riga(g, 0, 140, 480, 140, '#8d74a1', 2, { 'stroke-dasharray': '4 9' }); el('path', { d: p, stroke: c, 'stroke-width': 10, fill: 'none', 'stroke-linejoin': 'round' }, g);
      const x1 = per * .25, x2 = x1 + per; riga(g, x1, 54, x2, 54, '#fff', 3); riga(g, x1, 46, x1, 62, '#fff', 3); riga(g, x2, 46, x2, 62, '#fff', 3); testo(g, (x1 + x2) / 2, 36, 'λ');
      const nome = l < 450 ? 'violetto' : l < 485 ? 'blu' : l < 505 ? 'ciano' : l < 565 ? 'verde' : l < 590 ? 'giallo' : l < 620 ? 'arancione' : 'rosso';
      return `${l} nm, ${nome}, ${Math.round(299792 / l)} THz`;
    }, 5);
  };

  F.goccia = dove => { // percorso calcolato con la legge di Snell, con indici esagerati per separare bene i colori
    const s = scena(dove, undefined, 'La luce del Sole entra in una goccia, si riflette sul fondo ed esce separata nei colori'), C = [262, 142], R = 112, b = .84;
    el('circle', { cx: C[0], cy: C[1], r: R, fill: '#2f7fb8', opacity: .45 }, s); el('circle', { cx: C[0], cy: C[1], r: R, fill: 'none', stroke: '#d8f3ff', 'stroke-width': 4 }, s);
    const p0 = [C[0] - R * Math.sqrt(1 - b * b), C[1] - R * b], sc = (u, v) => u[0] * v[0] + u[1] * v[1];
    const rif = (d, N, e) => { const c = -sc(N, d), k = 1 - e * e * (1 - c * c); return [0, 1].map(i => e * d[i] + (e * c - Math.sqrt(k)) * N[i]); };
    const nor = p => [(p[0] - C[0]) / R, (p[1] - C[1]) / R], avanti = (p, d) => { const t = -2 * sc(d, [p[0] - C[0], p[1] - C[1]]); return [p[0] + d[0] * t, p[1] + d[1] * t]; };
    [[1.30, 690], [1.318, 610], [1.336, 580], [1.354, 530], [1.372, 480], [1.39, 420]].forEach(([n, l]) => {
      const c = lambda(l), d1 = rif([1, 0], nor(p0), 1 / n), p1 = avanti(p0, d1), n1 = nor(p1), d2 = [0, 1].map(i => d1[i] - 2 * sc(d1, n1) * n1[i]), p2 = avanti(p1, d2), d3 = rif(d2, nor(p2).map(x => -x), n);
      for (const [a, q] of [[p0, p1], [p1, p2], [p2, [p2[0] + d3[0] * 260, p2[1] + d3[1] * 260]]]) riga(s, ...a, ...q, c, 5);
    });
    freccia(s, 10, p0[1], p0[0], p0[1], '#fff', 9); testo(s, 70, p0[1] - 16, 'luce del Sole'); testo(s, C[0] + 42, C[1] + 6, 'goccia');
    dove.append(h('p', { class: 'nota' }, 'La separazione è esagerata per farla vedere: in una goccia vera i colori escono a soli 2 gradi di distanza.'));
  };

  F.interferenza = dove => {
    const s = scena(dove, undefined, 'Due onde uguali e la loro somma'), g = el('g', {}, s);
    cursore(dove, 'Sfasamento', 0, 100, 0, v => {
      g.replaceChildren(); const f = v / 100 * Math.PI, onda = (y, a, fun, c, w) => { let p = ''; for (let x = 0; x <= 480; x += 4) p += (x ? 'L' : 'M') + x + ' ' + (y - a * fun(x / 120 * 2 * Math.PI)).toFixed(1); el('path', { d: p, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linejoin': 'round' }, g); };
      onda(52, 24, Math.sin, '#2bdc7f', 6); onda(122, 24, x => Math.sin(x + f), '#2bdc7f', 6); riga(g, 0, 168, 480, 168, '#8d74a1', 2, { 'stroke-dasharray': '4 9' }); onda(250, 24, x => Math.sin(x) + Math.sin(x + f), '#ffffff', 9); testo(g, 14, 194, 'somma', { 'text-anchor': 'start' });
      return v === 0 ? 'In fase: si rinforzano' : v === 100 ? 'Mezza lunghezza d\'onda: si annullano' : `${dec(v / 200, 2)} lunghezze d'onda`;
    }, 5);
  };

  F.bilancio = dove => {
    const s = scena(dove, undefined, 'La luce che incontra un oggetto viene in parte riflessa, assorbita e trasmessa'), g = el('g', {}, s);
    const S = [['Specchio', 95, 5, 0], ['Vetro', 8, 2, 90], ['Carta nera', 5, 95, 0], ['Occhiali scuri', 5, 80, 15]];
    scelte(dove, S.map(x => x[0]), [false, true, false, false], k => {
      g.replaceChildren(); const [, r, a, t] = S[k], x = 220, w = q => q ? 2 + q * .3 : 0;
      el('rect', { x, y: 20, width: 46, height: 250, rx: 6, fill: ['#aeb6d4', '#bfe9ff', '#0a0410', '#4d3a5c'][k], opacity: k === 1 ? .35 : 1, stroke: '#fff', 'stroke-width': 3 }, g);
      riga(g, 20, 60, x, 145, '#ffd93b', w(100), { 'stroke-linecap': 'butt' }); if (r) riga(g, x, 145, 20, 230, '#ffd93b', w(r), { 'stroke-linecap': 'butt' }); if (t) riga(g, x + 46, 160, 462, 236, '#ffd93b', w(t), { 'stroke-linecap': 'butt' });
      testo(g, 92, 270, `riflessa ${r}%`); testo(g, 243, 306, `assorbita ${a}%`); testo(g, 392, 270, `trasmessa ${t}%`);
    });
    dove.append(h('p', { class: 'nota' }, 'Valori indicativi: cambiano da materiale a materiale.'));
  };

  /* ---------- figure degli esempi quotidiani ---------- */
  const melaForma = (s, x, y, k, c, scuro) => { const g = el('g', { transform: `translate(${x} ${y}) scale(${k})` }, s); el('path', { d: 'M0 -28C-16 -44 -52 -38 -50 0C-48 36 -22 54 0 46C22 54 48 36 50 0C52 -38 16 -44 0 -28Z', fill: c }, g); el('path', { d: 'M0 -28Q2 -46 14 -56', stroke: scuro ? '#3a2349' : '#7a4a22', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, g); el('path', { d: 'M-34 -8q2 -16 16 -20', stroke: '#fff', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', opacity: scuro ? .12 : .6 }, g); return g; };

  F.vedo = dove => {
    const s = scena(dove, undefined, 'La luce parte dalla lampada, rimbalza sulla mela ed entra nell\'occhio'), g = el('g', {}, s), out = h('p', { class: 'racconto', role: 'status' });
    scelte(dove, ['Lampada accesa', 'Lampada spenta'], [true, false], k => {
      g.replaceChildren(); const on = !k;
      el('path', { d: 'M0 280H480V330H0Z', fill: on ? '#4d3a5c' : '#1c0f25' }, g);
      if (on) { freccia(g, 112, 86, 214, 196, '#ffd93b', 8); freccia(g, 262, 200, 376, 142, '#ff4053', 8); }
      el('path', { d: 'M96 0V38', stroke: '#8a93b8', 'stroke-width': 6 }, g); el('path', { d: 'M56 74Q60 38 96 38T136 74Z', fill: '#8a93b8' }, g); el('circle', { cx: 96, cy: 76, r: 17, fill: on ? '#ffd93b' : '#4d3a5c' }, g);
      melaForma(g, 238, 234, .95, on ? '#e8303f' : '#1f1029', !on);
      el('path', { d: 'M372 136Q412 92 456 136Q412 180 372 136Z', fill: '#fff' }, g); el('circle', { cx: 408, cy: 136, r: 19, fill: '#7a4a22' }, g); el('circle', { cx: 405, cy: 136, r: on ? 8 : 13, fill: '#0a0410' }, g);
      testo(g, 10, 124, 'sorgente', { 'text-anchor': 'start' }); testo(g, 238, 312, 'oggetto'); testo(g, 414, 206, 'occhio');
      out.textContent = on ? 'La luce parte dalla lampada, rimbalza sulla mela e arriva all\'occhio: la mela si vede.' : 'Nessuna luce arriva all\'occhio. La mela è ancora sul tavolo, ma non si vede.';
    }); dove.append(out);
  };

  F.schermo = dove => {
    const s = scena(dove, undefined, 'Lente su uno schermo: avvicinandosi si vedono le lucine rosse, verdi e blu'), d = el('defs', {}, s), id = 'px' + (++uid), pat = el('pattern', { id, width: 30, height: 30, patternUnits: 'userSpaceOnUse' }, d), g = el('g', {}, s);
    const C = [['giallo', 1, 1, 0], ['bianco', 1, 1, 1], ['arancione', 1, .45, 0], ['magenta', 1, 0, 1], ['celeste', .35, .8, 1]]; let c = 0, z = 1;
    const rgb = (r, v, b) => `rgb(${[r, v, b].map(x => Math.round(x * 255)).join()})`;
    const dis = () => { const [nome, r, v, b] = C[c]; pat.replaceChildren(); pat.setAttribute('patternTransform', `translate(240 165) scale(${z / 5})`); el('rect', { width: 30, height: 30, fill: '#07030a' }, pat); [[2, rgb(r, 0, 0)], [11.5, rgb(0, v, 0)], [21, rgb(0, 0, b)]].forEach(([x, f]) => el('rect', { x, y: 2, width: 7.5, height: 26, rx: 2.5, fill: f }, pat));
      g.replaceChildren(); el('rect', { width: 480, height: 330, fill: `url(#${id})` }, g); el('rect', { width: 480, height: 330, fill: rgb(r, v, b), opacity: Math.max(0, 1 - (z - 1) / 9) }, g); return z < 4 ? `da lontano: ${nome}` : z < 12 ? 'sempre più vicino...' : `da vicinissimo: ${[r && 'rosso' + (r < 1 ? ' debole' : ''), v && 'verde' + (v < .6 ? ' debole' : ''), b && 'blu'].filter(Boolean).join(' + ')}`; };
    const cur = cursore(dove, 'Avvicinati', 1, 30, 14, v => { z = v; return dis(); });
    scelte(dove, C.map(x => x[0][0].toUpperCase() + x[0].slice(1)), [true], k => { c = k; cur.dispatchEvent(new Event('input')); });
  };

  F.scritta = dove => {
    const s = scena(dove, undefined, 'Una scritta e la sua immagine allo specchio'), g = el('g', {}, s), inp = h('input', { type: 'text', id: 'scritta-specchio', maxlength: 12, value: 'AMBULANZA', autocomplete: 'off', oninput: () => dis() });
    const dis = () => { g.replaceChildren(); const t = inp.value.toUpperCase() || ' ', f = Math.min(68, 620 / Math.max(5, t.length)); el('rect', { x: 20, y: 24, width: 440, height: 118, rx: 10, fill: '#fff' }, g); testo(g, 240, 84 + f * .34, t, { style: `fill:#24132e;font-size:${f}px` });
      el('rect', { x: 20, y: 184, width: 440, height: 118, rx: 10, fill: '#a9c9e0', stroke: '#ffd93b', 'stroke-width': 7 }, g); el('path', { d: 'M52 284L112 200M84 284L144 200', stroke: '#fff', 'stroke-width': 9, opacity: .35, 'stroke-linecap': 'round' }, g); const m = el('g', { transform: 'translate(480 0) scale(-1 1)' }, g); testo(m, 240, 244 + f * .34, t, { style: `fill:#24132e;font-size:${f}px` }); };
    dove.append(h('div', { class: 'campo' }, h('label', { for: 'scritta-specchio' }, 'La tua parola'), inp)); dis();
  };

  F.mela = dove => {
    const s = scena(dove, undefined, 'Quattro oggetti colorati sotto lampade di colore diverso'), g = el('g', {}, s), out = h('p', { class: 'racconto', role: 'status' });
    const L = [['Bianca', 7, '#fff'], ['Rossa', 1, '#ff4053'], ['Verde', 2, '#2bdc7f'], ['Blu', 4, '#4a86ff']], vis = { 0: '#170a1f', 1: '#e8303f', 2: '#22b565', 4: '#2f6bff', 7: '#ffffff' };
    scelte(dove, L.map(l => 'Luce ' + l[0].toLowerCase()), [true], k => {
      const [, b, c] = L[k]; g.replaceChildren(); el('path', { d: 'M240 -40L30 330H450Z', fill: c, opacity: .17 }, g); el('path', { d: 'M176 0H304L284 24H196Z', fill: '#8a93b8' }, g); el('ellipse', { cx: 240, cy: 26, rx: 42, ry: 10, fill: c }, g);
      const col = o => vis[o & b], sc = o => !(o & b);
      melaForma(g, 80, 160, .95, col(1), sc(1));
      const f = el('g', { transform: 'translate(188 160)' }, g); el('path', { d: 'M-34 44Q-46 -30 38 -50Q52 28 -34 44Z', fill: col(2) }, f); el('path', { d: 'M-46 58L22 -32', stroke: sc(2) ? '#3a2349' : '#0f6e3a', 'stroke-width': 5, 'stroke-linecap': 'round' }, f);
      el('path', { d: 'M262 122L286 108Q302 122 318 108L342 122L334 148L322 142V206H282V142L270 148Z', fill: col(4), 'stroke-linejoin': 'round' }, g);
      el('rect', { x: 370, y: 108, width: 74, height: 98, rx: 4, fill: col(7) }, g); for (const y of [130, 148, 166, 184]) riga(g, 382, y, 432, y, '#8d74a1', 3);
      const nm = o => (o & b) ? ({ 1: 'rosso', 2: 'verde', 4: 'blu', 7: 'bianco' })[o & b] : 'quasi nero';
      [[80, 'mela', 1], [188, 'foglia', 2], [302, 'maglietta', 4], [407, 'foglio', 7]].forEach(([x, t, o]) => { testo(g, x, 250, t); testo(g, x, 276, nm(o), { style: 'fill:#ffd93b;font-size:17px' }); });
      out.textContent = b === 7 ? 'Con la luce bianca ogni oggetto riceve tutti i colori e può rimandare il suo.' : `Nella luce ${L[k][0].toLowerCase()} c'è un solo colore. Gli oggetti che non sanno rimandarlo appaiono quasi neri, il foglio bianco invece prende il colore della lampada.`;
    }); dove.append(out);
  };

  F.confronto = dove => { // lo stesso filtro, le due lampade
    const s = scena(dove, undefined, 'Lo stesso filtro attraversato dal raggio sonda e dalla luce bianca'), g = el('g', {}, s), out = h('p', { class: 'racconto', role: 'status' });
    const Fi = [null, ['ciano', 'C', 6, 'il rosso'], ['magenta', 'M', 5, 'il verde'], ['giallo', 'G', 3, 'il blu']];
    scelte(dove, ['Filtro giallo', 'Filtro ciano', 'Filtro magenta', 'Nessun filtro'], [true], k => {
      const f = Fi[[3, 1, 2, 0][k]]; g.replaceChildren();
      [['Raggio sonda', 88, 0], ['Luce bianca', 238, 7]].forEach(([t, y, c]) => {
        testo(g, 16, y - 42, t, { 'text-anchor': 'start' });
        const seg = (x1, x2, col) => col === 0 ? riga(g, x1, y, x2, y, '#b9a3c9', 7, { 'stroke-dasharray': '2 15' }) : [1, 2, 4].filter(b => col & b).forEach((b, i, a) => riga(g, x1, y + (i - (a.length - 1) / 2) * 13, x2, y + (i - (a.length - 1) / 2) * 13, M.TINTE[b], 10, { 'stroke-linecap': 'butt' }));
        const u = f ? c & f[2] : c; seg(16, 208, c); seg(208, 376, u);
        if (f) { const p = el('g', { transform: `translate(158 ${y - 50})` }, g); D.pezzo({ tipo: 'filtro', col: f[1], o: 0, x: 0, y: 0 }, p); }
        el('circle', { cx: 408, cy: y, r: 25, fill: u ? M.TINTE[u] : 'none', stroke: u ? 'none' : '#b9a3c9', 'stroke-width': 4, 'stroke-dasharray': u ? 'none' : '7 7' }, g);
        testo(g, 408, y + 52, 'esce ' + (u ? ({ 7: 'bianca', 3: 'gialla', 5: 'magenta', 6: 'ciano' })[u] : 'invisibile'));
      });
      out.textContent = f ? `La sonda non ha colori: il filtro ${f[0]} non trova niente da fermare. Alla luce bianca toglie ${f[3]}, e il filtro si scopre.` : 'Senza filtro la sonda esce invisibile, proprio come prima! Solo la luce bianca, che ora esce bianca, ti dice che il filtro non c\'è.';
    }); dove.append(out);
  };

  F.tavolozza = (dove, o = {}) => {
    const s = scena(dove, undefined, 'Tavolozza con le tempere scelte e il colore che si ottiene'), g = el('g', {}, s), out = h('p', { class: 'racconto', role: 'status' });
    const T = [['Giallo', '#f7cf1d'], ['Rosso', '#d8263a'], ['Blu', '#2450a8'], ['Bianco', '#ffffff'], ['Nero', '#1d1a20']];
    const R = { 1: ['giallo', '#f7cf1d'], 2: ['rosso', '#d8263a'], 4: ['blu', '#2450a8'], 3: ['arancione', '#ea7420', 'Il giallo trattiene il blu, il rosso trattiene verde e blu: restano il rosso e un po\' di verde.'], 5: ['verde', '#3c8a4c', 'Il giallo trattiene il blu, il blu trattiene il rosso: quello che nessuno trattiene è il verde.'], 6: ['viola', '#6b3a80', 'Il rosso e il blu insieme trattengono quasi tutto: resta un viola spento.'], 7: ['marrone', '#54392c', 'Tre tempere trattengono quasi tutta la luce: resta un marrone scuro.'] };
    const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
    scelte(dove, T.map(t => t[0]), o.scelti || [true, false, true, false, false], a => {
      g.replaceChildren(); el('path', { d: 'M60 170C40 60 180 16 290 28C410 40 470 120 440 200C420 250 370 222 340 248C312 276 340 312 270 316C160 322 76 270 60 170Z', fill: '#d9a877' }, g); el('circle', { cx: 384, cy: 214, r: 0 }, g);
      const n = a.reduce((x, y, i) => x + (y && i < 3 ? 1 << i : 0), 0), sc = T.filter((_, i) => a[i]);
      T.forEach((t, i) => { const x = 112 + i * 66, y = 92 - Math.sin(i / 4 * Math.PI) * 26; el('ellipse', { cx: x, cy: y, rx: 27, ry: 22, fill: a[i] ? t[1] : 'none', stroke: a[i] ? 'none' : '#a87848', 'stroke-width': 3, 'stroke-dasharray': '5 7' }, g); });
      let c = n ? R[n][1] : a[3] ? '#ffffff' : '#1d1a20', nome = n ? R[n][0] : a[3] ? 'bianco' : 'nero', per = n && R[n][2] || '';
      if (n && a[3]) { c = mix(c, '#ffffff', .55); nome = ({ 1: 'giallo chiaro', 2: 'rosa', 3: 'pesca', 4: 'celeste', 5: 'verde chiaro', 6: 'lilla', 7: 'beige' })[n]; per += ' Il bianco rimanda tutti i colori e schiarisce.'; }
      if (a[4] && (n || a[3])) { c = mix(c, '#1d1a20', .6); nome = n ? nome + ' spento' : 'grigio'; per += ' Il nero trattiene luce e scurisce.'; }
      if (sc.length) { el('path', { d: 'M190 208C170 160 236 144 272 160C326 158 338 214 300 234C262 262 204 254 190 208Z', fill: c }, g); el('path', { d: 'M212 190q14 -20 40 -18', stroke: '#fff', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', opacity: .35 }, g); }
      out.textContent = !sc.length ? 'Scegli almeno una tempera.' : sc.length === 1 ? `Solo ${sc[0][0].toLowerCase()}: aggiungi un altro colore.` : `${sc.map(t => t[0].toLowerCase()).join(' + ')} = ${nome}. ${o.semplice ? (n === 7 ? 'Tre colori insieme: il risultato si scurisce e si spegne.' : a[4] ? 'Il nero scurisce in fretta: ne basta pochissimo.' : a[3] ? 'Il bianco schiarisce.' : 'Prova ad aggiungere il bianco.') : per}`;
    }, true); dove.append(out);
  };

  F.retino = dove => {
    const s = scena(dove, undefined, 'Lente su una pagina stampata: il colore è fatto di puntini'), d = el('defs', {}, s), g = el('g', { class: 'somma' }, s), id = 'rt' + (++uid);
    const C = [['Arancione', 0, .42, .78, '#f59a4c'], ['Verde', .62, 0, .7, '#6fb978'], ['Viola', .5, .66, 0, '#9d75b8'], ['Rosa', 0, .3, .06, '#f6bfd6'], ['Marrone', .4, .6, .75, '#a06a4f']]; let c = 0, z = 1;
    const dis = () => { const o = C[c]; d.replaceChildren(); g.replaceChildren(); el('rect', { width: 480, height: 330, fill: '#fff' }, g);
      [['#00a9e0', 15, o[1]], ['#e5007d', 75, o[2]], ['#ffe100', 0, o[3]]].forEach(([f, a, k], i) => { if (!k) return; const q = el('pattern', { id: id + i, width: 20, height: 20, patternUnits: 'userSpaceOnUse', patternTransform: `translate(240 165) rotate(${a}) scale(${z / 6})` }, d), r = 20 * Math.sqrt(k / Math.PI); for (const [x, y] of k > .7 ? [[10, 10], [-10, 10], [30, 10], [10, -10], [10, 30]] : [[10, 10]]) el('circle', { cx: x, cy: y, r, fill: f }, q); el('rect', { width: 480, height: 330, fill: `url(#${id + i})`, class: 'pigm' }, g); });
      el('rect', { width: 480, height: 330, fill: o[4], opacity: Math.max(0, 1 - (z - 1) / 7) }, g);
      const n = [o[1] && 'ciano', o[2] && 'magenta', o[3] && 'giallo'].filter(Boolean); return z < 4 ? `a occhio nudo: ${o[0].toLowerCase()}` : z < 9 ? 'la lente si avvicina...' : 'con la lente: puntini ' + n.join(', ').replace(/, ([^,]*)$/, ' e $1'); };
    const cur = cursore(dove, 'Avvicina la lente', 1, 24, 12, v => { z = v; return dis(); });
    scelte(dove, C.map(x => x[0]), [true], k => { c = k; cur.dispatchEvent(new Event('input')); });
  };

  F.cannuccia = dove => {
    const s = scena(dove, undefined, 'Una cannuccia in un bicchiere: sopra l\'acqua è dritta, sotto appare spostata'), g = el('g', {}, s);
    cursore(dove, 'Acqua nel bicchiere', 0, 100, 70, p => {
      g.replaceChildren(); const fondo = 292, y = fondo - p * 1.75, A = [330, 24], B = [196, 286], xa = t => A[0] + (B[0] - A[0]) * (t - A[1]) / (B[1] - A[1]);
      if (p > 1) { el('path', { d: `M${150 + (y - 90) * .09} ${y}H${330 - (y - 90) * .09}L312 ${fondo}H168Z`, fill: '#5fb7e8', opacity: .5 }, g); el('ellipse', { cx: 240, cy: y, rx: 90 - (y - 90) * .09, ry: 9, fill: '#a9e2ff', opacity: .8 }, g); }
      const yb = Math.min(B[1], Math.max(A[1], y)); const app = t => y + (t - y) / 1.33;
      if (p > 4) { riga(g, xa(yb), yb, B[0], B[1], '#ffd93b', 4, { 'stroke-dasharray': '3 11' }); riga(g, xa(yb), yb, B[0], app(B[1]), '#ff5fd2', 15, { opacity: .85 }); }
      riga(g, ...A, xa(p > 4 ? yb : B[1]), p > 4 ? yb : B[1], '#ff5fd2', 15);
      el('path', { d: 'M150 90L168 298H312L330 90', fill: 'none', stroke: '#e6f8ff', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
      if (p > 20) { testo(g, 74, 250, 'dov\'è davvero', { style: 'fill:#ffd93b;font-size:17px' }); testo(g, 400, 250, 'dove la vedi', { style: 'fill:#ff9be3;font-size:17px' }); }
      return p < 5 ? 'Bicchiere vuoto: la cannuccia è dritta' : 'La parte immersa sembra più in alto';
    });
  };

  F.arco = dove => {
    const s = scena(dove, undefined, 'Altezza dell\'arcobaleno in funzione dell\'altezza del Sole'), g = el('g', {}, s);
    cursore(dove, 'Altezza del Sole', 0, 60, 15, sole => {
      g.replaceChildren(); const oy = 262, k = 4.6, cy = oy + sole * k;
      el('rect', { width: 480, height: 330, fill: ['#5b6f94', '#6783ad', '#7597c4'][Math.min(2, sole >> 4)] }, g);
      const id = 'ar' + (++uid), cp = el('clipPath', { id }, g); el('rect', { width: 480, height: oy }, cp); const a = el('g', { 'clip-path': `url(#${id})` }, g);
      [690, 610, 580, 530, 485, 420].forEach((l, i) => el('circle', { cx: 240, cy, r: (42 - i * .4 * 1.6) * k, fill: 'none', stroke: lambda(l), 'stroke-width': .66 * k, opacity: .85 }, a));
      el('rect', { y: oy, width: 480, height: 70, fill: '#3f7d4e' }, g); el('path', { d: 'M0 262Q90 246 190 262T480 258V270H0Z', fill: '#3f7d4e' }, g);
      el('circle', { cx: 240, cy: 278, r: 9, fill: '#24132e' }, g); el('path', { d: 'M226 318V300Q226 288 240 288T254 300V318Z', fill: '#24132e' }, g); testo(g, 268, 312, 'tu, con il Sole alle spalle', { style: 'font-size:16px', 'text-anchor': 'start' });
      const alt = 42 - sole; return alt > 0 ? `Sole a ${sole}°: l'arco arriva a ${alt}° di altezza` : `Sole a ${sole}°: l'arco è tutto sotto l'orizzonte`;
    });
  };

  /* ---------- livello delle tempere ---------- */
  F.sfumature = dove => {
    const s = scena(dove, undefined, 'Un colore a tempera che si schiarisce aggiungendo bianco'), g = el('g', {}, s);
    const C = [['Rosso', [216, 38, 58], ['rosso', 'rosa', 'rosa pallido']], ['Blu', [36, 80, 168], ['blu', 'celeste', 'celeste pallido']], ['Giallo', [247, 207, 29], ['giallo', 'giallo chiaro', 'crema']]]; let c = 0, w = 2;
    const tinta = (k, b) => { const f = b / (b + 1.1); return `rgb(${C[k][1].map(x => Math.round(x + (255 - x) * f)).join()})`; }, nome = (k, b) => C[k][2][!b ? 0 : b < 6 ? 1 : 2];
    const dis = () => {
      g.replaceChildren(); el('rect', { width: 480, height: 330, fill: '#b9adc4' }, g);
      for (let b = 0; b <= 8; b++) { const x = 24 + b * 49; el('path', { d: `M${x} 46q20 -14 40 0v96q-8 16 -14 2q-6 18 -13 0q-6 12 -13 -2z`, fill: tinta(c, b), stroke: '#24132e', 'stroke-width': b === w ? 6 : 2, 'stroke-linejoin': 'round' }, g); testo(g, x + 20, 190, String(b), { style: 'fill:#24132e' }); }
      el('path', { d: 'M150 262C142 214 206 214 240 222C300 214 344 232 332 270C318 312 262 306 230 310C186 314 156 300 150 262Z', fill: tinta(c, w), stroke: '#24132e', 'stroke-width': 4 }, g);
      testo(g, 240, 272, nome(c, w), { style: `fill:${!w && c < 2 ? '#fff' : '#24132e'};font-size:22px` });
      return !w ? `solo ${C[c][0].toLowerCase()}` : `1 di ${C[c][0].toLowerCase()} e ${w} di bianco: ${nome(c, w)}`;
    };
    const cur = cursore(dove, 'Cucchiaini di bianco', 0, 8, 2, v => { w = v; return dis(); });
    scelte(dove, C.map(x => x[0]), [true], k => { c = k; cur.dispatchEvent(new Event('input')); });
  };

  /* lo stesso schema percorso dal pennello e dalla luce */
  F.duemondi = dove => {
    const box = h('div', { class: 'piano demo' }), txt = h('div', { class: 'racconto', role: 'status' }), base = [['barca', 'R', 2, 1], ['dente', 'V', 1, 3]]; let ult = 21, k = 0, T;
    dove.append(h('p', { class: 'invito' }, 'Cambia strumento, poi prova altri numeri'), box);
    const pz = t => base.map(([f, c, x, y]) => OL.P(f, t ? 't' + c : c, x, y)), L = ['pennello', 'sonda'];
    const vai = n => {
      ult = n; const r = [M.traccia(M.griglia(6, 5, pz(true)), n, L[0]), M.traccia(M.griglia(6, 5, pz(false)), n, L[1])], q = r[k], st = { [n]: { col: 0, scelta: true } }; for (const u in q.uscite) st[u] = { col: q.uscite[u].col, scelta: true };
      T.spara(q); T.segna(st); const e = r.map(x => D.esito(x)[0]);
      txt.replaceChildren(h('p', { class: 'mondi' }, 'Con le tempere:', OL.pastiglia(e[0]), h('b', {}, e[0].testo)), h('p', { class: 'mondi' }, 'Con la luce:', OL.pastiglia(e[1]), h('b', {}, e[1].testo)), h('p', {}, e[0].col === 112 ? 'Stessa strada, stessi colori di partenza, risultato opposto: scuro con le tempere, chiaro con la luce.' : e[0].col ? 'Un solo colore toccato: qui i due mondi vanno d\'accordo.' : 'Nessun pezzo su questa strada.'));
    };
    scelte(dove, ['Pennello e tempere', 'Luce'], [true, false], i => { k = i; box.replaceChildren(); T = new D.Tavolo(box, { w: 6, h: 5, tempera: !k, suPorta: vai, etichetta: 'Schema da percorrere con il pennello o con la luce' }); T.pezzi(pz(!k)); vai(ult); });
    dove.append(txt);
  };
})();
