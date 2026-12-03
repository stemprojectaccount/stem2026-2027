import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_FILTER_VALUE,
  DEFAULT_FILTER_STATE,
  SEED_FORMULAS,
  applyImportedFormulas,
  createFormula,
  deleteFormula,
  filterFormulas,
  getPriorityCount,
  getSubjectSummaries,
  getTopicsForSubject,
  hasValidationErrors,
  normalizeTextForSearch,
  parseFormulasFromJson,
  serializeFormulasToJson,
  sortFormulas,
  togglePriority,
  updateFormula,
  validateFormulaDraft,
} from './index';

test('normalizeTextForSearch strips Vietnamese diacritics and đ/Đ', () => {
  assert.equal(normalizeTextForSearch('Định luật Ôm cho đoạn mạch'), 'dinh luat om cho doan mach');
  assert.equal(normalizeTextForSearch('  Hóa   học  '), 'hoa hoc');
});

test('filterFormulas matches accent-insensitive queries across all fields', () => {
  const byUnaccented = filterFormulas(SEED_FORMULAS, {
    ...DEFAULT_FILTER_STATE,
    query: 'dinh luat om',
  });
  assert.equal(byUnaccented.length, 1);
  assert.equal(byUnaccented[0].id, 'phys-ohm-law');

  const byExpressionSymbol = filterFormulas(SEED_FORMULAS, {
    ...DEFAULT_FILTER_STATE,
    query: '24,79',
  });
  assert.equal(byExpressionSymbol.length, 1);
  assert.equal(byExpressionSymbol[0].id, 'chem-mol-mass-volume');

  const noMatch = filterFormulas(SEED_FORMULAS, {
    ...DEFAULT_FILTER_STATE,
    query: 'khongtontai999',
  });
  assert.equal(noMatch.length, 0);
});

test('filterFormulas composes subject, topic, and priority filters accurately', () => {
  const mathOnly = filterFormulas(SEED_FORMULAS, {
    ...DEFAULT_FILTER_STATE,
    subject: 'Toán học',
  });
  assert.equal(mathOnly.length, 4);

  const mathAlgebra = filterFormulas(SEED_FORMULAS, {
    ...DEFAULT_FILTER_STATE,
    subject: 'Toán học',
    topic: 'Đại số',
  });
  assert.equal(mathAlgebra.length, 2);

  const mathPriority = filterFormulas(SEED_FORMULAS, {
    ...DEFAULT_FILTER_STATE,
    subject: 'Toán học',
    priorityOnly: true,
  });
  assert.equal(mathPriority.length, 2);
  assert.ok(mathPriority.every((item) => item.isPriority));
});

test('CRUD operations create, update, toggle priority, and delete cleanly', () => {
  const created = createFormula(
    SEED_FORMULAS,
    {
      subject: 'Vật lý',
      topic: 'Áp suất',
      title: 'Áp suất chất lỏng',
      expression: 'p = d × h',
      explanation: 'p là áp suất (Pa), d là trọng lượng riêng (N/m³), h là độ sâu (m).',
      example: 'Nước có d = 10 000 N/m³, độ sâu h = 2 m ⇒ p = 20 000 Pa.',
      isPriority: false,
    },
    '2026-10-01T00:00:00.000Z',
    'phys-pressure'
  );
  assert.equal(created.length, SEED_FORMULAS.length + 1);
  assert.equal(created[0].id, 'phys-pressure');

  const toggled = togglePriority(created, 'phys-pressure');
  assert.equal(toggled[0].isPriority, true);
  assert.equal(getPriorityCount(toggled), getPriorityCount(SEED_FORMULAS) + 1);

  const updated = updateFormula(
    toggled,
    'phys-pressure',
    {
      subject: 'Vật lý',
      topic: 'Áp suất',
      title: 'Áp suất cột chất lỏng',
      expression: 'p = d × h',
      explanation: 'Áp dụng cho chất lỏng đứng yên.',
      example: 'p = 10 000 × 1,5 = 15 000 Pa.',
    },
    '2026-10-03T00:00:00.000Z'
  );
  assert.equal(updated[0].title, 'Áp suất cột chất lỏng');
  assert.equal(updated[0].isPriority, true);

  const deleted = deleteFormula(updated, 'phys-pressure');
  assert.equal(deleted.length, SEED_FORMULAS.length);
});

