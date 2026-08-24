# MoneSuite Mehrmandanten-Architektur

## Ziel

MoneSuite wird von einer Einzelmandanten-Testinstallation zu einer verkaufbaren, mandantenfähigen Buchhaltungsplattform erweitert. Nemeda wird als erster regulärer Mandant geführt.

## Rollen und Zugriffe

- **Developer** verwaltet Mandanten, Pakete und technische Zustände global.
- **Mandanten-Admins** richten ihren Mandanten ein und verwalten freigeschaltete Benutzer und Rollen.
- **Benutzer** gehören zu einem oder mehreren Mandanten und erhalten nur zugewiesene Rechte.
- Developer-Einsicht in Mandantendaten braucht eine vom Mandanten-Admin gestartete Support-Sitzung. Diese endet durch Developer, Mandant oder ein konfiguriertes Ablaufdatum; jede Einsicht und Änderung wird auditiert.

## Anmeldung und Mandantenaufnahme

- Während der Testphase bleibt der ChatGPT-Zugang aktiv.
- Für die definitive Domain wird Google-Login als Standard vorgesehen; die Zugriffslogik bleibt identity-provider-neutral.
- Interessenten melden sich beim Developer. Der Developer erstellt Mandant und erstes Admin-Konto manuell.
- Der erste Mandanten-Login startet zwingend das Setup.

## WBS und Buchhaltungsdaten

- WBS bleibt die Quelle für Rechnungen, Gutschriften, Zahlungen und Belegdateien.
- MoneSuite speichert niemals dauerhafte WBS-Dokumentkopien oder PDFs.
- Die Synchronisation verarbeitet WBS-Daten temporär und speichert nur Buchungssätze, externe WBS-Referenzen, Prüfsummen zur Dublettenvermeidung und Audit-Ereignisse.
- Jeder Mandant konfiguriert die WBS-Verbindung im Setup. Zugangsdaten werden verschlüsselt und nie an den Browser ausgegeben.
- Kontenplan, Artikelkategorie-zu-Konto-Regeln und MWST können im Setup gesetzt und später durch berechtigte Admins geändert werden.
- Ohne passende Kategorie-Regel wird keine automatische Buchung erzeugt.

## Pakete und Betrieb

- Developer erstellt und ändert MoneSuite-Pakete mit Funktionsfreigaben.
- Developer weist Pakete Mandanten zunächst manuell zu.
- Eine spätere WBS-/Nemeda-Shop-Integration kann Pakete automatisiert verlängern; sie ist nicht Teil der aktuellen Implementierung.
- Der Developer-Bereich zeigt Mandantenstatus, Setup-Stand, Paket, Benutzer und Support-Sitzungen.sowie alle weiteren nützlicen einstelelungen. und kann jederzeit erweiter werden

## Sicherheitsanforderungen

- Strikte Mandantentrennung bei jeder Datenbankabfrage und jeder API-Route.
- Admin- und Developer-Änderungen sind revisionssicher auditiert.
- WBS-Schreibzugriffe bleiben bestätigungspflichtig und werden nicht automatisch ausgeführt.
- MWST ist pro Mandant standardmässig deaktiviert.
