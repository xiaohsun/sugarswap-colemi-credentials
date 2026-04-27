# sugarswap-colemi-credentials

A cross-app on-chain credential experiment between SugarSwap and Colemi.

SugarSwap is a private Flutter app that issues a non-transferable achievement
credential after a user reaches a day-7 milestone. Colemi is a public UIKit iOS
app that verifies the credential directly from Sepolia without calling a
SugarSwap API.

## Why

Mobile apps usually share user achievements through private API integrations:
one company exposes an endpoint, another company signs a partnership, and both
sides agree on data access rules. This experiment explores a different model:
placing a user-owned credential on a neutral public ledger so independent apps
can verify the same achievement without a direct backend integration.

The goal is not NFT trading. The credential is non-transferable and represents
account-bound achievement state. The engineering question is whether an
on-chain credential can act as a permissionless interoperability layer between
otherwise isolated applications.

## Architecture

```mermaid
flowchart LR
    User["User completes day-7 achievement"]
    SugarSwap["SugarSwap Flutter app<br/>issuer"]
    Relay["Firebase Cloud Function<br/>server-side signer"]
    Contract["Sepolia ERC-721 credential<br/>non-transferable"]
    Colemi["Colemi iOS app<br/>verifier"]

    User --> SugarSwap
    SugarSwap -->|"POST recipient + milestone"| Relay
    Relay -->|"mintAchievement(recipient)"| Contract
    Contract -->|"tx hash + public state"| Relay
    Relay -->|"mint receipt"| SugarSwap
    Colemi -->|"hasAchievement(wallet)"| Contract
```

Flow:

1. A user completes the day-7 milestone in SugarSwap.
2. SugarSwap calls a Firebase Cloud Function relay.
3. The relay signs the mint transaction server-side, keeping the private key
   out of the mobile client.
4. The Sepolia contract mints a non-transferable ERC-721 credential to the
   user's wallet.
5. Colemi reads the contract directly and displays `Verified On-Chain`,
   `Locked`, or `Verification unavailable`.

See [docs/architecture.md](docs/architecture.md) for the detailed data flow and
trust boundary.

## Screenshot

<img src="docs/images/sugarswap-issuer-success.png" width="320" alt="SugarSwap issuer showing a Sepolia credential mint result">

## What's In This Repository

- [contracts/](contracts/) contains the Solidity credential contract and live
  Sepolia deployment notes.
- [relay/](relay/) contains the Firebase Cloud Functions relay used to submit
  mint transactions.
- [docs/](docs/) contains architecture notes.

SugarSwap itself is a private closed-source Flutter app. Colemi's verifier side
lives in the public repository:

- Colemi repository: [xiaohsun/Colemi](https://github.com/xiaohsun/Colemi)
- Verifier branch: [`onchain-verifier-v1`](https://github.com/xiaohsun/Colemi/tree/onchain-verifier-v1)

## Live Sepolia Evidence

- Contract: [`0x6BC8C77525F41B0A9F786c9a45477F799995adaC`](https://sepolia.etherscan.io/address/0x6BC8C77525F41B0A9F786c9a45477F799995adaC)
- Sample mint transaction: [`0xf528e64ffc31705ecfddc061cb311368bd237d683dff1575e77fb5413927c43e`](https://sepolia.etherscan.io/tx/0xf528e64ffc31705ecfddc061cb311368bd237d683dff1575e77fb5413927c43e)
- Demo recipient: `0x7A12bfaF17Ce2FDbCD2053b0C0cC9Bf920690E0c`

## Security Notes

- The mobile client does not store the admin private key.
- The relay uses Firebase Secret Manager for signer custody.
- The contract allows only the owner to mint.
- Transfers and approvals are disabled to keep the credential account-bound.
- Real `.env` files, RPC keys, Firebase secrets, and private keys are not part
  of this repository.

## Status

Experimental. Built to explore permissionless interoperability between
independent mobile applications through user-owned on-chain credentials.

## License

MIT
