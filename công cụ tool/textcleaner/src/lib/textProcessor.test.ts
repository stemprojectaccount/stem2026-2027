import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanAllFormatting,
  collapseSpaces,
  computeTextStats,
  countMatchingLines,
  createHistory,
  deduplicateLines,
  extractLinks,
  filterLinesByKeyword,
  numberLines,
  pushHistory,
  removeExtraBlankLines,
  SAMPLE_MESSY_TEXT,
  sortLines,
  splitListItems,
  stripLinePrefixes,
  toCsvContent,
  undoHistory,
  unwrapPdfLines,
} from './textProcessor';

test('computeTextStats accurately counts Vietnamese words, chars, lines, and links', () => {
  const empty = computeTextStats('');
  assert.equal(empty.words, 0);
  assert.equal(empty.charsWithSpaces, 0);
  assert.equal(empty.charsWithoutSpaces, 0);
  assert.equal(empty.lines, 0);
  assert.equal(empty.linksCount, 0);

  const sample = 'Xin chào thế giới\nXem https://example.com và www.example.com.';
  const stats = computeTextStats(sample);
  assert.equal(stats.words, 8);
  assert.equal(stats.lines, 2);
  assert.equal(stats.nonEmptyLines, 2);
  assert.equal(stats.linksCount, 2);
  assert.equal(stats.uniqueLinksCount, 2);
  assert.equal(stats.charsWithSpaces, sample.length);
  assert.equal(stats.charsWithoutSpaces, sample.replace(/\s/g, '').length);
});

test('collapseSpaces collapses multiple spaces and tabs while keeping newlines', () => {
  const input = '  Xin   chào\t\tbạn  \n  Dòng   thứ   hai   ';
  const result = collapseSpaces(input);
  assert.equal(result.changed, true);
  assert.equal(result.text, 'Xin chào bạn\nDòng thứ hai');
});

test('removeExtraBlankLines collapses multiple blank lines to one or removes all', () => {
  const input = '\n\nĐoạn 1\n\n\n\nĐoạn 2\n\n';
  const keepOne = removeExtraBlankLines(input, false);
  assert.equal(keepOne.text, 'Đoạn 1\n\nĐoạn 2');

  const removeAll = removeExtraBlankLines(input, true);
  assert.equal(removeAll.text, 'Đoạn 1\nĐoạn 2');
});

test('unwrapPdfLines joins broken mid-sentence lines while preserving paragraphs and list items', () => {
  const input = [
    'Đây là một câu dài bị ngắt',
    'xuống dòng khi copy từ PDF',
    'với từ bị ngắt gạch-',
    'nối ở cuối dòng.',
    '',
    '- Mục danh sách 1',
    '- Mục danh sách 2',
  ].join('\n');

  const result = unwrapPdfLines(input);
  assert.equal(result.changed, true);
  assert.equal(
    result.text,
    [
      'Đây là một câu dài bị ngắt xuống dòng khi copy từ PDF với từ bị ngắt gạchnối ở cuối dòng.',
      '',
      '- Mục danh sách 1',
      '- Mục danh sách 2',
    ].join('\n')
  );
});

test('cleanAllFormatting cleans SAMPLE_MESSY_TEXT in one pass', () => {
  const result = cleanAllFormatting(SAMPLE_MESSY_TEXT);
  assert.equal(result.changed, true);
  assert.equal(result.text.includes('   '), false);
  assert.equal(result.text.includes('\n\n\n'), false);
  assert.equal(
    result.text.includes(
      'Trong quá trình đọc tài liệu định dạng PDF, các đoạn văn thường bị ngắt dòng đột ngột giữa câu khiến việc chỉnh sửa và trích dẫn trở nên mất thời gian.'
    ),
    true
  );
});

test('extractLinks detects http, https, www, strips trailing punctuation, and deduplicates', () => {
  const input =
    'Truy cập https://example.com/a, (http://test.vn/page). Hoặc www.google.com! Lặp lại https://example.com/a/';
  const all = extractLinks(input, false);
  assert.equal(all.length, 4);
  assert.equal(all[0].raw, 'https://example.com/a');
  assert.equal(all[1].raw, 'http://test.vn/page');
  assert.equal(all[2].raw, 'www.google.com');
  assert.equal(all[2].href, 'https://www.google.com');

  const deduped = extractLinks(input, true);
  assert.equal(deduped.length, 3);
  assert.equal(deduped[0].count, 2);
});

test('splitListItems splits semicolon and comma lists cleanly', () => {
  const input = 'Việc cần làm: Đọc sách; Ghi chú; Ôn tập';
  const result = splitListItems(input);
  assert.equal(result.text, 'Việc cần làm:\nĐọc sách\nGhi chú\nÔn tập');
});

test('numberLines and stripLinePrefixes are idempotent and reversible', () => {
  const input = 'Táo\nCam\nXoài';
  const numbered = numberLines(input);
  assert.equal(numbered.text, '1. Táo\n2. Cam\n3. Xoài');

  const reNumbered = numberLines(numbered.text);
  assert.equal(reNumbered.text, '1. Táo\n2. Cam\n3. Xoài');

  const stripped = stripLinePrefixes(numbered.text);
  assert.equal(stripped.text, input);
});

test('sortLines uses Vietnamese collation and deduplicateLines removes duplicates', () => {
  const input = 'Đào\nAn\nDương\nAn\nBình';
  const deduped = deduplicateLines(input);
  assert.equal(deduped.text, 'Đào\nAn\nDương\nBình');

  const asc = sortLines(deduped.text, 'asc');
  assert.equal(asc.text, 'An\nBình\nDương\nĐào');

  const desc = sortLines(deduped.text, 'desc');
  assert.equal(desc.text, 'Đào\nDương\nBình\nAn');
});

test('filterLinesByKeyword filters case-insensitively and counts matches', () => {
  const input = 'Tài liệu Toán học\nLink Hóa học\nTài liệu Vật lý';
  assert.equal(countMatchingLines(input, 'tài liệu'), 2);

  const kept = filterLinesByKeyword(input, 'tài liệu', 'keep');
  assert.equal(kept.text, 'Tài liệu Toán học\nTài liệu Vật lý');

  const excluded = filterLinesByKeyword(input, 'tài liệu', 'exclude');
  assert.equal(excluded.text, 'Link Hóa học');
});

test('toCsvContent produces UTF-8 BOM CSV with RFC 4180 escaping', () => {
  const csv = toCsvContent('Mục 1, có dấu phẩy\nMục "2" có ngoặc');
  assert.equal(csv.startsWith('\uFEFFSTT,Noi_dung\r\n'), true);
  assert.equal(csv.includes('1,"Mục 1, có dấu phẩy"'), true);
  assert.equal(csv.includes('2,"Mục ""2"" có ngoặc"'), true);
});

test('HistoryState supports multi-step push and undo with maxSteps limit', () => {
  let state = createHistory('v0', 3);
  state = pushHistory(state, 'v1');
  state = pushHistory(state, 'v1'); // no-op
  state = pushHistory(state, 'v2');
  state = pushHistory(state, 'v3');
  state = pushHistory(state, 'v4'); // trims v0 due to maxSteps=3

  assert.equal(state.present, 'v4');
  assert.deepEqual(state.past, ['v1', 'v2', 'v3']);

  state = undoHistory(state);
  assert.equal(state.present, 'v3');
  state = undoHistory(state);
  assert.equal(state.present, 'v2');
  state = undoHistory(state);
  assert.equal(state.present, 'v1');
  state = undoHistory(state); // past empty -> unchanged
  assert.equal(state.present, 'v1');
});
