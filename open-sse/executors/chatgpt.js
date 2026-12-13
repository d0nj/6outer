import { ResponsesExecutor } from "./responsesExecutor.js";
import { CHATGPT_SHARING_LIMIT_CODES, containsNonRetryableSharingCode } from "../shared/chatgptSharing.js";

export class ChatGPTExecutor extends ResponsesExecutor {
  constructor() {
    super("chatgpt", {
      scope: "chatgpt",
      modelAlias: "cgpt",
      capacityMessage: "Selected model is at capacity. Please try a different model.",
      headersMode: "chatgpt",
      buildUrlSource: null,
      onSharingLimit(frame, extractMessage) {
        const sharingLimitCode = CHATGPT_SHARING_LIMIT_CODES.find((code) => frame.includes(code));
        if (sharingLimitCode) return { kind: "sharingLimit", code: sharingLimitCode, message: extractMessage(frame, sharingLimitCode) };
        if (containsNonRetryableSharingCode(frame)) return { kind: "terminal" };
        return null;
      },
      async beforeUpstreamRetry(response) {
        try {
          const contentType = response?.headers?.get?.("content-type") || "";
          if (response?.ok && contentType.includes("text/event-stream")) return true;
          const text = await response.clone().text();
          if (containsNonRetryableSharingCode(text)) return false;
        } catch {
          return true;
        }
        return true;
      },
    });
  }
}

export default ChatGPTExecutor;
