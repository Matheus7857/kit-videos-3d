#!/usr/bin/env bash
# Baixa o Whisper small (CTranslate2 int8) pelos pacotes do npm (o Hugging Face é bloqueado na nuvem) e monta em ~/.whisper-small.
set -e
DEST="${WHISPER_DIR:-$HOME/.whisper-small}"
[ -f "$DEST/model.bin" ] && { echo "Whisper já está em $DEST"; exit 0; }
pip install --break-system-packages -q faster-whisper >/dev/null 2>&1 || true
T=$(mktemp -d); cd "$T"
for p in 0 1 2 3; do npm pack "@skillninja/shortmovie-telop-model-p$p@1.0.0" >/dev/null; tar -xzf skillninja-shortmovie-telop-model-p$p-1.0.0.tgz; mv package p$p; done
mkdir -p "$DEST"; cp p0/*.json p0/LICENSE "$DEST"/ 2>/dev/null || true; cp p0/model.sha256 p0/README.md "$DEST"/ 2>/dev/null || true
cat p0/model.bin.part0 p1/model.bin.part1 p2/model.bin.part2 p3/model.bin.part3 > "$DEST/model.bin"
ESPERADO=ca732cb1379efc49417d028465f543d83a39de2c61f3027678de103dc404ce73
[ "$(sha256sum "$DEST/model.bin" | cut -d' ' -f1)" = "$ESPERADO" ] || { echo "SHA-256 do modelo não confere"; exit 1; }
echo "Whisper pronto em $DEST"
