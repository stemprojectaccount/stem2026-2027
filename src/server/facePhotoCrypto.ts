import crypto from "node:crypto";

export const FACE_PHOTO_KEY_VERSION = 1;
export const FACE_PHOTO_MAX_DIM = 256;
export const FACE_PHOTO_MAX_BYTES = 150 * 1024; // 150 KB ceiling for a <=256x256 JPEG

const IV_BYTES = 12;
const TAG_BYTES = 16;
const HEADER_BYTES = 1 + IV_BYTES + TAG_BYTES; // version (1) + iv (12) + authTag (16)

/** Parse a 32-byte base64 AES-256 key from FACE_PHOTO_KEY. Never throws or logs key material. */
export function parseFacePhotoKey(raw: string | undefined | null): Buffer | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Base64 of 32 bytes is 44 chars (with "=" padding) or 43 chars (unpadded).
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(trimmed)) return null;
  const buf = Buffer.from(trimmed, "base64");
  if (buf.length !== 32) return null;
  // Reject non-canonical base64 strings that silently ignore garbage bytes
  if (buf.toString("base64").replace(/=+$/, "") !== trimmed.replace(/=+$/, "")) return null;
  return buf;
}

function buildAad(uid: string, keyVersion: number): Buffer {
  return Buffer.from(`smile-face-photo:v${keyVersion}:${uid}`, "utf8");
}

export interface EncryptedFacePhoto {
  encrypted: Buffer;
  sha256: string;
  keyVersion: number;
}

/**
 * Encrypts a face JPEG buffer with AES-256-GCM bound to the student's uid via AAD.
 * Binary layout: [version:1][iv:12][authTag:16][ciphertext:N]
 */
export function encryptFacePhoto(
  plainJpeg: Buffer,
  key: Buffer,
  uid: string,
  keyVersion = FACE_PHOTO_KEY_VERSION,
): EncryptedFacePhoto {
  if (!Buffer.isBuffer(plainJpeg) || plainJpeg.length === 0) {
    throw new Error("Empty face photo buffer");
  }
  if (!Buffer.isBuffer(key) || key.length !== 32) {
    throw new Error("Invalid AES-256 key length");
  }
  if (!uid || typeof uid !== "string") {
    throw new Error("Missing uid for AAD binding");
  }
  if (!Number.isInteger(keyVersion) || keyVersion < 1 || keyVersion > 255) {
    throw new Error("Invalid key version");
  }

  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(buildAad(uid, keyVersion));
  const ciphertext = Buffer.concat([cipher.update(plainJpeg), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const encrypted = Buffer.concat([Buffer.from([keyVersion]), iv, authTag, ciphertext]);
  const sha256 = crypto.createHash("sha256").update(encrypted).digest("hex");
  return { encrypted, sha256, keyVersion };
}

/**
 * Decrypts a face photo produced by encryptFacePhoto().
 * Throws if key is wrong, uid does not match AAD, or any byte was tampered with.
 */
export function decryptFacePhoto(encrypted: Buffer, key: Buffer, uid: string): Buffer {
  if (!Buffer.isBuffer(encrypted) || encrypted.length <= HEADER_BYTES) {
    throw new Error("Invalid encrypted face photo payload");
  }
  if (!Buffer.isBuffer(key) || key.length !== 32) {
    throw new Error("Invalid AES-256 key length");
  }
  if (!uid || typeof uid !== "string") {
    throw new Error("Missing uid for AAD verification");
  }

  const keyVersion = encrypted[0];
  if (keyVersion !== FACE_PHOTO_KEY_VERSION) {
    throw new Error(`Unsupported key version: ${keyVersion}`);
  }

  const iv = encrypted.subarray(1, 1 + IV_BYTES);
  const authTag = encrypted.subarray(1 + IV_BYTES, HEADER_BYTES);
  const ciphertext = encrypted.subarray(HEADER_BYTES);

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(buildAad(uid, keyVersion));
  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

export function sha256Hex(data: Buffer): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

export interface ValidatedJpegResult {
  cleanBuffer: Buffer;
  width: number;
  height: number;
}

/**
 * Verifies JPEG magic bytes, checks dimensions (<= maxDim x maxDim), and strips EXIF/XMP/comment
 * metadata segments (APP1..APP15 except JFIF APP0, plus COM) as defense-in-depth on the server.
 */
export function stripJpegExifAndValidate(buf: Buffer, maxDim = FACE_PHOTO_MAX_DIM): ValidatedJpegResult {
  if (!Buffer.isBuffer(buf) || buf.length < 4 || buf.length > FACE_PHOTO_MAX_BYTES) {
    throw new Error("Invalid JPEG size");
  }
  if (buf[0] !== 0xff || buf[1] !== 0xd8) {
    throw new Error("Not a valid JPEG image");
  }

  const keptChunks: Buffer[] = [buf.subarray(0, 2)]; // SOI
  let offset = 2;
  let width = 0;
  let height = 0;
  let sawSos = false;

  while (offset < buf.length) {
    if (buf[offset] !== 0xff) {
      throw new Error("Malformed JPEG marker");
    }
    // Skip fill 0xFF bytes
    while (offset < buf.length && buf[offset] === 0xff) offset++;
    if (offset >= buf.length) break;
    const marker = buf[offset++];

    // Standalone markers without length
    if (marker === 0xd9) {
      keptChunks.push(Buffer.from([0xff, 0xd9]));
      break;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      keptChunks.push(Buffer.from([0xff, marker]));
      continue;
    }

    if (offset + 2 > buf.length) {
      throw new Error("Truncated JPEG segment");
    }
    const segLen = buf.readUInt16BE(offset);
    if (segLen < 2 || offset + segLen > buf.length) {
      throw new Error("Invalid JPEG segment length");
    }

    const segStart = offset - 2;
    const segEnd = offset + segLen;

    // SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15 contain image dimensions
    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);
    if (isSof) {
      if (segLen < 7) throw new Error("Truncated JPEG SOF");
      height = buf.readUInt16BE(offset + 3);
      width = buf.readUInt16BE(offset + 5);
    }

    // Start of Scan (0xDA): keep header + entire entropy-coded scan stream to EOI
    if (marker === 0xda) {
      sawSos = true;
      keptChunks.push(buf.subarray(segStart));
      break;
    }

    // Strip EXIF/XMP/IPTC/ICC/comments: APP1..APP15 (0xE1..0xEF) and COM (0xFE)
    const isMetadataSegment = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
    if (!isMetadataSegment) {
      keptChunks.push(buf.subarray(segStart, segEnd));
    }

    offset = segEnd;
  }

  if (!sawSos || width <= 0 || height <= 0) {
    throw new Error("Incomplete JPEG structure");
  }
  if (width > maxDim || height > maxDim) {
    throw new Error(`JPEG dimensions exceed ${maxDim}x${maxDim}`);
  }

  return {
    cleanBuffer: Buffer.concat(keptChunks),
    width,
    height,
  };
}
