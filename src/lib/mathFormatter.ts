import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "../lib/katexVi"; // Vietnamese letters inside formulas

export const mathRemarkPlugins = [remarkMath];
export const richMathRemarkPlugins = [remarkMath, remarkGfm];
// Safe KaTeX options: malformed AI LaTeX degrades cleanly without throwing or crashing React
export const mathRehypePlugins: any[] = [[rehypeKatex, { throwOnError: false, strict: false }]];

const SUBSCRIPT_DIGITS: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
};

const toSubscript = (s: string) => s.replace(/\d/g, (d) => SUBSCRIPT_DIGITS[d] ?? d);

/**
 * Common school chemistry formulas (KHTN 6–9) converted cleanly to Unicode subscripts
 * when written in plain text outside code blocks and LaTeX math blocks.
 */
const COMMON_CHEMICAL_FORMULA_RE =
  /\b(H2O2|H2O|CO2|SO2|SO3|NO2|N2O|O2|O3|H2|N2|Cl2|Br2|I2|F2|NH3|CH4|C2H4|C2H2|C2H5OH|CH3COOH|C6H12O6|C12H22O11|H2SO4|H2SO3|H2CO3|HNO3|H3PO4|H2S|Na2O|Na2CO3|NaHCO3|Na2SO4|K2O|K2CO3|K2SO4|KMnO4|KClO3|CaCO3|CaO|CaCl2|CaSO4|Ca\(OH\)2|MgCl2|MgSO4|Mg\(OH\)2|BaSO4|BaCl2|Ba\(OH\)2|Al2O3|AlCl3|Al2\(SO4\)3|Al\(OH\)3|FeO|Fe2O3|Fe3O4|FeCl2|FeCl3|FeSO4|Fe2\(SO4\)3|Fe\(OH\)2|Fe\(OH\)3|CuO|CuSO4|CuCl2|Cu\(OH\)2|ZnCl2|ZnSO4|AgNO3|P2O5|SiO2)\b/g;

/**
 * Normalizes mathematical & chemical formulas in Markdown text:
 * - Converts LaTeX brackets \[ ... \] to $$ ... $$ (display math)
 * - Converts LaTeX parentheses \( ... \) to $ ... $ (inline math)
 * - Formats common KHTN chemical formulas (H2O -> H₂O, Fe2O3 -> Fe₂O₃, etc.)
 * - Ensures raw exponents like x^2, a^2 + b^2 = c^2, (a+b)^2, 10^3 outside of $...$ are wrapped in $...$
 * - Preserves fenced code blocks, inline code, and URLs untouched.
 */
export function normalizeMathInText(content: string): string {
  if (!content) return "";

  let text = content;

  // 1. Protect fenced code blocks and inline code FIRST so \[ \] or H2O inside code is never altered
  const preservedBlocks: string[] = [];
  text = text.replace(/(```[\s\S]*?```|`[^`\n]+`)/g, (match) => {
    preservedBlocks.push(match);
    return `___PRESERVED_BLOCK_${preservedBlocks.length - 1}___`;
  });

  // 2. Convert \[ ... \] to $$ ... $$
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => `\n$$\n${math.trim()}\n$$\n`);

  // 3. Convert \( ... \) to $ ... $
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => `$${math.trim()}$`);

  // 4. Protect existing $...$ and $$...$$ blocks
  text = text.replace(/(\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$)/g, (match) => {
    preservedBlocks.push(match);
    return `___PRESERVED_BLOCK_${preservedBlocks.length - 1}___`;
  });

  // 5. Convert common plain-text chemical formulas (KHTN) to clean Unicode subscripts
  text = text.replace(COMMON_CHEMICAL_FORMULA_RE, (formula) => toSubscript(formula));

  // 6. Convert raw expressions with powers (e.g., x^2, a^2 + b^2 = c^2, 10^5, cm^2) to $...$
  text = text.replace(
    /(?<![\w$])((?:[a-zA-Z0-9\(\)]+\^[0-9a-zA-Z\+\-\{\}]+)(?:[\s\+\-\*\/=]+[a-zA-Z0-9\(\)\^\+\-\{\}]+)*)(?![\w$])/g,
    (match) => {
      if (match.includes("://") || match.startsWith("#")) return match;
      return `$${match.trim()}$`;
    }
  );

  // 7. Restore all protected blocks
  text = text.replace(/___PRESERVED_BLOCK_(\d+)___/g, (_, idx) => {
    return preservedBlocks[parseInt(idx, 10)] ?? "";
  });

  return text;
}
