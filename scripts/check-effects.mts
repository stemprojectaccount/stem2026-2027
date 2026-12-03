// Shared effects layer (src/lib/effects.ts): off with our switch, the support profile's "Bớt hiệu ứng", or a saved "off".
// Run: npm run check:effects
import assert from "node:assert/strict";
const store: Record<string, string> = {};
const classes = new Set<string>();
Object.assign(globalThis, {
  localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
  document: { documentElement: { classList: { contains: (c: string) => classes.has(c) } } },
});
const { resolveEffects, effectsAllowed } = await import("../src/lib/effects.ts");
assert.equal(resolveEffects([], true), true);
assert.equal(resolveEffects([], false), false);
assert.equal(resolveEffects(["ss-effects-off"], true), false);
assert.equal(resolveEffects(["ss-reduce-motion-chon"], true), false);
store.smartstudy_effects = "on";
assert.equal(effectsAllowed(), true);
classes.add("ss-effects-off");
assert.equal(effectsAllowed(), false);
classes.clear(); classes.add("ss-reduce-motion-chon");
assert.equal(effectsAllowed(), false);
classes.clear(); store.smartstudy_effects = "off";
assert.equal(effectsAllowed(), false);
console.log("effects OK");
