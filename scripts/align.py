#!/usr/bin/env python3
"""Voice-over -> word timings for captions and shot timing.
Usage: python3 align.py VO_AUDIO SCRIPT.txt OUT_words.json
1) If faster-whisper (or openai-whisper) works, use real word timestamps, snapped to the script's spelling.
2) Otherwise fall back to ffmpeg silence detection: split speech into phrases and spread the script's
   words across them by syllable weight (accurate to ~0.1–0.2 s, good enough for 2–3 word captions).
Hot (highlighted) words: wrap them in *asterisks* in SCRIPT.txt, otherwise one key word per chunk is auto-picked."""
import sys, json, re, subprocess
vo, script, out = sys.argv[1:4]
raw = open(script, encoding="utf-8").read()
toks = raw.split()
words = [{"w": w.replace("*", ""), "hot": w.startswith("*")} for w in toks]
def dur(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip())
def syl(w): return max(1, len(re.findall(r"[aeiouy]+", w.lower()))) + (0.6 if re.search(r"[.,!?…]$", w) else 0)
timed = None
try:
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(vo, word_timestamps=True, language="en")
    ww = [x for s in segs for x in s.words]
    if abs(len(ww) - len(words)) <= max(3, len(words) * 0.1):
        # map by position (script spelling wins)
        timed = [(ww[min(i, len(ww) - 1)].start, ww[min(i, len(ww) - 1)].end) for i in range(len(words))]
        print("aligned with faster-whisper")
except Exception as e:
    print("whisper unavailable -> silence-based alignment:", type(e).__name__)
if timed is None:
    D = dur(vo)
    log = subprocess.run(["ffmpeg", "-i", vo, "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
    ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]; se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    speech, cur = [], 0.0
    for a, b in zip(ss, se + [D] * (len(ss) - len(se))):
        if a - cur > 0.08: speech.append([cur, a])
        cur = b
    if D - cur > 0.08: speech.append([cur, D])
    # phrases in the script = split at sentence/comma punctuation; assign phrases to speech regions greedily by weight
    w8 = [syl(w["w"]) for w in words]; tot = sum(w8); spT = sum(b - a for a, b in speech)
    timed, acc, ri = [], 0.0, 0
    # walk a virtual clock over concatenated speech time
    def at(v):  # v in [0, spT] -> real time
        for a, b in speech:
            if v <= b - a: return a + v
            v -= b - a
        return speech[-1][1]
    for i, w in enumerate(words):
        s0 = acc / tot * spT; acc += w8[i]; s1 = acc / tot * spT
        timed.append((at(s0 + 0.01), at(s1 - 0.01)))
res = []
for (s, e), w in zip(timed, words): res.append({"w": w["w"], "s": round(s, 3), "e": round(e, 3), **({"hot": True} if w["hot"] else {})})
if not any(w.get("hot") for w in res):  # auto-pick: longest meaningful word in each 3-word chunk
    stop = set("the a an and but then that this with from into they them there their were was have just your you she her his him it its our out".split())
    for i in range(0, len(res), 3):
        ch = [w for w in res[i:i + 3] if re.sub(r"\W", "", w["w"]).lower() not in stop]
        if ch: max(ch, key=lambda w: len(w["w"]))["hot"] = True
json.dump(res, open(out, "w"), indent=0); print(f"{len(res)} words -> {out}  (VO {res[-1]['e']:.1f}s)")
