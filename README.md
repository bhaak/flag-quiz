# Flaggen-Quiz

Offline spielbares Flaggen-Quiz als einzelne HTML-Datei. Flagge ansehen, Land
aus der durchsuchbaren Liste wählen, drei Leben, Streak-Multiplikator und
Highscore. Deutsch und Englisch, Dark und Light Theme.

## Spielen

`index.html` im Browser öffnen. Kein Server, kein Build, keine
Internetverbindung nötig.

## Regeln

- 3 Leben, falsche Antwort kostet ein Leben und setzt die Serie zurück.
- Richtige Antwort: 10 Punkte mal Multiplikator.
- Multiplikator steigt alle drei richtigen Antworten (x1, x2, x3, ...).
- Vor dem Start lassen sich beliebige Kontinente auswählen; der Highscore
  wird pro Auswahl getrennt geführt.
- Regionen, Highscore, Sprache und Theme werden im `localStorage` gespeichert.

## Entwicklung

```sh
# Daten von Wikidata und Wikimedia Commons neu holen
python3 scripts/fetch_flags.py

# Einzelne index.html aus src/ und data/countries.json bauen
python3 scripts/build.py

# Tests ausführen
node --test tests/*.test.cjs
```

## Struktur

- `index.html`: fertige Single-File-App
- `src/`: Template, CSS, Spiellogik, UI
- `data/countries.json`: 197 Länder mit Namen, Aliasen, Kontinent, SVG, Lizenz
- `scripts/fetch_flags.py`: Datenabruf
- `scripts/curation.py`: kuratierte Namen, Aliase und Kontinente
- `scripts/build.py`: baut `index.html`
- `tests/`: Node-Tests für Logik, Datensatz und App-Ablauf
- `DESIGN.md`: Designdokument

## Flaggen und Lizenzen

Die Flaggen stammen von Wikimedia Commons. 196 von 197 Flaggen sind gemeinfrei
(Public Domain). Die Flagge des Oman steht unter der Open Government Licence –
Oman 1.0 und wird im Credits-Dialog der App attribuiert. Alle Quellen sind im
Credits-Dialog verlinkt.
