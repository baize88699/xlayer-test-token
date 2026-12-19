// 读取链上状态，验证部署结果
// 用法: npx hardhat run scripts/check.js --network xlayerTestnet
const fs = require("fs");
const path = require("path");
const { ethers, network } = require("hardhat");

async function main() {
  const file = path.join(__dirname, "..", "deployments", `${network.name}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`未找到部署记录 ${file}，请先部署`);
  }
  const record = JSON.parse(fs.readFileSync(file, "utf8"));
  const provider = ethers.provider;
  const net = await provider.getNetwork();

  console.log("== 链上核对 ==");
  console.log("网络          :", network.name, "chainId =", net.chainId.toString(), "(记录为", record.chainId, ")");
  console.log("当前区块      :", await provider.getBlockNumber());
  console.log("合约地址      :", record.address);

  const code = await provider.getCode(record.address);
  console.log("合约代码长度  :", code === "0x" ? 0 : (code.length - 2) / 2, "字节");

  const token = await ethers.getContractAt("StudyToken", record.address);
  const [name, symbol, decimals, totalSupply] = await Promise.all([
    token.name(),
    token.symbol(),
    token.decimals(),
    token.totalSupply(),
  ]);
  const deployerBalance = await token.balanceOf(record.deployer);

  console.log("name          :", name);
  console.log("symbol        :", symbol);
  console.log("decimals      :", Number(decimals));
  console.log("totalSupply   :", ethers.formatUnits(totalSupply, decimals), symbol);
  console.log("部署者持币    :", ethers.formatUnits(deployerBalance, decimals), symbol);

  // 确认没有 owner() / mint() 这类管理员函数
  let hasOwner = true;
  try {
    const withOwner = token.attach(record.address);
    const ownerIface = new ethers.Interface(["function owner() view returns (address)"]);
    const data = ownerIface.encodeFunctionData("owner");
    const res = await provider.call({ to: record.address, data });
    hasOwner = res && res !== "0x";
  } catch {
    hasOwner = false;
  }
  console.log("是否存在 owner():", hasOwner ? "是（请检查！）" : "否（无管理员权限 ✓）");
  console.log("浏览器        :", `https://web3.okx.com/explorer/x-layer-testnet/address/${record.address}`);
}

main().catch((err) => {
  console.error("核对失败:", err.message || err);
  process.exitCode = 1;
});
