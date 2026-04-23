const {Contract, JsonRpcProvider, Wallet} = require('ethers');

const achievementAbi = [
  'function hasAchievement(address account) view returns (bool)',
  'function mintAchievement(address recipient)',
];

function createRelayService({
  rpcUrl,
  adminPrivateKey,
  contractAddress,
  explorerBaseUrl = 'https://sepolia.etherscan.io/tx/',
}) {
  if (!rpcUrl) {
    throw new Error('Missing JSON_RPC_URL configuration.');
  }

  if (!adminPrivateKey) {
    throw new Error('Missing ACHIEVEMENT_ADMIN_PRIVATE_KEY secret.');
  }

  if (!contractAddress) {
    throw new Error('Missing ACHIEVEMENT_CONTRACT_ADDRESS configuration.');
  }

  const provider = new JsonRpcProvider(rpcUrl);
  const signer = new Wallet(adminPrivateKey, provider);
  const contract = new Contract(contractAddress, achievementAbi, signer);

  return {
    async mintAchievement({recipient}) {
      const hasAchievement = await contract.hasAchievement(recipient);
      if (hasAchievement) {
        const error = new Error('Badge already minted for recipient');
        error.status = 409;
        throw error;
      }

      const tx = await contract.mintAchievement(recipient);
      const receipt = await tx.wait();

      return {
        txHash: tx.hash,
        explorerUrl: `${explorerBaseUrl}${tx.hash}`,
        contractAddress,
        status: receipt?.status === 1 ? 'minted' : 'submitted',
      };
    },
  };
}

module.exports = {
  achievementAbi,
  createRelayService,
};

