# Testfälle

Vitest verwendet handgerechnete Referenzen in `domain/engine.test.ts`.

- 250 Arbeitstage abzüglich 50 Abwesenheitstage ergeben bei acht Stunden 1.600 verfügbare, 1.200 produktive und 960 abrechenbare Stunden.
- 36.000 € Brutto plus 1.000 € Bonus ergeben bei 20 % 7.400 € Nebenkosten und mit 600 € Zusatzkosten 45.000 € Arbeitgeberkosten.
- 100 € Preis und 80 € Selbstkosten ergeben 25 % Aufschlag gegenüber 20 % Umsatzmarge sowie einen Zielpreis von 106,67 € bei 25 % Zielmarge.
- 8.000 € fixe Kosten bei 80 € Stückdeckungsbeitrag bedeuten 100 Einheiten Break-even und 5.000 € negativen Abstand bei 50 Einheiten.
- 70.000 € Zusatzkosten und 100 €/h Verrechnungssatz erfordern 700 Stunden. 600 Stunden ergeben −10.000 € Ergebnisbeitrag.
- 20 % höherer Preis und 25 % weniger Absatz ergeben im Preisfall 500 € Mehrdeckungsbeitrag.
- Jahresrentabilität kontrolliert Monatsaggregation, Planwert-Ersatz, Personalkosten und Szenario-Abweichung.
- Unzulässige Abwesenheit, leere Eingabe, Nullnenner und kaufmännische Rundung negativer Werte sind abgedeckt.

Playwright prüft Produktivstart, fiktive Demo, persistierte Szenarien, CSV-Download, getrennte eigene Daten, Stammdatenspeicherung und einen mobilen Kalkulationsablauf.

## Verifizierter Stand

Produktionsbuild, Typecheck und ESLint erfolgreich. Vitest besteht 11 Tests in zwei Dateien. Playwright besteht drei Chromium-Abläufe einschließlich Angebots-CRUD, abgewiesenem ungültigem JSON und bestätigtem gültigem Import. In der Windows-Sandbox hing das automatisierte Beenden des Playwright-Webservers. Der bestätigte Abschluss erfolgte mit einem separat gestarteten Produktionsserver und BUSINESSMETRICS_EXTERNAL_TEST_SERVER=1.
