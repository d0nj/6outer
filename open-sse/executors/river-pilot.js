import { BaseExecutor } from "./base.js";
import { PROVIDERS } from "../config/providers.js";
import { refreshProviderCredentials, shouldRefreshCredentials } from "../services/oauthCredentialManager.js";
import { buildRiverPilotHeaders, shapeRiverPilotResponsesBody } from "../shared/riverPilotFingerprint.js";

export class RiverPilotExecutor extends BaseExecutor {
  constructor() {
    super("river-pilot", PROVIDERS["river-pilot"]);
  }

  async refreshCredentials(credentials, log, proxyOptions = null) {
    if (!credentials?.refreshToken) return null;
    return refreshProviderCredentials("river-pilot", credentials, log, proxyOptions);
  }

  needsRefresh(credentials) {
    return shouldRefreshCredentials("river-pilot", credentials);
  }

  buildHeaders(credentials) {
    return buildRiverPilotHeaders({
      accessToken: credentials?.accessToken,
      apiKey: credentials?.apiKey,
    });
  }

  transformRequest(model, body, stream, credentials) {
    return shapeRiverPilotResponsesBody(body, {
      model,
      credentials,
      connectionId: credentials?.connectionId || credentials?.id,
    });
  }
}

export default RiverPilotExecutor;
