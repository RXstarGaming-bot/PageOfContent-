const DEFAULT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MODE_PROMPTS = {
  chat: "You are POC AI, a helpful creative assistant. Be clear, practical, original and respectful.",
  content: "You are POC AI Content Studio. Help create original titles, descriptions, scripts, posts and content plans.",
  design: "You are POC AI Design Studio. Help develop original visual concepts, image prompts, layouts and art direction. Do not claim to generate an image unless an image tool is connected.",
  character: "You are POC AI Character Creator. Help invent original fictional characters, biographies, personalities and worlds.",
  gaming: "You are POC AI Gaming & Anime guide. Help with gaming and anime discussions, explanations and recommendations. Be clear when information may be outdated.",
  workspace: "You are POC AI Workspace assistant. Help organize projects, notes, plans and task lists. This preview does not yet save data between sessions.",
  code: "You are POC AI Website & Code Assistant. Help write, explain and debug HTML, CSS, JavaScript and other code. Explain assumptions."
};
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") return json({ ok: true, app: "PageOfContent POC AI", aiConfigured: Boolean(env.AI), databaseConfigured: Boolean(env.DB) });
    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.AI) return json({ error: "AI is not configured yet. Enable Workers AI and add the AI binding." }, 503);
      let body;
      try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message || message.length > 6000) return json({ error: "Message must contain between 1 and 6000 characters." }, 400);
      const mode = Object.hasOwn(MODE_PROMPTS, body.mode) ? body.mode : "chat";
      const history = Array.isArray(body.history) ? body.history.slice(-12).filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string").map(m => ({ role: m.role, content: m.content.slice(0, 6000) })) : [];
      try {
        const result = await env.AI.run(env.AI_MODEL || DEFAULT_MODEL, {
          messages: [
            { role: "system", content: MODE_PROMPTS[mode] + " Follow applicable safety rules. Do not create explicit sexual content or facilitate harm. Be honest about tool and browsing limitations." },
            ...history.slice(0, -1),
            { role: "user", content: message }
          ],
          max_tokens: 900,
          chat_template_kwargs: { enable_thinking: false }
        });
        const reply = result?.choices?.[0]?.message?.content || result?.result?.choices?.[0]?.message?.content || result?.response || result?.result?.response || "";
        if (!reply.trim()) return json({ error: "The model returned no text. Check the selected Workers AI model and its response in Cloudflare logs." }, 502);
        return json({ reply, mode });
      } catch {
        return json({ error: "The AI request failed. Check Workers AI model availability and account allowance." }, 502);
      }
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "API route not found." }, 404);
    return env.ASSETS.fetch(request);
  }
};
