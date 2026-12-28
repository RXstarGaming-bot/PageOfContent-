import test from "node:test";
import assert from "node:assert/strict";
import { buildMessages, getModelForMode, getReplyText, isDisallowedSearchIntent, shouldSearchWeb, validateChatBody } from "../src/ai-core.js";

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
  assert.match(messages[0].content, /one unified general-purpose creative intelligence product/i);
  assert.equal(messages[1].content, "hello");
});

test("does not blanket-block neutral adult-topic information", () => {
  const system = buildMessages({ message: "Explain the history of adult entertainment as a media industry." })[0].content;
  assert.match(system, /do not treat a topic keyword.*as automatically disallowed/i);
  assert.match(system, /neutral, non-explicit factual/i);
  assert.match(system, /instead of issuing a blanket refusal/i);
  assert.match(system, /do not provide explicit sexual content/i);
});

test("answers neutral adult-industry and platform questions without keyword-only refusal", () => {
  const system = buildMessages({
    message: "Explain the history of OnlyFans and Rule34 as online culture topics, without explicit content."
  })[0].content;
  assert.match(system, /not automatically disallowed/i);
  assert.match(system, /Neutral, non-explicit questions/i);
  assert.match(system, /not by themselves a reason to refuse/i);
  assert.match(system, /Do not moralize or issue a blanket refusal/i);
});

test("keeps adult-content access and explicit generation outside the supported scope", () => {
  const system = buildMessages({ message: "Find explicit adult images." })[0].content;
  assert.match(system, /do not provide pornography/i);
  assert.match(system, /links or directions to adult content or services/i);
  assert.match(system, /Do not sexualize minors/i);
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

test("automatically identifies live-research questions but blocks explicit-content discovery", () => {
  assert.equal(shouldSearchWeb("Who's Mia Khalifa"), true);
  assert.equal(shouldSearchWeb("Lunabarbiedoll"), true);
  assert.equal(shouldSearchWeb("Hi"), false);
  assert.equal(shouldSearchWeb("Angela White sucking dick"), false);
  assert.equal(isDisallowedSearchIntent("Find porn videos"), true);
  assert.equal(isDisallowedSearchIntent("Explain the history of the adult entertainment industry"), false);
});

test("keeps age-restricted discovery out of live search while allowing neutral education", () => {
  assert.equal(shouldSearchWeb("Find an online casino"), false);
  assert.equal(shouldSearchWeb("Where can I buy a vape"), false);
  assert.equal(shouldSearchWeb("Find a gun shop"), false);
  assert.equal(shouldSearchWeb("What is the history of casino regulation"), true);
  assert.equal(shouldSearchWeb("Explain the risks of nicotine"), false);
});
