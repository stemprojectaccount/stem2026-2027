import test from "node:test";
import assert from "node:assert/strict";
import { chunkForGoogleTts, googleSpeak, googleSpeakMixed, splitByLanguage, stripIpaPhonetics } from "./googleTts";

test("splitByLanguage keeps pure Vietnamese sentences in Vietnamese", () => {
  const cases = [
    "Xin chào các bạn học sinh, tên tôi là Minh và bạn tôi là Lan.",
    "Đáp án đúng là A, còn câu 2 tìm x biết x + 5 = 10.",
    "Tay tôi đang run rẩy vì trời lạnh quá.",
    "Học sinh THCS đọc sách giáo khoa lớp 7.",
  ];
  for (const text of cases) {
    const parts = splitByLanguage(text);
    assert.ok(parts.length >= 1, `expected segments for: ${text}`);
    assert.ok(
      parts.every((p) => p.lang === "vi"),
      `expected all Vietnamese for "${text}", got ${JSON.stringify(parts)}`,
    );
  }
});

test("splitByLanguage detects pure English sentences including tricky short words and curly apostrophes", () => {
  const cases = [
    "The cat sat on the mat.",
    "A man can run in the sun.",
    "Go to my room.",
    "I don’t think it’s raining today.",
    "Sing a song for the king.",
    "Hello, how are you? Good morning, teacher!",
    "Pronunciation",
  ];
  for (const text of cases) {
    const parts = splitByLanguage(text);
    assert.ok(parts.length >= 1, `expected segments for: ${text}`);
    assert.ok(
      parts.every((p) => p.lang === "en"),
      `expected all English for "${text}", got ${JSON.stringify(parts)}`,
    );
  }
});

test("splitByLanguage separates mixed Vietnamese and English accurately", () => {
  const parts1 = splitByLanguage("Từ 'cat' nghĩa là con mèo, còn 'school' là trường học.");
  assert.deepEqual(
    parts1.map((p) => p.lang),
    ["vi", "en", "vi", "en", "vi"],
  );

  const parts2 = splitByLanguage('Mạo từ "the" đứng trước danh từ, còn động từ "run" nghĩa là chạy.');
  assert.deepEqual(
    parts2.map((p) => p.lang),
    ["vi", "en", "vi", "en", "vi"],
  );

  const parts3 = splitByLanguage("Hôm nay chúng ta học thì Present Simple, ví dụ: I go to school every day.");
  assert.deepEqual(
    parts3.map((p) => p.lang),
    ["vi", "en", "vi", "en"],
  );
});

test("stripIpaPhonetics removes IPA slashes while preserving normal math fractions", () => {
  assert.equal(stripIpaPhonetics("school /skuːl/ nghĩa là trường học"), "school nghĩa là trường học");
  assert.equal(stripIpaPhonetics("Phân số 1/2 lớn hơn 1/3"), "Phân số 1/2 lớn hơn 1/3");
});

test("chunkForGoogleTts keeps every chunk within maxLen without dropping words", () => {
  const longText = Array.from({ length: 25 }, (_, i) => `Sentence number ${i + 1} has clear pronunciation.`).join(" ");
  const chunks = chunkForGoogleTts(longText, 175);
  assert.ok(chunks.length > 2);
  for (const c of chunks) {
    assert.ok(c.length <= 175, `chunk too long (${c.length}): ${c}`);
  }
  assert.equal(chunks.join(" "), longText);
});

test("googleSpeakMixed requests tl=vi for Vietnamese and tl=en-US/en-GB for English", async () => {
  const seenUrls: string[] = [];
  const fakeFetch: typeof fetch = (async (input: string | URL | Request) => {
    seenUrls.push(String(input));
    return new Response(new Uint8Array(256).fill(0xff), { status: 200 });
  }) as typeof fetch;

  const buf = await googleSpeakMixed("Từ 'cat' nghĩa là con mèo.", {
    slow: false,
    englishAccent: "en-GB",
    fetchImpl: fakeFetch,
  });

  assert.ok(buf.length >= 768);
  assert.equal(seenUrls.length, 3);
  assert.match(seenUrls[0], /tl=vi/);
  assert.match(seenUrls[1], /tl=en-GB/);
  assert.match(seenUrls[2], /tl=vi/);

  seenUrls.length = 0;
  await googleSpeak("Pronunciation practice", "en-US", true, fakeFetch);
  assert.equal(seenUrls.length, 1);
  assert.match(seenUrls[0], /tl=en-US/);
  assert.match(seenUrls[0], /ttsspeed=0\.3/);
});
