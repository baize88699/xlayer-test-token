#!/usr/bin/env bash
# Query OKLink for verified contract source/ABI to confirm publication
set -u
ADDR=0xA0Cc1dd856Ce25c64aC73F103c1B470af4423368
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
echo "== GET get-contract-source-code"
curl -sS --max-time 30 -A "$UA" -H 'Accept: application/json' \
  "https://www.oklink.com/api/v5/explorer/contract/get-contract-source-code?chainShortName=XLAYER_TESTNET&contractAddress=$ADDR" -w '\n[http=%{http_code}]\n' | head -c 1200
echo
echo "== GET verify status page (html title only)"
curl -sS --max-time 25 -A "$UA" -o /tmp/oklink_contract_page.html -w 'http=%{http_code} bytes=%{size_download}\n' "https://www.oklink.com/zh-hans/x-layer-test/address/$ADDR"
grep -oE '<title>[^<]*</title>' /tmp/oklink_contract_page.html | head -1
