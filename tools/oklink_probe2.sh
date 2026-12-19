#!/usr/bin/env bash
# Probe whether OKLink API endpoints answer from this host (expect JSON errors, not Cloudflare HTML)
set -u
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
for ep in \
  'https://www.oklink.com/api/v5/explorer/contract/supported-chains' \
  'https://www.oklink.com/api/v5/explorer/contract/verify-source-code-plugin/XLAYER_TESTNET' ; do
  echo "== GET $ep"
  curl -sS --max-time 20 -A "$UA" -H 'Accept: application/json' -H 'Content-Type: application/json' -w '\n[http=%{http_code}]\n' "$ep" | head -c 500
  echo
done
echo "== POST verify-source-code (no key, empty-ish body)"
curl -sS --max-time 20 -A "$UA" -H 'Accept: application/json' -H 'Content-Type: application/json' -X POST -d '{}' -w '\n[http=%{http_code}]\n' 'https://www.oklink.com/api/v5/explorer/contract/verify-source-code' | head -c 500
echo
echo "== POST verify-source-code (dummy key)"
curl -sS --max-time 20 -A "$UA" -H 'Accept: application/json' -H 'Content-Type: application/json' -H 'OK-ACCESS-KEY: dummy-key-for-probe' -X POST -d '{}' -w '\n[http=%{http_code}]\n' 'https://www.oklink.com/api/v5/explorer/contract/verify-source-code' | head -c 500
echo
