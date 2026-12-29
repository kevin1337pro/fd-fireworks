# FD Fireworks

[Website ansehen](https://kevin1337pro.github.io/fd-fireworks/) · [Show-Designer öffnen](https://kevin1337pro.github.io/fd-fireworks/#studio)

Ein unabhängiges, interaktives Website-Konzept von PHINIX.MEDIA für FD Fireworks in Bottrop.

Die Website läuft ohne Build und ohne Paketinstallation. Die Einstiegsszene nutzt eine scrollgesteuerte Zeitleiste mit goldenen, violetten und blauen Feuerwerken. Bei aktiver Systemeinstellung für reduzierte Bewegung lässt sich die Show manuell starten.

## Lokal ausprobieren

Im Projektordner genügt ein statischer Webserver.

```sh
python3 -m http.server 8000
```

Danach [die Startseite öffnen](http://localhost:8000/). Ein [Eisblau-Ring](http://localhost:8000/?farbe=eisblau&form=ring#studio) öffnet den Show-Designer direkt. Auf einem HTTPS-Server lässt sich die Auswahl in die Zwischenablage kopieren.

## Dateien

- `index.html` und `style.css` enthalten Struktur und Gestaltung.
- `main.js` steuert Scrollen, Wiedergabe, Menü, Leistungsansicht und E-Mail-Entwürfe.
- `sky.js` zeichnet Funken, Schweife, Explosionen und Spiegelungen auf Canvas.
- `motion.js` lässt Schrift in Funken übergehen und blendet weitere Bereiche beim Scrollen ein.
- `studio.js` und `studio.css` bilden den interaktiven Show-Designer mit 16 Kombinationen.
- `sfx.js` erzeugt die Geräusche nach Aktivierung lokal über Web Audio.

## Hinweise

Die KI-generierten Bildmotive illustrieren mögliche Szenen. Sie dokumentieren keine Kundenveranstaltungen. Die Demo enthält keinen Buchungsdienst. Wer die Anfrage vorbereitet, öffnet einen Entwurf im eigenen E-Mail-Programm. Erst das Versenden dort kontaktiert FD Fireworks.

Leistungen und Geschäftskontakt stammen von der [offiziellen Website von FD Fireworks](https://www.fd-fireworks.de/). Die Schriften Barlow Condensed und Manrope liegen lokal in `assets` samt OFL-Lizenztexten.
