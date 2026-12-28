import { buildMessages, getModelForMode, getReplyText, validateChatBody } from "./ai-core.js";

const MAX_BODY_BYTES = 64 * 1024;

const json = (data, status = 200, extraHeaders = {}) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    ...extraHeaders
  }
});

async function checkChatRateLimit(request, env) {
  if (!env.CHAT_LIMITER || typeof env.CHAT_LIMITER.limit !== "function") {
    return { response: json({ error: "Chat protection is not configured yet.", code: "RATE_LIMITER_UNAVAILABLE" }, 503) };
  }

  // Cloudflare supplies this header at its edge. IP-based limits are a temporary
  // abuse barrier, not authentication; shared mobile/network IPs can share a limit.
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) {
    return { response: json({ error: "The request could not be verified at the network edge." }, 400) };
  }

  try {
    const { success } = await env.CHAT_LIMITER.limit({ key: `chat:${ip}` });
    if (!success) {
      return {
        response: json(
          { error: "Too many chat requests. Please wait a minute and try again.", code: "RATE_LIMITED" },
          429,
          { "retry-after": "60" }
        )
      };
    }
    return { allowed: true };
  } catch (error) {
    console.error("POC AI rate limiter failed", { name: error?.name || "Error" });
    return { response: json({ error: "Chat protection is temporarily unavailable.", code: "RATE_LIMITER_ERROR" }, 503) };
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        ok: true,
        app: "PageOfContent POC AI",
        aiConfigured: Boolean(env.AI),
        databaseConfigured: Boolean(env.DB),
        security: {
          chatRateLimitConfigured: Boolean(env.CHAT_LIMITER),
          authenticationConfigured: false,
          note: "Rate limiting is an abuse barrier, not user authentication."
        },
        capabilities: {
          chat: Boolean(env.AI),
          studios: ["chat", "content", "design", "character", "gaming", "workspace", "code"],
          webResearch: false,
          imageGeneration: false,
          durableConversationMemory: false
        }
      });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.AI) return json({ error: "The AI service is not configured. Check the Workers AI binding." }, 503);

      const protection = await checkChatRateLimit(request, env);
      if (protection.response) return protection.response;

      const contentType = request.headers.get("content-type") || "";
      if (!contentType.toLowerCase().includes("application/json")) {
        return json({ error: "Send the request as application/json." }, 415);
      }

      const declaredLength = Number(request.headers.get("content-length") || 0);
      if (declaredLength > MAX_BODY_BYTES) {
        return json({ error: "The request is too large. Keep it under 64 KB." }, 413);
      }

      let rawBody;
      try {
        rawBody = await request.text();
      } catch {
        return json({ error: "The request body could not be read." }, 400);
      }

      if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
        return json({ error: "The request is too large. Keep it under 64 KB." }, 413);
      }

      let body;
      try {
        body = JSON.parse(rawBody);
      } catch {
        return json({ error: "The request body must be valid JSON." }, 400);
      }

      const input = validateChatBody(body);
      if (input.error) return json({ error: input.error }, 400);

      const model = getModelForMode(env, input.mode);
      const messages = buildMessages(input);
      const requestOptions = {
        messages,
        max_tokens: 1100,
        temperature: 0.65
      };

      try {
        let result;
        let usedModel = model;
        try {
          result = await env.AI.run(model, requestOptions);
        } catch (primaryError) {
          const fallback = env.AI_MODEL || "@cf/google/gemma-4-26b-a4b-it";
          if (fallback === model) throw primaryError;
          usedModel = fallback;
          result = await env.AI.run(fallback, requestOptions);
        }

        const reply = getReplyText(result);
        if (!reply) {
          return json({
            error: "The connected model returned an empty response. Try again shortly or check the model's availability in Cloudflare.",
            code: "EMPTY_MODEL_RESPONSE"
          }, 502);
        }
        return json({ reply, mode: input.mode, model: usedModel });
      } catch (error) {
        // Do not expose provider internals, credentials, or raw upstream errors to visitors.
        console.error("POC AI inference failed", { mode: input.mode, model, name: error?.name || "Error" });
        return json({
          error: "POC AI could not complete that response. The model may be temporarily unavailable or its usage allowance may have been reached.",
          code: "INFERENCE_FAILED"
        }, 502);
      }
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "API route not found." }, 404);
    return env.ASSETS.fetch(request);
  }
};
