#!/usr/bin/env bash
# 브라우저 검사를 헤드리스 Edge로 실행하고 결과 줄을 출력합니다. 실패가 있으면 종료 코드 1.
cd "$(dirname "$0")/.." || exit 2
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
PROFILE="$(mktemp -d)"
URL="file:///$(pwd -W 2>/dev/null || pwd)/tests/tests.html"
OUT="$("$EDGE" --headless=new --disable-gpu --no-first-run --user-data-dir="$PROFILE" \
  --virtual-time-budget=20000 --dump-dom "$URL" 2>/dev/null)"
rm -rf "$PROFILE"
echo "$OUT" | grep -o '<li>[^<]*</li>' | sed 's/<[^>]*>//g' | head -30
LINE="$(echo "$OUT" | grep -o '통과 [0-9]* / 실패 [0-9]*')"
echo "${LINE:-결과 없음 (스크립트 오류)}"
echo "$LINE" | grep -q '실패 0$'