test('validateFormulaDraft rejects blank required fields', () => {
  const emptyErrors = validateFormulaDraft({
    subject: '   ',
    topic: '',
    title: '',
    expression: '',
    explanation: '',
    example: '',
  });
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.subject);
  assert.ok(emptyErrors.topic);
  assert.ok(emptyErrors.title);
  assert.ok(emptyErrors.expression);
  assert.ok(emptyErrors.explanation);
  assert.ok(emptyErrors.example);

  const validErrors = validateFormulaDraft({
    subject: 'Toán học',
    topic: 'Hình học',
    title: 'Diện tích tam giác',
    expression: 'S = (a × h) / 2',
    explanation: 'a là cạnh đáy, h là chiều cao tương ứng.',
    example: 'a = 6 cm, h = 4 cm ⇒ S = 12 cm².',
  });
  assert.equal(hasValidationErrors(validErrors), false);
});

test('subject and topic summaries stay sorted and counted accurately', () => {
  const summaries = getSubjectSummaries(SEED_FORMULAS);
  assert.equal(summaries.length, 4);
  const physicsTopics = getTopicsForSubject(SEED_FORMULAS, 'Vật lý');
  assert.equal(physicsTopics.length, 2);
  const allTopics = getTopicsForSubject(SEED_FORMULAS, ALL_FILTER_VALUE);
  assert.ok(allTopics.length >= 7);
});

test('JSON export/import round-trips, rejects bad JSON, and handles merge/replace', () => {
  const json = serializeFormulasToJson(SEED_FORMULAS.slice(0, 2), '2026-10-01T00:00:00.000Z');
  const parsed = parseFormulasFromJson(json);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.entries.length, 2);
  assert.equal(parsed.entries[0].id, SEED_FORMULAS[0].id);

  const invalidSyntax = parseFormulasFromJson('{ bad json');
  assert.equal(invalidSyntax.ok, false);
  assert.ok(invalidSyntax.error);

  const missingFields = parseFormulasFromJson(
    JSON.stringify([{ title: 'Thiếu trường' }])
  );
  assert.equal(missingFields.ok, false);
  assert.equal(missingFields.warnings.length, 1);

  const imported = parseFormulasFromJson(
    JSON.stringify([
      {
        id: 'custom-new-1',
        subject: 'Sinh học',
        topic: 'Di truyền',
        title: 'Nguyên tắc bổ sung ADN',
        expression: 'A = T ; G = X',
        explanation: 'Trong phân tử ADN mạch kép, A liên kết với T, G liên kết với X.',
        example: 'Nếu A = 300 nuclêôtit thì T = 300 nuclêôtit.',
      },
    ])
  );
  assert.equal(imported.ok, true);

  const merged = applyImportedFormulas(SEED_FORMULAS, imported.entries, 'merge');
  assert.equal(merged.addedCount, 1);
  assert.equal(merged.updatedCount, 0);
  assert.equal(merged.nextEntries.length, SEED_FORMULAS.length + 1);

  const replaced = applyImportedFormulas(SEED_FORMULAS, imported.entries, 'replace');
  assert.equal(replaced.nextEntries.length, 1);
  assert.equal(replaced.nextEntries[0].id, 'custom-new-1');
});

test('sortFormulas orders by newest added, title (A-Z), and last edited without mutating input', () => {
  const sample = [
    {
      ...SEED_FORMULAS[0],
      id: 'item-old-edited',
      title: 'Định luật Ôm',
      createdAt: '2026-09-01T08:00:00.000Z',
      updatedAt: '2026-10-15T10:00:00.000Z',
    },
    {
      ...SEED_FORMULAS[1],
      id: 'item-newest',
      title: 'Áp suất chất lỏng',
      createdAt: '2026-10-10T09:00:00.000Z',
      updatedAt: '2026-10-10T09:00:00.000Z',
    },
    {
      ...SEED_FORMULAS[2],
      id: 'item-middle',
      title: 'Công suất điện',
      createdAt: '2026-09-20T09:00:00.000Z',
      updatedAt: '2026-09-25T09:00:00.000Z',
    },
  ];
  const originalOrder = sample.map((item) => item.id);

  const byNewest = sortFormulas(sample, 'newest');
  assert.deepEqual(
    byNewest.map((item) => item.id),
    ['item-newest', 'item-middle', 'item-old-edited']
  );

  const byTitle = sortFormulas(sample, 'title-asc');
  assert.deepEqual(
    byTitle.map((item) => item.id),
    ['item-newest', 'item-middle', 'item-old-edited']
  );

  const byLastEdited = sortFormulas(sample, 'last-edited');
  assert.deepEqual(
    byLastEdited.map((item) => item.id),
    ['item-old-edited', 'item-newest', 'item-middle']
  );

  // Original input array must not be mutated
  assert.deepEqual(
    sample.map((item) => item.id),
    originalOrder
  );
});
