#!/usr/bin/env bash
# Usa o MP3 do próprio usuário como narração de videos/<slug> (sem gastar créditos do ElevenLabs):
# alinha o texto das cenas do video.json com o áudio, corta um MP3 por cena e grava audio/narracao.json.
# Uso: bash scripts/audio-proprio/usar-audio.sh <slug> <audio.mp3> [palavras.json]
set -e
SLUG=$1; AUDIO=$2; PAL=${3:-/tmp/$SLUG-palavras.json}
DIR=scripts/audio-proprio
[ -f "$PAL" ] || python3 $DIR/transcrever.py "$AUDIO" "$PAL" >/dev/null
mkdir -p videos/$SLUG/audio
python3 $DIR/alinhar.py videos/$SLUG/video.json "$PAL" "$AUDIO" videos/$SLUG/audio | head -1
npx tsx $DIR/narracao.mts $SLUG
npm run status -- $SLUG 2>&1 | grep -E "voz|duração" | head -3
