#!/bin/sh
# Every 30 s: count the lessons ChatGPT has written. New ones are validated and cross-checked (at most every 5 min).
# Ends, so the waiting session hears about it, when nothing new arrives for 12 minutes.
cd "$(dirname "$0")/.." || exit 1
last=$(find ke-hoach/sgk/bai -name '*.md' | wc -l); checked=0; still=0; next=0
while :; do
  n=$(find ke-hoach/sgk/bai -name '*.md' | wc -l); now=$(date +%s)
  if [ "$n" -gt "$last" ]; then still=0; last=$n; echo "$(date +%T) $n bài"; else still=$((still + 1)); fi
  if [ "$n" -gt "$checked" ] && [ "$now" -ge "$next" ]; then
    node scripts/sgk-build.cjs | grep -E '✗|LỖI|index'
    npx tsx scripts/sgk-check.mts 2>&1 | grep -E 'đã kiểm tra|lỗi:'
    checked=$n; next=$((now + 300))
  fi
  [ $still -ge 24 ] && { echo "DỪNG: $n bài, 12 phút không có bài mới"; exit 0; }
  sleep 30
done
