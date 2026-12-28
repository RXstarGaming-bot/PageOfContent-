import { buildMessages, getModelForMode, getReplyText, validateChatBody } from "./ai-core.js";

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  }
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        ok: true,
        app: "PageOfContent POC AI",
        aiConfigured: Boolean(env.AI),
        databaseConfigured: Boolean(env.DB),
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

      let body;
      try {
        body = await request.json();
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
