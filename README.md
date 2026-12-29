# FD Fireworks

[Website ansehen](https://kevin1337pro.github.io/fd-fireworks/) · [Show-Designer öffnen](https://kevin1337pro.github.io/fd-fireworks/#studio)

Ein unabhängiges, interaktives Website-Konzept von PHINIX.MEDIA für FD Fireworks in Bottrop.

Die Website läuft ohne Build und ohne Paketinstallation. Die Einstiegsszene nutzt eine scrollgesteuerte Zeitleiste mit goldenen, violetten und blauen Feuerwerken. Bei aktiver Systemeinstellung für reduzierte Bewegung lässt sich die Show manuell starten.

## Lokal ausprobieren

Im Projektordner genügt ein statischer Webserver.

```sh
python3 -m http.server 8000
```

Danach [die Startseite öffnen](http://localhost:8000/). Die Vorlage [Polarlicht](http://localhost:8000/?show=5s1-2r2-3w3#studio) öffnet direkt den Show-Designer. Auch ältere Links wie [Ring in Eisblau](http://localhost:8000/?farbe=eisblau&form=ring#studio) funktionieren weiterhin.

## Show gestalten

Eine Show dauert 15 Sekunden. Wähle eine Vorlage oder mische die Effekte per Zufall. Klicke unter dem Himmel auf Auftakt, Hauptteil oder Finale, um Farbe, Effekt und Intensität für die jeweiligen fünf Sekunden zu ändern. Mit dem Pfeil neben der Überschrift machst du Änderungen rückgängig.

Mit der Zeitleiste kannst du einen Moment festhalten und über die Kamera als JPEG speichern. Per Klick in den Himmel zündest du zusätzliche Effekte, die nur in diesem Moment zu sehen sind. Der geteilte Link enthält die drei gestalteten Abschnitte. Wenn du die Show in die Anfrage übernimmst, fügt die Seite die Zusammenfassung und den Link zu deinen Notizen hinzu.

## Dateien

- `index.html` und `style.css` enthalten Struktur und Gestaltung.
- `main.js` steuert Scrollen, Wiedergabe, Menü, Leistungsansicht und E-Mail-Entwürfe.
- `sky.js` zeichnet Funken, Schweife, Explosionen und Spiegelungen auf Canvas.
- `motion.js` lässt Schrift in Funken übergehen und blendet weitere Bereiche beim Scrollen ein.
- `studio.js` und `studio.css` bilden den Show-Designer mit sechs Farben, sechs Effekten und drei Intensitäten pro Abschnitt.
- `sfx.js` erzeugt die Geräusche nach Aktivierung lokal über Web Audio.

## Hinweise

Die KI-generierten Bildmotive illustrieren mögliche Szenen. Sie dokumentieren keine Kundenveranstaltungen. Die Demo enthält keinen Buchungsdienst. Wer die Anfrage vorbereitet, öffnet einen Entwurf im eigenen E-Mail-Programm. Erst das Versenden dort kontaktiert FD Fireworks.

Leistungen und Geschäftskontakt stammen von der [offiziellen Website von FD Fireworks](https://www.fd-fireworks.de/). Die Schriften Barlow Condensed und Manrope liegen lokal in `assets` samt OFL-Lizenztexten.
