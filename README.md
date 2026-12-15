# Vitalis Heftplanung

Planungstool für das Vitalis Gesundheitsmagazin. Es läuft auf vitalis-magazin.com/heftplanung, die Daten liegen in Supabase.

## So funktioniert die Aktualisierung

- `app.html` ist die fertige App. Der Code-Block in Squarespace (`squarespace-codeblock.html`) lädt sie bei jedem Aufruf frisch von GitHub.
- Eine Änderung, die hier auf `main` gespeichert wird, ist nach dem Neuladen der Seite live (spätestens nach wenigen Minuten Cache).
- Der Code-Block selbst muss nur einmal in Squarespace eingefügt werden.

## Aufbau

| Datei | Inhalt |
|---|---|
| `src/index.html` | App (Oberfläche & Logik) |
| `src/shim.js`, `src/login.html` | Anbindung an Supabase, Login, Einladungen, Team-Verwaltung |
| `build.py` | baut `app.html` und `squarespace-codeblock.html`: `python3 build.py` |
| `supabase/1_einrichtung.sql` | Datenbank-Schema (Tabellen, Rechte, Funktionen) – ohne Kundendaten |

Kundendaten liegen nur in Supabase, nicht in diesem Repository.
