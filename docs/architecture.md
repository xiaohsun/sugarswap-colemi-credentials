# Architecture

SugarSwap and Colemi do not integrate through a private API. They coordinate
through a public Sepolia contract that represents a user-owned achievement
credential.

```mermaid
sequenceDiagram
    participant User
    participant SugarSwap as SugarSwap Flutter App
    participant Relay as Firebase Cloud Function
    participant Sepolia as Sepolia Contract
    participant Colemi as Colemi iOS App

    User->>SugarSwap: Complete day-7 achievement
    SugarSwap->>Relay: POST recipient + milestoneDay
    Relay->>Sepolia: mintAchievement(recipient)
    Sepolia-->>Relay: Transaction hash
    Relay-->>SugarSwap: Mint receipt + Etherscan link
    Colemi->>Sepolia: hasAchievement(demoWallet)
    Sepolia-->>Colemi: true / false
    Colemi-->>User: Verified On-Chain / Locked
```

## Components

### SugarSwap

SugarSwap is the issuer. When a user reaches the day-7 milestone, the Flutter
client calls the relay with the recipient wallet address and milestone day.

The issuer app is not mirrored in this repository. This repository documents
the credential integration boundary and includes the public contract and relay
logic needed to reproduce the on-chain part.

### Relay

The relay owns transaction submission. It validates the mobile request,
checks whether the recipient already owns the credential, signs the transaction
server-side, and returns the Sepolia transaction hash.

This keeps signer key custody outside the mobile client.

### Sepolia Contract

The contract is a minimal non-transferable ERC-721 achievement credential.
It supports direct verifier reads through `hasAchievement(address)` and
standard ERC-721 `balanceOf(address)`.

### Colemi

Colemi is the verifier. It reads the Sepolia contract directly and displays
the credential state in its profile achievement surface. Colemi does not call a
SugarSwap API to verify the achievement.

## Trust Boundary

- The mobile client can request a mint, but cannot sign owner-only contract
  transactions.
- The relay can mint only through the owner key it stores server-side.
- Colemi does not trust SugarSwap's database; it trusts the public contract
  state.
- The credential is non-transferable, so it represents account-bound
  achievement state rather than a tradable NFT.

