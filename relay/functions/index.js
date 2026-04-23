const {initializeApp} = require('firebase-admin/app');
const {onRequest} = require('firebase-functions/v2/https');
const {defineSecret, defineString} = require('firebase-functions/params');

const {
  RelayHttpError,
  createMintAchievementHandler,
} = require('./mintAchievementHandler');
const {createRelayService} = require('./relayService');

initializeApp();

const jsonRpcUrl = defineString('JSON_RPC_URL');
const contractAddress = defineString('ACHIEVEMENT_CONTRACT_ADDRESS');
const explorerBaseUrl = defineString('SEPOLIA_EXPLORER_BASE_URL');
const adminPrivateKey = defineSecret('ACHIEVEMENT_ADMIN_PRIVATE_KEY');

exports.mintAchievement = onRequest(
  {
    region: 'asia-east1',
    cors: true,
    invoker: 'public',
    secrets: [adminPrivateKey],
  },
  async (request, response) => {
    const relayService = createRelayService({
      rpcUrl: jsonRpcUrl.value(),
      adminPrivateKey: adminPrivateKey.value(),
      contractAddress: contractAddress.value(),
      explorerBaseUrl:
        explorerBaseUrl.value() || 'https://sepolia.etherscan.io/tx/',
    });

    const handler = createMintAchievementHandler({
      mintAchievement: async ({recipient, milestoneDay}) => {
        try {
          return await relayService.mintAchievement({recipient, milestoneDay});
        } catch (error) {
          if (error && typeof error === 'object' && 'status' in error) {
            throw new RelayHttpError(error.status, error.message);
          }
          throw error;
        }
      },
    });

    const result = await handler({
      method: request.method,
      body: request.body,
    });

    response.status(result.status).json(result.body);
  },
);

