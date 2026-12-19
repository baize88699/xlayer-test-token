#!/usr/bin/env bash
# Try candidate OKLink endpoints to read back the verified source (POST JSON body)
set -u
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
BODY='{"chainShortName":"XLAYER_TESTNET","contractAddress":"0xA0Cc1dd856Ce25c64aC73F103c1B470af4423368"}'
for ep in get-contract-source-code get-contract-abi source-code abi contract-info get-contract-info; do
  echo "== POST $ep"
  curl -sS --max-time 20 -A "$UA" -H 'Content-Type: application/json' -H 'Accept: application/json' \
    -X POST -d "$BODY" -w '\n[http=%{http_code}]\n' "https://www.oklink.com/api/v5/explorer/contract/$ep" | head -c 400
  echo
done
