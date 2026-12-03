import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTranslationPrompt,
  classifyUploadedFile,
  MAX_TRANSLATE_CHARS,
  validateTranslatePayload,
} from './translationHelpers';

test('classifyUploadedFile distinguishes docx, legacy doc, text/md, and unsupported files', () => {
  assert.equal(classifyUploadedFile('bao-cao.docx', ''), 'docx');
  assert.equal(
    classifyUploadedFile(
      'document',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ),
    'docx'
  );
  assert.equal(classifyUploadedFile('old-file.doc', 'application/msword'), 'legacy-doc');
  assert.equal(classifyUploadedFile('notes.txt', 'text/plain'), 'text');
  assert.equal(classifyUploadedFile('readme.md', ''), 'text');
  assert.equal(classifyUploadedFile('photo.png', 'image/png'), 'unsupported');
});

test('validateTranslatePayload accepts valid payload and rejects empty, oversized, or unknown language', () => {
  const ok = validateTranslatePayload({
    text: 'Xin chào thế giới',
    sourceLang: 'auto',
    targetLang: 'en',
    tone: 'formal',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.data?.targetLang, 'en');
  assert.equal(ok.data?.tone, 'formal');

  const empty = validateTranslatePayload({ text: '   ', sourceLang: 'auto', targetLang: 'en' });
  assert.equal(empty.valid, false);

  const tooLong = validateTranslatePayload({
    text: 'a'.repeat(MAX_TRANSLATE_CHARS + 1),
    sourceLang: 'auto',
    targetLang: 'en',
  });
  assert.equal(tooLong.valid, false);

  const badLang = validateTranslatePayload({
    text: 'Hello',
    sourceLang: 'auto',
    targetLang: 'xx',
  });
  assert.equal(badLang.valid, false);
});

test('buildTranslationPrompt includes target language, tone instruction, and preserves user content', () => {
  const prompt = buildTranslationPrompt({
    text: '1. Xin chào\nhttps://example.com',
    sourceLang: 'vi',
    targetLang: 'en',
    tone: 'concise',
  });

  assert.equal(prompt.systemInstruction.includes('English'), true);
  assert.equal(prompt.systemInstruction.includes('Vietnamese'), true);
  assert.equal(prompt.systemInstruction.includes('concise'), true);
  assert.equal(prompt.userContent, '1. Xin chào\nhttps://example.com');
});
