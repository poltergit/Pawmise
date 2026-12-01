const copy = {
  task: [
    "A tiny promise, kept. Your teamwork looks lovely.",
    "One small thing done, a little more room for joy.",
    "You showed up for each other. That counts.",
  ],
  bucket: [
    "A shared dream moved one step closer. Look at you go.",
    "One day, one little adventure at a time.",
  ],
  answer: [
    "Something honest, safely tucked away. That is a lovely kind of closeness.",
    "A little piece of your world is safe until you share it.",
  ],
  reveal: [
    "A little more of each other, now shared.",
    "You made space to understand each other a little better.",
  ],
  mood: [
    "You made room for how each other really feels.",
    "Showing up for the real stuff is its own kind of love.",
  ],
  capsule: [
    "A little note from your past selves found its way home.",
    "A small surprise, saved for just the right day.",
  ],
  capsuleSaved: [
    "A little surprise is tucked away for a future day.",
    "Future you has something sweet to look forward to.",
  ],
  coupon: [
    "A little treat, chosen with care. Enjoy when you are ready.",
    "A bit of joy is now officially on the calendar.",
  ],
  goal: [
    "A whole week of showing up for each other. That is worth celebrating.",
    "Little promises add up to something lovely. You did it.",
  ],
};

function messageFor(kind, random = Math.random, previous = null) {
  const options = copy[kind];
  if (!options) return null;
  const choices = options.length > 1 ? options.filter((message) => message !== previous) : options;
  const value = Number(random());
  const index = Math.min(
    choices.length - 1,
    Math.max(0, Math.floor((Number.isFinite(value) ? value : 0) * choices.length)),
  );
  return choices[index];
}

function detect(before, after) {
  if (!before || !after) return null;

  const oldGoal = before.goal || {},
    newGoal = after.goal || {};
  if (
    !oldGoal.claimed &&
    newGoal.claimed &&
    oldGoal.done < oldGoal.target &&
    newGoal.done >= newGoal.target
  )
    return "goal";

  const oldQuestion = before.q || {},
    newQuestion = after.q || {};
  if (oldQuestion.id === newQuestion.id) {
    if (!oldQuestion.rev && newQuestion.rev) return "reveal";
    if (
      !oldQuestion.rev &&
      newQuestion.l?.some((sealed, slot) => sealed && !oldQuestion.l?.[slot])
    )
      return "answer";
  }

  if (!before.mood?.rev && after.mood?.rev) return "mood";

  const oldCapsules = new Map((before.capsules || []).map((item) => [item.id, item]));
  if ((after.capsules || []).some((item) => item.open && !oldCapsules.get(item.id)?.open))
    return "capsule";

  const oldTasks = new Map((before.tasks || []).map((item) => [item.id, item.done]));
  if ((after.tasks || []).some((item) => item.done && !oldTasks.get(item.id)))
    return "task";

  const oldBucket = new Map((before.bucket || []).map((item) => [item.id, item.done]));
  if ((after.bucket || []).some((item) => item.done && !oldBucket.get(item.id)))
    return "bucket";

  const oldStash = new Set((before.stash || []).map((item) => item.id));
  if ((after.stash || []).some((item) => !oldStash.has(item.id))) return "coupon";

  const oldCapsuleIds = new Set(oldCapsules.keys());
  if ((after.capsules || []).some((item) => !oldCapsuleIds.has(item.id)))
    return "capsuleSaved";

  return null;
}

const api = { detect, messageFor };
if (typeof module !== "undefined" && module.exports) module.exports = api;
if (typeof window !== "undefined") window.PawmiseMoments = api;
