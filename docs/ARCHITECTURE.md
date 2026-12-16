# Architektur

Next.js stellt die Oberfläche lokal bereit. Die Client-Oberfläche übergibt validierte Dokumente an reine Domänenfunktionen. Der Rechenkern hängt von Decimal.js ab und kennt keine UI und keinen Speicher. Persistenz und Import verwenden dasselbe versionierte Zod-Schema.

Das Repository speichert pro Arbeitsbereich einen vollständigen Zustandsstand. Ein asynchroner Vertrag erlaubt später einen Postgres-/Supabase-Adapter. Für diese Migration sind UUIDs, DECIMAL-Spalten, transaktionale Schreibvorgänge, Versionsprüfung und mandantenbezogene Zugriffskontrolle vorgesehen.
