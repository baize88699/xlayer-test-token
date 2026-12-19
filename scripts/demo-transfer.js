// 演示一笔链上转账：部署者把 100 STUDY 转给 DEMO_TO（默认 0x...dEaD）
// 用法: npx hardhat run scripts/demo-transfer.js --network xlayerTestnet
const fs = require("fs");
const path = require("path");
const { ethers, network } = require("hardhat");

async function main() {
  const file = path.join(__dirname, "..", "deployments", `${network.name}.json`);
  if (!fs.existsSync(file)) throw new Error(`未找到部署记录 ${file}，请先部署`);
  const record = JSON.parse(fs.readFileSync(file, "utf8"));
  const to = process.env.DEMO_TO || "0x000000000000000000000000000000000000dEaD";
  const amount = ethers.parseUnits(process.env.DEMO_AMOUNT || "100", 18);

  const [signer] = await ethers.getSigners();
  const token = await ethers.getContractAt("StudyToken", record.address, signer);

  const beforeFrom = await token.balanceOf(signer.address);
  const beforeTo = await token.balanceOf(to);
  console.log("转账", ethers.formatUnits(amount, 18), await token.symbol(), "→", to);
  const tx = await token.transfer(to, amount);
  console.log("交易哈希:", tx.hash);
  const receipt = await tx.wait();
  console.log("区块    :", receipt.blockNumber, "| gasUsed:", receipt.gasUsed.toString());

  // X Layer 测试网 RPC 节点状态同步有延迟：交易上块后 balanceOf 可能短暂读到旧值，轮询等待
  let afterFrom = beforeFrom;
  let afterTo = beforeTo;
  for (let i = 0; i < 30; i++) {
    afterFrom = await token.balanceOf(signer.address);
    afterTo = await token.balanceOf(to);
    if (afterTo - beforeTo === amount && beforeFrom - afterFrom === amount) break;
    await new Promise((r) => setTimeout(r, 2000));
  }
  console.log("部署者余额:", ethers.formatUnits(beforeFrom, 18), "→", ethers.formatUnits(afterFrom, 18));
  console.log("接收方余额:", ethers.formatUnits(beforeTo, 18), "→", ethers.formatUnits(afterTo, 18));
  if (afterTo - beforeTo !== amount || beforeFrom - afterFrom !== amount) {
    throw new Error("余额变化与预期不符！");
  }
  console.log("转账核对通过 ✓");
  console.log("浏览器:", `https://web3.okx.com/explorer/x-layer-testnet/tx/${tx.hash}`);
}

main().catch((err) => {
  console.error("转账失败:", err.message || err);
  process.exitCode = 1;
});
