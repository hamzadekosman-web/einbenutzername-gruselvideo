# Video-Studio (animierte Kurzvideos, Deutsch, alle Genres)

Ziel: viele **eigene**, hochwertige animierte Kurzvideos (9:16, 1080×1920, 30 fps) für TikTok und Shorts.
Alles Sichtbare und Gesprochene ist Deutsch.

## Einrichtung in einer neuen Sitzung
`bash tools/setup.sh` installiert npm-Pakete, numpy/scipy, Piper-TTS (Stimme: Thorsten) und die SFX-Bibliothek.
Chromium für Remotion: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell`

### Lokal auf dem GPU-PC des Nutzers (Windows 11, GTX 1650 4 GB, i5-9400F), eingerichtet Dez. 2026
- Vorhanden: Node, Python 3.12 (`python`, nicht `python3`), ffmpeg, Blender 5.3 unter `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`.
- `tools/setup.sh` ist für Linux. Unter Windows statt dessen: `npm install`, `python -m pip install numpy scipy`, Piper für Windows liegt in `~/.cache/piper/piper/piper.exe` mit Stimme `voice/de-thorsten-low.onnx` (passt zu `build/tts.py`), `python scripts/sfx.py build/sfx`.
- **Remotion:** kein `--browser-executable` nötig (lädt eigene Headless Shell). Bei langem Projektpfad (> 260 Zeichen) schlägt das Entpacken fehl → Projekt per `subst R: <pfad>` auf ein kurzes Laufwerk legen und dort arbeiten.
- **Three.js mit GPU:** `--gl=angle` statt `--gl=swangle`. Test3D: 30 Bilder in 11 s (angle) statt 38 s (swangle), ca. 3,4× schneller.
- **Blender mit GPU:** Cycles nutzt OptiX auf der GTX 1650 (in den Blender-Voreinstellungen gespeichert, `tools/blender_gpu.py`). Achtung: `read_factory_settings` setzt das zurück → in eigenen Skripten danach `blender_gpu.enable(scene)` aufrufen (Beispiel `tools/blender_test.py`). Testszene 540×960, 256 Samples: GPU 50 s, CPU 153 s.
- Aufruf: `blender -b --python tools/blender_test.py -- GPU` (oder `CPU`), Samples über Umgebungsvariable `SAMPLES`. Nur 4 GB VRAM: große Szenen/Texturen sparsam halten.
- **Benchmark Blockfiguren-Szene 1080×1920** (`tools/blender_bench.py`, Kantine, 2 Figuren, Tiefenunschärfe): EEVEE 16 Samples 1,2 s/Bild, EEVEE 64 Samples 3,6 s/Bild, Cycles 32 Samples + OptiX-Denoise 60 s/Bild. Optisch kaum Unterschied → **EEVEE ist der Weg für hohe Qualität** (65-s-Video ca. 40 min bis 2 h).
- **Look-Test `tools/blender_look.py`** (Kantine, Blockfigur, 3 Einstellungen, 1080×1920): Standard jetzt EEVEE 16 Samples + sparsame Schatten = 1,34 s/Bild (vorher 32 Samples 2,42 s), Bild gemessen gleich (PSNR ~50 dB). 65-s-Video ca. 45 min. Schatten sind der größte Zeitfresser, Compositor/Bewegungs-/Tiefenunschärfe kosten kaum etwas. GPU ist dabei zu 99 % ausgelastet → mehrere Blender-Prozesse parallel bringen nichts.
- **Referenzvideos (Dez. 2026 selbst angesehen):** Der Look kommt nicht von Raytracing, sondern von Game-Engine-Optik: detailreiche Kulissen voller Requisiten, Fisheye/Weitwinkel, starke Tiefenunschärfe, Bloom, Vignette, chromatische Aberration, Bewegungsunschärfe. Figuren mit abgerundeten Gliedern und C-förmigen Händen, sehr ausdrucksstarke 2D-Gesichter. 29–40 Schnitte pro Video (48–70 s).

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
- **3D bevorzugt über Remotion + Three.js** (`@remotion/three`, `src/three/Test3D.tsx`):
  - Rendern mit `--gl=swangle`, ca. 1,3 s pro Bild bei 1080×1920. Etwa 10× schneller als Blender hier, damit sind ganze 3D-Videos machbar.
  - Toon-Look über `meshToonMaterial` und `gradientMap`.
  - Regeln: Animation nur über `useCurrentFrame()`, kein `useFrame`. Kamera mit `useThree` setzen. Testszene war zu dunkel, Licht großzügiger setzen.
- **3D über Blender 5.3 (`pip install bpy`):**
  - Läuft hier, aber nur auf der CPU: Cycles ca. 13 s pro Bild bei 540×960, EEVEE per Software ca. 130 s.
  - Hier nur kurze 3D-Clips. Lange 3D-Videos brauchen den GPU-PC des Nutzers.
- **Mix:** Ziel ca. −14 bis −16 LUFS, True Peak ≤ 0 dBFS.

## Projekte
- `docs/`: Projekt 0 (Übungs-Rekonstruktion eines fremden Videos, nicht veröffentlichen). Analyse, Besetzung, Sprechertext.
- Neue eigene Videos: je Video ein Ordner `videos/NN-titel/` mit Sprechertext, `shots.txt` und Notizen.

## ECC-Skills (aus affaan-m/everything-claude-code, MIT)
Liegen in `.claude/skills/`, ohne Hooks. Vor Animationsarbeit lesen:
- `remotion-video-creation`: 29 Regeln zu Timing, Übergängen, 3D, Untertiteln und Audio.
- `motion-*`: Bewegungsmuster.
- `manim-video`, `video-editing`, `fal-ai-media`: KI-Video, braucht einen fal.ai-Schlüssel.
- `short-video-distribution`: Veröffentlichen.
Neu installieren: `bash <ecc>/install.sh --target claude-project --skills <ids>`

## Zielformat des Nutzers (Referenzanalyse, 4 Videos vom Kanal „BEGGYDONE“, Dez. 2026)
Ziel ist ein **eigener** Stil im gleichen Genre, keine Kopie.
- **Genre:** Kurz-Crime und „Twist“-Geschichten. Teils echte Fälle (Grim Sleeper, Daniel Petric/Halo 3), teils erfunden (Grab-Pinkler, Ex-Mann mit OPs).
- **Länge:** 64–68 s, also bewusst über 60 s (TikTok Creator Rewards).
- **Bild:**
  - Graustufen-Comic, handgezeichnet, ausdrucksstarke Gesichter (Angst, Grinsen, Schweiß, Tränen).
  - Farbakzente nur selten (grüner Zettel, grüne Augen, gelber Urin).
  - Farb-„Tropfen“ oben am Bildrand als Deko.
- **Schnitt:** 80–100 neue Bilder pro Video, also alle 0,6–0,8 s ein neues Panel. Pro Panel 2–4 Zeichnungen (Animation auf Zweiern bzw. Dreiern, ca. 8 fps). Dazu leichter Zoom.
- **Untertitel:** 1–2 Wörter gleichzeitig, mittig, weiße Serifenschrift mit Schatten.
- **Aufbau:**
  - Hook mit Tat oder Ergebnis im ersten Satz.
  - Rückblende.
  - Twist in den letzten 10 s.
  - Am Ende CTA im Bild: „SEND IT TO YOUR DAD/SISTER“ (Teilen-Trigger).
- **Meine Lücke:** Zeichenqualität und Mimik. SVG-Figuren reichen dafür nicht.
  Plan: KI-Bilder mit festem Figuren-Stil (fal.ai, Nano Banana) plus meine Animation (Zoom, Parallaxe, Augen und Mund als Overlay, schnelle Schnitte, Sound, Untertitel).
- **Recht:**
  - Echte Fälle nur mit geprüften Fakten.
  - Keine identifizierbaren lebenden deutschen Privatpersonen (Persönlichkeitsrecht).
  - Erfundenes nicht als „wahre Geschichte“ ausgeben.

## Comic-Story-Baukasten (`src/comic/`)
Erster Test ist `PhantomTest` (18 s, 17 Panels, Render 1080p ca. 70 s). Daten in `videos/00-test-phantom/build.py` → `src/data/phantom.json`.
- `kit.tsx`:
  - `SketchDefs` (zitternde Tuschelinie, Seed alle 3 Frames, Schraffur-Patterns)
  - `Face` (Ausdrücke neutral/serious/suspicious/fear/shock/smile, Schweiß, Blinzeln, Haare)
  - `Torso`, `GloveHand`, `Swab`, `PanelCam` (Zoom, Drift, Wackeln)
- Panels werden auf Wortanfänge geschnitten (`W(line, wordIdx)`).
- Untertitel: 1–2 Wörter, Playfair Display 900, Schlüsselwörter rot.
- Eigener Look gegenüber BEGGYDONE: roter Akzent statt Tropfen, Speedlines, Vignette und Grain.
- Schwäche bleibt: Gesichter sind cartoonig, nicht halbrealistisch. Für mehr Realismus KI-Bilder (fal.ai) als Hintergründe und Figuren.

## Ideen aus ähnlichen Projekten (Dez. 2026 gelesen)
Gelesen: fahniazz/claude-shorts-skills, howznguyen/shorts-kit, ilyass-oa/story-video-studio.
- **Hook:** höchstens 8 Wörter, nennt eine Folge oder eine verbotene Tatsache, keinen Kontext. Er muss im Bild, im gesprochenen Text und im Untertitel funktionieren, auch stumm.
- **Fakten und Legende trennen:** Belegtes klar sagen, Legenden kennzeichnen („Man erzählt…“). Nie ein Datum oder Detail erfinden.
- **Ich kann nichts hören.** Messwerte nennen (Pegel, Wörter pro Minute, Stille-Anteil), den Nutzer zuhören lassen.
- **Sprechtempo:** Zu langsames TTS (< 130 Wörter pro Minute) wirkt tot. Pausen kürzen, Tonhöhe beim Beschleunigen beibehalten.
- **ElevenLabs-Tags:** nur dokumentierte wie `[whispering]`, höchstens ca. 1 pro 25 Wörter, und jede Aufnahme auf mitgesprochene Tags prüfen.
- **Abwechslung:** Nicht immer derselbe Look oder Erzähler. Je Video Thema, Look und Stimme passend wählen und protokollieren (Serien-Log).
- **TikTok-Reichweite:** Videos, die nicht in die For-You-Page kommen, ziehen das ganze Konto runter. Je Video den Anteil der For-You-Zugriffe prüfen und grenzwertige Inhalte (Gewalt, Schimpfwörter) vermeiden.
- **Qualitätssicherung:** QA-Agenten bzw. -Schritte (Skript, Ton, Bild, Paket) vor jedem Export. Liste bekannter Fehler pflegen.

## Eigener Stil „Noir in Farbe“ (vom Nutzer gewünscht, Standard für Story-Videos)
- **Welt:** Graustufen zeichnen, per `<Grade>` (Gradient-Map mit 4 Stufen) in die Szenenpalette `PALS` einfärben.
  - Paletten: night, case, crime, press, shock, factory, paper. Pro Panel über `PAL_OF` gewählt.
  - Farbverlauf folgt der Story: kalt beim Ermitteln, rot bei Verbrechen, warm beim Schock, hell/mint beim Twist.
- **Ungefärbt drüber**, mit `<R>` (zitternde Linie) gezeichnet: Gesichter (`NFace`), roter Akzent `#ff2e3d`, Licht und Glühen.
- **NFace:** kantiger Kopf, harte Schattenhälfte mit Rasterpunkten auf der lichtabgewandten Seite (`light` ±1), farbiges Kantenlicht (`pal.rim`), Mandelaugen mit farbiger Iris (`pal.eye`), Keilnase, Glanzstreifen im Haar. Unterschiedliche Hauttöne über `skin`. Jede Instanz braucht eine eindeutige `uid`.
- **Atmosphäre:** `Rain`, `Dust` (im Lichtkegel), `Fog`, Rasterpunkte `dots`/`dotsL`, Lichtkegel als halbtransparente Polygone.
- Der Nutzer fand Welt und Schnitt gut. Farbe und eigene Gesichter waren der Wunsch, BEGGYDONE nicht ähnlich sehen.

