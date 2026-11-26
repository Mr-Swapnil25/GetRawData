import test from "node:test";
import assert from "node:assert/strict";
test("optional study storage requires consent, respects withdrawal, expiry and clearing from another tab", async () => {
  const map = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (k) => map.get(k),
      setItem: (k, v) => map.set(k, v),
      removeItem: (k) => map.delete(k),
    },
  });
  const { currentChoice, setChoice, savedStudy, rememberStudy } =
    await import("../src/lib/preferences.mjs");
  rememberStudy("align");
  assert.equal(map.size, 0);
  setChoice(true);
  rememberStudy("align");
  assert.equal(savedStudy(), "align");
  setChoice(false);
  assert.equal(savedStudy(), undefined);
  assert.equal(currentChoice(), false);
  map.clear();
  assert.equal(currentChoice(), undefined);
  setChoice(true);
  const [k, v] = [...map.entries()][0];
  map.set(k, JSON.stringify({ ...JSON.parse(v), until: 1 }));
  assert.equal(currentChoice(), undefined);
  assert.equal(map.size, 0);
  delete globalThis.localStorage;
});
