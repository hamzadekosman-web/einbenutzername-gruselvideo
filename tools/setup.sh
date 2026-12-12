#!/usr/bin/env bash
# Richtet die Werkzeuge in einer frischen Cloud-Sitzung ein (idempotent).
set -e
cd "$(dirname "$0")/.."
npm install --no-audit --no-fund
pip install -q numpy scipy
T=${TTS_DIR:-$HOME/.cache/piper}; mkdir -p "$T"
if [ ! -x "$T/piper/piper" ]; then
  curl -sL https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_x86_64.tar.gz | tar xz -C "$T"
  mkdir -p "$T/voice" && curl -sL https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-de-thorsten-low.tar.gz | tar xz -C "$T/voice"
fi
[ -d build/sfx ] && [ "$(ls build/sfx | wc -l)" -gt 5 ] || python3 scripts/sfx.py build/sfx
echo "fertig. Blender (optional): python3 -m venv .bvenv && .bvenv/bin/pip install bpy"
