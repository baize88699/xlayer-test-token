# xlayer-test-token

研究用 ERC-20 测试代币，部署到 **OKX X Layer 测试网**（Chain ID `1952`，Gas 币为测试 OKB）。
**仅限测试网使用**：不要往部署钱包里转任何真实资产，也不要在主网复用这把私钥。

## 合约设计

`contracts/StudyToken.sol` 继承 OpenZeppelin `ERC20`，刻意做成「无管理员权限」：

- 没有 owner / mint / pause / 黑名单 / 交易税 / 升级代理
- 全部供应量在部署时一次性铸给部署者，之后只能标准 `transfer` / `approve` / `transferFrom`
- 任何人看源码或字节码都能确认没有隐藏后门

默认参数：名称 `Study Token`、符号 `STUDY`、精度 18、初始供应 `1,000,000` 枚（可通过 `.env` 改）。

## 目录

```
contracts/StudyToken.sol      合约
scripts/new-wallet.js         生成测试专用部署钱包（写入 .env，不打印私钥）
scripts/deploy.js             部署并写 deployments/<网络>.json
scripts/check.js              链上核对（链 ID / 代码 / 名称 / 总供应 / 是否有 owner）
scripts/demo-transfer.js      演示一笔链上转账并核对余额变化
test/StudyToken.test.js       7 项本地单元测试
```

## 常用命令

```powershell
cd E:\xlayer-test-token
npm run compile                 # 编译
npm test                        # 本地单元测试（7 项）
npm run wallet:new              # 已有 .env 则沿用，不会重新生成
npm run deploy:testnet          # 部署到 X Layer 测试网（需先有测试 OKB）
npm run check:testnet           # 链上核对
npx hardhat run scripts/demo-transfer.js --network xlayerTestnet   # 演示转账 100 STUDY
```

## X Layer 测试网参数（添加到 OKX Web3 钱包 / MetaMask）

| 项 | 值 |
|---|---|
| 网络名称 | X Layer Testnet |
| Chain ID | `1952`（0x7a0） |
| RPC | `https://testrpc.xlayer.tech`（备用 `https://xlayertestrpc.okx.com`） |
| Gas 币 | OKB（测试币，无价值） |
| 浏览器 | `https://web3.okx.com/explorer/x-layer-testnet` |
| 水龙头 | `https://web3.okx.com/xlayer/faucet`（每钱包每天 0.2 OKB） |

> 水龙头有 Cloudflare 人机校验 + 滑块验证，必须由你本人在自己浏览器里操作。

## 当前进度（2026-12-19，已上线 X Layer 测试网）

- 编译通过（Solidity 0.8.24，optimizer 200 runs）
- 本地单元测试 7/7 通过
- 本地 hardhat 节点端到端演练通过（部署 → 核对 → 转账）
- 测试专用部署钱包：`0xEBcF2012d531B2aC21Ba725e8790B592e7690a6A`（私钥在 `.env`，未入库）
- **X Layer 测试网部署成功**（`deployments/xlayerTestnet.json`）：
  - 合约地址：`0xA0Cc1dd856Ce25c64aC73F103c1B470af4423368`
  - 部署交易：`0x4f2ac27860615955afe3c48da53388509a8524a4f536128bebcdecf3d89baeb2`（区块 49194745）
  - 链上核对：code 1826 字节、name=Study Token、symbol=STUDY、decimals=18、totalSupply=1,000,000、无 owner()
  - 演示转账：`0xc80781d4f2a89123fe20390a820d415fd44e3c28a2115921c49a4158b394a95e`（区块 49194776），100 STUDY → `0x000000000000000000000000000000000000dEaD`，余额 999,900 / 100 已复核
- 地址页：`https://web3.okx.com/explorer/x-layer-testnet/address/0xA0Cc1dd856Ce25c64aC73F103c1B470af4423368`
- **OKLink 源码验证已成功（已开源）**：
  - 验证 GUID：`429f98507869401eac783c4cb5879cc8`，`check-verify-result` 返回 `Success`
  - 链名 `XLAYER_TESTNET`；格式 `solidity-standard-json-input`（6 个源文件：StudyToken + OpenZeppelin ERC20 依赖）
  - 编译器 `v0.8.24+commit.e11b9ed9`，optimizer 开启 runs=200，evmVersion `paris`，viaIr=false，已带 ABI 编码构造参数
  - 提交入口：`POST https://www.oklink.com/api/v5/explorer/contract/verify-source-code`（实测该端点不校验 OK-ACCESS-KEY 即受理）
  - 提交时本机与代理访问 oklink.com TLS 失败，改由一台境外云主机用 curl 提交
  - 工具脚本在 `tools/`：`make-verify-payload.js`（生成请求体）、`oklink_submit.sh`、`oklink_check.sh`
  - 注：OKLink 网页是 Cloudflare 防护页面，curl 直取 HTML 会 403；验证状态以 API 返回为准

> 注意：X Layer 测试网 RPC 节点状态同步有延迟，交易上块后立刻读 `getCode` / `balanceOf` 可能拿到旧值；脚本已改为轮询等待。

## 在 OKX Web3 钱包里查看代币

钱包切到 X Layer Testnet（Chain ID 1952）→「添加自定义代币」→ 粘贴合约地址 `0xA0Cc1dd856Ce25c64aC73F103c1B470af4423368` → 即可看到 999,900 STUDY。

## 合规提示

本仓库只用于测试网技术研究。在中国大陆，代币发行融资、虚拟货币兑换/交易相关业务活动属于非法金融活动（银发〔2026〕42 号）；请勿将本项目用于主网募资、对外发行或任何交易场景。
