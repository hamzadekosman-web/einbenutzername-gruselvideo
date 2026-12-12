#!/usr/bin/env python3
"""Build the SFX approval page: every effect listed against its visual beat, each playable on click.
Usage: python3 timeline_html.py timeline.json SFX_DIR OUT.html   (audio is embedded, page is self-contained)"""
import sys, json, base64, subprocess, html
tl, sdir, out = sys.argv[1:4]; T = json.load(open(tl))
def b64(name):
    mp3 = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{sdir}/{name}.wav", "-t", "8", "-b:a", "96k", "-f", "mp3", "-"], capture_output=True).stdout
    return base64.b64encode(mp3).decode()
cache = {}
rows = []
for i, e in enumerate(sorted(T["events"], key=lambda e: e["at"])):
    if e["sfx"] not in cache: cache[e["sfx"]] = b64(e["sfx"])
    m, s = divmod(e["at"], 60)
    rows.append(f"""<tr onclick="play({i})"><td class=t>{int(m)}:{s:04.1f}</td><td>{html.escape(e.get('beat',''))}</td>
<td><b>{e['sfx'].replace('_',' ')}</b>{' <span class=bed>BED</span>' if e.get('bed') else ''}</td><td>{e.get('gain','auto')} dB</td>
<td><button>▶</button><audio id=a{i} src="data:audio/mpeg;base64,{cache[e['sfx']]}"></audio></td></tr>""")
open(out, "w").write(f"""<!DOCTYPE html><html><head><meta charset=utf-8><title>SFX timeline</title><style>
body{{background:#0b0b10;color:#e8e8ee;font:15px system-ui;margin:0;padding:24px}} h1{{font-size:22px;color:#ff3b30;letter-spacing:1px}}
table{{width:100%;border-collapse:collapse}} td{{padding:10px;border-bottom:1px solid #222}} tr{{cursor:pointer}} tr:hover{{background:#1a1015}}
.t{{font-family:monospace;color:#ff9a1f;width:70px}} button{{background:#b3141b;color:#fff;border:0;border-radius:50%;width:36px;height:36px;cursor:pointer}}
.bed{{font-size:11px;background:#333;padding:2px 6px;border-radius:4px;margin-left:6px}} p{{color:#999}}</style></head><body>
<h1>SFX TIMELINE — click any row to hear it</h1><p>Each sound is placed against its visual beat. Approve or tell me which ones to change, move or remove.</p>
<table>{''.join(rows)}</table><script>let cur=null;function play(i){{if(cur){{cur.pause();cur.currentTime=0}};cur=document.getElementById('a'+i);cur.play()}}</script></body></html>""")
print("wrote", out, len(rows), "events")
