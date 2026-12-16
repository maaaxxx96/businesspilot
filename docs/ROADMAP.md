# Roadmap

## Lokale Produktbasis

Zentrales Schema, Browser-Repository, deterministische Rechenlogik, 12 Fachmodule, Beispieldaten, Berichte und Testbefehle liegen im Repository.

## Offene fachliche Entscheidungen

- Soll die nächste Planung Kapazität und Dienstleistungsabsatz verbindlich koppeln? Im MVP bleiben beide Achsen explizite Eingaben.
- Sollen saisonale Sonderzahlungen oder zeitabhängige Arbeitsverhältnisse monatlich abgebildet werden? Derzeit werden jährliche Personalkosten gleichmäßig verteilt.
- Sollen individuelle Geschäftsjahre und Sortimentsmix-Veränderungen Bestandteil der Zielumsatzrechnung werden? Aktuell gilt Kalenderjahr mit konstantem Umsatzmix.
- Welche Zuordnungslogik soll später übergreifende variable Kosten auf einzelne Angebote verteilen?

## Technische Erweiterungen

Serverseitiges Repository mit Migration, serverseitiger Validierung, atomaren Writes und Versionskonflikten; erst danach Authentifizierung und verteilte Zusammenarbeit. Der lokale MVP speichert ein Dokument pro Arbeitsbereich und verwendet bei parallelen Bearbeitungen in mehreren Tabs den jeweils letzten Schreibstand.
