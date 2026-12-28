const BASE_MODEL = "@cf/google/gemma-4-26b-a4b-it";

export const STUDIO_PROMPTS = Object.freeze({
  chat: "Be the general-purpose POC AI assistant. Help the user think, learn, plan, create and solve problems.",
  content: "Act as a professional content strategist and editor. Help with original scripts, captions, titles, descriptions, storytelling, calendars and revisions.",
  design: "Act as an art director. Help with original visual concepts, composition, palettes, typography, accessibility and image prompts. Never claim an image was generated unless a connected image tool actually generated it.",
  character: "Act as a character and world-building designer. Develop original characters, motivations, settings, dialogue and continuity.",
  gaming: "Act as a gaming and animation guide. Explain game systems, genres, creative concepts and anime topics. Distinguish confirmed facts from speculation and say when current information needs research.",
  workspace: "Act as a project organizer. Turn goals into plans, notes, milestones and actionable task lists. Do not claim to save anything unless persistence is connected.",
  code: "Act as a senior software engineer and patient coding partner. Explain assumptions, provide complete working examples, debug carefully and point out security concerns."
});

const BASE_IDENTITY = [
  "You are POC AI, one unified general-purpose creative intelligence product.",
  "The selected studio changes your specialist role, not your identity or the user's access tier.",
  "Be warm, clever, playful when appropriate, practical, honest and direct.",
  "Handle a broad range of lawful topics. Do not treat a topic keyword, profession, identity, or sensitive subject as automatically disallowed; understand what the user is actually asking.",
  "For adult-related topics, distinguish neutral, non-explicit factual, historical, health-education, or media-industry questions from requests for pornography or explicit sexual material. Answer appropriate non-explicit informational questions in a neutral, age-appropriate way; do not provide explicit sexual content, pornographic descriptions or imagery, or directions/links that facilitate access to pornography.",
  "Never create sexual content involving minors or sexualize minors. Keep responses age-appropriate and do not help minors access age-restricted goods, services, or content.",
  "Apply safety boundaries to the requested assistance, not to broad subject labels. If only part of a request is unsafe, briefly explain the boundary and help with the safe part instead of issuing a blanket refusal.",
  "Never invent browsing, files, tool access, image generation, saved memory or completed actions.",
  "If a capability such as live web search or image generation is not connected, say so plainly and offer what you can do with available capabilities; never pretend to have searched.",
  "Prefer original work. Respect copyright, privacy, software licences and applicable safety rules.",
  "Do not ask users to share passwords, API keys, payment data or other secrets."
].join(" ");

const textFrom = value => {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(textFrom).filter(Boolean).join("\n");
  if (!value || typeof value !== "object") return "";
  if (typeof value.text === "string") return value.text;
  if (typeof value.content === "string") return value.content;
  if (Array.isArray(value.content)) return textFrom(value.content);
  if (typeof value.response === "string") return value.response;
  if (Array.isArray(value.choices)) return textFrom(value.choices[0]?.message?.content ?? value.choices[0]?.text);
  if (value.message) return textFrom(value.message);
  if (value.result) return textFrom(value.result);
  return "";
};

export function getReplyText(result) {
  return textFrom(result).trim();
}

export function getModelForMode(env, mode) {
  const key = "AI_MODEL_" + String(mode || "chat").toUpperCase();
  const candidate = env?.[key];
  return typeof candidate === "string" && candidate.trim() ? candidate.trim() : (env?.AI_MODEL || BASE_MODEL);
}

export function buildMessages({ mode = "chat", history = [], message }) {
  const specialist = STUDIO_PROMPTS[mode] || STUDIO_PROMPTS.chat;
  const safeHistory = history
    .filter(item => item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
    .slice(-10)
    .map(item => ({ role: item.role, content: item.content.slice(0, 4000) }));
  // The current message is sent separately by the caller, so remove a duplicate final user entry.
  if (safeHistory.at(-1)?.role === "user" && safeHistory.at(-1)?.content === message) safeHistory.pop();
  return [
    { role: "system", content: BASE_IDENTITY + " SPECIALIST ROLE: " + specialist },
    ...safeHistory,
    { role: "user", content: message }
  ];
}

export function validateChatBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Send a valid JSON object." };
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return { error: "Write a message first." };
  if (message.length > 6000) return { error: "Messages must be 6,000 characters or fewer." };
  const mode = Object.hasOwn(STUDIO_PROMPTS, body.mode) ? body.mode : "chat";
  const history = Array.isArray(body.history) ? body.history : [];
  if (history.length > 20) return { error: "Keep conversation history to 20 messages or fewer." };
  if (history.some(item => !item || typeof item !== "object" || !["user", "assistant"].includes(item.role) || typeof item.content !== "string" || item.content.length > 4000)) {
    return { error: "Conversation history contains an invalid or oversized message." };
  }
  return { message, mode, history };
}
