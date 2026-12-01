const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

function readGlb(file) {
  const bytes = fs.readFileSync(file);
  assert.equal(bytes.toString("ascii", 0, 4), "glTF");
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  let offset = 12;
  while (offset < bytes.length) {
    const length = bytes.readUInt32LE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    offset += 8;
    if (type === "JSON") return JSON.parse(bytes.toString("utf8", offset, offset + length));
    offset += length;
  }
  throw new Error("GLB has no JSON chunk");
}

test("the shipped retriever is rigged and includes interactive animation clips", () => {
  const gltf = readGlb(path.join(__dirname, "..", "models", "golden_retriever_pet.glb"));
  assert.equal(gltf.asset.version, "2.0");
  assert.ok(gltf.skins.some((skin) => skin.joints.length > 4));
  const names = new Set(gltf.animations.map((animation) => animation.name));
  for (const name of ["Idle", "Walk", "Jump", "Tail_Wag", "Play_Excited", "Sleep", "Eat", "Paw_Shake", "Head_Tilt"])
    assert.ok(names.has(name), `missing animation: ${name}`);
});
