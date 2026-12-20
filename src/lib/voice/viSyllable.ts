// Shared Vietnamese orthography & unmarked-syllable validation used by both
// client bilingual TTS segmentation (src/lib/voice/bilingualTts.ts)
// and server Google TTS segmentation (src/server/googleTts.ts).

/** Vietnamese letters with diacritics (tone marks or modified vowels / đ). */
export const VI_DIACRITIC_RE = /[ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠ-ỹ]/;

// In standard Vietnamese orthography (Chữ Quốc ngữ), an unmarked syllable (thanh ngang):
//  - CANNOT end in -p, -t, -c, -ch (checked syllables always carry sắc or nặng tone)
//  - CANNOT contain f, j, w, z or English consonant clusters (bl, br, cl, cr, fl, fr, sh, st, ...)
//  - CANNOT have -ing (Vietnamese uses -inh)
//  - CANNOT take a final consonant after glide diphthongs (ai, ao, au, ay, eo, eu, ia, iu, oi, ua, ui, uy)
//  - CANNOT use c before e/i/y (except ch), k before a/o/u (except kh), gh/ngh before a/o/u
export const VI_OPEN_SYLLABLE =
  /^(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnprstvx])?(?:oai|oay|uay|uoi|uya|uye|uyu|ieu|yeu|uou|ai|ao|au|ay|eo|eu|ia|iu|oa|oe|oi|ua|ue|ui|uo|uy|ya|ye|[aeiouy])$/;

export const VI_NASAL_SYLLABLE =
  /^(?:ngh|ng|nh|ch|gh|gi|kh|ph|qu|th|tr|[bcdghklmnprstvx])?(?:(?:oa|a)(?:m|n|ng|nh)|(?:e)(?:m|n|ng|nh)|(?:i)(?:m|n|nh)|(?:o|u)(?:m|n|ng)|(?:oe)(?:n)|(?:oo)(?:ng)|(?:uy)(?:nh))$/;

/**
 * Checks whether an ASCII lowercase token is a valid unmarked (thanh ngang) Vietnamese syllable.
 */
export function isValidUnmarkedViSyllable(lower: string): boolean {
  if (!VI_OPEN_SYLLABLE.test(lower) && !VI_NASAL_SYLLABLE.test(lower)) return false;
  // c before e/i/y (not ch) is invalid in Vietnamese
  if (/^c[eiy]/.test(lower)) return false;
  // k before a/o/u (not kh) is invalid in Vietnamese
  if (/^k[aou]/.test(lower)) return false;
  // gh / ngh only occur before e/i
  if (/^n?gh[^ei]/.test(lower)) return false;
  // q must be followed by u + vowel
  if (/^q(?!u[aeiouy])/.test(lower)) return false;
  // Common English words that superficially match open-syllable pattern
  if (/^(?:buy|guy|try|dry|cry)$/.test(lower)) return false;
  return true;
}
