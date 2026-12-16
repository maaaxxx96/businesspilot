# Berechnungskatalog · Modell 1.0.0

| Modul | Formel und Modellannahme |
| --- | --- |
| Stundensatz | Verfügbar = (Arbeitstage − Urlaub − Feiertage − Krankheit) × Tagesstunden. Produktiv = verfügbar × (1 − unproduktiver Anteil). Abrechenbar = produktiv × Auslastung. Personal- bzw. Gemeinkosten je Stunde verwenden abrechenbare Stunden. Zielstundensatz = Zielumsatz ÷ abrechenbare Stunden. |
| Preis | Selbstkosten = variable Stückkosten + Gemeinkostenanteil. Mindestpreis = Selbstkosten. Zielpreis = Selbstkosten ÷ (1 − Zielmarge). Aufschlag = Gewinn ÷ Selbstkosten. Marge = Gewinn ÷ Preis. |
| Deckungsbeitrag | Stück-DB = Preis − variable Stückkosten. Quote = DB ÷ Umsatz. Gesamt-DB = Stück-DB × Menge. Angebots-Ergebnisbeitrag = (Preis − Selbstkosten) × Menge. |
| Break-even | Menge = fixe Kosten inkl. Personal ÷ positiver Stück-DB. Umsatz = Menge × Preis. Abstand = aktueller Umsatz − Break-even-Umsatz. Sicherheit = Abstand ÷ aktueller Umsatz. Bei unteilbaren Einheiten ist die Menge für operative Anwendung aufzurunden. |
| Mindestumsatz | Fixkosten inkl. Personal ÷ positive DB-Quote. Zielgewinn: (fixe Kosten inkl. Personal + Zielgewinn) ÷ DB-Quote. Zielrendite: fixe Kosten inkl. Personal ÷ (DB-Quote − Zielrendite). Durchschnittlicher Monatswert = Jahresziel ÷ 12. |
| Personal | Jahresbrutto = Monatsbrutto × 12. Nebenkosten = (Jahresbrutto + Sonderzahlungen) × Quote. Arbeitgeberkosten = Jahresbrutto + Sonderzahlungen + Nebenkosten + sonstige Kosten. Stundenteiler sind verfügbare bzw. produktive Jahresstunden. |
| Neueinstellung | Umsatz = produktive Stunden × Auslastung × Satz. Erforderliche Stunden = zusätzliche Kosten ÷ Satz. Mindestverrechnungssatz = Kosten ÷ erwartete abrechenbare Stunden. Break-even-Auslastung = erforderliche ÷ produktive Stunden. Ergebnisbeitrag = Zusatzumsatz − Zusatzkosten. |
| Preiserhöhung | Neuwerte = Ausgangswert × (1 + Änderung ÷ 100). Bei stabilen Fixkosten entspricht Ergebnis-Δ dem DB-Δ. Toleranz = 1 − (alter Gesamt-DB ÷ neuer positiver Stück-DB) ÷ alte Menge. Negative Toleranz bedeutet erforderliches Absatzwachstum. |
| Kostenstruktur | Variable Kosten = Stückkosten × Menge plus externe variable Kostenpositionen. Anteil = Kostenart ÷ Gesamtkosten. Der Szenariovergleich zeigt geänderte Kostenarten direkt als Abweichungen. |
| Rentabilität | Ergebnis = Umsatz − variable Kosten − Fixkosten − gesonderte Personalkosten. Umsatzrendite = Ergebnis ÷ Umsatz. Monatliche Arbeitgeberkosten = Jahreskosten ÷ 12. |
| Simulation | Preis, Menge und Kostensätze werden je nach Treiber multiplikativ skaliert. Arbeitgeberkosten skalieren mit Mitarbeiterzahl und Personalkosten je Stelle. Produktive Stunden skalieren mit Stellenzahl und Produktivitätsfaktor, abrechenbare Stunden zusätzlich mit der je Profil begrenzten Auslastung. |
| Vergleich | Δ absolut = Variante − Plan. Δ relativ = Δ absolut ÷ Betrag des Planwerts. Prozent-Kennzahlen zeigen die absolute Änderung in Prozentpunkten. |

Decimal.js rechnet mit 48 signifikanten Stellen und ROUND_HALF_UP. Rechenketten verwenden ungerundete Zwischenwerte. Anzeigen werden gerundet, CSV enthält modellinterne Dezimalwerte. Ungültige Eingaben werden verworfen. Ein Operand mit Wert null bleibt bei Folgeberechnungen null. Bei nicht positivem Nenner ist die Kennzahl undefiniert. Ein gültiger Nullwert wird als 0 angezeigt. Eine leere Umsatzplanung wird explizit angezeigt; ihre additive Umsatzsumme ist 0.
