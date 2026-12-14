#!/bin/sh
# sh scripts/sgk-dang.sh [prefixes writers are still editing]   Build the checked lessons, test them, push.
cd "$(dirname "$0")/.." || exit 1
[ $# -gt 0 ] && sh scripts/sgk-soat-lai.sh "$@" > /dev/null
node scripts/sgk-build.cjs --checked 2>/dev/null | grep -E "LỖI|index|giữ lại"
node scripts/sgk-kiem-tra.cjs && sh scripts/sgk-push.sh
