#!/bin/sh
# sh scripts/sgk-soat-lai.sh toan-7 …   After writers finish: lessons that differ from the published copy lose "checked: yes"
# (pushes copy the .md files too: after a push in between, give BASE=<commit before the writers started>)
# and are packed without answer keys into doi-chieu/soat/ for an independent reader.
cd "$(dirname "$0")/.." || exit 1
for p in "$@"; do for f in ke-hoach/sgk/bai/$p-*/*.md; do
  git -C ../smartstudy-stem2026 show "${BASE:-HEAD}:$f" 2>/dev/null | tr -d '\r' | cmp -s - "$f" || sed -i '/^checked: yes\r\?$/d' "$f"
done; done
node scripts/sgk-gemini-web.cjs soat 2>/dev/null | grep -E "$(echo "$@" | tr ' ' '|')"
