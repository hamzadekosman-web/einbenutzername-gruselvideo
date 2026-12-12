# Gruselvideo-Studio (Kurzvideos, Deutsch)

Ziel: viele **eigene**, hochwertige animierte Kurzvideos (9:16, 1080×1920, 30 fps) für TikTok und Shorts.
Alles Sichtbare und Gesprochene ist Deutsch.

## Einrichtung in einer neuen Sitzung
`bash tools/setup.sh` installiert npm-Pakete, numpy/scipy, Piper-TTS (Stimme: Thorsten) und die SFX-Bibliothek.
Chromium für Remotion: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell`

## Pipeline (2D, Remotion + SVG)
1. `build/lines.txt`: Sprechertext, eine Zeile je Satz: `ID|Untertitel mit wort^r / wort^b (rot/blau hervorgehoben)|Aussprache (optional)|Stimme (narr/kid/monster/silbon)`.
2. Stimme:
   - Piper: `python3 build/tts.py`
   - ElevenLabs-Datei: `build/el_align.py`, dann `python3 build/el_cut.py TEMPO`
   Beide schreiben `build/vo/*.wav` und `build/lines.json`.
3. `build/shots.txt`: `szenenkey|start|ende|zeilenIDs`. Dann `python3 build/timeline.py` → `src/data/shots.json`, `words.json`, `build/vo_events.json`.
4. `python3 build/audio.py && python3 scripts/mix.py build/timeline.json build/sfx public/mix_raw.wav`
   Danach Limiter: `ffmpeg -i public/mix_raw.wav -af "volume=-2.5dB,alimiter=limit=0.8:attack=1:level=false" public/mix.wav`
5. Render: `npx remotion render src/index.ts HorrorShort out/video.mp4 --browser-executable=$BX --concurrency=4 --crf=18`
   - Vorschau: `--scale=0.35`, ca. 3 min.
   - Volle Auflösung: ca. 45–50 min für 3 min Video.

Code:
- Figuren: `src/remake/chars.tsx`
- Kulissen und Overlays: `src/remake/world.tsx`
- Szenen: `src/remake/scenes.tsx` (`SCENES`-Record)
- Untertitel: `src/fx/Captions.tsx` (y-Position pro Szene über `CAPY`)

## Gelernt (immer beachten)
- **ElevenLabs:**
  - Spricht Nummern und `[TAGS]` im Skript mit. Skripte für den Nutzer **ohne Nummern und Tags** liefern, die Zeilen nur durch Leerzeilen trennen, und je Rolle eine eigene Datei.
  - Sprechtempo ca. 1,4× langsamer als Piper. Bei der Planung der Szenenlängen einrechnen.
  - Bei Bedarf `atempo` bis 1.18 nutzen, mehr klingt gehetzt.
  - Am besten per API (`api.elevenlabs.io`, mit Zeitstempeln je Wort) statt Datei-Upload.
- **Remotion:** `interpolate` braucht streng steigende inputRange. Bei Rückwärtsbewegung die Ausgabe tauschen, nicht den Input.
- **Untertitel** dürfen Gesichter und Karten nicht verdecken. Bei Nahaufnahmen y anpassen (`CAPY`).
- **QA vor dem finalen Render:** ein Bild pro Szene als Kontaktbogen (`ffmpeg … hstack`) prüfen. Gesichter unter Mützen und Überlappungen sind typische Fehler.
- **3D (Blender 5.3 via `pip install bpy`):**
  - Läuft hier, aber nur auf der CPU: Cycles ca. 13 s pro Bild bei 540×960, EEVEE per Software ca. 130 s.
  - Hier nur kurze 3D-Clips. Lange 3D-Videos brauchen den GPU-PC des Nutzers.
- **Mix:** Ziel ca. −14 bis −16 LUFS, True Peak ≤ 0 dBFS.

## Projekte
- `docs/`: Projekt 0 (Übungs-Rekonstruktion eines fremden Videos, nicht veröffentlichen). Analyse, Besetzung, Sprechertext.
- Neue eigene Videos: je Video ein Ordner `videos/NN-titel/` mit Sprechertext, `shots.txt` und Notizen.
