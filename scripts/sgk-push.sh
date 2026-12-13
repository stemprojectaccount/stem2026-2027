#!/bin/sh
# Copy the checked lessons to both GitHub clones and push. The web app reads them from GitHub, so this updates it too.
cd "$(dirname "$0")/.." || exit 1
n=$(find ke-hoach/sgk/bai -name '*.md' | wc -l)
for d in ../smartstudy-github ../smartstudy-stem2026; do
  mkdir -p "$d/public/sgk" "$d/ke-hoach/sgk"
  cp -r public/sgk/. "$d/public/sgk/"; cp -r ke-hoach/sgk/. "$d/ke-hoach/sgk/"
  git -C "$d" add public/sgk ke-hoach/sgk 2>/dev/null
  git -C "$d" diff --cached --quiet && continue
  git -C "$d" -c user.name=stemprojectaccount -c user.email=pn9055162@gmail.com commit -q -m "Bài học SGK: $n bài

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  git -C "$d" push -q 2>/dev/null && echo "đã đẩy $n bài: $d" || echo "LỖI đẩy: $d"
done
