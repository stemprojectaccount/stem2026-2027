// "Hiệu ứng chuyển động" switch: on unless the student saved "off"; the OS reduced-motion setting is ignored (src/lib/motionPref.ts, Task 25).
// Run: npm run check:motion
import assert from "node:assert/strict";
const store: Record<string, string> = {};
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
  matchMedia: () => ({ matches: true }), // OS / Windows "Animation effects" off ⇒ prefers-reduced-motion: reduce
});
const { resolveMotion, getMotionOn } = await import("../src/lib/motionPref.ts");
assert.equal(resolveMotion(null), true);
assert.equal(resolveMotion("on"), true);
assert.equal(resolveMotion("off"), false);
assert.equal(resolveMotion("rác"), true);
assert.equal(getMotionOn(), true, "OS reduce + nothing chosen ⇒ effects on");
store.smartstudy_effects = "off";
assert.equal(getMotionOn(), false, "OS reduce + switch off ⇒ effects off");
console.log("motion pref OK");
