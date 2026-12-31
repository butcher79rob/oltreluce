/* Oltreluce: banco di lavoro. Vassoio dei pezzi, trascinamento, rotazione. Lo usano il gioco e il laboratorio. */
(function () {
  const M = OL.motore, D = OL.disegno;
  const h = (t, a = {}, ...f) => { const e = document.createElement(t); for (const k in a) k.startsWith('on') ? e.addEventListener(k.slice(2), a[k]) : a[k] !== false && a[k] != null && e.setAttribute(k, a[k] === true ? '' : a[k]); e.append(...f.filter(x => x != null)); return e; };
  OL.h = h;

  class Banco {
    /* o: { tavolo, vassoio, comandi: contenitori, w, h, pezzi, libero, suPorta, suCella, cambia } */
    constructor(o) {
      Object.assign(this, { o, pezzi: o.pezzi, scelto: -1, storia: [], bloccato: false, modo: 'costruisci' });
      this.T = new D.Tavolo(o.tavolo, { w: o.w, h: o.h, suPorta: o.suPorta, tempera: o.tempera });
      const b = (id, testo, f) => h('button', { type: 'button', class: 'btn mini', onclick: f, 'data-c': id }, testo);
      this.cmd = { ruota: b('ruota', 'Ruota', () => this.gira('ruotata')), rifletti: b('rifletti', 'Rifletti', () => this.gira('riflessa')), togli: b('togli', 'Togli', () => this.togli()), annulla: b('annulla', 'Annulla', () => this.annulla()) };
      o.comandi.append(...Object.values(this.cmd));
      this.T.svg.addEventListener('pointerdown', e => this.giu(e));
      this._muovi = e => this.muovi(e); this._su = e => this.su(e);
      this._tasti = e => this.tasti(e);
      document.addEventListener('keydown', this._tasti);
      this.vassoio(); this.disegna();
    }
    chiudi() { document.removeEventListener('keydown', this._tasti); this.fineTrascina(); }
    fineTrascina() { removeEventListener('pointermove', this._muovi); removeEventListener('pointerup', this._su); removeEventListener('pointercancel', this._su); this.tr = null; }
    foto() { this.storia.push(JSON.stringify(this.pezzi)); if (this.storia.length > 60) this.storia.shift(); }
    annulla() { if (!this.storia.length || this.bloccato) return; const v = JSON.parse(this.storia.pop()); this.pezzi.splice(0, this.pezzi.length, ...v); this.scelto = -1; this.dopo(); }
    dopo() { this.disegna(); this.vassoio(); this.o.cambia && this.o.cambia(); }

    vassoio() {
      const v = this.o.vassoio, elenco = this.o.libero || this.pezzi;
      v.replaceChildren(...elenco.map((p, i) => {
        const b = h('button', { type: 'button', class: 'pezzo' + (!this.o.libero && p.messo ? ' messo' : '') + (!this.o.libero && this.scelto === i ? ' scelto' : ''), title: M.nomePezzo(p), 'aria-label': M.nomePezzo(p) + (p.messo ? ', sulla griglia' : ''), 'aria-pressed': !this.o.libero && this.scelto === i ? 'true' : 'false' }, D.icona(p));
        b.addEventListener('pointerdown', e => { if (this.bloccato) return; e.preventDefault(); if (this.o.costruisci) this.o.costruisci(); this.prendi(i, e); });
        b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (this.bloccato) return; if (this.o.costruisci) this.o.costruisci(); this.daVassoio(i); const p = this.pezzi[this.scelto]; if (!p.messo) { this.foto(); this.metti(this.scelto, this.o.w >> 1, this.o.h >> 1); } this.dopo(); } });
        return b;
      }));
    }
    daVassoio(i) {
      if (this.o.libero) { this.pezzi.push(Object.assign({ o: 0, x: 0, y: 0, messo: false }, this.o.libero[i])); this.scelto = this.pezzi.length - 1; }
      else this.scelto = i;
    }
    prendi(i, e) {
      if (this.o.libero) this.pezzi = this.pezzi.filter(p => p.messo); // scarta quelli mai posati
      const prima = JSON.stringify(this.pezzi);
      this.daVassoio(i);
      const p = this.pezzi[this.scelto], q = M.ORI[p.tipo][p.o];
      this.tr = { prima, px: e.clientX, py: e.clientY, ox: q.w / 2, oy: q.h / 2, mosso: false, vassoio: true };
      this.ascolta(); this.disegna(); this.evidenzia();
    }
    ascolta() { addEventListener('pointermove', this._muovi); addEventListener('pointerup', this._su); addEventListener('pointercancel', this._su); }
    evidenzia() { if (!this.o.libero) [...this.o.vassoio.children].forEach((b, i) => { b.classList.toggle('scelto', i === this.scelto); b.setAttribute('aria-pressed', i === this.scelto); }); this.comandi(); }
    aCella(x, y) { return this.pezzi.findIndex(p => p.messo && M.celle(p).some(c => c[0] === x && c[1] === y)); }
    metti(i, cx, cy) {
      const p = this.pezzi[i], q = M.ORI[p.tipo][p.o];
      p.x = Math.max(0, Math.min(this.o.w - q.w, cx - ((q.w - 1) >> 1))); p.y = Math.max(0, Math.min(this.o.h - q.h, cy - ((q.h - 1) >> 1))); p.messo = true;
    }
    giu(e) {
      const c = this.T.cella(e); if (!c || !c.dentro || e.button > 0) return;
      if (this.o.suCella && this.o.suCella(c.x, c.y)) return;
      if (this.bloccato) return;
      const i = this.aCella(c.x, c.y);
      if (i >= 0) {
        e.preventDefault(); this.scelto = i; const p = this.pezzi[i];
        this.tr = { prima: JSON.stringify(this.pezzi), px: e.clientX, py: e.clientY, ox: c.fx - p.x, oy: c.fy - p.y, mosso: false };
        this.ascolta(); this.disegna(); this.evidenzia();
      } else if (this.scelto >= 0 && this.pezzi[this.scelto]) { this.foto(); this.metti(this.scelto, c.x, c.y); this.dopo(); }
    }
    muovi(e) {
      const t = this.tr; if (!t) return;
      if (!t.mosso && Math.hypot(e.clientX - t.px, e.clientY - t.py) < 7) return;
      t.mosso = true;
      const c = this.T.cella(e), p = this.pezzi[this.scelto], q = M.ORI[p.tipo][p.o]; if (!c) return;
      const fuori = c.fx < -.6 || c.fy < -.6 || c.fx > this.o.w + .6 || c.fy > this.o.h + .6;
      const nx = Math.max(0, Math.min(this.o.w - q.w, Math.round(c.fx - t.ox))), ny = Math.max(0, Math.min(this.o.h - q.h, Math.round(c.fy - t.oy)));
      if (p.messo === !fuori && p.x === nx && p.y === ny) return;
      p.messo = !fuori; if (!fuori) { p.x = nx; p.y = ny; }
      this.disegna();
    }
    su() {
      const t = this.tr; if (!t) return; this.fineTrascina();
      if (t.mosso) {
        if (JSON.stringify(this.pezzi) !== t.prima) this.storia.push(t.prima);
        if (!this.pezzi[this.scelto].messo) { if (this.o.libero) this.pezzi.splice(this.scelto, 1); this.scelto = -1; }
        this.dopo();
      } else this.evidenzia();
    }
    gira(verso) {
      const p = this.pezzi[this.scelto]; if (!p || this.bloccato) return;
      const n = M.ORI[p.tipo][p.o][verso]; if (n < 0 || n === p.o) return;
      if (p.messo) this.foto();
      p.o = n; const q = M.ORI[p.tipo][n];
      p.x = Math.max(0, Math.min(p.x, this.o.w - q.w)); p.y = Math.max(0, Math.min(p.y, this.o.h - q.h));
      this.dopo();
    }
    togli() {
      const p = this.pezzi[this.scelto]; if (!p || this.bloccato) return;
      this.foto(); if (this.o.libero) this.pezzi.splice(this.scelto, 1); else p.messo = false;
      this.scelto = -1; this.dopo();
    }
    tasti(e) {
      if (this.bloccato || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey && e.key !== 'z' || e.metaKey && e.key !== 'z') return;
      if (e.key === 'z' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); return this.annulla(); }
      const p = this.pezzi[this.scelto]; if (!p) return;
      const f = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], q = M.ORI[p.tipo][p.o];
      if (f && p.messo) { e.preventDefault(); this.foto(); p.x = Math.max(0, Math.min(this.o.w - q.w, p.x + f[0])); p.y = Math.max(0, Math.min(this.o.h - q.h, p.y + f[1])); this.dopo(); }
      else if (e.key === 'r') this.gira('ruotata'); else if (e.key === 'f') this.gira('riflessa'); else if (e.key === 'Delete' || e.key === 'Backspace') this.togli();
    }
    comandi() {
      const p = this.pezzi[this.scelto], b = this.bloccato;
      this.cmd.ruota.disabled = b || !p || !M.haRotazioni(p); this.cmd.rifletti.disabled = b || !p || !M.haRiflessione(p);
      this.cmd.togli.disabled = b || !p || !p.messo; this.cmd.annulla.disabled = b || !this.storia.length;
    }
    messi() { return this.pezzi.filter(p => p.messo); }
    stato() { return M.griglia(this.o.w, this.o.h, this.messi()); }
    disegna() {
      const m = this.messi(), G = this.stato();
      this.T.pezzi(m, { scelto: this.bloccato ? -1 : m.indexOf(this.pezzi[this.scelto]), male: G.male });
      this.comandi();
    }
  }
  OL.Banco = Banco;
})();
