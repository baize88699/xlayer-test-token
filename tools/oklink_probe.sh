#!/usr/bin/env bash
# Probe OKLink X Layer testnet contract-verification page & discover its API endpoints
set -u
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
OUT=/tmp/oklink_verify.html
code=$(curl -sS --max-time 25 -A "$UA" -H 'Accept: text/html,application/xhtml+xml' -H 'Accept-Language: zh-CN,zh;q=0.9' -o "$OUT" -w '%{http_code}' 'https://www.oklink.com/zh-hans/x-layer/verify-contract-preliminary')
echo "status=$code size=$(wc -c < "$OUT")"
echo "--- title ---"
grep -oE '<title>[^<]*</title>' "$OUT" | head -2
echo "--- js chunks ---"
grep -oE 'https://[^"]+\.js' "$OUT" | sort -u | head -15
echo "--- api hints in html ---"
grep -oE '/api/[A-Za-z0-9/_.-]+' "$OUT" | sort -u | head -20
