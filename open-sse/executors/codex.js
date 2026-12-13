import { ResponsesExecutor } from "./responsesExecutor.js";
import { PROVIDER_OAUTH } from "../config/providers.js";

export class CodexExecutor extends ResponsesExecutor {
  constructor() {
    super("codex", {
      scope: "codex",
      modelAlias: "cx",
      capacityMessage: "Selected model is at capacity. Please try a different model.",
      headersMode: "codex",
      buildUrlSource() {
        return PROVIDER_OAUTH["codex"]?.responsesUrl || null;
      },
      onSharingLimit: null,
      beforeUpstreamRetry: null,
    });
  }
}

export default CodexExecutor;
