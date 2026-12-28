import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const makeEnv = (overrides = {}) => ({
  AI: { run: async () => ({ response: "POC AI test reply" }) },
  CHAT_LIMITER: { limit: async () => ({ success: true }) },
  ASSETS: { fetch: async () => new Response("asset") },
  ...overrides
});

const postImage = (body, extraHeaders = {}) => new Request("https://pocai.test/api/image", {
  method: "POST",
  headers: { "content-type": "application/json", "cf-connecting-ip": "203.0.113.10", ...extraHeaders },
  body
});

const post = (body, extraHeaders = {}) => new Request("https://pocai.test/api/chat", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "cf-connecting-ip": "203.0.113.10",
    ...extraHeaders
  },
  body
});

test("chat refuses requests when the rate limiter is missing", async () => {
  const response = await worker.fetch(post(JSON.stringify({ message: "hello" })), makeEnv({ CHAT_LIMITER: undefined }));
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, "RATE_LIMITER_UNAVAILABLE");
});

test("chat returns 429 when the configured rate limiter blocks a request", async () => {
  const env = makeEnv({ CHAT_LIMITER: { limit: async () => ({ success: false }) } });
  const response = await worker.fetch(post(JSON.stringify({ message: "hello" })), env);
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "60");
});

test("chat rejects requests without the Cloudflare client IP header", async () => {
  const request = new Request("https://pocai.test/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message: "hello" })
  });
  const response = await worker.fetch(request, makeEnv());
  assert.equal(response.status, 400);
});

test("chat rejects non-JSON and oversized requests before inference", async () => {
  const env = makeEnv();
  const wrongType = await worker.fetch(post("hello", { "content-type": "text/plain" }), env);
  assert.equal(wrongType.status, 415);

  const oversized = await worker.fetch(post("{}", { "content-length": "65537" }), env);
  assert.equal(oversized.status, 413);
});

test("chat succeeds after passing the rate limit and input checks", async () => {
  const response = await worker.fetch(post(JSON.stringify({ message: "hello", mode: "chat" })), makeEnv());
  assert.equal(response.status, 200);
  assert.equal((await response.json()).reply, "POC AI test reply");
});

test("health reports rate limiting separately from authentication", async () => {
  const response = await worker.fetch(new Request("https://pocai.test/api/health"), makeEnv());
  const health = await response.json();
  assert.equal(health.security.chatRateLimitConfigured, true);
  assert.equal(health.security.authenticationConfigured, false);
});

test("web research stays disabled unless explicitly enabled in deployment config", async () => {
  let searchCalled = false;
  const env = makeEnv({
    AI: {
      run: async () => ({ response: "POC AI test reply" }),
      websearch: async () => { searchCalled = true; return Response.json({ items: [] }); }
    }
  });
  const response = await worker.fetch(post(JSON.stringify({ message: "Who's Mia Khalifa" })), env);
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(searchCalled, false);
  assert.equal(data.research.used, false);
});

test("enabled web research grounds identity answers and returns source links", async () => {
  let capturedMessages = [];
  const env = makeEnv({
    WEB_SEARCH_ENABLED: "true",
    WEB_SEARCH_PROVIDER: "ceramic",
    AI: {
      websearch: async options => {
        assert.equal(options.gatewayId, "default");
        assert.equal(options.provider, "ceramic");
        return Response.json({ items: [{ title: "Example profile", url: "https://example.com/profile", description: "Public profile summary" }] });
      },
      run: async (_model, options) => {
        capturedMessages = options.messages;
        return { response: "This is a sourced answer [1]." };
      }
    }
  });
  const response = await worker.fetch(post(JSON.stringify({ message: "Who's Mia Khalifa" })), env);
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.research.used, true);
  assert.equal(data.sources.length, 1);
  assert.equal(data.sources[0].url, "https://example.com/profile");
  assert.ok(capturedMessages.some(message => String(message.content).includes("LIVE WEB SEARCH RESULTS")));
});

test("explicit-content discovery is not sent to the web search provider", async () => {
  let searchCalled = false;
  const env = makeEnv({
    WEB_SEARCH_ENABLED: "true",
    AI: {
      websearch: async () => { searchCalled = true; return Response.json({ items: [] }); },
      run: async () => ({ response: "I can help with non-explicit public information instead." })
    }
  });
  const response = await worker.fetch(post(JSON.stringify({ message: "Angela White sucking dick" })), env);
  assert.equal(response.status, 200);
  assert.equal(searchCalled, false);
});


test("image generation remains disabled until explicitly enabled", async () => {
  let imageCalled = false;
  const env = makeEnv({ AI: { run: async () => { imageCalled = true; return { image: "aGVsbG8=" }; } } });
  const response = await worker.fetch(postImage(JSON.stringify({ prompt: "A fantasy castle" })), env);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, "IMAGE_GENERATION_DISABLED");
  assert.equal(imageCalled, false);
});

test("enabled image generation returns a generated image", async () => {
  let model = "";
  const env = makeEnv({
    IMAGE_GENERATION_ENABLED: "true",
    AI: { run: async (name, options) => { model = name; assert.equal(options.steps, 4); return { image: "aGVsbG8=" }; } }
  });
  const response = await worker.fetch(postImage(JSON.stringify({ prompt: "A floating fantasy city" })), env);
  const imageBytes = new Uint8Array(await response.arrayBuffer());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/jpeg");
  assert.equal(response.headers.get("x-pocai-image-model"), "@cf/black-forest-labs/flux-1-schnell");
  assert.deepEqual(Array.from(imageBytes), [104, 101, 108, 108, 111]);
  assert.equal(model, "@cf/black-forest-labs/flux-1-schnell");
});

test("explicit image requests are rejected before the image model runs", async () => {
  let imageCalled = false;
  const env = makeEnv({
    IMAGE_GENERATION_ENABLED: "true",
    AI: { run: async () => { imageCalled = true; return { image: "aGVsbG8=" }; } }
  });
  const response = await worker.fetch(postImage(JSON.stringify({ prompt: "Rule34 explicit image" })), env);
  assert.equal(response.status, 400);
  assert.equal((await response.json()).code, "IMAGE_PROMPT_REJECTED");
  assert.equal(imageCalled, false);
});
