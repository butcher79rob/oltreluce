/* Oltreluce: navigazione. Ogni pagina ha un indirizzo: #livelli, #livello-3, #gioco-3, #laboratorio, #glossario, #docenti */
(function () {
  const casa = document.getElementById('casa'), vista = document.getElementById('vista');
  function vai() {
    const k = location.hash.slice(1) || 'inizio', m = k.match(/^(livello|gioco)-([1-9]|10)$/);
    if (OL.pulizia) OL.pulizia(); OL.pulizia = null;
    const inCasa = !m && !['laboratorio', 'glossario', 'docenti'].includes(k);
    casa.hidden = !inCasa; vista.hidden = inCasa; vista.replaceChildren();
    document.querySelectorAll('nav a').forEach(a => { const h = a.getAttribute('href').slice(1); a.toggleAttribute('aria-current', h === k || h === 'livelli' && !!m); });
    if (inCasa) { OL.vistaCasa(); if (k === 'livelli') document.getElementById('livelli').scrollIntoView(); else scrollTo(0, 0); return; }
    if (m && m[1] === 'gioco' && OL.memoria.aperto(+m[2])) OL.vistaGioco(vista, +m[2]);
    else if (m) OL.vistaLivello(vista, +m[2]);
    else OL['vista' + k[0].toUpperCase() + k.slice(1)](vista);
    scrollTo(0, 0);
  }
  addEventListener('hashchange', vai); vai();
})();
