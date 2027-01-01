# Flaggen-Quiz: Design

## Ziel

Ein Flaggen-Quiz als einzelne, offline lauffähige HTML-Datei. Der Spieler
sieht eine Flagge und wählt das passende Land aus einer durchsuchbaren Liste.
Das Spiel endet, wenn drei Leben verbraucht sind oder alle Länder der
gewählten Regionen durchgespielt wurden.

## Entscheidungen

| Thema | Entscheidung |
| --- | --- |
| Plattform | Single-File HTML/JS, inline CSS und SVGs, keine Abhängigkeiten zur Laufzeit |
| Modus | Drei Modi: Flaggen, Kuchen, Quadrate; Solo, endet nach allen Ländern der Regionenauswahl oder 3 Fehlern, Streak-Multiplikator, Highscore pro Modus und Regionenauswahl |
| Antwortauswahl | Scrollbare Liste mit Suchfeld, gruppiert nach Kontinent, alphabetisch |
| Regionen | Startauswahl: beliebige Kombination der sechs Kontinente, mindestens einer |
| Spieler | Namensfeld auf der Startseite, vorbelegt mit „Spieler 1“/„Player 1“, Name wird gespeichert |
| Highscore | Bestenliste pro Modus und Regionenauswahl mit dem besten Score pro Spieler, ohne Datum; Debug speichert nicht |
| Farben-Modi | Statt der Flagge die Farbflächen als Kuchen oder 10×10-Quadratraster |
| Inhalt | 197 Länder: 193 UN-Mitglieder, Vatikan, Palästina, Taiwan, Kosovo |
| Flaggen | Eingebettete SVGs von Wikimedia Commons |
| Sprachen | Deutsch und Englisch, umschaltbar |
| Theme | Dark und Light, umschaltbar, Systemeinstellung als Standard |
| Kontinente | Europa, Asien, Afrika, Nordamerika, Südamerika, Ozeanien (ohne Antarktis) |

Transkontinentale Länder werden einmal zugeordnet: Russland zählt zu Europa,
Türkei, Zypern und Kasachstan zu Asien, Ägypten zu Afrika. Die genaue Zuordnung
steht im Datensatz.

## Spielablauf

1. **Start:** Titel, Spielername (vorbelegt), Modusauswahl (Flaggen, Kuchen,
   Quadrate), Regionsauswahl, Bestenliste, Sprachumschalter, Theme-Umschalter,
   Start-Button.
2. **Runde:** Spielername im Topbar-Titel, Flagge oder Farbdarstellung groß,
   darunter Suchfeld und Liste der Länder der gewählten Regionen. Bereits
   gespielte Länder verschwinden aus Liste und Suche.
3. **Feedback:** Richtige Antwort grün. Falsche Antwort rot markiert, das
   richtige Land wird grün gezeigt, ein Leben geht verloren. Nach jeder
   Antwort folgt ein Weiter-Button, kein automatischer Rundenwechsel.
4. **Score:** 10 Punkte mal Multiplikator. Der Multiplikator steigt alle drei
   richtigen Antworten (x1, x2, x3, ...).
5. **Ende:** Bei 0 Leben zeigt der Game-Over-Bildschirm Score, beste Streak,
   Highscore und Neustart. Nach dem letzten Land der gewählten Regionen folgt
   der Sieg-Bildschirm mit Partikel-Feuerwerk und Pokal (Gold bei 0 Fehlern,
   Silber bei 1, Bronze bei 2). Über den Spielernamen in der oberen Leiste
   lässt sich eine laufende Runde nach Bestätigung ohne Speicherung abbrechen.

## Oberfläche

- **Auswahl:** Alle Einzelauswahlen (Sprache, Theme, Modus, Kontinentfilter)
  sind gefüllte Segmente in Akzentfarbe; alle Mehrfachauswahlen (Regionen,
  Farbfamilien) sind umrandete Chips mit Häkchen.
- **Liste:** Klebende Kontinent-Überschriften, Länder alphabetisch in der
  aktiven Sprache sortiert. Pfeiltasten bewegen die Auswahl, Enter wählt das
  aktive Land.
- **Suche:** Ignoriert Groß- und Kleinschreibung sowie Akzente und Umlaute.
  Findet Anzeigenamen in der aktiven Sprache, Aliase und Namen der anderen
  Sprache, zum Beispiel findet „Germany" auch im deutschen Modus „Deutschland".
- **Flaggen:** Dünner neutraler Rahmen, damit weiße Flaggen wie Japan oder
  Polen auch im Light-Theme sichtbar bleiben.
- **Sprache/Theme:** Beide Umschalter liegen im Zahnrad-Menü oben rechts
  (Dialog „Einstellungen“).
- **Sprache:** Alle UI-Texte über ein Wörterbuch. Wahl wird gespeichert.
- **Theme:** Farben als CSS-Variablen, `data-theme` am `<html>`-Element.
  Ohne gespeicherte Wahl gilt `prefers-color-scheme`.
- **Credits:** Dialog mit Quellen und Lizenzen. Oman steht unter OGL-om 1.0
  und braucht eine Attributionsangabe, alle anderen Flaggen sind Public Domain.

## Datenmodell

```js
{
  iso: "CH",
  name: { de: "Schweiz", en: "Switzerland" },
  aliases: { de: ["CH"], en: ["Swiss Confederation", "CH"] },
  continent: "Europe",
  svg: "<svg…</svg>",
  colors: [{ hex: "#002395", share: 0.25 }],
  license: "Public domain",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:…"
}
```

