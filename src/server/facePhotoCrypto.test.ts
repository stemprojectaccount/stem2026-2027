import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  decryptFacePhoto,
  encryptFacePhoto,
  parseFacePhotoKey,
  sha256Hex,
  stripJpegExifAndValidate,
} from "./facePhotoCrypto";
import {
  FACE_LOCKOUT_MS,
  FACE_MAX_FAILURES,
  INITIAL_LOCKOUT_STATE,
  formatLockoutRemaining,
  isFaceLockedOut,
  normalizeLockoutState,
  recordFaceFailure,
  remainingLockoutMs,
  resetFaceLockout,
} from "../lib/faceLockout";

/** Builds a minimal valid JPEG binary with custom width, height, and optional APP1 EXIF / COM segments. */
function makeSyntheticJpeg(width: number, height: number, opts?: { exif?: string; comment?: string }): Buffer {
  const parts: Buffer[] = [Buffer.from([0xff, 0xd8])]; // SOI

  // APP0 JFIF
  parts.push(Buffer.from([0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00]));

  if (opts?.exif) {
    const payload = Buffer.from(`Exif\0\0${opts.exif}`, "utf8");
    const len = Buffer.alloc(2);
    len.writeUInt16BE(payload.length + 2, 0);
    parts.push(Buffer.from([0xff, 0xe1]), len, payload);
  }

  if (opts?.comment) {
    const payload = Buffer.from(opts.comment, "utf8");
    const len = Buffer.alloc(2);
    len.writeUInt16BE(payload.length + 2, 0);
    parts.push(Buffer.from([0xff, 0xfe]), len, payload);
  }

  // SOF0 with precision=8, height, width, 1 component
  const sof = Buffer.alloc(13);
  sof[0] = 0xff;
  sof[1] = 0xc0;
  sof.writeUInt16BE(11, 2);
  sof[4] = 8;
  sof.writeUInt16BE(height, 5);
  sof.writeUInt16BE(width, 7);
  sof[9] = 1;
  sof[10] = 1;
  sof[11] = 0x11;
  sof[12] = 0;
  parts.push(sof);

  // SOS + minimal scan bytes + EOI
  parts.push(Buffer.from([0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0x12, 0x34, 0x56, 0xff, 0xd9]));
  return Buffer.concat(parts);
}

test("FACE01: AES-256-GCM encrypts and decrypts back to the exact original JPEG bytes", () => {
  const key = crypto.randomBytes(32);
  const uid = "student_abc_123";
  const jpeg = makeSyntheticJpeg(256, 256);

  const { encrypted, sha256, keyVersion } = encryptFacePhoto(jpeg, key, uid);
  assert.equal(keyVersion, 1);
  assert.equal(sha256, sha256Hex(encrypted));
  assert.notEqual(encrypted.includes(jpeg), true, "ciphertext must not contain raw JPEG bytes");

  const decrypted = decryptFacePhoto(encrypted, key, uid);
  assert.deepEqual(decrypted, jpeg);

  // Random IV guarantees two encryptions of the same photo produce different ciphertexts
  const second = encryptFacePhoto(jpeg, key, uid);
  assert.notDeepEqual(second.encrypted, encrypted);
  assert.deepEqual(decryptFacePhoto(second.encrypted, key, uid), jpeg);
});

test("FACE02: wrong key fails decryption", () => {
  const keyA = crypto.randomBytes(32);
  const keyB = crypto.randomBytes(32);
  const uid = "student_key_test";
  const jpeg = makeSyntheticJpeg(128, 128);

  const { encrypted } = encryptFacePhoto(jpeg, keyA, uid);
  assert.throws(() => decryptFacePhoto(encrypted, keyB, uid));
});

test("FACE03: flipping any 1 byte (version, IV, authTag, or ciphertext) fails decryption", () => {
  const key = crypto.randomBytes(32);
  const uid = "student_tamper_test";
  const jpeg = makeSyntheticJpeg(200, 200);
  const { encrypted } = encryptFacePhoto(jpeg, key, uid);

  const positions = [
    0, // version byte
    1, // IV start
    12, // IV end
    13, // authTag start
    28, // authTag end
    29, // ciphertext start
    encrypted.length - 1, // ciphertext end
  ];

  for (const pos of positions) {
    const tampered = Buffer.from(encrypted);
    tampered[pos] ^= 0x01;
    assert.throws(
      () => decryptFacePhoto(tampered, key, uid),
      `Expected tampering at byte ${pos} to fail authentication`,
    );
  }
});

