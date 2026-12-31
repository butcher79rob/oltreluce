/* Oltreluce: parti comuni delle schede. Regole dei pezzi, spiegazione delle risposte, glossario.
   I testi delle schede sono in schede-1-4.js, schede-5-7.js e schede-8-10.js */
(function () {
  const M = OL.motore;
  /* P(tipo, colore, x, y, rotazioni, riflesso): un pezzo per i banchi dimostrativi */
  OL.P = (tipo, col, x, y, r = 0, m = 0) => { let o = 0; if (m) o = M.ORI[tipo][o].riflessa; for (let i = 0; i < r; i++) o = M.ORI[tipo][o].ruotata; return { tipo, col, o, x, y }; };

  /* Per ogni pezzo: nome, regola nel gioco, che cosa e' nella realta', come si riconosce */
  OL.regole = {
    cristallo: ['Cristallo', 'Faccia dritta: il raggio torna indietro. Faccia inclinata: svolta ad angolo retto. In entrambi i casi aggiunge il suo colore.', 'Un materiale liscio che riflette la luce. Il fatto che aggiunga luce propria è un\'invenzione del gioco.', 'Il raggio sonda esce colorato.'],
    vaschetta: ['Vaschetta di tempera', 'Faccia dritta: il pennello torna indietro. Faccia inclinata: svolta ad angolo retto. In entrambi i casi si sporca di quel colore.', 'Un vasetto di tempera. Il pennello che rimbalza, invece, è un\'invenzione del gioco.', 'Il pennello esce sporco.'],
    specchio: ['Specchio', 'Fa svoltare il raggio ad angolo retto, da entrambe le facce, senza colorarlo.', 'Un vero specchio inclinato di 45°, come quelli del periscopio.', 'Il raggio svolta ma non si colora.'],
    nero: ['Corpo nero', 'Assorbe tutto: il raggio non esce.', 'Un oggetto nerissimo, che trasforma in calore la luce che riceve.', 'Nel diario compare «assorbito».'],
    filtro: ['Filtro', 'Il raggio passa dritto ma perde un colore. Ciano ferma il rosso, magenta il verde, giallo il blu.', 'Un vetro o una plastica colorata, come la copertina trasparente di un quaderno.', 'La sonda da sola non lo vede. La luce bianca esce ciano, magenta o gialla.'],
    lenti: ['Coppia di lenti', 'Chi le attraversa esce nella fila accanto. Chi arriva dal lato corto va dritto.', 'Due lenti convergenti, come in un cannocchiale.', 'Il raggio esce dal lato opposto, spostato di una fila.'],
    semi: ['Vetro semiriflettente', 'Divide il raggio in due: una parte va dritta, l\'altra svolta come su uno specchio.', 'Un vetro con un velo di metallo, come negli occhiali a specchio.', 'Un raggio entra, due escono.'],
    prisma: ['Prisma', 'Al centro apre la luce: rosso verso la punta, verde dritto, blu verso la base. Al contrario, li ricompone.', 'Il prisma di vetro con cui Newton separò la luce del Sole.', 'La luce bianca esce in tre punti vicini: rosso, verde e blu.']
  };
  const FERMA = { 1: ['rosso', 'ciano'], 2: ['verde', 'magenta'], 4: ['blu', 'giallo'] };
  const elenco = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
  const primari = c => [1, 2, 4].filter(b => c & b).map(b => FERMA[b][0]);

  /* Spiega una risposta usando SOLO cio' che il giocatore vede: porta, uscite, colori e tipi di pezzo in gioco */
  OL.leggi = (tr, w, h, tipi) => {
    const ha = t => tipi.includes(t), k = Object.keys(tr.uscite).map(Number), n = tr.da, bianca = tr.lampada === 'bianca';
    if (tr.assorbito) return ha('nero') ? 'Sulla sua strada c\'è il corpo nero. Prima però potrebbe aver svoltato o toccato altri pezzi: un raggio assorbito non lo racconta.' : 'I filtri hanno fermato tutta la luce che restava.';
    if (k.length > 1) {
      const c = k.map(p => tr.uscite[p].col), tutti = c.reduce((a, b) => a | b, 0);
      if (bianca && ha('prisma') && c.some(x => x !== 7)) return 'I colori sono usciti da porte diverse: è l\'effetto del prisma. Il rosso va verso la punta, il blu verso la base.' + (ha('semi') ? ' Anche il vetro semiriflettente può aver diviso il raggio.' : '');
      const chi = [ha('semi') && 'il vetro semiriflettente', ha('prisma') && 'il prisma'].filter(Boolean).join(' oppure ');
      return `Il raggio si è diviso: lo può fare ${chi}. ` + (new Set(c).size > 1 ? 'Le uscite hanno colori diversi, quindi almeno una parte ha cambiato colore dopo la divisione.' : tutti && !bianca ? 'Le uscite hanno lo stesso colore: forse il cristallo è stato toccato prima della divisione.' : 'Le due parti hanno lo stesso colore.');
    }
    const p = k[0], c = tr.uscite[p].col, vuota = +Object.keys(OL.motore.traccia(OL.motore.griglia(w, h, []), n, 'sonda').uscite)[0];
    const lato = q => OL.motore.porta(w, h, q), a = lato(p), b = lato(vuota), indietro = p === n, dritto = p === vuota, accanto = !dritto && a.d === b.d && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
    const via = indietro ? 'È tornato da dove era entrato: ha colpito una faccia dritta di un cristallo.' : dritto ? '' : accanto && ha('lenti') ? 'È uscito di fronte ma nella fila accanto: può essere passato dalla coppia di lenti.' : '';
    if (tr.lampada === 'pennello') {
      if (!c) return 'È uscito pulito dalla parte opposta: in questa fila non c\'è nessuna vaschetta.';
      const l = [[16, 'rosso'], [32, 'giallo'], [64, 'blu'], [128, 'bianco']].filter(x => c & x[0]).map(x => x[1]);
      return (l.length > 1 ? `Ha toccato ${elenco(l.map(x => 'il ' + x))}: ${l.join(' + ')} = ${OL.motore.NOMI[c]}.` : `Ha toccato solo la vaschetta ${({ rosso: 'rossa', giallo: 'gialla', bianco: 'bianca' })[l[0]] || l[0]}.`) + (indietro ? ' È tornato da dove era entrato: ha colpito una faccia dritta.' : ' Ha svoltato almeno una volta: ha colpito una faccia inclinata.');
    }
    if (!bianca) {
      if (!c) {
        if (dritto) return (tipi.some(t => t !== 'cristallo' && t !== 'colori') ? 'È andato dritto senza colorarsi: su questa strada non dovrebbero esserci cristalli.' : 'È andato dritto senza colorarsi: in questa fila non c\'è nessun cristallo.') + (ha('filtro') ? ' Potrebbe però esserci un filtro! Il raggio sonda non ha colori da farsi togliere: per scoprirlo riprova con la luce bianca.' : '');
        if (indietro) return 'È tornato indietro, quindi ha colpito qualcosa di fronte.' + (ha('filtro') ? ' Se è un cristallo, un filtro gli ha poi tolto il colore.' : '');
        return (via || 'Ha cambiato strada senza colorarsi.') + (via ? '' : ha('specchio') ? ' Può essere stato uno specchio' + (ha('semi') ? ' o il vetro semiriflettente, se l\'altra parte del raggio è stata assorbita' : '') + '.' : '') + (ha('filtro') ? ' Oppure ha toccato un cristallo e poi un filtro gli ha tolto il colore.' : '');
      }
      const toc = primari(c), somma = c === 7 && tipi.length === 1 && !ha('colori') ? 'Ha toccato almeno un cristallo bianco.' : toc.length > 1 ? `Ha toccato ${elenco(toc.map(x => 'il ' + x))}: ${toc.join(' + ')} = ${OL.motore.NOMI[c]}.` : `Ha toccato il cristallo ${toc[0]}.`;
      return somma + (via ? ' ' + via : dritto ? '' : ' Ha svoltato almeno una volta.') + (ha('filtro') ? ' Se c\'è un filtro sulla strada, può aver tolto altri colori.' : '');
    }
    if (c === 7) return (dritto ? 'La luce bianca è uscita bianca: nessun filtro ha lasciato traccia su questa strada.' : (via || 'Ha svoltato: ha incontrato un cristallo' + (ha('specchio') ? ' o uno specchio' : '') + '.') + ' Con la luce bianca non puoi sapere quale cristallo, perché i colori c\'erano già tutti: usa il raggio sonda.');
    const manca = [1, 2, 4].filter(x => !(c & x));
    return `Alla luce bianca ${manca.length > 1 ? 'mancano' : 'manca'} ${elenco(manca.map(x => 'il ' + FERMA[x][0]))}: ` + (manca.length > 1 ? (ha('prisma') ? 'può averli fermati un filtro, oppure il corpo nero dopo che il prisma li ha separati.' : `ha attraversato i filtri ${elenco(manca.map(x => FERMA[x][1]))}.`) : (ha('prisma') ? `può averlo fermato un filtro ${FERMA[manca[0]][1]}` + (ha('nero') ? ', oppure il corpo nero dopo il prisma.' : '.') : `ha attraversato il filtro ${FERMA[manca[0]][1]}.`)) + (via ? ' ' + via : '');
  };

  /* Tabella "che cosa vedo, che cosa significa" per un livello */
  OL.indizi = lv => {
    if (lv.tempera) return [['pennello', 'Esce di fronte, pulito', 'In quella fila non ci sono vaschette.'], ['pennello', 'Torna indietro sporco', 'Ha colpito una faccia dritta.'], ['pennello', 'Esce di lato, sporco', 'Ha colpito una faccia inclinata.'], ['pennello', 'Esce rosa, celeste, verde...', 'Ha toccato più vaschette. Il colore ti dice quali.']];
    const ha = t => lv.pezzi.includes(t), L = [], s = 'sonda', b = 'bianca';
    L.push([s, 'Esce di fronte, invisibile', ha('filtro') ? 'Nessun cristallo in quella fila. Un filtro però potrebbe esserci: controlla con la luce bianca.' : 'In quella fila non ci sono cristalli.']);
    L.push([s, 'Torna indietro colorato', 'Ha colpito una faccia dritta.']);
    L.push([s, 'Esce di lato colorato', 'Ha colpito una faccia inclinata.']);
    if (lv.cristalli.length > 2) L.push([s, 'Esce giallo, magenta o ciano', 'Ha toccato due cristalli: rosso + verde, rosso + blu oppure verde + blu.']);
    if (ha('specchio')) L.push([s, 'Esce di lato, invisibile', 'Ha incontrato uno specchio.']);
    if (ha('lenti')) L.push([s, 'Esce di fronte, spostato di una fila', 'Ha attraversato la coppia di lenti.']);
    if (ha('nero')) L.push([s, 'Non esce', 'È finito nel corpo nero.']);
    if (ha('semi')) L.push([s, 'Escono due raggi', 'Ha incontrato il vetro semiriflettente.']);
    if (ha('filtro')) L.push([b, 'Esce bianca', 'Su quella strada nessun filtro ha lasciato traccia.'], [b, 'Esce ciano, magenta o gialla', 'Ha attraversato il filtro di quel colore.']);
    if (ha('prisma')) L.push([b, 'Esce rossa, verde e blu in tre porte vicine', 'È entrata al centro del prisma.']);
    return L;
  };

  OL.glossario = [
    ['Assorbimento', 'La luce che entra in un materiale e non ne esce più: la sua energia diventa calore.', 5],
    ['Colori complementari', 'Due colori di luce che insieme danno il bianco: rosso e ciano, verde e magenta, blu e giallo.', 6],
    ['Colori primari della luce', 'Rosso, verde e blu: sommati a due a due o tutti insieme danno gli altri colori.', 3],
    ['Colori primari delle tempere', 'Rosso, giallo e blu: non si ottengono mescolando altri tubetti. Chi stampa usa magenta, giallo e ciano, più precisi.', 2],
    ['Colori secondari', 'Quelli che nascono da due primari: con le tempere arancione, verde e viola.', 2],
    ['Corpo nero', 'Oggetto ideale che assorbe tutta la luce che riceve.', 5],
    ['Diffusione', 'La luce che rimbalza in tutte le direzioni su una superficie ruvida. È per questo che vediamo gli oggetti da ogni lato.', 4],
    ['Dispersione', 'La separazione dei colori in un materiale, perché ogni colore si piega in modo un po\' diverso.', 9],
    ['Filtro', 'Materiale trasparente che lascia passare alcuni colori e ne assorbe altri.', 6],
    ['Frequenza', 'Quante oscillazioni compie l\'onda in un secondo. Si misura in hertz (Hz).', 9],
    ['Fuoco', 'Il punto in cui una lente convergente riunisce i raggi paralleli.', 7],
    ['Indice di rifrazione', 'Numero che dice quante volte la luce è più lenta in un materiale rispetto al vuoto.', 7],
    ['Infrarosso', 'Luce con onde più lunghe del rosso, invisibile ai nostri occhi.', 9],
    ['Interferenza', 'Quello che accade quando due onde si sovrappongono: possono rinforzarsi o annullarsi.', 10],
    ['Lunghezza d\'onda', 'La distanza tra due creste di un\'onda. Per la luce visibile va da circa 400 a 700 nanometri.', 9],
    ['Modello a raggi', 'Rappresentazione della luce come linee dritte. Funziona quando gli oggetti sono molto più grandi della lunghezza d\'onda.', 10],
    ['Normale', 'La linea perpendicolare a una superficie nel punto colpito dal raggio. Da lì si misurano gli angoli.', 4],
    ['Ombra', 'La zona che la luce non raggiunge perché un oggetto la ferma.', 1],
    ['Pigmento', 'La polvere colorata che dà il colore a tempere, vernici e inchiostri.', 2],
    ['Riflessione totale', 'Quando la luce, da un materiale più denso otticamente, non riesce più a uscire e rimbalza tutta all\'interno.', 7],
    ['Riflessione', 'Il rimbalzo della luce su una superficie. L\'angolo di riflessione è uguale a quello di incidenza.', 4],
    ['Rifrazione', 'Il cambio di direzione della luce quando passa inclinata da un materiale a un altro.', 7],
    ['Sintesi additiva', 'Ottenere colori sommando luci. Più luci, più chiaro.', 3],
    ['Sintesi sottrattiva', 'Ottenere colori togliendo luce con filtri, inchiostri o pigmenti. Più strati, più scuro.', 6],
    ['Sorgente', 'Oggetto che produce luce propria: il Sole, una lampadina, una fiamma.', 1],
    ['Trasmissione', 'La luce che attraversa un materiale ed esce dall\'altra parte.', 8],
    ['Ultravioletto', 'Luce con onde più corte del violetto, invisibile e responsabile dell\'abbronzatura.', 9]
  ];
})();
