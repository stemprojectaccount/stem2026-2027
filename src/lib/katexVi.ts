// Vietnamese letters inside formulas, e.g. $x\text{ chẵn}$. KaTeX has no glyphs for them, so it split "ẵ" into a
// letter and loose marks that drifted apart. Registered as whole letters, they are drawn by the page's own font
// (.katex .text in index.css). Import once, before any formula is rendered.
import katex from "katex";

const define = (katex as unknown as { __defineSymbol?: (mode: string, font: string, group: string, replace: string, name: string) => void }).__defineSymbol;
const LETTERS = "àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ";
if (define) for (const ch of LETTERS + LETTERS.toUpperCase()) define("text", "main", "textord", ch, ch);