Gespeichert in `localStorage`:
`{ lang, theme, mode, regions, player, scores }`. Pro Modus und
Regionsauswahl (`flag:all`, `pie:Europe,Asia`, `squares:all`, ...) wird je
Spieler nur der beste Score als `{ name, score }` abgelegt. Die Bestenliste
zeigt alle Spieler absteigend nach Score. Frühere Werte
`highscore`/`highscores` und ältere Einträge mit Datum werden beim Laden auf
den besten Score pro Spieler reduziert; alte Werte erhalten den Namen
„Spieler“/„Player“. Altes `mode: "color"` wird anhand von `colorStyle` zu
`pie` oder `squares`, alte `color:`-Scores entsprechend umgeschlüsselt.

## Farben-Modi (Kuchen und Quadrate)

- Die Farbflächen werden zur Build-Zeit aus den gerenderten SVG-Pixeln
  ermittelt (`scripts/compute_colors.py`, 1000 px Breite, transparente und
  Anti-Aliasing-Randpixel ignoriert).
- Ähnliche Farben werden zusammengefasst; Cluster unter 0,1 % der Fläche gehen
  in die nächste Hauptfarbe ein. Übrig bleiben die Hauptfarben mit Anteilen,
  die zusammen 100 % ergeben.
- Bei nahezu gleichen Anteilen (Toleranz 0,15 %) folgt die Reihenfolge dem
  Flaggenmuster: bei horizontalen Mustern von oben nach unten, bei vertikalen
  von links nach rechts.
- Kuchen und Quadrate sind eigene Spielmodi mit getrenntem Highscore. Das
  Quadratraster besteht aus 10×10 Makroquadraten (je 1 %). Jede Farbe bildet
  einen zusammenhängenden Block: volle 1-%-Quadrate, an Farbgrenzen
  Teilquadrate mit vertikalen Streifen zu je 0,1 %.
- Nach der Antwort wird die Flagge rechts neben der Farbdarstellung eingeblendet.
- Embleme und Verläufe sind enthalten, sofern ihre Farbflächen die 0,1-%-Schwelle
  erreichen; Verläufe kommen nur in Emblemen vor (Ecuador, Guatemala, Mexiko,
  Nicaragua).

## Datenquelle und Verifikation

Die Annahme, dass alle Länder brauchbare SVGs auf Wikimedia Commons haben und
die Gesamtgröße handhabbar bleibt, wurde geprüft:

- Wikidata-SPARQL liefert 197 souveräne Staaten mit Flaggenbild (P41), ohne
  aufgelöste Staaten.
- Alle 197 haben ein SVG auf Wikimedia Commons, keine fehlenden Dateien.
- Gesamtgröße 2,82 MB, Durchschnitt 15 KB, größte Datei 274 KB (El Salvador).
- Lizenzen: 196 Public Domain, eine OGL-om 1.0 (Oman, Attributionspflicht).
- Wikidata-Labels werden nicht direkt übernommen. Namen werden manuell
  kuratiert, zum Beispiel „Kingdom of Denmark" zu „Dänemark", „Naoero" zu
  „Nauru".
- SVG-Qualität geprüft: Alle 197 Flaggen wurden mit librsvg gerendert und in
  Kontaktbögen gesichtet. Keine fehlenden, leeren oder unbrauchbaren
  Darstellungen. Besonderheiten: Nepal ist nicht rechteckig, Schweiz und
  Vatikan sind quadratisch, Katar ist mit 4,17:1 sehr breit. Die App erhält
  das Seitenverhältnis über `viewBox` bzw. `width`/`height`.

## Technik

- `index.html` wird aus Quellen im Repository erzeugt: Daten, CSS, JS und
  eingebettete SVGs landen inline in einer Datei.
- `scripts/fetch_flags.py` holt Länderliste, SVG, Größe, Lizenz und Quell-URL
  und schreibt `data/countries.json`.
- `scripts/compute_colors.py` ergänzt quantisierte Farbanteile in
  `data/countries.json` (benötigt librsvg via GdkPixbuf, Pillow und NumPy).
- `scripts/build.py` erzeugt aus `data/countries.json` und den Quellen in
  `src/` die fertige `index.html`.
- `Makefile` baut das statische Paket `_site/` und lädt es per `rsync`/SSH
  auf einen Webserver (`make deploy HOST=… DEST=…`); Löschen entfernter
  Dateien nur mit `PRUNE=1`.
- Keine Laufzeitabhängigkeiten, funktioniert per Doppelklick offline.
- PWA-Ergänzung für Hosting: `manifest.webmanifest`, `sw.js` und Icons in
  `icons/`; Registrierung nur über HTTP(S), `index.html` bleibt einzeln
  nutzbar. Der Service Worker cached `index.html` einzeln (kein atomares
  `addAll`), versucht Same-Origin-Anfragen zuerst über das Netzwerk und fällt
  offline auf den Cache zurück.

## Umsetzungsschritte

1. Design-Dokument anlegen und committen.
2. Abrufskript schreiben, Daten holen, Namen kuratieren.
3. Build-Skript und Oberfläche bauen: Start, Spiel, Game Over.
4. Sprache DE/EN und Theme Dark/Light einbauen.
5. Credits-Dialog mit Quellen und Lizenzen.
6. Prüfen: alle 197 Länder vorhanden, Suche findet Aliase, Score-Logik,
   Persistenz, offline lauffähig.

## Offene Annahmen

- Die kuratierten Namen müssen einmal vollständig durchgelesen werden.
