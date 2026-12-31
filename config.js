/* Oltreluce: impostazioni del portale.
   Questo e' il file da modificare per cambiare codice docente, griglie, pezzi e soglie delle stelle. */
var OL = globalThis.OL = {};

OL.config = {
  codiceDocente: 'ARCOBALENO',   // apre tutti i livelli dalla pagina Docenti (maiuscole e minuscole non contano)
                                 // lascia '' (due apici vuoti) per togliere lo sblocco: i livelli si aprono solo vincendo
  costi: { sparo: 1, scavo: 2, aiuto: 4, errore: 3 },
  tentativi: 3                   // soluzioni sbagliate ammesse in una partita
};

/* Ogni livello:
   w, h       colonne e righe della griglia
   cristalli  colori dei cristalli (R rosso, V verde, B blu, W bianco): la forma cambia a ogni partita
   pezzi      strumenti ottici; "filtro" riceve un colore a caso
   lampade    'sonda' = raggio invisibile, 'bianca' = luce bianca, 'pennello' = livello delle tempere
   tempera    true se si gioca con pennello e vaschette; i colori sono tR, tG, tB, tW
   scelta     i due colori che si aggiungono al bianco cambiano a ogni partita
   misti      numero minimo di raggi che devono uscire con colori mescolati
   stelle     energia massima per avere 3 stelle e 2 stelle */
OL.livelli = [
  { n: 1, nome: 'Dritta come un raggio', tema: 'Propagazione e riflessione', eta: 'da 8 anni', w: 6, h: 6,
    cristalli: ['W', 'W'], pezzi: [], lampade: ['sonda'], stelle: [9, 15], novita: { tipo: 'barca', col: 'W' } },
  { n: 2, nome: 'Pennelli e tempere', tema: 'Mescolare i colori', eta: 'da 8 anni', w: 7, h: 6, tempera: true,
    cristalli: ['tW', 'tR', 'tB'], scelta: ['tR', 'tG', 'tB'], pezzi: [], lampade: ['pennello'], misti: 4, stelle: [13, 20], novita: { tipo: 'casa', col: 'tG' } },
  { n: 3, nome: 'Luci che si sommano', tema: 'Sintesi additiva dei colori', eta: 'da 9 anni', w: 7, h: 6,
    cristalli: ['R', 'V', 'B'], pezzi: [], lampade: ['sonda'], misti: 4, stelle: [13, 20], novita: { tipo: 'esagono', col: 'V' } },
  { n: 4, nome: 'Specchi e angoli', tema: 'Legge della riflessione', eta: 'da 9 anni', w: 7, h: 7,
    cristalli: ['R', 'V', 'B'], pezzi: ['specchio', 'specchio'], lampade: ['sonda'], stelle: [17, 25], novita: { tipo: 'specchio' } },
  { n: 5, nome: 'Il nero che divora la luce', tema: 'Assorbimento', eta: 'da 10 anni', w: 7, h: 7,
    cristalli: ['R', 'V', 'B'], pezzi: ['nero', 'specchio'], lampade: ['sonda'], stelle: [18, 27], novita: { tipo: 'nero' } },
  { n: 6, nome: 'Filtri: togliere colore', tema: 'Sintesi sottrattiva', eta: 'da 11 anni', w: 8, h: 7,
    cristalli: ['R', 'V', 'B'], pezzi: ['filtro', 'filtro'], lampade: ['sonda', 'bianca'], stelle: [20, 30], novita: { tipo: 'filtro', col: 'C' } },
  { n: 7, nome: 'La luce che si piega', tema: 'Rifrazione e lenti', eta: 'da 12 anni', w: 8, h: 8,
    cristalli: ['R', 'V', 'B'], pezzi: ['lenti', 'filtro'], lampade: ['sonda', 'bianca'], stelle: [21, 31], novita: { tipo: 'lenti' } },
  { n: 8, nome: 'Un raggio, due strade', tema: 'Riflessione parziale', eta: 'da 13 anni', w: 8, h: 8,
    cristalli: ['R', 'V', 'B'], pezzi: ['semi', 'specchio', 'nero'], lampade: ['sonda'], stelle: [23, 34], novita: { tipo: 'semi' } },
  { n: 9, nome: 'Dentro la luce bianca', tema: 'Dispersione e onde', eta: 'da 14 anni', w: 8, h: 9,
    cristalli: ['R', 'V', 'B'], pezzi: ['prisma', 'filtro', 'specchio'], lampade: ['sonda', 'bianca'], stelle: [25, 37], novita: { tipo: 'prisma' } },
  { n: 10, nome: 'Il gran laboratorio', tema: 'Tutti i fenomeni insieme', eta: 'da 15 anni', w: 9, h: 10,
    cristalli: ['R', 'V', 'B'], pezzi: ['prisma', 'lenti', 'semi', 'filtro', 'nero', 'specchio'], lampade: ['sonda', 'bianca'], stelle: [36, 52], novita: { tipo: 'prisma' } }
];
