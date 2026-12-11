# Plan: Datenkorrektheit der Klimawerte sicherstellen

## Ziel
Die angezeigten Klimawerte (Temperatur, Niederschlag, Klimazone) sollen nachprüfbar korrekt sein und zu bekannten Referenzwerten passen.

## Ist-Zustand (geprüft)
- `src/lib/climate.functions.ts` lädt Tageswerte 1991–2020 von der Open-Meteo Climate API (CMIP6-Modell, kein festes Modell gewählt) und aggregiert sie zu Monatsmitteln. Die Aggregation selbst (Monatsmittel aus Tagesmitteln, Jahresniederschlag aus Summe/Jahre) ist rechnerisch korrekt.
- Schwachstelle 1: Die Climate API liefert ohne `models`-Parameter ein Standardmodell mit grobem Gitter (~10–50 km); an Küsten und im Gebirge weichen Werte spürbar von Messwerten ab (im Test zeigte ein Meerespunkt vor Grönland 10,6 °C Jahresmittel).
- Schwachstelle 2: Der Ausweichabruf auf die Archive API (ERA5) sendet dieselben Parameter, nutzt aber ein anderes Modell – Werte können je nach Fehlerpfad aus unterschiedlichen Quellen stammen.
- Schwachstelle 3: Die Köppen-Klassifikation in `src/routes/index.tsx` nutzt 0 °C als Grenze für den kältesten Monat (C/D-Trennung); der Köppen-Standard nutzt −3 °C. Grenzfälle werden dadurch falsch als D statt C eingestuft.

## Maßnahmen
1. **Einheitliche, höherwertige Datenquelle:** ERA5-Land (Archive API, ~10 km Auflösung, Referenz für Klimatologien) als primäre Quelle für 1991–2020 verwenden; Climate API nur noch als Ausweichquelle. So stammen alle Werte aus derselben, gut dokumentierten Reanalyse.
2. **Köppen-Grenze korrigieren:** C/D-Trennung von 0 °C auf −3 °C (kältester Monat) umstellen, entsprechend der Köppen-Geiger-Konvention.
3. **Validierung gegen Referenzwerte:** Für 5 bekannte Städte (Berlin, München, Athen, Kairo, Singapur) die berechneten Jahresmittel, Niederschläge und Köppen-Codes mit Literaturwerten abgleichen (z. B. Berlin ~9,9 °C / ~570 mm / Cfb; Kairo BWh; Singapur Af). Abweichungen dokumentieren; Toleranz ±1,5 °C / ±20 % Niederschlag (Modell- vs. Stationswerte).
4. **Hinweis im Panel präzisieren:** Quellenangabe auf „ERA5-Land (ECMWF) via Open-Meteo, 1991–2020" aktualisieren, damit klar ist, woher die Zahlen stammen.

## Technische Details
- Änderungen in `src/lib/climate.functions.ts` (Quelle, Parameter `models` bzw. Archive-Endpoint primär) und `src/routes/index.tsx` (Köppen-Schwelle −3 °C, Quellenangabe).
- Cache-Schlüssel um die Quelle erweitern, damit alte Cache-Einträge nicht vermischt werden.
- Validierung per Playwright-Lauf: Städte suchen, Werte aus dem Panel auslesen, mit Referenztabelle vergleichen.

## Ergebnis
Nachvollziehbare, konsistente Klimawerte aus einer einzigen Referenz-Datenquelle, korrekte Köppen-Einstufung und ein automatisierter Abgleich gegen bekannte Referenzwerte.
