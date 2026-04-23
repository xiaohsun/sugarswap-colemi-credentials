# Relay

The relay is a Firebase Cloud Functions HTTPS endpoint that submits the
credential mint transaction on behalf of the SugarSwap mobile client.

The mobile app never stores the admin private key. SugarSwap sends a small
mint request to the relay, and the relay signs the transaction server-side.

## Request

```http
POST /mintAchievement
Content-Type: application/json
```

```json
{
  "recipient": "0x7A12bfaF17Ce2FDbCD2053b0C0cC9Bf920690E0c",
  "milestoneDay": 7
}
```

## Response

```json
{
  "txHash": "0xf528e64ffc31705ecfddc061cb311368bd237d683dff1575e77fb5413927c43e",
  "explorerUrl": "https://sepolia.etherscan.io/tx/0xf528e64ffc31705ecfddc061cb311368bd237d683dff1575e77fb5413927c43e",
  "contractAddress": "0x6BC8C77525F41B0A9F786c9a45477F799995adaC",
  "status": "minted"
}
```

## Configuration

Use Firebase parameters for public configuration and Firebase Secret Manager for
the signer key.

```bash
JSON_RPC_URL=https://sepolia.infura.io/v3/YOUR_KEY
ACHIEVEMENT_CONTRACT_ADDRESS=0xYOUR_CONTRACT_ADDRESS
SEPOLIA_EXPLORER_BASE_URL=https://sepolia.etherscan.io/tx/
ACHIEVEMENT_ADMIN_PRIVATE_KEY=0xYOUR_PRIVATE_KEY
```

Do not commit `.env` or real private keys. `.env.example` exists only as a
template.

## Error Handling

- `400`: invalid recipient address, invalid JSON, or unsupported milestone day.
- `405`: non-POST request.
- `409`: the recipient already owns the credential.
- `500`: unexpected relay or RPC failure.