## Analyse 3D-Blockfiguren-Stil („Roblox-Look“). DAS IST DER GEWÄHLTE STIL
Klarstellung des Nutzers: Blockfiguren ja, aber jede Figur bildet die echte Person der Geschichte nach (siehe unten). Analyse aus 3 Referenzen (48–70 s, 720×1280):
- **Geschichten:** wahr, erstaunlich und emotional, mit Beweis am Ende (echtes Foto plus Emoji-Overlay).
  - Tilly Smith, Tsunami 2004
  - Süleyman Dilbirliği und Ayla, Koreakrieg
  - Kantinenkraft und 1,5 Mio. $ Chicken Wings (Vera Liddell, Harvey/Illinois, 9 Jahre Haft)
- **Bild:**
  - 3D-Blockfiguren mit **2D-Gesichtsdecals**: Ausdruckswechsel durch Austausch des Decals (Grinsen, Schrei, Tränen, X-Augen).
  - Sehr gesättigte Farben, Bloom, Tiefenunschärfe, leichte chromatische Aberration.
  - Weitwinkel bzw. Fisheye.
- **Kamera:** Fast immer in Bewegung (Dolly, Orbit, Kranfahrt). Perspektivwechsel bei jedem Schnitt: Froschperspektive beim Laufen, Vogelperspektive, POV, über die Schulter, extreme Nahaufnahme des Gesichts. Bewegungsunschärfe bei schnellen Moves.
- **Schnitt:** 29–40 Schnitte pro Video, also alle 1,5–2,4 s. Innerhalb der Einstellung bewegt sich die Kamera.
- **Untertitel:** 2 Zeilen, weiß mit schwarzer Kontur. Das Schlüsselwort in Großbuchstaben, pro Schlüsselwort eine andere Farbe (cyan, grün, magenta, rot, orange).
- **Effekte:** Partikel (fliegende Wings, Schnee, Geld), Info-Einblendungen (Kalender „19 MONTHS“, Bildschirme mit Daten, Warnschild „TSUNAMI!“).
- **Ton:** Erzählerstimme, dazu Figuren-Ausrufe und Schreie sowie Soundeffekte.
- **Umsetzung bei mir:** Remotion + Three.js (`--gl=swangle`, ca. 1,3 s pro Bild → 60 s Video ca. 40 min).
  - Blockfiguren prozedural aus Boxen, Gesichter als Canvas-Texturen (eigene Decals, **keine Roblox-Assets oder -Logos**).
