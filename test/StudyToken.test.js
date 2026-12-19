const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("StudyToken", function () {
  const NAME = "Study Token";
  const SYMBOL = "STUDY";
  const SUPPLY = ethers.parseUnits("1000000", 18);

  async function deployFixture() {
    const [deployer, alice, bob] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("StudyToken");
    const token = await Factory.deploy(NAME, SYMBOL, SUPPLY);
    await token.waitForDeployment();
    return { token, deployer, alice, bob };
  }

  it("元数据正确：name / symbol / decimals", async function () {
    const { token } = await deployFixture();
    expect(await token.name()).to.equal(NAME);
    expect(await token.symbol()).to.equal(SYMBOL);
    expect(await token.decimals()).to.equal(18);
  });

  it("全部初始供应量铸给部署者", async function () {
    const { token, deployer, alice } = await deployFixture();
    expect(await token.totalSupply()).to.equal(SUPPLY);
    expect(await token.balanceOf(deployer.address)).to.equal(SUPPLY);
    expect(await token.balanceOf(alice.address)).to.equal(0n);
  });

  it("标准 transfer 能转账并触发 Transfer 事件", async function () {
    const { token, deployer, alice } = await deployFixture();
    const amount = ethers.parseUnits("123", 18);
    await expect(token.transfer(alice.address, amount))
      .to.emit(token, "Transfer")
      .withArgs(deployer.address, alice.address, amount);
    expect(await token.balanceOf(alice.address)).to.equal(amount);
    expect(await token.balanceOf(deployer.address)).to.equal(SUPPLY - amount);
  });

  it("approve + transferFrom 授权额度可用且递减", async function () {
    const { token, deployer, alice, bob } = await deployFixture();
    const amount = ethers.parseUnits("50", 18);
    await token.approve(alice.address, amount);
    expect(await token.allowance(deployer.address, alice.address)).to.equal(amount);
    await token.connect(alice).transferFrom(deployer.address, bob.address, amount);
    expect(await token.balanceOf(bob.address)).to.equal(amount);
    expect(await token.allowance(deployer.address, alice.address)).to.equal(0n);
  });

  it("余额不足时转账应 revert", async function () {
    const { token, alice, bob } = await deployFixture();
    await expect(
      token.connect(alice).transfer(bob.address, 1n)
    ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
  });

  it("初始供应量为 0 时部署 revert", async function () {
    const Factory = await ethers.getContractFactory("StudyToken");
    await expect(Factory.deploy(NAME, SYMBOL, 0n)).to.be.revertedWith("StudyToken: supply is 0");
  });

  it("没有管理员后门：owner() / mint() 不存在", async function () {
    const { token, deployer } = await deployFixture();
    const ownerIface = new ethers.Interface(["function owner() view returns (address)"]);
    const mintIface = new ethers.Interface(["function mint(address,uint256)"]);
    await expect(
      ethers.provider.call({ to: await token.getAddress(), data: ownerIface.encodeFunctionData("owner") })
    ).to.be.reverted;
    await expect(
      ethers.provider.call({
        to: await token.getAddress(),
        data: mintIface.encodeFunctionData("mint", [deployer.address, 1n]),
      })
    ).to.be.reverted;
  });
});
