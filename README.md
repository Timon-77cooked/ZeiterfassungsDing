# Zeiterfassung Aufträge

Zeiterfassung für eine Schreinerei: Mitarbeiter melden sich mit einer Nummer an, stempeln Arbeitsschritte je Auftrag und planen Material und Zuschnitt.

## Funktionen

- Anmeldung mit den Nummern 1 bis 10, automatische Abmeldung nach 20 Sekunden ohne Eingabe
- Aktuelle Aufträge, alle Aufträge und Archiv
- Neuer Auftrag mit Dateien, Holzliste (Excel), Planzeiten je Arbeitsschritt und Material
- Auswertung je Auftrag und Mitarbeiter, Administrator-Ansicht je Tag
- Digitales Plattenlager mit Reststücken
- Zuschnitt: Teile aus der Holzliste verschnittarm auf Platten verteilen, Schnittplan als PDF

## Starten

Es gibt keinen Build-Schritt und nichts zu installieren.

**Mit GitHub Pages:** Im Repository unter *Settings → Pages* bei *Source* „Deploy from a branch“ wählen, dann den Branch `main` und den Ordner `/ (root)`. Nach kurzer Zeit zeigt GitHub dort die Adresse der App an.

**Lokal:** Im Projektordner einen kleinen Webserver starten und `http://localhost:8000` öffnen:

```
python3 -m http.server 8000
```

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Die ganze App: Oberfläche, Design und Programmcode |
| `standalone.js` | Speicher, Dateiablage und Download für den Betrieb außerhalb von Claude |
| `.nojekyll` | Sorgt dafür, dass GitHub Pages die Dateien unverändert ausliefert |

## Wichtig: Wo die Daten liegen

Außerhalb von Claude speichert die App alles **nur im jeweiligen Browser**:

- Zwei Geräte sehen nicht dieselben Aufträge.
- Wer die Browserdaten löscht, löscht auch Aufträge und Zeiten.
- Die Nummern sind keine geschützte Anmeldung. Jeder mit Zugriff auf den Browser sieht alle Bereiche.

Für mehrere Geräte braucht die App eine gemeinsame Datenbank. Die Stelle dafür ist `standalone.js`: Dort die Funktionen `set`, `update`, `delete`, `get` und `onSnapshot` an die Datenbank anbinden.

## Holzliste

Erste Zeile mit Überschriften, danach eine Zeile je Größe:

| Seiten | Böden | Lamellos | Länge | Breite |
|---|---|---|---|---|
| 8 | | 16 | 1200 | 560 |
| | 10 | | 764 | 540 |

## Anpassen

- Namen unter den Nummern: `NAMES` in `index.html`
- Minuten je Teil aus der Holzliste: `MIN` in `index.html`
- Zeit bis zur automatischen Abmeldung: `IDLE` in `index.html`

## Bibliotheken

Werden bei Bedarf aus dem Internet geladen (cdnjs, Google Fonts): SheetJS 0.18.5, pdf.js 3.11.174, jsPDF 2.5.1, Schrift Barlow.
