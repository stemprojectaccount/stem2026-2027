import {
  decodePortablePayload,
  isValidShareCodeFormat,
  normalizeShareCode,
  parseShareLocation,
} from './shareCodec';
import { extractUrls } from './urlExtractor';
import type {
  CreateShareInput,
  CreateShareResult,
  RecentShareEntry,
  ShareLookupResult,
  ShareRecord,
} from './types';

const RECENT_STORAGE_KEY = 'quickshare.recent.v1';
const MAX_RECENT_ITEMS = 12;

/**
 * Creates a new immutable share on the QuickShare backend.
 */
export async function createShare(input: CreateShareInput): Promise<CreateShareResult> {
  if (!input.content || input.content.trim().length === 0) {
    return {
      ok: false,
      errorCode: 'EMPTY_CONTENT',
      message: 'Bạn chưa nhập nội dung cần chia sẻ. Hãy dán ghi chú hoặc đường link vào ô soạn thảo.',
    };
  }

  try {
    const response = await fetch('/api/shares', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const data = (await response.json()) as CreateShareResult;
    if (!response.ok && data && !data.ok) {
      return data;
    }
    return data;
  } catch {
    return {
      ok: false,
      errorCode: 'NETWORK_ERROR',
      message: 'Không thể kết nối tới máy chủ tạo mã lúc này. Hãy thử lại sau ít giây.',
    };
  }
}

/**
 * Fetches an existing share by its short code.
 */
export async function fetchShareByCode(rawCode: string): Promise<ShareLookupResult> {
  const normalized = normalizeShareCode(rawCode);
  if (!normalized) {
    return {
      ok: false,
      errorCode: 'INVALID_CODE',
      message: 'Bạn chưa nhập mã chia sẻ. Hãy nhập 6 ký tự từ thiết bị gửi.',
    };
  }

  if (!isValidShareCodeFormat(normalized)) {
    return {
      ok: false,
      errorCode: 'INVALID_CODE',
      code: normalized,
      message: 'Mã chia sẻ gồm đúng 6 chữ cái hoặc chữ số (ví dụ: HOC-202). Hãy kiểm tra lại từng ký tự.',
    };
  }

  try {
    const response = await fetch(`/api/shares/${encodeURIComponent(normalized)}`);
    const data = (await response.json()) as ShareLookupResult;
    return data;
  } catch {
    return {
      ok: false,
      errorCode: 'NETWORK_ERROR',
      code: normalized,
      message: 'Không thể tải nội dung lúc này do mất kết nối. Hãy kiểm tra mạng và thử lại.',
    };
  }
}

/**
 * Resolves a share directly from current browser location (?c=CODE, /s/CODE, or portable ?p=...).
 */
export async function resolveShareFromLocation(
  pathname: string,
  search: string,
  hash = ''
): Promise<ShareLookupResult | null> {
  const parsed = parseShareLocation(pathname, search, hash);
  if (parsed.type === 'none' || !parsed.value) {
    return null;
  }

  if (parsed.type === 'portable') {
    const decoded = decodePortablePayload(parsed.value);
    if (!decoded.ok) {
      if (decoded.reason === 'EXPIRED') {
        return {
          ok: false,
          errorCode: 'EXPIRED',
          expiredAt: decoded.expiredAt,
          message: 'Đường link chia sẻ này đã hết thời hạn hiệu lực.',
        };
      }
      return {
        ok: false,
        errorCode: 'INVALID_PAYLOAD',
        message: 'Đường link chia sẻ bị thiếu hoặc hỏng dữ liệu. Hãy nhờ người gửi tạo lại link mới.',
      };
    }
    return { ok: true, share: decoded.share, source: 'portable' };
  }

  return fetchShareByCode(parsed.value);
}

/**
 * Safe local recent-share history stored strictly on the current device.
 */
export function loadRecentShares(): RecentShareEntry[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is RecentShareEntry =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as RecentShareEntry).code === 'string' &&
        typeof (item as RecentShareEntry).expiresAt === 'number'
    );
  } catch {
    return [];
  }
}

export function saveRecentShare(
  record: ShareRecord,
  role: 'created' | 'viewed'
): RecentShareEntry[] {
  const existing = loadRecentShares();
  const normalized = normalizeShareCode(record.code);
  const firstLine =
    record.content
      .split('\n')
      .map((line) => line.trim())
      .find((line) => line.length > 0) ?? '';

  const entry: RecentShareEntry = {
    code: normalized,
    title: record.title.trim(),
    preview: firstLine.slice(0, 96),
    mode: record.mode,
    expiresAt: record.expiresAt,
    savedAt: Date.now(),
    role,
    linkCount: extractUrls(record.content).length,
  };

  const next = [entry, ...existing.filter((item) => item.code !== normalized)].slice(
    0,
    MAX_RECENT_ITEMS
  );

  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / sandbox restrictions
  }
  return next;
}

export function removeRecentShare(code: string): RecentShareEntry[] {
  const normalized = normalizeShareCode(code);
  const next = loadRecentShares().filter((item) => item.code !== normalized);
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage restrictions
  }
  return next;
}

export function clearRecentShares(): RecentShareEntry[] {
  try {
    window.localStorage.removeItem(RECENT_STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
  return [];
}
