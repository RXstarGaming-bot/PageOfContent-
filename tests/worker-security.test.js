import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

const makeEnv = (overrides = {}) => ({
  AI: { run: async () => ({ response: "POC AI test reply" }) },
  CHAT_LIMITER: { limit: async () => ({ success: true }) },
  ASSETS: { fetch: async () => new Response("asset") },
  ...overrides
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
