const test = require("node:test");
const assert = require("node:assert/strict");
const { detect, messageFor } = require("../moments");

const state = (overrides = {}) => ({
  goal: { done: 1, target: 7, claimed: false },
  q: { id: "today", rev: false, l: [false, false] },
  mood: { rev: false },
  tasks: [{ id: "task-1", done: false }],
  bucket: [{ id: "bucket-1", done: false }],
  capsules: [{ id: "capsule-1", open: false }],
  stash: [],
  ...overrides,
});

test("only celebrates a task when it changes from unfinished to done", () => {
  assert.equal(
    detect(state(), state({ tasks: [{ id: "task-1", done: true }] })),
    "task",
  );
  assert.equal(detect(state(), state()), null);
});

test("prioritizes the shared weekly goal over the task that completed it", () => {
  const before = state({ goal: { done: 6, target: 7, claimed: false } });
  const after = state({
    goal: { done: 7, target: 7, claimed: true },
    tasks: [{ id: "task-1", done: true }],
  });
  assert.equal(detect(before, after), "goal");
});

test("does not mistake a different question or a newly created locked capsule for a reveal", () => {
  const before = state();
  const after = state({
    q: { id: "tomorrow", rev: true, l: [true, true] },
    capsules: [
      { id: "capsule-1", open: false },
      { id: "capsule-2", open: false },
    ],
  });
  assert.equal(detect(before, after), "capsuleSaved");
});

test("selects a safe message at random boundaries and rejects unknown moments", () => {
  const first = messageFor("task", () => 0);
  assert.match(first, /promise|small thing|showed up/i);
  assert.equal(typeof messageFor("task", () => 1), "string");
  assert.notEqual(messageFor("task", () => 0, first), first);
  assert.equal(messageFor("unknown"), null);
});
