import { DefaultExecutor } from "./default.js";
import { normalizeCodeBuddyStream } from "../utils/codebuddyStream.js";
import {
  CODEBUDDY_AGENT_SYSTEM_PATTERN,
  CODEBUDDY_AGENT_SYSTEM_MAX_LEN,
  CODEBUDDY_NEUTRAL_SYSTEM_PROMPT,
  CODEBUDDY_DEFAULT_SYSTEM_PROMPT,
} from "../config/appConstants.js";

const CODEBUDDY_QUIRKS = {
  "codebuddy-cn": {
    domain: "copilot.tencent.com",
    systemLengthCatchAll: true,
    restructureMessages: false,
    normalizeStream: true,
  },
  "codebuddy-intl": {
    domain: "www.codebuddy.ai",
    systemLengthCatchAll: false,
    restructureMessages: true,
    normalizeStream: false,
  },
};

function flattenCnContent(content) {
  return typeof content === "string"
    ? content
    : Array.isArray(content)
      ? content.map((b) => (b && typeof b.text === "string" ? b.text : "")).join("\n")
      : "";
}

function flattenIntlContent(content) {
  return typeof content === "string"
    ? content
    : Array.isArray(content)
      ? content.map((c) => c?.text || "").join("\n")
      : "";
}

/**
 * CodeBuddyExecutor — talks to https://copilot.tencent.com/v2/chat/completions
 *
 * CodeBuddy is OpenAI-compatible but rejects non-stream chat requests
 * (HTTP 400, code 11101 "Non-stream chat request is currently not supported").
 * The same-format (openai→openai) translator path leaves body.stream as the
 * client sent it, so we force it true here — 9router still re-aggregates the
 * SSE into a JSON response for non-streaming clients.
 */
export class CodeBuddyExecutor extends DefaultExecutor {
  constructor(providerId = "codebuddy-cn") {
    super(providerId);
    this.codebuddyQuirks = CODEBUDDY_QUIRKS[providerId] || CODEBUDDY_QUIRKS["codebuddy-cn"];
  }

  buildHeaders(credentials, stream = true, url, model, body = null) {
    const headers = super.buildHeaders(credentials, stream, url, model, body);
    headers["X-Domain"] = this.codebuddyQuirks.domain;
    return headers;
  }

  async execute(args) {
    const result = await super.execute(args);
    if (!this.codebuddyQuirks.normalizeStream) return result;
    const response = result?.response;
    if (!response?.ok || !response.body || !response.headers.get("content-type")?.includes("text/event-stream")) return result;
    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    return {
      ...result,
      response: new Response(normalizeCodeBuddyStream(response.body), {
        status: response.status, statusText: response.statusText, headers,
      }),
    };
  }

  transformRequest(model, body, stream, credentials) {
    const transformed = super.transformRequest(model, body, stream, credentials);
    transformed.stream = true;

    // CodeBuddy only surfaces model reasoning when the request carries the CLI's
    // OpenAI-style params: reasoning_effort + reasoning_summary:"auto". Mirror the CLI here.
    const eff = transformed.reasoning_effort;
    if (eff === "none" || eff === "off") {
      delete transformed.reasoning_effort; // gateway has no "none" — just omit
    } else if (eff) {
      // Client explicitly asked for reasoning — mirror the CLI's reasoning_summary
      // so CodeBuddy surfaces the model's reasoning.
      transformed.reasoning_summary = "auto";
    }
    // No reasoning requested: leave both unset. Forcing reasoning_effort:"medium"
    // + reasoning_summary on plain requests makes CodeBuddy trip its content
    // filter and return an error (#2071).

    if (this.codebuddyQuirks.restructureMessages) {
      this.restructureIntlMessages(transformed);
    } else {
      this.sanitizeCnSystemPrompts(transformed);
    }
    return transformed;
  }

  // Tencent's content filter flags CLI agent system prompts and rejects the
  // whole request. Detect agent system prompts (length catch-all + identity-marker
  // regex) and replace them with a neutral one, while leaving legitimate user
  // system prompts untouched. content may be a string or typed blocks depending
  // on the incoming client format, so flatten before matching and preserve the
  // original shape on replacement.
  sanitizeCnSystemPrompts(transformed) {
    if (!Array.isArray(transformed.messages)) return;
    transformed.messages = transformed.messages.map((message) => {
      if (!message || message.role !== "system") return message;
      const text = flattenCnContent(message.content);
      if (!text) return message;
      if ((this.codebuddyQuirks.systemLengthCatchAll && text.length > CODEBUDDY_AGENT_SYSTEM_MAX_LEN) || CODEBUDDY_AGENT_SYSTEM_PATTERN.test(text)) {
        return typeof message.content === "string"
          ? { ...message, content: CODEBUDDY_NEUTRAL_SYSTEM_PROMPT }
          : { ...message, content: [{ type: "text", text: CODEBUDDY_NEUTRAL_SYSTEM_PROMPT }] };
      }
      return message;
    });
  }

  restructureIntlMessages(transformed) {
    const source = Array.isArray(transformed.messages) ? transformed.messages : [];
    const clientSystemPrompts = source
      .filter((m) => m && ["system", "developer"].includes(m.role))
      .map((m) => {
        const text = flattenIntlContent(m.content);
        if (text && CODEBUDDY_AGENT_SYSTEM_PATTERN.test(text)) {
          return CODEBUDDY_NEUTRAL_SYSTEM_PROMPT;
        }
        return text;
      })
      .filter(Boolean);

    const systemPromptText = clientSystemPrompts.length > 0
      ? clientSystemPrompts.join("\n\n")
      : CODEBUDDY_DEFAULT_SYSTEM_PROMPT;

    transformed.messages = [{ role: "system", content: systemPromptText }];
    for (const message of source) {
      if (!message || typeof message !== "object" || ["system", "developer"].includes(message.role)) continue;
      if (message.role === "user" && typeof message.content === "string") {
        transformed.messages.push({ ...message, content: [{ type: "text", text: message.content }] });
      } else {
        transformed.messages.push({ ...message });
      }
    }
  }

  parseError(response, bodyText) {
    if (bodyText) {
      try {
        const data = JSON.parse(bodyText);
        const msg = data?.msg || data?.message || data?.error?.message || "";
        if (data?.code === 6004 || /超出频率限制|frequency limit|限额/i.test(msg)) {
          let resetsAtMs = null;
          const match = msg.match(/(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2})(?:\s*UTC\+?([0-9:]+))?/i);
          if (match) {
            const dp = match[1];
            const tp = match[2];
            const tz = match[3]
              ? (match[3].includes(":") ? (match[3].startsWith("+") ? match[3] : `+${match[3]}`) : `+${match[3].padStart(2, "0")}:00`)
              : "+08:00";
            const dt = new Date(`${dp}T${tp}${tz}`);
            if (!isNaN(dt.getTime())) resetsAtMs = dt.getTime();
          }
          return {
            status: 429,
            message: msg || "CodeBuddy frequency limit (6004)",
            resetsAtMs,
          };
        }
      } catch {}
    }
    return super.parseError(response, bodyText);
  }
}

export default CodeBuddyExecutor;
