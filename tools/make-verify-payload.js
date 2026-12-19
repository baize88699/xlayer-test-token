// 生成 OKLink 源码验证请求体（标准 JSON 输入格式），输出到 tools/oklink_verify_payload.json
// 用法: node tools/make-verify-payload.js
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

const ROOT = path.join(__dirname, "..");
const record = JSON.parse(fs.readFileSync(path.join(ROOT, "deployments", "xlayerTestnet.json"), "utf8"));

const buildInfoDir = path.join(ROOT, "artifacts", "build-info");
const buildInfoFile = fs.readdirSync(buildInfoDir).find((f) => f.endsWith(".json"));
const build = JSON.parse(fs.readFileSync(path.join(buildInfoDir, buildInfoFile), "utf8"));

const solcLong = build.solcLongVersion || `${build.solcVersion}+commit.e11b9ed9`;
const compilerVersion = solcLong.startsWith("v") ? solcLong : `v${solcLong}`;

// 标准 JSON 输入：源码 + 与部署时一致的编译设置
const standardInput = {
  language: "Solidity",
  sources: build.input.sources,
  settings: {
    optimizer: build.input.settings.optimizer,
    evmVersion: build.input.settings.evmVersion,
    viaIR: build.input.settings.viaIR || false,
    metadata: build.input.settings.metadata || { bytecodeHash: "ipfs" },
    outputSelection: { "*": { "*": ["abi", "evm.bytecode", "evm.deployedBytecode"] } },
  },
};

const args = record.constructorArgs;
const encodedArgs = ethers.AbiCoder.defaultAbiCoder()
  .encode(["string", "string", "uint256"], [args.name, args.symbol, args.initialSupply])
  .slice(2); // 不带 0x

const payload = {
  chainShortName: "XLAYER_TESTNET",
  contractAddress: record.address,
  contractName: "StudyToken",
  codeFormat: "solidity-standard-json-input",
  sourceCode: JSON.stringify(standardInput),
  compilerVersion,
  optimization: "1",
  optimizationRuns: "200",
  evmVersion: build.input.settings.evmVersion || "paris",
  viaIr: false,
  constructorArguments: encodedArgs,
};

fs.writeFileSync(path.join(__dirname, "oklink_verify_payload.json"), JSON.stringify(payload), "utf8");
console.log("written tools/oklink_verify_payload.json");
console.log("compilerVersion =", compilerVersion);
console.log("evmVersion      =", payload.evmVersion);
console.log("optimizer       =", JSON.stringify(build.input.settings.optimizer));
console.log("sources         =", Object.keys(build.input.sources).length, "files");
console.log("constructorArgs =", encodedArgs.slice(0, 64) + "... (" + encodedArgs.length + " hex chars)");
