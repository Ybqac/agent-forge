// Tests for plugins/agent-forge/hooks-zcode/hooks.json.
// Run: node --test scripts/hooks-json.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pluginDir = path.join(root, "plugins", "agent-forge");
const hooks = JSON.parse(fs.readFileSync(path.join(pluginDir, "hooks-zcode", "hooks.json"), "utf8"));

// ZCode tests a UserPromptSubmit matcher against the prompt wrapped in exactly this JSON string
// (zcode.cjs: T4a builds it through BMo, qMo runs `new RegExp(matcher)` over it).
const asZCodeSeesIt = (prompt) =>
  JSON.stringify({ message: { content: [{ text: prompt, type: "text" }], role: "user" } });

const promptHooks = hooks.hooks.UserPromptSubmit || [];
const matcher = promptHooks[0]?.matcher;

test("every matcher in hooks.json compiles (an invalid one never matches, silently)", () => {
  for (const groups of Object.values(hooks.hooks)) {
    for (const group of groups) {
      if (group.matcher !== undefined) assert.doesNotThrow(() => new RegExp(group.matcher));
    }
  }
});

test("the UserPromptSubmit hook has a matcher, so it does not spawn on every prompt", () => {
  assert.ok(promptHooks.length > 0, "no UserPromptSubmit hook is registered");
  assert.equal(typeof matcher, "string");
});

test("the matcher fires on messages that correct the agent", () => {
  const re = new RegExp(matcher);
  for (const prompt of [
    "不对，这里的逻辑应该是先校验再写库",
    "你理解错了，这个接口是幂等的",
    "这里错了，边界条件没处理",
    "不是这样，应该走另一条路",
    "that's wrong, the hook never runs",
    "the test went wrong because of the order",
    "Why did you delete the test?",
    "Incorrect — the order is reversed",
    "stop doing that",
  ]) {
    assert.match(asZCodeSeesIt(prompt), re, prompt);
  }
});

test("the matcher stays silent on ordinary messages", () => {
  const re = new RegExp(matcher);
  for (const prompt of [
    "给时间线导出加水印，并支持多段视频拼接",
    "这样写对不对？",
    "把按钮改成蓝色",
    "继续",
    "没错，就这样做",
    "the test is failing on line 12",
    "please continue",
  ]) {
    assert.doesNotMatch(asZCodeSeesIt(prompt), re, prompt);
  }
});
