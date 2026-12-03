import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeEssay, detectLanguage, formatReadingTime } from './index';
import { SAMPLE_ENGLISH_ESSAY, SAMPLE_ESSAY } from '../data/sampleEssay';

test('empty input returns zeroed metrics and no issues', () => {
  const result = analyzeEssay('   \n\n  ', [{ id: '1', text: 'nghị luận' }]);
  assert.equal(result.metrics.wordCount, 0);
  assert.equal(result.metrics.sentenceCount, 0);
  assert.equal(result.metrics.paragraphCount, 0);
  assert.equal(result.metrics.readingTimeSeconds, 0);
  assert.equal(formatReadingTime(result.metrics.readingTimeSeconds), '0 phút');
  assert.equal(result.issues.length, 0);
  assert.equal(result.criteria.length, 1);
  assert.equal(result.criteria[0].status, 'missing');
});

test('auto-detects Vietnamese and English essays accurately', () => {
  assert.equal(detectLanguage('Học tập là hành trình lâu dài của mỗi học sinh.'), 'vi');
  assert.equal(detectLanguage('Students should read books every day to improve writing.'), 'en');
  assert.equal(
    analyzeEssay('Students should read books every day.', [], { language: 'auto' }).detectedLanguage,
    'en'
  );
  assert.equal(
    analyzeEssay('Students should read books every day.', [], { language: 'vi' }).detectedLanguage,
    'vi'
  );
});

test('counts words, sentences, paragraphs, and reading time accurately for Vietnamese prose', () => {
  const text = [
    'Học tập là hành trình lâu dài. Mỗi ngày đều cần cố gắng!',
    'Bạn đã đọc kỹ đề bài chưa? Hãy lập dàn ý trước khi viết.',
  ].join('\n\n');

  const result = analyzeEssay(text);
  assert.equal(result.metrics.paragraphCount, 2);
  assert.equal(result.metrics.sentenceCount, 4);
  assert.equal(result.metrics.wordCount, 27);
  assert.equal(formatReadingTime(result.metrics.readingTimeSeconds), 'Dưới 1 phút');
  assert.equal(result.issues.length, 0);
});

test('does not falsely split abbreviations or decimal numbers', () => {
  const text = 'Tại TP. Hà Nội, điểm trung bình đạt 8.5 điểm trong học kỳ này.';
  const result = analyzeEssay(text);
  assert.equal(result.metrics.sentenceCount, 1);
  assert.equal(result.issues.length, 0);
});

test('detects lowercase Vietnamese diacritic start, spacing issues, and missing punctuation with suggested fixes', () => {
  const text = 'đọc sách mỗi ngày giúp mở rộng vốn từ . chúng ta nên dành mười lăm phút mỗi tối,sau bữa ăn để đọc sách';
  const result = analyzeEssay(text);

  const capIssues = result.issues.filter((i) => i.category === 'capitalization');
  const punctIssues = result.issues.filter((i) => i.category === 'punctuation');
  const spacingIssues = result.issues.filter((i) => i.category === 'spacing');

  assert.equal(capIssues.length, 2);
  assert.equal(capIssues[0].suggestedFix, 'Đ');
  assert.equal(capIssues[1].suggestedFix, 'C');
  assert.equal(punctIssues.length, 1);
  assert.ok(punctIssues[0].suggestedFix?.endsWith('.'));
  assert.equal(spacingIssues.length, 2);
  assert.ok(spacingIssues.every((i) => i.fixSteps.length >= 1 && Boolean(i.suggestedFix)));
});

test('detects English grammar, spelling, article, pronoun, modal, and agreement mistakes with fix guides', () => {
  const text =
    'Today, i dont like a apple or an university becuase they is can to make more better results with much students.';
  const result = analyzeEssay(text, [], { language: 'en' });

  const grammarIssues = result.issues.filter((i) => i.category === 'grammar');
  const fixes = new Map(grammarIssues.map((i) => [i.wrongText, i.suggestedFix]));

  assert.equal(fixes.get('i'), 'I');
  assert.equal(fixes.get('dont'), "don't");
  assert.equal(fixes.get('a apple'), 'an apple');
  assert.equal(fixes.get('an university'), 'a university');
  assert.equal(fixes.get('becuase'), 'because');
  assert.equal(fixes.get('they is'), 'they are');
  assert.equal(fixes.get('can to'), 'can');
  assert.equal(fixes.get('more better'), 'better');
  assert.equal(fixes.get('much students'), 'many students');
  assert.ok(grammarIssues.every((i) => i.fixSteps.length >= 1));
});

test('allows valid English articles with silent h and consonant-sound u', () => {
  const text = 'I waited for an hour at a university with an honest friend.';
  const result = analyzeEssay(text, [], { language: 'en' });
  assert.equal(result.issues.length, 0);
});

