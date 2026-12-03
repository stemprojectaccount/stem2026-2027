// Self-check for the hand-sign classifier (src/lib/handSigns.ts) with made-up hand landmarks.
// Run: npm run check:handsigns
import assert from "node:assert/strict";
import { fingersUp, makeDebouncer, signOf } from "../src/lib/handSigns.ts";

/** 21 landmarks of an upright hand with the given fingers (index..pinky) up. y grows downwards. */
function hand(up: boolean[]) {
  const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.7 }));
  [[8, 6], [12, 10], [16, 14], [20, 18]].forEach(([tip, pip], i) => {
    lm[pip].y = 0.5;
    lm[tip].y = up[i] ? 0.3 : 0.6;
  });
  return lm;
}

assert.equal(fingersUp(hand([true, false, false, false])), 1);
assert.equal(fingersUp(hand([true, true, true, true])), 4);
assert.equal(signOf("Pointing_Up", 0.9, hand([true, false, false, false])), "1");
assert.equal(signOf("Victory", 0.9, hand([true, true, false, false])), "2");
assert.equal(signOf("None", 0.5, hand([true, true, true, false])), "3");
assert.equal(signOf("None", 0.5, hand([true, true, true, true])), "4");
assert.equal(signOf("Thumb_Up", 0.8, hand([false, false, false, false])), "up");
assert.equal(signOf("Thumb_Down", 0.8, hand([false, false, false, false])), "down");
assert.equal(signOf("Open_Palm", 0.8, hand([true, true, true, true])), "palm");
assert.equal(signOf("ILoveYou", 0.8, hand([true, false, false, true])), "ily");
assert.equal(signOf("Closed_Fist", 0.9, hand([false, false, false, false])), null);
assert.equal(signOf("None", 0.5, hand([false, false, false, false])), null);
assert.equal(signOf("Thumb_Up", 0.4, hand([false, false, false, false])), null); // unsure: no action
assert.equal(signOf("Thumb_Up", 0.9, undefined), null); // no hand

// fires once after 3 frames, not again while held, again after the hand changes
const d = makeDebouncer(3);
assert.deepEqual(["2", "2", "2", "2", "2"].map((s) => d(s as "2")), [null, null, "2", null, null]);
assert.deepEqual([null, "2", "2", "2"].map((s) => d(s as "2" | null)), [null, null, null, "2"]);
assert.deepEqual(["up", "2", "up", "up", "up"].map((s) => d(s as "up")), [null, null, null, null, "up"]);

console.log("handsigns ok");
