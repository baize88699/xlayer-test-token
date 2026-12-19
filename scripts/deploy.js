// 部署 StudyToken 到 X Layer 测试网（或 hardhat 本地网络做演练）
// 用法:
//   npm run deploy:testnet          -> 部署到 X Layer 测试网
//   npx hardhat run scripts/deploy.js   -> 部署到本地 hardhat 网络
const fs = require("fs");
const path = require("path");
const { ethers, network } = require("hardhat");

async function main() {
  const name = process.env.TOKEN_NAME || "Study Token";
  const symbol = process.env.TOKEN_SYMBOL || "STUDY";
  const supplyWhole = process.env.TOKEN_SUPPLY || "1000000"; // 100 万枚

  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error("没有可用的部署账户：请先在 .env 设置 DEPLOYER_PRIVATE_KEY（可运行 npm run wallet:new 生成测试钱包）");
  }

  const provider = ethers.provider;
  const net = await provider.getNetwork();
  const balance = await provider.getBalance(deployer.address);

  console.log("== 部署信息 ==");
  console.log("网络      :", network.name, "chainId =", net.chainId.toString());
  console.log("部署账户  :", deployer.address);
  console.log("账户余额  :", ethers.formatEther(balance), "OKB(测试币)");

  if (balance === 0n) {
    throw new Error(
      "部署账户余额为 0，无法支付 Gas。请先到 https://web3.okx.com/xlayer/faucet 给上面的地址领测试 OKB（每天 0.2 OKB）。"
    );
  }

  const initialSupply = ethers.parseUnits(supplyWhole, 18);
  console.log("代币名称  :", name, "/", symbol, "/ 初始供应", supplyWhole);

  const Factory = await ethers.getContractFactory("StudyToken");
  const token = await Factory.deploy(name, symbol, initialSupply);
  const deployTx = await token.deploymentTransaction();
  console.log("部署交易  :", deployTx.hash);
  console.log("等待链上确认...");
  await token.waitForDeployment();

  const address = await token.getAddress();
  // 测试网 RPC 节点存在状态同步延迟：部署交易已上块后，getCode 可能短暂返回 0x，所以这里轮询等待
  let code = "0x";
  for (let i = 0; i < 30; i++) {
    code = await provider.getCode(address);
    if (code && code !== "0x") break;
    await new Promise((r) => setTimeout(r, 2000));
  }
  if (!code || code === "0x") {
    throw new Error("部署后地址上没有合约代码，部署失败");
  }

  const receipt = await deployTx.wait();
  const deployerBalanceAfter = await token.balanceOf(deployer.address);
  const totalSupply = await token.totalSupply();

  const record = {
    network: network.name,
    chainId: Number(net.chainId),
    address,
    deployTxHash: deployTx.hash,
    blockNumber: receipt?.blockNumber ?? null,
    deployedAt: new Date().toISOString(),
    deployer: deployer.address,
    constructorArgs: { name, symbol, initialSupply: initialSupply.toString() },
    token: {
      name: await token.name(),
      symbol: await token.symbol(),
      decimals: Number(await token.decimals()),
      totalSupply: totalSupply.toString(),
      deployerBalance: deployerBalanceAfter.toString(),
    },
  };

  const outDir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, `${network.name}.json`);
  fs.writeFileSync(outFile, JSON.stringify(record, null, 2));
  console.log("\n部署文件  :", outFile);
  console.log("合约地址  :", address);
  console.log("浏览(测试):", `https://web3.okx.com/explorer/x-layer-testnet/address/${address}`);
  console.log("总供应量  :", ethers.formatUnits(totalSupply, 18), symbol);
}

main().catch((err) => {
  console.error("\n部署失败:", err.message || err);
  process.exitCode = 1;
});
