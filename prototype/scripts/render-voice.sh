#!/bin/bash
# Renders every line Lumen speaks (src/lines.json) to public/voice/<id>.m4a.
# Kokoro-82M (af_heart) in tools/.venv-tts first; the macOS voice only if that environment is missing.
# Usage: scripts/render-voice.sh [kokoro voice] [speed]    or    scripts/render-voice.sh --say ["macOS voice"]
set -euo pipefail
cd "$(dirname "$0")/.."
tools="$(cd ../tools && pwd)"
py="$tools/.venv-tts/bin/python"

if [[ "${1:-}" != "--say" && -x "$py" ]]; then
  export HF_HOME="$tools/.hf-cache"
  exec "$py" -I scripts/render-voice.py "$@"
fi
[[ "${1:-}" == "--say" ]] && shift

want="${1:-Zoe (Premium)}"
installed() { say -v '?' | sed -E 's/[[:space:]]+[a-z]{2,3}_[A-Za-z0-9]+[[:space:]]+#.*$//' | grep -Fxq "$1"; }
voice="$want"
if ! installed "$voice"; then
  echo "Voice \"$want\" is not installed, using Samantha." >&2
  voice="Samantha"
fi

out="public/voice"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out"
rm -f "$out"/*.m4a

node -e '
const lines = require(process.argv[1]);
for (const [id, text] of Object.entries(lines)) process.stdout.write(id + "\t" + text + "\n");
' "$PWD/src/lines.json" | while IFS=$'\t' read -r id text; do
  say -v "$voice" -r 182 -o "$tmp/$id.aiff" -- "$text"
  afconvert -f m4af -d aac "$tmp/$id.aiff" "$out/$id.m4a"
  echo "  $id"
done
echo "macOS $voice" > "$out/VOICE.txt"
echo "Rendered with $voice into $out"
