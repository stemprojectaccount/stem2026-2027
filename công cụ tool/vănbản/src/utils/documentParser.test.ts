import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blocksToPlainText,
  buildDocxFileName,
  countWordsInBlocks,
  filterHistoryItems,
  formatFileSize,
  normalizeBilingualSegments,
  normalizeDocumentBlocks,
  validateInputFile,
} from './documentParser';
import { buildDocxFromBlocks, buildDocxFromImageTranslation } from './docxBuilder';
import { HistoryItem } from '../types/document';

test('validateInputFile accepts valid PDF and image files and rejects invalid or oversized files', () => {
  assert.deepEqual(
    validateInputFile({ name: 'report.pdf', type: 'application/pdf', size: 1024 }, 'pdf'),
    { valid: true, kind: 'pdf' },
  );

  // Image dropped into PDF view routes cleanly as kind: 'image'
  assert.deepEqual(
    validateInputFile({ name: 'shot.png', type: 'image/png', size: 4096 }, 'pdf'),
    { valid: true, kind: 'image' },
  );

  const invalid = validateInputFile({ name: 'archive.zip', type: 'application/zip', size: 2048 }, 'any');
  assert.equal(invalid.valid, false);
  assert.ok(invalid.error && invalid.error.includes('PDF'));

  const oversized = validateInputFile(
    { name: 'huge.pdf', type: 'application/pdf', size: 25 * 1024 * 1024 },
    'pdf',
  );
  assert.equal(oversized.valid, false);
  assert.ok(oversized.error && oversized.error.includes('20 MB'));
});

test('normalizeDocumentBlocks cleans structured headings, bullets, and jagged tables', () => {
  const blocks = normalizeDocumentBlocks([
    { type: 'heading1', text: '  Báo cáo Tổng kết  ' },
    { type: 'bullet', text: 'Mục thứ nhất' },
    {
      type: 'table',
      rows: [
        ['Cột 1', 'Cột 2'],
        ['Giá trị A'],
      ],
    },
    { type: 'paragraph', text: '   ' },
  ]);

  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'heading1');
  assert.equal(blocks[0].text, 'Báo cáo Tổng kết');
  assert.equal(blocks[2].type, 'table');
  // Jagged row padded to 2 columns
  assert.deepEqual(blocks[2].rows[1], ['Giá trị A', '']);
  assert.equal(countWordsInBlocks(blocks), 14);
  assert.ok(blocksToPlainText(blocks).includes('• Mục thứ nhất'));
});

test('buildDocxFileName sanitizes characters and replaces original extension', () => {
  assert.equal(buildDocxFileName('Bao cao: 2026?.pdf'), 'Bao cao 2026.docx');
  assert.equal(buildDocxFileName('screenshot.png', 'dich-vi'), 'screenshot_dich-vi.docx');
  assert.equal(formatFileSize(1536), '1,5 KB');
});

test('normalizeBilingualSegments falls back cleanly when segments array is empty', () => {
  const segs = normalizeBilingualSegments([], 'Hello world', 'Xin chào thế giới');
  assert.equal(segs.length, 1);
  assert.equal(segs[0].original, 'Hello world');
  assert.equal(segs[0].translated, 'Xin chào thế giới');
});

test('filterHistoryItems filters by kind and Vietnamese search query', () => {
  const items: HistoryItem[] = [
    {
      id: 'h1',
      kind: 'pdf',
      title: 'Hợp đồng dịch vụ',
      createdAt: '2026-11-19T10:00:00.000Z',
      wordCount: 120,
      languageSummary: 'Tiếng Việt',
      data: {
        title: 'Hợp đồng dịch vụ',
        sourceFileName: 'hop-dong.pdf',
        fileSizeBytes: 5000,
        detectedLanguage: 'Tiếng Việt',
        targetLanguage: null,
        pageCountEstimate: 2,
        blocks: [{ id: 'b1', type: 'paragraph', text: 'Nội dung điều khoản thanh toán' }],
        createdAt: '2026-11-19T10:00:00.000Z',
      },
    },
    {
      id: 'h2',
      kind: 'image',
      title: 'Ảnh dán Ctrl+V',
      createdAt: '2026-11-19T11:00:00.000Z',
      wordCount: 30,
      languageSummary: 'Tiếng Anh → Tiếng Việt',
      data: {
        sourceLabel: 'Ảnh dán Ctrl+V',
        sourceMethod: 'paste',
        detectedLanguage: 'Tiếng Anh',
        targetLanguage: 'vi',
        originalText: 'Warning: battery low',
        translatedText: 'Cảnh báo: pin yếu',
        segments: [{ id: 's1', original: 'Warning: battery low', translated: 'Cảnh báo: pin yếu' }],
        createdAt: '2026-11-19T11:00:00.000Z',
      },
    },
  ];

  assert.equal(filterHistoryItems(items, 'pdf', '').length, 1);
  assert.equal(filterHistoryItems(items, 'image', 'pin yếu').length, 1);
  assert.equal(filterHistoryItems(items, 'all', 'thanh toán')[0].id, 'h1');
  assert.equal(filterHistoryItems(items, 'image', 'thanh toán').length, 0);
});

test('buildDocxFromBlocks and buildDocxFromImageTranslation generate valid OOXML ZIP (.docx) binaries', async () => {
  const pdfDocx = await buildDocxFromBlocks('Tài liệu kiểm thử', [
    { id: '1', type: 'heading1', text: 'Tiêu đề chính' },
    { id: '2', type: 'paragraph', text: 'Đoạn văn tiếng Việt có dấu đầy đủ.' },
    { id: '3', type: 'bullet', text: 'Ý thứ nhất' },
    {
      id: '4',
      type: 'table',
      rows: [
        ['Mục', 'Giá trị'],
        ['A', '100'],
      ],
    },
  ]);

  assert.ok(pdfDocx.byteLength > 1000, 'DOCX output should be non-trivial size');
  // OOXML .docx is a ZIP archive starting with PK\x03\x04
  assert.equal(pdfDocx[0], 0x50);
  assert.equal(pdfDocx[1], 0x4b);
  assert.equal(pdfDocx[2], 0x03);
  assert.equal(pdfDocx[3], 0x04);

  const imgDocx = await buildDocxFromImageTranslation(
    {
      sourceLabel: 'Ảnh dán Ctrl+V',
      sourceMethod: 'paste',
      detectedLanguage: 'Tiếng Anh',
      targetLanguage: 'vi',
      originalText: 'Welcome back',
      translatedText: 'Chào mừng trở lại',
      segments: [{ id: 's1', original: 'Welcome back', translated: 'Chào mừng trở lại' }],
      createdAt: new Date().toISOString(),
    },
    true,
  );

  assert.ok(imgDocx.byteLength > 1000);
  assert.equal(imgDocx[0], 0x50);
  assert.equal(imgDocx[1], 0x4b);
});
