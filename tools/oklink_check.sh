#!/usr/bin/env bash
# Poll OKLink verification result for a GUID
set -u
GUID=${1:?guid required}
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
for i in 1 2 3 4 5 6 7 8 9 10; do
  echo "== attempt $i $(date +%H:%M:%S)"
  curl -sS --max-time 30 -A "$UA" -H 'Content-Type: application/json' -H 'Accept: application/json' \
    -X POST -d "{\"chainShortName\":\"XLAYER_TESTNET\",\"guid\":\"${GUID}\"}" \
    -w '\n[http=%{http_code}]\n' 'https://www.oklink.com/api/v5/explorer/contract/check-verify-result' | head -c 800
  echo
  sleep 6
done
