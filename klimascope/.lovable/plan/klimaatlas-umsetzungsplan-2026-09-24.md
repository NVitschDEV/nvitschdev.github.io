# Klimaatlas – Umsetzungsplan

## Ziel
Eine deutschsprachige, moderne Alternative zu klimadiagramme.de als direkt nutzbare Weltkarten-App. Nutzer suchen einen Ort oder klicken auf die Karte; anschließend erscheinen Klimawerte für diesen Koordinatenpunkt.

## Oberfläche
- Die gewählte Richtung **„Frosted Glass Climate“** wird übernommen: helle, transparente Flächen, Blau für Niederschlag, warmes Orange für Temperatur, Space Grotesk für Überschriften und Inter für Fließtext.
- Kopfzeile mit Marke **Klimascope**, weltweiter Ortssuche und klarer Quellenangabe.
- Hauptansicht als zweigeteilte Arbeitsfläche:
  - großes Klimadiagramm mit Ortsdaten und Kennzahlen
  - interaktive 2D-Weltkarte mit vertrauter Google-Maps-artiger Bedienung
- Auf kleinen Bildschirmen stehen Karte und Diagramm übersichtlich untereinander.
- Lade-, Fehler- und Leerezustände werden direkt in der jeweiligen Fläche angezeigt.

## Karte und Ortsauswahl
- Eine echte zoombare und verschiebbare Karte auf Basis von Leaflet mit OpenStreetMap-Kartenmaterial und korrekter Quellenangabe.
- Klick auf die Karte setzt einen Marker und lädt die Klimawerte für die gewählten Koordinaten.
- Die Suchleiste nutzt die weltweite Open-Meteo-Ortssuche mit Vorschlägen; eine Auswahl zentriert die Karte und setzt den Marker.
- Zoomtasten, Marker und Auswahlverhalten funktionieren mit Maus, Touch und Tastatur.

## Klimadaten und Diagramm
- Kostenlose Open-Meteo-Daten ohne privaten API-Schlüssel.
- Referenzperiode **1991–2020**; tägliche Temperaturmittel und Niederschlagssummen werden serverseitig auf zwölf Monatswerte verdichtet.
- Das kombinierte Diagramm zeigt:
  - Temperatur als orange Kurve in °C
  - Niederschlag als blaue Säulen in mm
  - verständliche Achsen, Monatsnamen und Werte beim Darüberfahren
- Ergänzende Werte: Jahresmitteltemperatur, Jahresniederschlag, wärmster Monat, niederschlagsreichster Monat, Koordinaten und Höhe, sofern verfügbar.
- Die App bezeichnet das Ergebnis korrekt als **Klimadatenpunkt** und nicht als Messstation, weil Open-Meteo koordinatenbasierte Rasterdaten liefert.
- Die Einordnung feucht/trocken orientiert sich nachvollziehbar am Walter-Lieth-Verhältnis; unbelegte Kennzahlen wie Luftfeuchte werden nicht erfunden.

## Technische Umsetzung
- Datenabrufe und Monatsaggregation laufen über TanStack-Serverfunktionen mit validierten Koordinaten und verständlichen Fehlermeldungen.
- TanStack Query übernimmt Zwischenspeicherung, Ladezustände und verhindert unnötige Wiederholungsabrufe.
- Die Kartenbibliothek wird erst im Browser geladen, damit die Seite zuverlässig vorgerendert werden kann.
- Recharts wird für das kombinierte Diagramm verwendet; die Karte erhält stabile Abmessungen und eine mobile Mindesthöhe.
- Semantische Farb- und Schrifttokens werden im vorhandenen Designsystem hinterlegt; vorhandene UI-Bausteine werden für Bedienelemente verwendet.

## Abschlussprüfung
- Suchablauf und Kartenklick werden mit echten Orten in verschiedenen Weltregionen geprüft.
- Diagrammwerte, Markerposition, Lade- und Fehlerzustände werden kontrolliert.
- Darstellung und Bedienung werden auf Desktop und Mobilgerät geprüft.
- Die Startseite erhält eigene deutschsprachige Metadaten für Titel und Vorschau.