test("FACE04: swapping encrypted file to a different student uid fails AAD verification", () => {
  const key = crypto.randomBytes(32);
  const jpeg = makeSyntheticJpeg(160, 160);
  const { encrypted } = encryptFacePhoto(jpeg, key, "student_A");

  assert.throws(() => decryptFacePhoto(encrypted, key, "student_B"));
});

test("FACE05: parseFacePhotoKey accepts only valid 32-byte base64 keys", () => {
  const validRaw = crypto.randomBytes(32).toString("base64");
  const parsed = parseFacePhotoKey(validRaw);
  assert.ok(parsed && parsed.length === 32);

  assert.equal(parseFacePhotoKey(undefined), null);
  assert.equal(parseFacePhotoKey(""), null);
  assert.equal(parseFacePhotoKey("not-a-valid-key!"), null);
  assert.equal(parseFacePhotoKey(crypto.randomBytes(16).toString("base64")), null);
  assert.equal(parseFacePhotoKey(crypto.randomBytes(33).toString("base64")), null);
});

test("FACE06: stripJpegExifAndValidate strips EXIF/GPS/COM and enforces <=256x256 JPEG", () => {
  const withExif = makeSyntheticJpeg(256, 256, {
    exif: "GPSLatitude=21.0285N,Camera=Phone",
    comment: "secret-location",
  });
  assert.equal(withExif.includes(Buffer.from("GPSLatitude")), true);

  const res = stripJpegExifAndValidate(withExif, 256);
  assert.equal(res.width, 256);
  assert.equal(res.height, 256);
  assert.equal(res.cleanBuffer.includes(Buffer.from("GPSLatitude")), false, "EXIF GPS metadata must be stripped");
  assert.equal(res.cleanBuffer.includes(Buffer.from("secret-location")), false, "COM metadata must be stripped");
  assert.equal(res.cleanBuffer[0], 0xff);
  assert.equal(res.cleanBuffer[1], 0xd8);

  // Oversized image (>256px) must be rejected
  const oversized = makeSyntheticJpeg(320, 256);
  assert.throws(() => stripJpegExifAndValidate(oversized, 256));

  // Non-JPEG (e.g., PNG header) must be rejected
  assert.throws(() => stripJpegExifAndValidate(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])));
});

test("FACE07: 5 consecutive face login failures trigger 15-minute lockout and reset on expiry/success", () => {
  let state = INITIAL_LOCKOUT_STATE;
  const t0 = 1_700_000_000_000;

  for (let i = 1; i < FACE_MAX_FAILURES; i++) {
    const r = recordFaceFailure(state, t0 + i * 1000);
    assert.equal(r.locked, false);
    assert.equal(r.attemptsRemaining, FACE_MAX_FAILURES - i);
    state = r.next;
  }

  // 5th consecutive failure locks for 15 minutes
  const fifth = recordFaceFailure(state, t0 + 10_000);
  assert.equal(fifth.locked, true);
  assert.equal(fifth.attemptsRemaining, 0);
  assert.equal(fifth.retryAfterSec, 900);
  assert.equal(fifth.next.lockedUntil, t0 + 10_000 + FACE_LOCKOUT_MS);
  assert.equal(isFaceLockedOut(fifth.next, t0 + 11_000), true);
  assert.ok(remainingLockoutMs(fifth.next, t0 + 11_000) > 0);
  assert.match(formatLockoutRemaining(15 * 60_000), /15 phút/);

  // Unlocks automatically once 15 minutes pass
  const afterExpiry = normalizeLockoutState(fifth.next, t0 + 10_000 + FACE_LOCKOUT_MS);
  assert.equal(afterExpiry.failures, 0);
  assert.equal(afterExpiry.lockedUntil, 0);
  assert.equal(isFaceLockedOut(afterExpiry, t0 + 10_000 + FACE_LOCKOUT_MS), false);

  // Reset on success clears counter
  const reset = resetFaceLockout();
  assert.equal(reset.failures, 0);
  assert.equal(reset.lockedUntil, 0);
});
