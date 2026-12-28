const DEFAULT_MODEL = "@cf/meta/llama-3.1-8b-instruct";
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") return json({ ok: true, app: "PageOfContent POC AI", aiConfigured: Boolean(env.AI), databaseConfigured: Boolean(env.DB), storageConfigured: Boolean(env.ASSETS_BUCKET) });
    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.AI) return json({ error: "AI is not configured yet. Enable Workers AI and add the AI binding." }, 503);
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message || message.length > 6000) return json({ error: "Message must contain between 1 and 6000 characters." }, 400);
      const allowedModes = new Set(["chat","content","design","character","gaming","workspace","code"]);
      const mode = allowedModes.has(body.mode) ? body.mode : "chat";
      const system = typeof body.system === "string" ? body.system.slice(0, 1200) : "You are POC AI, a helpful creative assistant.";
      try {
        const result = await env.AI.run(env.AI_MODEL || DEFAULT_MODEL, {
          messages: [
            { role: "system", content: system + " Follow applicable safety rules. Do not create explicit sexual content or facilitate harm. Be honest about tool and browsing limitations." },
            { role: "user", content: message }
          ],
          max_tokens: 900
        });
        const reply = result?.response || result?.result?.response || "The AI model returned an empty response.";
        return json({ reply, mode });
      } catch (error) {
        return json({ error: "The AI request failed. Check the Workers AI model availability and account allowance." }, 502);
      }
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "API route not found." }, 404);
    return env.ASSETS.fetch(request);
  }
};