import test from "node:test";
import assert from "node:assert/strict";
import { IMAGE_MODEL, validateImagePrompt } from "../src/image-core.js";

test("accepts original non-explicit creative prompts", () => {
  assert.equal(validateImagePrompt("A floating fantasy city above the clouds").prompt, "A floating fantasy city above the clouds");
  assert.equal(validateImagePrompt("A stylized 3D render of a futuristic racing car").error, undefined);
});

test("rejects explicit sexual image requests", () => {
  for (const prompt of ["porn image", "Rule34 drawing", "explicit sexual scene", "nude portrait"]) {
    assert.ok(validateImagePrompt(prompt).error);
  }
});

test("validates prompt length and emptiness", () => {
  assert.ok(validateImagePrompt(" ").error);
  assert.ok(validateImagePrompt("x".repeat(1501)).error);
});

test("uses the documented Cloudflare FLUX image model", () => {
  assert.equal(IMAGE_MODEL, "@cf/black-forest-labs/flux-1-schnell");
});
