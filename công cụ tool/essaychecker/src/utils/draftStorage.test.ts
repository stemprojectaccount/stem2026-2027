import test from 'node:test';
import assert from 'node:assert/strict';
import { Packer } from 'docx';
import {
  buildWordExportFilename,
  createEssayWordDocument,
  parseDraftPayload,
} from './draftStorage';

test('buildWordExportFilename converts Vietnamese and English titles into safe .docx filenames', () => {
  assert.equal(
    buildWordExportFilename('Giữ gìn trường lớp xanh, sạch!'),
    'giu-gin-truong-lop-xanh-sach.docx'
  );
  assert.equal(
    buildWordExportFilename('How Students Protect Environment'),
    'how-students-protect-environment.docx'
  );
  assert.equal(buildWordExportFilename('   '), 'bai-viet-essaychecker.docx');
});

test('createEssayWordDocument generates a valid OOXML .docx archive buffer', async () => {
  const doc = createEssayWordDocument(
    'Giữ gìn trường lớp xanh, sạch',
    'Đoạn mở bài tiếng Việt có dấu.\n\nSecond paragraph in English.'
  );
  const buffer = await Packer.toBuffer(doc);
  // Valid .docx files are ZIP archives starting with magic bytes "PK" (0x50 0x4B)
  assert.ok(buffer.length > 1000);
  assert.equal(buffer[0], 0x50);
  assert.equal(buffer[1], 0x4b);
});

test('parseDraftPayload validates JSON, language preference, and filters malformed criteria safely', () => {
  const valid = parseDraftPayload(
    JSON.stringify({
      title: 'Bài nghị luận',
      content: 'Nội dung mẫu.',
      language: 'en',
      criteria: [
        { id: '1', text: '  từ khóa  ' },
        { id: '2', text: '   ' },
        { bad: true },
      ],
      updatedAt: '2026-11-19T10:00:00.000Z',
    })
  );

  assert.ok(valid);
  assert.equal(valid.title, 'Bài nghị luận');
  assert.equal(valid.language, 'en');
  assert.equal(valid.criteria.length, 1);
  assert.equal(valid.criteria[0].text, 'từ khóa');

  // Legacy saved drafts without language default safely to 'auto'
  const legacy = parseDraftPayload(JSON.stringify({ title: 'Old', content: 'Text', criteria: [] }));
  assert.ok(legacy);
  assert.equal(legacy.language, 'auto');

  assert.equal(parseDraftPayload('{broken json'), null);
  assert.equal(parseDraftPayload(null), null);
});
