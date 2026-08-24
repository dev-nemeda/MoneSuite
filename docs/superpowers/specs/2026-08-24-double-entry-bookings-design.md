# MoneSuite: Doppelte Buchungen

## Ziel und Umfang

MoneSuite erhält einen produktiven Buchungskern für Nemeda. Er verarbeitet
WBS-Belege als Buchungsvorschläge und erlaubt zusätzlich manuelle
Buchungssätze, etwa für Bankspesen, Eröffnungen und Korrekturen. Alle
definitiven Buchungen folgen der doppelten Buchhaltung und sind beleg- und
journalbasiert nachvollziehbar.

Der Umfang dieses Schnitts umfasst Konten, Geschäftsjahre, Buchungssätze,
Buchungszeilen, Buchungsvorschläge, Korrekturen und Audit-Ereignisse. Bank-
und Zahlungsimporte, MWST-Automation, offene Posten, Abschlüsse und Exporte
bleiben angeschlossen, werden aber nicht in diesem Schnitt vollständig
automatisiert.

## Datenmodell und Invarianten

Ein Mandant besitzt einen Kontenplan mit Kontonummer, Name, Kontotyp und
Aktivstatus. Geschäftsjahre gehören zum Mandanten und besitzen Beginn, Ende
und optionalen Abschlusszeitpunkt.

Ein Buchungssatz enthält Mandant, Geschäftsjahr, Buchungsdatum, Buchungstext,
optionale WBS- oder Belegreferenz, Status und gegebenenfalls die Referenz auf
eine korrigierte Buchung. Seine Zeilen enthalten Konto, Sollbetrag,
Habenbetrag, optionale Kostenstelle, Projekt und MWST-Code. Beträge werden als
ganzzahlige Rappen gespeichert.

Ein Satz darf nur definitiv gebucht werden, wenn er mindestens zwei Zeilen
enthält, alle Konten aktiv sind, das Buchungsdatum innerhalb eines offenen
Geschäftsjahrs liegt, keine Zeile gleichzeitig Soll und Haben enthält und die
Summen von Soll und Haben exakt gleich sind.

## Änderungen und Prüfspur

Entwürfe können bis zum definitiven Buchen frei bearbeitet oder verworfen
werden. Definitive Buchungssätze werden nicht überschrieben oder gelöscht.
Eine Korrektur erzeugt einen verknüpften Gegenbuchungssatz und danach bei
Bedarf einen neuen, korrekten Satz. Dadurch bleibt die vollständige Prüfspur
vom Beleg ins Journal und zurück bestehen.

Jede Erstellung, Änderung eines Entwurfs, Finalisierung, Stornierung und
Korrektur erzeugt ein Audit-Ereignis mit Akteur, Zeitpunkt, Objekt, Aktion und
einer redigierten Zustandsbeschreibung. Die Buchungs- und Belegreferenz bleibt
im Journal sichtbar.

## Anwendung und API

Die Seite **Belege & Buchungen** erhält zwei Arbeitsbereiche:

- **WBS-Belege:** importierte Belege mit Buchungsstatus und einem geprüften
  Buchungsvorschlag, sofern eine Kontierungsregel vorhanden ist.
- **Buchungsjournal:** eine chronologische Liste von Entwürfen, definitiven
  Sätzen und Korrekturen mit Drill-down zu den Buchungszeilen.

Eine Aktion **Neue manuelle Buchung** öffnet eine Erfassungsmaske für Datum,
Text, Belegreferenz und dynamische Soll-/Haben-Zeilen. Die Oberfläche zeigt
den laufenden Saldo und lässt das definitive Buchen nur bei 0.00 CHF zu.

Serverseitige Routen validieren Identität, Mandantenzugehörigkeit, Eingaben,
Geschäftsjahr und Ausgleich. Sie schreiben Buchung und Audit-Ereignis
atomar. WBS-Zugangsdaten und Tokens bleiben serverseitig; eine WBS-Synchroni-
sation bucht erst nach erfolgreicher Zuordnung.

## Fehlerfälle und Tests

Die Anwendung zeigt verständliche Fehler bei nicht ausgeglichenen Zeilen,
fehlenden oder inaktiven Konten, ungültigen Daten, geschlossenem Geschäftsjahr
und nicht vorhandenen Belegreferenzen. Sie erzeugt keine Teilbuchung.

Automatisierte Tests decken mindestens ab:

- Abweisung eines unausgeglichenen oder einzeiligen Satzes;
- erfolgreiche manuelle Soll-/Haben-Buchung;
- Sperre eines abgeschlossenen Geschäftsjahrs;
- unveränderliche definitive Buchung und korrekte Gegenbuchung;
- Mandantentrennung und Berechtigungsprüfung;
- atomare Persistenz von Buchung und Audit-Ereignis.
