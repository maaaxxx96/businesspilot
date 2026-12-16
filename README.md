# BusinessMetrics

Lokale Webanwendung zur Unternehmensplanung für Selbstständige und KMU. Die deutschsprachige Oberfläche verbindet Unternehmensdaten, Kalkulationen, Szenarien und Berichte. Das mitgelieferte Dienstleistungsunternehmen Nordwerk Consulting ist fiktiv.

## Lokal starten

Voraussetzungen sind Node.js 20.19 oder neuer aus einer unterstützten Hauptversion (empfohlen Node.js 24) und npm.

```sh
npm ci
npm run dev
```

Die Anwendung öffnet sich unter http://localhost:3000. Über **Datensatz** wechseln Sie zwischen Demo und eigenen Unternehmensdaten. Erfassen Sie Stammdaten, Angebote, Kosten und Absatzpläne unter **Mein Unternehmen**. Mitarbeiter und Arbeitgeberparameter gehören in **Personal**, jährlicher Zielgewinn und Zielrendite in **Einstellungen**. Berichte bieten JSON-Sicherung, CSV und Druck. Ein JSON-Import wird vor dem Ersetzen des geöffneten Arbeitsbereichs bestätigt.

Browserdaten sind an die Browser-Origin gebunden. Ein Wechsel von Port, Profil oder Browser kann einen anderen Speicher öffnen. Exportieren Sie ein JSON-Backup, bevor Sie Browserdaten löschen.

## Qualitätssicherung

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Die Browserintegrationstests starten den Produktionsbuild auf Port 3100. Bei einem belegten Port kann `BUSINESSMETRICS_TEST_PORT` gesetzt werden. Das Setup benötigt einmaligen Zugriff auf das npm-Registry und, für Browserintegrationstests, auf den Chromium-Download. Der Betrieb verwendet lokale Browserdaten und benötigt keine externen Dienste.

## Dokumentation

- [Produktkonzept](docs/PRODUCT_CONCEPT.md)
- [Architektur](docs/ARCHITECTURE.md)
- [Datenmodell](docs/DATA_MODEL.md)
- [Berechnungskatalog](docs/CALCULATION_CATALOG.md)
- [Testfälle](docs/TEST_CASES.md)
- [Roadmap](docs/ROADMAP.md)
- [Änderungsprotokoll](docs/CHANGELOG.md)

## Offline-Datei

Öffnen Sie BusinessMetrics.html per Doppelklick in einem aktuellen Browser. Die Datei enthält die Oberfläche, Diagramme und Berechnungen. Beim Wechsel vom Serverbetrieb zur Datei können Sie Unternehmensdaten per JSON-Export und -Import übertragen. Browser können Dateispeicher je Dateipfad behandeln. Für Sicherungen steht der JSON-Export zur Verfügung.

Die Datei wird nach einer Quellcodeänderung mit npm run build:offline neu erzeugt. Der Vite-Build benötigt Node.js 20.19+ oder 22.12+.
