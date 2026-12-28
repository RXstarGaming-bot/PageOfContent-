import test from "node:test";
import assert from "node:assert/strict";
import { buildMessages, getModelForMode, getReplyText, validateChatBody } from "../src/ai-core.js";

test("validates and defaults studio mode", () => {
  assert.equal(validateChatBody({ message: "hello" }).mode, "chat");
  assert.equal(validateChatBody({ message: " " }).error, "Write a message first.");
  assert.ok(validateChatBody({ message: "x".repeat(6001) }).error);
});

test("builds one POC identity and avoids duplicating the current message", () => {
  const messages = buildMessages({
    mode: "design",
    history: [{ role: "user", content: "hello" }],
    message: "hello"
  });
  assert.equal(messages.length, 2);
  assert.match(messages[0].content, /one unified creative intelligence product/i);
  assert.equal(messages[1].content, "hello");
});

test("selects optional specialist model with a default fallback", () => {
  assert.equal(getModelForMode({ AI_MODEL: "base", AI_MODEL_DESIGN: "visual" }, "design"), "visual");
  assert.equal(getModelForMode({ AI_MODEL: "base" }, "design"), "base");
});

test("extracts common Workers AI response shapes", () => {
  assert.equal(getReplyText({ response: "Hello" }), "Hello");
  assert.equal(getReplyText({ result: { response: "Hello" } }), "Hello");
  assert.equal(getReplyText({ choices: [{ message: { content: "Hello" } }] }), "Hello");
});

test("rejects oversized conversation history", () => {
  assert.ok(validateChatBody({
    message: "hello",
    history: Array.from({ length: 21 }, () => ({ role: "user", content: "x" }))
  }).error);
  assert.ok(validateChatBody({
    message: "hello",
    history: [{ role: "user", content: "x".repeat(4001) }]
  }).error);
});
