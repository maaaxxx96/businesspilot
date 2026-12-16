# Datenmodell

Dokumentschema 1 führt UUIDs für Unternehmen, Parameter, Angebote, Mitarbeiter, Kosten, Planzeilen, Szenarien und Ergebnisnachweise. Das Dokument enthält ein Planjahr und einen Fiktivstatus.

- Angebote unterscheidet das Feld `type` in Produkt und Dienstleistung. Preise und Stückkosten sind netto.
- Umsatzzeilen verweisen auf ein Angebot. Mehrere Umsatzzeilen je Angebot und Monat werden summiert.
- Kostenplanzeilen verweisen auf eine allgemeine Kostenposition und ersetzen deren Monatsstandard. Je Position und Monat gilt höchstens ein individueller Planwert.
- Mitarbeiter führen monatliches Brutto, jährliche Sonderzahlungen und sonstige Kosten, Zuschlagquote sowie Jahresarbeitszeitparameter.
- Szenarien speichern acht prozentuale Änderungen zum Plan. Eigene Daten und Demo verwenden getrennte Browser-Schlüssel.
- Zielgewinn und Zielrendite dürfen fehlen. Dezimalwerte im Dokument sind Zeichenketten mit höchstens acht Nachkommastellen; eine optionale Eingabe ist bei Fehlen `null`.
- Nachweise speichern Familienname des Rechners, Eingabewerte, archivierbare Ausgaben und Modellversion. Ausgaben sind berechnete Punktwerte mit zwei Nachkommastellen beziehungsweise Quoten mit acht Stellen.

Beim Löschen eines Angebots bzw. einer Kostenposition werden abhängige Planzeilen mit gelöscht. Imports prüfen Versionsnummer, Dezimalbereiche, eindeutige IDs und Referenzen. Das Format plant Kosten je Kalenderperiode; Abzüge durch Urlaub und Feiertage enthalten die tatsächlich einschlägigen Arbeitstage als Eingabe.
