const BLOCKED_IMAGE_INTENT = /\b(?:porn(?:ography)?|xxx|rule\s*34|rule34|nsfw|nudes?|naked|nudity|topless|sexy|seductive|lewd|pin[- ]?up|lingerie|underwear|sex(?:ual)?\s*(?:act|scene|content|pose|position|image|photo|video)?|erotic|fetish|genitals?|penis|vagina|breasts?|nipples?|blow\s*job|oral\s+sex|masturbat(?:e|ion)|orgasm|hentai|explicit)\b/i;

export function validateImagePrompt(value) {
  const prompt = typeof value === "string" ? value.trim() : "";
  if (!prompt) return { error: "Describe the image you want to create." };
  if (prompt.length > 1500) return { error: "Keep image prompts to 1,500 characters or fewer." };
  if (BLOCKED_IMAGE_INTENT.test(prompt)) {
    return { error: "This image studio supports non-explicit creative work only. Try fantasy, characters, anime, gaming art, landscapes, or non-sexual 3D renders." };
  }
  return { prompt };
}

export const IMAGE_MODEL = "@cf/black-forest-labs/flux-1-schnell";
