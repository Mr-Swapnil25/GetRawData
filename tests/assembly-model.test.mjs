import assert from "node:assert/strict";
import test from "node:test";
import { assemblyView, modelMarkup } from "../src/lib/assembly-model.mjs";

test("shaft and collar project inside the plate throughout rotation and travel", () => {
  for (const travel of [0, 50, 100])
    for (let yaw = -180; yaw <= 180; yaw += 5) {
      const view = assemblyView(yaw, travel);
      assert.ok(view.faces.length > 50);
      assert.deepEqual(
        [...view.faces].sort((a, b) => a.depth - b.depth),
        view.faces,
      );
      for (const face of view.faces) {
        for (const [, x, y] of face.path.matchAll(/([\d.-]+),([\d.-]+)/g)) {
          assert.ok(
            Number(x) >= 0 &&
              Number(x) <= 640 &&
              Number(y) >= 0 &&
              Number(y) <= 300,
          );
        }
      }
    }
});

test("sliding the collar preserves the shaft and changes the rendered geometry", () => {
  const seated = assemblyView(-35, 0),
    exploded = assemblyView(-35, 100);
  assert.deepEqual(seated.shaft, exploded.shaft);
  assert.ok(exploded.collar.x > seated.collar.x + 100);
  assert.notEqual(modelMarkup(-35, 0), modelMarkup(-35, 100));
  assert.notEqual(modelMarkup(-35, 50), modelMarkup(25, 50));
});