- **Recht:** Echte Fotos am Ende nur mit Rechten, sonst eigene Illustration als „Beweis-Karte“.

## Entscheidung des Nutzers (final): Blockfiguren, die echten Personen nachempfunden sind
- Stil: 3D-Blockfiguren wie in den Referenzen, aber **eigene** Modelle und Gesichter, keine Roblox-Assets oder -Logos.
- Jede reale Person der Story wird als Blockfigur nachgebaut: Haarfarbe und Frisur, Hautton, Alter (graue Haare, Bart, Brille), typische Kleidung und Uniform, Accessoires, Epoche.
- **Keine echten Fotos** im Video.
- Übernehmen aus den Referenzen: Filmkamera (Perspektivwechsel, Fahrten, Fisheye, Nahaufnahmen), 2D-Gesichtsdecals für Mimik, Dialoge und Schreie, satte Farben, Partikel, Info-Einblendungen, Beweis-Karte am Ende (gezeichnet).
- Budget: Nutzer hat **kein Geld für ElevenLabs oder fal.ai**, also nur kostenlose, kommerziell erlaubte Werkzeuge.
  - Stimme: Chatterbox Multilingual (MIT) oder Piper Thorsten (emotional), dazu optional die eigene Stimme des Nutzers.
  - Nicht verwenden: XTTS, F5, Fish (nur nicht-kommerziell) und Edge-TTS (Nutzungsbedingungen).