test('detects overly long sentences above threshold', () => {
  const longSentence =
    'Khi học sinh biết chủ động lập kế hoạch học tập khoa học kết hợp với việc rèn luyện thể thao đều đặn mỗi buổi chiều sau giờ tan trường và hạn chế sử dụng điện thoại thông minh vào ban đêm thì sức khỏe lẫn kết quả học tập đều tiến bộ rõ rệt.';
  const result = analyzeEssay(longSentence, [], { maxSentenceWords: 30 });

  const longIssues = result.issues.filter((i) => i.category === 'long_sentence');
  assert.equal(longIssues.length, 1);
  assert.ok((longIssues[0].count ?? 0) > 30);
  assert.ok(longIssues[0].fixSteps.length >= 2);
});

test('detects adjacent duplicate words while allowing Vietnamese reduplicatives', () => {
  const text = 'Cơn gió nhẹ nhẹ thổi qua sân trường. Bài viết viết còn hơi vội vàng.';
  const result = analyzeEssay(text);

  const repeatIssues = result.issues.filter((i) => i.category === 'repetition');
  assert.equal(repeatIssues.length, 1);
  assert.equal(repeatIssues[0].wrongText, 'viết viết');
  assert.equal(repeatIssues[0].suggestedFix, 'viết');
});

test('matches both Vietnamese and English sample essays thoroughly', () => {
  const viResult = analyzeEssay(SAMPLE_ESSAY.content, SAMPLE_ESSAY.criteria);
  assert.equal(viResult.detectedLanguage, 'vi');
  assert.equal(viResult.summary.matchedCriteriaCount, 4);
  assert.ok(viResult.summary.mechanicsCount >= 3); // lowercase + missing period + extra space before dot

  const enResult = analyzeEssay(SAMPLE_ENGLISH_ESSAY.content, SAMPLE_ENGLISH_ESSAY.criteria);
  assert.equal(enResult.detectedLanguage, 'en');
  assert.equal(enResult.summary.matchedCriteriaCount, 4);
  assert.ok(enResult.summary.grammarCount >= 5); // enviroment, a important, i, can to, dont, they is
  assert.ok(enResult.summary.longSentenceCount >= 1);
  assert.ok(enResult.summary.repetitionCount >= 1);
});

test('detects academic, formal, casual, and neutral tones in English essays', () => {
  const shortResult = analyzeEssay('Hello world.', [], { language: 'en' });
  assert.equal(shortResult.tone.style, 'neutral');

  const academicText =
    'Recent research demonstrates a significant correlation between daily reading habits and academic performance. Furthermore, empirical evidence indicates that structured vocabulary analysis contributes to stronger written arguments. In conclusion, these factors consequently improve student outcomes.';
  const academicResult = analyzeEssay(academicText, [], { language: 'en' });
  assert.equal(academicResult.tone.style, 'academic');
  assert.ok(academicResult.tone.signals.length >= 1);
  assert.ok(academicResult.tone.feedback.length >= 1);

  const formalText =
    'Dear Principal, we respectfully propose a school-wide program to maintain clean classrooms and promote environmental responsibility among students. Thank you for your cooperation and support in improving our community.';
  const formalResult = analyzeEssay(formalText, [], { language: 'en' });
  assert.equal(formalResult.tone.style, 'formal');

  const casualText =
    "Hey guys! I'm super excited because our class trip is gonna be awesome! We don't have to bring tons of stuff, just chill and have fun!";
  const casualResult = analyzeEssay(casualText, [], { language: 'en' });
  assert.equal(casualResult.tone.style, 'casual');
  assert.ok(casualResult.tone.feedback.length >= 1);
});

test('detects academic, formal, and casual tones in Vietnamese essays', () => {
  const viAcademic =
    'Trên thực tế, phân tích nguyên nhân và hệ quả của ô nhiễm rác thải nhựa cho thấy tác động lâu dài tới hệ sinh thái. Tuy nhiên, bên cạnh đó, các nghiên cứu và dẫn chứng khoa học cũng chứng minh nhiều giải pháp phát triển bền vững. Do đó, từ đó ta rút ra luận điểm quan trọng cho nhận thức cộng đồng.';
  assert.equal(analyzeEssay(viAcademic, [], { language: 'vi' }).tone.style, 'academic');

  const viFormal =
    'Kính gửi thầy cô và tập thể học sinh, mỗi thành viên trong nhà trường cần nêu cao ý thức tự giác và trách nhiệm giữ gìn vệ sinh chung. Sự chủ động của chúng ta sẽ góp phần xây dựng môi trường học tập văn minh, tích cực.';
  assert.equal(analyzeEssay(viFormal, [], { language: 'vi' }).tone.style, 'formal');

  const viCasual =
    'Các bạn ơi! Hôm nay tụi mình đi dã ngoại vui lắm luôn nhé! Không khí siêu mát mẻ, kiểu như đi nghỉ dưỡng ấy, thích lắm nha!';
  assert.equal(analyzeEssay(viCasual, [], { language: 'vi' }).tone.style, 'casual');
});
