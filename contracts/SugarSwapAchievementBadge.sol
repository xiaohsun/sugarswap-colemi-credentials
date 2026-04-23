// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract SugarSwapAchievementBadge is ERC721, Ownable {
    error AchievementAlreadyMinted(address recipient);
    error NonTransferableToken();

    event AchievementMinted(
        address indexed recipient,
        uint256 indexed tokenId,
        uint256 milestoneDay
    );

    uint256 private _nextTokenId = 1;
    mapping(address => bool) private _hasAchievement;

    constructor(address initialOwner)
        ERC721("SugarSwap Achievement Badge", "SSAB")
        Ownable(initialOwner)
    {}

    function mintAchievement(address recipient) external onlyOwner {
        if (_hasAchievement[recipient]) {
            revert AchievementAlreadyMinted(recipient);
        }

        uint256 tokenId = _nextTokenId++;
        _hasAchievement[recipient] = true;
        _safeMint(recipient, tokenId);

        emit AchievementMinted(recipient, tokenId, 7);
    }

    function hasAchievement(address account) external view returns (bool) {
        return _hasAchievement[account];
    }

    function approve(address, uint256) public pure override {
        revert NonTransferableToken();
    }

    function setApprovalForAll(address, bool) public pure override {
        revert NonTransferableToken();
    }

    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert NonTransferableToken();
        }

        return super._update(to, tokenId, auth);
    }
}

