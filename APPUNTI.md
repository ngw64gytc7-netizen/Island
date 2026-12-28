# Appunti di progetto

Da leggere prima di lavorare.

## Decisioni prese
- Riferimento: The Sims 2 Castaway. Telecamera in terza persona alle spalle. Niente vista isometrica alla Clash of Clans.
- Colori tropicali accesi ma rilassanti. Niente scene cupe o grigie.
- Trama: l'evoluzione dell'essere umano, in ambiente tropicale. È un gioco separato da "Dal fuoco a oggi".
- Si parte da un'isoletta, come un terrario: prima la struttura e la vita, poi interazioni e regole.
- Si gioca e si prova sul telefono, nel browser.
- Un solo stile di modelli: non mescolare roba di autori diversi.

- Isola piccola e raccolta, senza montagna. Pochi animali. Conta la cura, non la quantità.
- Il terreno deve avere senso geologico: ogni forma ha una causa (vedi i commenti in `terreno.js`).
- I movimenti devono essere naturali. La prima corsa sembrava "L'attacco dei giganti": da evitare.
- Idea piaciuta: le parti cambiabili del personaggio (vestiti, attrezzi).

## Regole tecniche
- Nessun modello copiato da The Sims.
- Vento, erba e foglie si muovono nella scheda grafica, non con la fisica.
- Se il telefono scende sotto i 38 fotogrammi, la scena si alleggerisce da sola.
- Ogni modifica a `vita.js` va controllata con `prova-vita.mjs`: nessuna specie deve estinguersi. Con pochi animali c'è una rete di sicurezza: gli ultimi due di una specie non muoiono di fame e lasciano sempre un figlio.
- I movimenti sono registrati da un animatore (Quaternius) e mescolati in base alla velocità; la falcata è misurata, così i piedi non pattinano, e ogni piede segue il terreno.
- Niente buchi tondi negli oggetti davanti al personaggio: svanisce tutto l'oggetto.
- La seconda versione girava a 30 fps sul telefono. Erba, terreno e ombre ora si disegnano a zone.
- La prima versione girava a 50-60 fps sul telefono di prova: la terza va riprovata.

## Ancora da fare
- Interazioni con gli oggetti, bisogni del naufrago, salvataggio, suoni.
- Più isole: una per file, se ne carica una sola alla volta.
