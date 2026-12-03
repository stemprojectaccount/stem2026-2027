import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareUrl,
  buildTxtContent,
  buildTxtFilename,
  decodePortablePayload,
  encodePortablePayload,
  formatRemainingTime,
  formatShareCode,
  generateShareCode,
  isStrictGeneratedCode,
  isValidShareCodeFormat,
  normalizeShareCode,
  parseShareLocation,
} from './shareCodec';
import { extractUrls, tokenizeTextWithUrls } from './urlExtractor';
import { ShareStore } from '../../server/shareStore';

test('share code generation and normalization', () => {
  const code = generateShareCode();
  assert.equal(code.length, 6);
  assert.equal(isStrictGeneratedCode(code), true);

  assert.equal(normalizeShareCode('  hoc-202  '), 'HOC202');
  assert.equal(formatShareCode('hoc202'), 'HOC-202');
  assert.equal(isValidShareCodeFormat('HOC-202'), true);
  assert.equal(isValidShareCodeFormat('AB12'), false);
  assert.equal(isValidShareCodeFormat('AB12@#'), false);
});

test('share URL building and location parsing', () => {
  assert.equal(
    buildShareUrl('https://quickshare.example/', 'hoc-202'),
    'https://quickshare.example/?c=HOC202'
  );

  assert.deepEqual(parseShareLocation('/', '?c=K7M4P9'), {
    type: 'code',
    value: 'K7M4P9',
  });
  assert.deepEqual(parseShareLocation('/s/HOC-202', ''), {
    type: 'code',
    value: 'HOC-202',
  });
  assert.deepEqual(parseShareLocation('/', '?p=abc123'), {
    type: 'portable',
    value: 'abc123',
  });
  assert.deepEqual(parseShareLocation('/', ''), { type: 'none' });
});

test('portable payload round-trip preserves Vietnamese UTF-8 and checks expiry', () => {
  const now = 1_700_000_000_000;
  const record = {
    code: 'K7M4P9',
    title: 'Đề cương ôn tập Toán 8',
    content: 'Xem tài liệu tại https://vi.wikipedia.org/wiki/Định_lý_Pytago',
    mode: 'allow-copy' as const,
    createdAt: now,
    expiresAt: now + 60 * 60 * 1000,
  };

  const token = encodePortablePayload(record);
  const decoded = decodePortablePayload(token, now + 1000);
  assert.equal(decoded.ok, true);
  if (decoded.ok) {
    assert.equal(decoded.share.title, record.title);
    assert.equal(decoded.share.content, record.content);
    assert.equal(decoded.share.mode, 'allow-copy');
  }

  const expired = decodePortablePayload(token, now + 2 * 60 * 60 * 1000);
  assert.equal(expired.ok, false);
  if (!expired.ok) {
    assert.equal(expired.reason, 'EXPIRED');
  }

  const corrupted = decodePortablePayload('not-valid-base64!!!', now);
  assert.equal(corrupted.ok, false);
});

test('URL extractor extracts safe unique links and trims trailing punctuation', () => {
  const sample = [
    'Tài liệu 1: https://developer.mozilla.org/vi/docs/Web,',
    'Tài liệu 2: (https://vi.wikipedia.org/wiki/Toán_học).',
    'Lặp lại: https://developer.mozilla.org/vi/docs/Web',
    'Link không có giao thức: www.w3.org/WAI/',
    'Không hợp lệ: javascript:alert(1)',
  ].join('\n');

  const urls = extractUrls(sample);
  assert.equal(urls.length, 3);
  assert.equal(urls[0].href, 'https://developer.mozilla.org/vi/docs/Web');
  assert.equal(urls[0].host, 'developer.mozilla.org');
  assert.equal(urls[1].host, 'vi.wikipedia.org');
  assert.equal(urls[1].displayUrl, 'https://vi.wikipedia.org/wiki/Toán_học');
  assert.equal(urls[2].href, 'https://www.w3.org/WAI/');

  const tokens = tokenizeTextWithUrls('Mở https://example.com/a, rồi xem tiếp.');
  assert.equal(tokens.length, 3);
  assert.equal(tokens[0].type, 'text');
  assert.equal(tokens[1].type, 'url');
  assert.equal(tokens[1].href, 'https://example.com/a');
  assert.equal(tokens[2].value, ', rồi xem tiếp.');
});

test('txt filename and remaining time formatting', () => {
  assert.equal(
    buildTxtFilename({ code: 'HOC202', title: 'Đề cương Ôn tập tuần 12' }),
    'de-cuong-on-tap-tuan-12-hoc202.txt'
  );
  assert.equal(buildTxtFilename({ code: 'HOC202', title: '' }), 'quickshare-hoc202.txt');
  assert.match(buildTxtContent({ title: 'Ghi chú', content: 'Xin chào' }), /^Ghi chú\n=+\n\nXin chào$/);

  const base = 1_700_000_000_000;
  assert.equal(formatRemainingTime(base - 1000, base), 'Đã hết hạn');
  assert.equal(formatRemainingTime(base + 15 * 60 * 1000, base), 'Còn 15 phút');
  assert.equal(formatRemainingTime(base + 2 * 60 * 60 * 1000, base), 'Còn 2 giờ');
});

test('ShareStore validates empty input, resolves active/not-found/expired, and isolates forked copies', () => {
  let clock = 1_700_000_000_000;
  const store = new ShareStore({ persistPath: null, now: () => clock });

  const emptyResult = store.create({
    title: 'Trống',
    content: '   \n  ',
    mode: 'read-only',
    ttlMinutes: 60,
  });
  assert.equal(emptyResult.ok, false);
  if (!emptyResult.ok) {
    assert.equal(emptyResult.errorCode, 'EMPTY_CONTENT');
  }

  const created = store.create({
    title: 'Ghi chú gốc',
    content: 'Nội dung ban đầu https://example.com',
    mode: 'allow-copy',
    ttlMinutes: 15,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const fetched = store.getByCode(formatShareCode(created.share.code));
  assert.equal(fetched.ok, true);
  if (fetched.ok) {
    assert.equal(fetched.share.content, 'Nội dung ban đầu https://example.com');
  }

  // Forking creates a brand-new code and leaves original untouched
  const forked = store.create({
    title: 'Bản sao đã sửa',
    content: 'Nội dung bản sao mới',
    mode: 'read-only',
    ttlMinutes: 60,
    sourceCode: created.share.code,
  });
  assert.equal(forked.ok, true);
  if (!forked.ok) return;

  assert.notEqual(forked.share.code, created.share.code);
  assert.equal(forked.share.sourceCode, created.share.code);

  const originalAfterFork = store.getByCode(created.share.code);
  assert.equal(originalAfterFork.ok, true);
  if (originalAfterFork.ok) {
    assert.equal(originalAfterFork.share.content, 'Nội dung ban đầu https://example.com');
  }

  // Missing code returns NOT_FOUND
  const missing = store.getByCode('ZZZ999');
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.equal(missing.errorCode, 'NOT_FOUND');
  }

  // Advancing clock past 15 minutes returns EXPIRED
  clock += 16 * 60 * 1000;
  const expired = store.getByCode(created.share.code);
  assert.equal(expired.ok, false);
  if (!expired.ok) {
    assert.equal(expired.errorCode, 'EXPIRED');
  }
});
