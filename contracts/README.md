# Contract

`SugarSwapAchievementBadge` is a minimal non-transferable ERC-721 credential
contract used by the SugarSwap x Colemi experiment.

## Design

- One achievement type: day-7 SugarSwap milestone.
- One credential per recipient address.
- Only the contract owner can mint.
- Transfers and approvals are disabled, so the token behaves like an
  account-bound achievement credential rather than a tradable collectible.
- Verifiers can call `hasAchievement(address)` or the standard ERC-721
  `balanceOf(address)` method.

## Live Sepolia Deployment

- Contract: [`0x6BC8C77525F41B0A9F786c9a45477F799995adaC`](https://sepolia.etherscan.io/address/0x6BC8C77525F41B0A9F786c9a45477F799995adaC)
- Sample mint transaction: [`0xf528e64ffc31705ecfddc061cb311368bd237d683dff1575e77fb5413927c43e`](https://sepolia.etherscan.io/tx/0xf528e64ffc31705ecfddc061cb311368bd237d683dff1575e77fb5413927c43e)
- Demo recipient: `0x7A12bfaF17Ce2FDbCD2053b0C0cC9Bf920690E0c`

## Public ABI Surface

```solidity
function mintAchievement(address recipient) external onlyOwner;
function hasAchievement(address account) external view returns (bool);
function balanceOf(address owner) external view returns (uint256);
```

