#!/bin/sh
# Every 30 s: count the lessons ChatGPT has written. New ones are validated and cross-checked (at most every 5 min);
# only lessons both AIs agree on are published, and they go to GitHub (and so the web) in batches of 20.
# Ends, so the waiting session hears about it, when nothing new arrives for 12 minutes.
cd "$(dirname "$0")/.." || exit 1
count() { find ke-hoach/sgk/bai -name '*.md' | wc -l; }
review() {
  node scripts/sgk-build.cjs | grep -E '✗|LỖI'
  npx tsx scripts/sgk-check.mts 2>&1 | grep -E 'đã kiểm tra|lỗi:'
  npx tsx scripts/sgk-image-check.mts --fix 2>&1 | grep -E 'đã xem|đã viết|lỗi:'
  node scripts/sgk-build.cjs --checked | grep -E 'index|khác nhau'
}
last=$(count); checked=0; pushed=$last; still=0; next=0
while :; do
  n=$(count); now=$(date +%s)
  if [ "$n" -gt "$last" ]; then still=0; last=$n; echo "$(date +%T) $n bài"; else still=$((still + 1)); fi
  if [ "$n" -gt "$checked" ] && [ "$now" -ge "$next" ]; then
    review; checked=$n; next=$((now + 300))
    [ $((n - pushed)) -ge 20 ] && { sh scripts/sgk-push.sh; pushed=$n; }
  fi
  if [ $still -ge 24 ]; then
    review; sh scripts/sgk-push.sh
    echo "DỪNG: $n bài, 12 phút không có bài mới"; exit 0
  fi
  sleep 30
done
