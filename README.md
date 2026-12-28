# L'isola

Prova giocabile di un'isola tropicale in 3D, vista alle spalle del naufrago. Gira nel browser del telefono, senza installare niente.

Per provarla in locale serve un piccolo server web nella cartella, per esempio `python3 -m http.server`, poi si apre `index.html`.

| File | Cosa contiene |
| --- | --- |
| `terreno.js` | L'isola e la sua geologia: basalto, falesia, spiaggia, duna, stagno, ruscello, laguna, barriera |
| `modelli.js` | Piante, animali e oggetti del campo |
| `motore.js` | Disegno 3D: luce, ombre, mare, cielo, erba |
| `uomo.js`, `uomo.json` | Il naufrago: corpo, vestiti, ossa e movimenti registrati |
| `strumenti/personaggio` | Gli script che costruiscono `uomo.json` |
| `vita.js` | L'ecosistema: chi mangia chi, nascite, pioggia |
| `isola.js` | La scena, la telecamera e i comandi |
| `prova-vita.mjs` | Fa vivere l'isola 300 giorni e stampa i numeri: `node prova-vita.mjs` |

Le decisioni prese sono in `APPUNTI.md`.

## Crediti

Scheletro e animazioni: Universal Animation Library di Quaternius, licenza CC0 (https://quaternius.itch.io/universal-animation-library).
