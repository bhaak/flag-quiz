# Flaggen-Quiz

Offline spielbares Flaggen-Quiz als einzelne HTML-Datei. Flagge ansehen, Land
aus der durchsuchbaren Liste wählen, drei Leben, Streak-Multiplikator und
Highscore. Deutsch und Englisch, Dark und Light Theme.

## Spielen

`index.html` im Browser öffnen. Kein Server, kein Build, keine
Internetverbindung nötig.

## Als App installieren (PWA)

Auf einer HTTPS-Adresse (oder lokal unter `http://localhost`) sind
`manifest.webmanifest`, `sw.js` und `icons/` neben `index.html` vorhanden.
Dann kann die Seite über „Zum Home-Bildschirm“ / „App installieren“ als
Standalone-App gespeichert werden und lädt nach dem ersten Besuch offline.
`index.html` bleibt weiterhin einzeln per Doppelklick nutzbar; die
PWA-Installation braucht aber die gehostete Version.

Wichtig auf iOS: Die installierte Home-Screen-App hat ihren eigenen Cache.
Deshalb nach dem Hinzufügen die App **einmal online öffnen**, kurz warten, bis
der Service Worker installiert ist, und erst danach offline testen. Der
Service Worker cached `index.html` einzeln (robust gegen fehlende Icons) und
liefert die App offline aus dem Cache; online wird zuerst das Netzwerk
versucht, damit Updates sofort ankommen.

## Regeln

- 3 Leben, falsche Antwort kostet ein Leben und setzt die Serie zurück.
- Richtige Antwort: 10 Punkte mal Multiplikator.
- Multiplikator steigt alle drei richtigen Antworten (x1, x2, x3, ...).
- Drei Modi: Flaggen erkennen, Kuchen oder 10×10-Quadratraster mit vertikalen
  Feinanteilen erkennen. Bei gleichen Farbanteilen folgt die Reihenfolge dem
  Flaggenmuster (horizontal oben→unten, vertikal links→rechts).
- Vor dem Start ist der Spielername mit „Spieler 1“ bzw. „Player 1“
  vorbelegt und wird gespeichert; ein eigener Name bleibt erhalten.
- Die Bestenliste zeigt pro Modus und Regionsauswahl den besten Score jedes
  Spielers, absteigend sortiert und ohne Datum.
- Bereits gespielte Länder verschwinden aus Liste und Suche. Nach dem letzten
  Land der Auswahl folgt der Sieg-Bildschirm mit Feuerwerk und Pokal (Gold bei
  0 Fehlern, Silber bei 1, Bronze bei 2); der Score wird gespeichert.
- Modus, Regionen, Spielername, Scores, Sprache und Theme werden im
  `localStorage` gespeichert.
- Über den Spielernamen in der oberen Leiste lässt sich das laufende Spiel
  mit Bestätigungsdialog abbrechen; die Runde wird nicht gespeichert.
- Debug-Ansicht: `index.html?debug=1` öffnen. Im Spiel werden Flagge, Kuchen
  und Quadrate gleichzeitig sowie die Farbanteile in Prozent angezeigt; der
  Highscore wird nicht gespeichert.
- Debug-Galerie: `index.html?debug=all` zeigt alle 197 Flaggen untereinander
  mit Flagge, Kuchen, Quadraten, Prozentwerten, Kontinent-Filter und
  Farbfamilien-Filter (Mehrfachauswahl; optional nur Flaggen, die alle
  ausgewählten Farbfamilien enthalten und keine weitere).

## Entwicklung

```sh
# Daten von Wikidata und Wikimedia Commons neu holen
python3 scripts/fetch_flags.py

# Farbanteile für den Farben-Modus berechnen (librsvg, Pillow, NumPy nötig)
python3 scripts/compute_colors.py

# Einzelne index.html aus src/ und data/countries.json bauen
python3 scripts/build.py

# Tests ausführen
node --test tests/*.test.cjs

# Statisches Paket bauen (index.html, Manifest, Service Worker, Icons)
make package

# Auf statischen Webserver hochladen (SSH/rsync nötig; DEST ist Pflicht)
make deploy HOST=user@server DEST=/var/www/flag-quiz/

# Optional veraltete Remote-Dateien löschen (Vorsicht)
make deploy HOST=user@server DEST=/var/www/flag-quiz/ PRUNE=1

# Lokal testen unter http://localhost:8000
make serve
```

## Struktur

- `index.html`: fertige Single-File-App
- `src/`: Template, CSS, Spiellogik, UI
- `data/countries.json`: 197 Länder mit Namen, Aliasen, Kontinent, SVG, Farbanteilen, Lizenz
- `scripts/fetch_flags.py`: Datenabruf
- `scripts/compute_colors.py`: quantisierte Farbanteile berechnen
- `scripts/curation.py`: kuratierte Namen, Aliase und Kontinente
- `scripts/build.py`: baut `index.html`
- `tests/`: Node-Tests für Logik, Datensatz und App-Ablauf
- `DESIGN.md`: Designdokument

## Flaggen und Lizenzen

Die Flaggen stammen von Wikimedia Commons. 196 von 197 Flaggen sind gemeinfrei
(Public Domain). Die Flagge des Oman steht unter der Open Government Licence –
Oman 1.0 und wird im Credits-Dialog der App attribuiert. Alle Quellen sind im
Credits-Dialog verlinkt.
