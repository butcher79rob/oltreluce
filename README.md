# Oltreluce

Un gioco di deduzione per imparare come si comportano i colori e la luce, dagli 8 ai 16 anni.
Dieci livelli, ognuno con schede a tre gradi di approfondimento, esperimenti, domande, una palestra per provare i pezzi e partite sempre nuove.

## Pubblicarlo con GitHub Pages

1. Carica in un repository pubblico il contenuto di questa cartella: tutti i file stanno allo stesso livello, senza sottocartelle.
2. Apri **Settings > Pages**, scegli **Deploy from a branch**, poi `main` e `/(root)`, e salva.
3. Dopo qualche minuto il portale risponde a `https://NOMEUTENTE.github.io/NOMEREPOSITORY/`.

Funziona anche su qualunque altro spazio web, oppure con un doppio clic su `index.html`. Non servono database o programmi sul server.

## Modificarlo

| File | Contenuto |
|---|---|
| `config.js` | codice docente, griglie, pezzi, costi, tentativi, soglie delle stelle |
| `schede-1-4.js`, `schede-5-7.js`, `schede-8-10.js` | testi delle schede (la struttura è spiegata all'inizio del primo file) |
| `schede.js` | regole dei pezzi, spiegazioni dopo ogni mossa, glossario |
| `figure.js` | figure interattive |
| `motore.js` | regole, forme dei pezzi, generatore degli schemi |
| `disegno.js`, `banco.js` | aspetto e trascinamento dei pezzi |
| `gioco.js`, `livello.js`, `viste.js` | partita, pagina del livello, altre pagine |
| `memoria.js` | progressi salvati nel browser |
| `portale.css`, `gioco.css` | colori, testi, tavolo da gioco |

## Codice docente

Il codice che apre tutti i livelli si trova in `config.js`. Serve a organizzare la classe, non è una protezione: chi apre i file può leggerlo. Per togliere lo sblocco scrivi `codiceDocente: ''`: i livelli si apriranno solo vincendo.

## Dati

Nessun account, nessun cookie, nessuna richiesta a server esterni. Stelle e partite restano nel browser di chi gioca. Il tasto **Nuovo giocatore**, sopra la mappa dei livelli, cancella tutto.

## Caratteri

Unbounded e Atkinson Hyperlegible, con licenza SIL Open Font License (testi nei file `licenza-*.txt`).
