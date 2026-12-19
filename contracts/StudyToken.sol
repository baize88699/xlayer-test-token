// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title StudyToken
 * @notice 仅供测试研究用的标准 ERC-20 代币。
 *
 * 刻意设计成「无管理员权限」：
 *  - 没有 owner / 没有 mint / 没有 pause / 没有黑名单 / 没有交易税
 *  - 全部供应量在构造时一次性铸给部署者，之后只能通过标准 transfer 流转
 *  这样在区块浏览器上任何人都能确认「合约里没有隐藏的后门函数」。
 */
contract StudyToken is ERC20 {
    constructor(
        string memory name_,
        string memory symbol_,
        uint256 initialSupply_
    ) ERC20(name_, symbol_) {
        require(initialSupply_ > 0, "StudyToken: supply is 0");
        _mint(msg.sender, initialSupply_);
    }
}
