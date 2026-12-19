// 生成一把「仅测试网使用」的部署钱包，写入 .env，不打印私钥
// 用法: npm run wallet:new
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

function main() {
  const envFile = path.join(__dirname, "..", ".env");
  if (fs.existsSync(envFile) && /DEPLOYER_PRIVATE_KEY\s*=\s*0x[0-9a-fA-F]{64}/.test(fs.readFileSync(envFile, "utf8"))) {
    const wallet = new ethers.Wallet(
      fs.readFileSync(envFile, "utf8").match(/DEPLOYER_PRIVATE_KEY\s*=\s*(0x[0-9a-fA-F]{64})/)[1]
    );
    console.log("已存在部署钱包地址:", wallet.address, "（沿用，不重新生成）");
    return;
  }

  const wallet = ethers.Wallet.createRandom();
  const lines = [
    "# 仅用于测试网！不要往这个地址转任何真实资产，也不要导入存有真实资产的钱包。",
    `DEPLOYER_PRIVATE_KEY=${wallet.privateKey}`,
    "XLAYER_TESTNET_RPC=https://testrpc.xlayer.tech",
    "TOKEN_NAME=Study Token",
    "TOKEN_SYMBOL=STUDY",
    "TOKEN_SUPPLY=1000000",
    "",
  ];
  fs.writeFileSync(envFile, lines.join("\n"), { encoding: "utf8" });
  console.log("已生成测试专用部署钱包");
  console.log("地址:", wallet.address);
  console.log("私钥已写入 .env（未在屏幕显示；.env 已在 .gitignore 中）");
  console.log("下一步: 到 https://web3.okx.com/xlayer/faucet 给这个地址领测试 OKB");
}

main();
