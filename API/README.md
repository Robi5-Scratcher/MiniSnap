# SnapMini — Einfacher Foto-Filter (API folder)

Diese kleine Web‑App zeigt die Kamera, erlaubt einfache Bild‑Filter und einen Hunde‑Overlay. Sie ist absichtlich minimal und läuft lokal im Browser.

Dateien:

- `index.html` — Hauptseite mit Kamera-Vorschau, Filterauswahl, Hunde-Checkbox und Foto-Button.
- `styles.css` — Styling der Vorschau und Controls.
- `script.js` — Kamerazugriff, Filter-Anwendung, Fotoaufnahme und Download.
- `filters/dog.svg` — SVG-Overlay für den Hunde-Filter.

Benutzung:

1. Öffne `API/index.html` im Browser.
2. Erlaube den Kamerazugriff, wenn der Browser danach fragt.
3. Wähle einen Filter aus, aktiviere "Hunde-Filter", und klicke auf "Foto".
4. Ein Download-Link erscheint, klicke zum Herunterladen des Bilds.

Hinweise:

- Die Seite verwendet `getUserMedia()` und funktioniert nur in modernen Browsern (Chrome, Edge, Firefox).
- Beim Öffnen über `file://` können manche Browser Sicherheitsbeschränkungen haben; wenn Probleme auftreten, kannst du einen einfachen lokalen Server starten, z. B. mit Python: `python -m http.server 8000` im Repository‑Root und dann `http://localhost:8000/API/` öffnen.

Erweiterungen möglich:
- Mehr Filter, Sticker-Sammlung, Zoom, Timer, Front/Back-Kamera Umschalter.
