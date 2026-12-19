#!/usr/bin/env bash
# Submit prepared payload to OKLink contract verification API (run on a host that can reach oklink.com)
set -u
PAYLOAD=${1:-/tmp/oklink_verify_payload.json}
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
echo "payload=$PAYLOAD bytes=$(wc -c < "$PAYLOAD")"
if [ -n "${OKLINK_API_KEY:-}" ]; then
  echo "using OKLINK_API_KEY from env"
  hdr=(-H "OK-ACCESS-KEY: ${OKLINK_API_KEY}")
else
  echo "no OKLINK_API_KEY set"
  hdr=()
fi
resp=$(curl -sS --max-time 90 -A "$UA" -H 'Content-Type: application/json' -H 'Accept: application/json' "${hdr[@]}" \
  -X POST --data-binary "@$PAYLOAD" 'https://www.oklink.com/api/v5/explorer/contract/verify-source-code' -w '\n[http=%{http_code}]')
echo "$resp" | head -c 2000
echo
