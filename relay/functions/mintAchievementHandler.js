class RelayHttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'RelayHttpError';
    this.status = status;
  }
}

function createMintAchievementHandler({
  mintAchievement,
  isValidAddress = defaultIsValidAddress,
  supportedMilestoneDays = [7],
}) {
  return async function handleMintAchievement(request) {
    if (request.method !== 'POST') {
      return {
        status: 405,
        body: {error: 'Method not allowed'},
      };
    }

    let payload;
    try {
      payload = parseBody(request.body);
    } catch (_) {
      return {
        status: 400,
        body: {error: 'Invalid JSON body'},
      };
    }

    const recipient = payload.recipient;
    const milestoneDay = payload.milestoneDay;

    if (
      !isValidAddress(recipient) ||
      !supportedMilestoneDays.includes(milestoneDay)
    ) {
      return {
        status: 400,
        body: {error: 'Invalid recipient or unsupported milestone day'},
      };
    }

    try {
      const result = await mintAchievement({recipient, milestoneDay});
      return {
        status: 200,
        body: result,
      };
    } catch (error) {
      if (error instanceof RelayHttpError) {
        return {
          status: error.status,
          body: {error: error.message},
        };
      }

      return {
        status: 500,
        body: {error: 'Internal mint relay error'},
      };
    }
  };
}

function parseBody(body) {
  if (body == null || body === '') {
    return {};
  }

  if (typeof body === 'string') {
    return JSON.parse(body);
  }

  if (typeof body === 'object') {
    return body;
  }

  throw new Error('Unsupported body');
}

function defaultIsValidAddress(address) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

module.exports = {
  RelayHttpError,
  createMintAchievementHandler,
};

