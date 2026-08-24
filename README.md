# MoneSuite

MoneSuite ist eine private Buchhaltungs-App, die Rechnungen, Gutschriften und
Zahlungen aus der Worldsoft Business Suite (WBS) serverseitig übernimmt. Es
werden keine Beispieldaten erzeugt und keine WBS-Belege manuell doppelt erfasst.

## Sichere WBS-Einrichtung

Hinterlege diese Werte ausschliesslich als geschützte Laufzeitvariablen der
veröffentlichten ChatGPT Site, niemals im Repository oder in `.env.example`:

| Variable | Quelle |
| --- | --- |
| `WBS_COMPANY_ID` | WBS-API-App |
| `WBS_APP_KEY` | WBS-API-App |
| `WBS_APP_SECRET` | WBS-API-App |
| `WBS_USERNAME` | WBS-Admin-Benutzer |
| `WBS_PASSWORD` | WBS-Admin-Passwort |
| `MONESUITE_ADMIN_USER_ID` | ChatGPT-Site-Admin-ID |

`GET /api/health` zeigt ohne Offenlegung vertraulicher Werte an, ob die fünf
WBS-Variablen vorhanden sind.

## Buchhaltungsregeln

- Jeder importierte Satz muss exakt ausgeglichen sein (Soll = Haben).
- Der WBS-Import verwendet externe ID und Inhalt-Hash, um Doppelimporte zu
  verhindern.
- Stornos werden als Gegenbuchungen modelliert; gebuchte Daten werden nicht
  überschrieben.
- WBS-schreibende Aktionen sind zunächst ausstehend und benötigen die explizite
  Bestätigung des Administrators. Jeder Statuswechsel erzeugt ein Audit-Ereignis.

## Entwicklung

```powershell
pnpm test
pnpm run build
```