## Erklärvideos, Stil „Hell & Klar“ (erstes Video: `videos/01-putzfirma/`, Dez. 2026)
- Für Wissens- und Geld-Themen statt Noir: flache, kräftige Farbflächen (mint, navy, gelb, koralle, creme), schräge Streifen im Hintergrund, zitternde Tuschelinie (`SketchDefs amount=2.4`), NFace-Figuren mit farbigem Oberkörper (`Person who=cleaner|boss|client`).
- Code: `src/explainer/PutzVideo.tsx` (21 Szenen, `SCENES`, `CAPY`); Daten über `videos/01-putzfirma/build.py` → `src/data/putz.json` + `public/putz_mix.wav`. Pops/Icons erscheinen genau auf dem gesprochenen Wort (`bt(from, "L08", wortIndex)`).
- Ton aus `build.py`: Musikbett (Pluck-Loop 104 BPM), Pops, Ding, Buzz, Stempel selbst per numpy erzeugt, Musik unter der Stimme geduckt. Ergebnis ca. −15 LUFS.
- Untertitel zeigen Zahlen als Ziffern (`SHOW`-Tabelle: „fünfzehnhundert“ → 1.500), „€“ immer an die Zahl davor hängen.
- Piper Thorsten ist schnell (ca. 220–240 Wörter/min selbst bei `length_scale 1.17`). Mit Pausen von 0,3–0,6 s zwischen Sätzen wirkt es trotzdem gut.
- Fehler beim ersten Durchlauf: `Big` hat Standard-x 540, in verschobenen Gruppen `x={0}` setzen. Untertitel kollidierten mit Überschriften und Beschriftungen → im Kontaktbogen jede Szene prüfen.
- Render: 56 s in ca. 5 min (`--concurrency=4`, mehr Kerne gibt es hier nicht).
- Zahlen in Erklärvideos als „grobe Richtwerte“ kennzeichnen.
