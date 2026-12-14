#!/bin/sh
# sh scripts/sgk-chot.sh toan-7 …   Records the independent reader's answers (doi-chieu/soat/kq-*) and shows what to settle by hand.
cd "$(dirname "$0")/.." || exit 1
t=ke-hoach/sgk/doi-chieu/soat/_gop.tmp; : > $t
for p in "$@"; do for f in ke-hoach/sgk/doi-chieu/soat/kq-$p*.txt; do cat "$f" >> $t; echo >> $t; done; done
node scripts/sgk-gemini-web.cjs nhan $t 2>/dev/null | grep -v "No character"
echo "--- remarks"; awk -F'|' 'length($3)>4' $t
