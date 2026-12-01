const test = require("node:test");
const assert = require("node:assert");
const Pet3D = require("../pet3d.js");

test("the imported dog grows through the existing level stages", () => {
  assert.deepEqual([1, 2, 3, 5, 6, 9, 10, 25].map(Pet3D.stageOf), [
    0, 0, 1, 1, 2, 2, 3, 3,
  ]);
  const scales = [1, 3, 6, 10].map(Pet3D.stageScale);
  assert.ok(scales.every((scale, index) => index === 0 || scale > scales[index - 1]));
  assert.equal(scales[3], 1);
});

test("pet activity maps to the uploaded model's named animation clips", () => {
  assert.equal(Pet3D.moodAnimation(0), "Idle");
  assert.equal(Pet3D.moodAnimation(1), "Walk");
  assert.equal(Pet3D.moodAnimation(2), "Play_Excited");
  assert.equal(Pet3D.moodAnimation(3), "Sleep");
  assert.ok(Pet3D.animationNames.includes("Paw_Shake"));
  assert.ok(Pet3D.animationNames.includes("Eat"));
});
