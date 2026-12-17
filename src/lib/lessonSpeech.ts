/** Preserve lesson text while removing Markdown syntax that should not be spoken. */
export function lessonSpeechChunks(title: string, content: string): string[] {
  const clean = content
    .replace(/^\s*```[^\n]*$/gm, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
    .replace(/\$([^$\n]+)\$/g, "$1")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*(?:[-*+] |>[ ]?)/gm, "")
    .replace(/(\*\*|__|~~|`)(.+?)\1/g, "$2")
    .replace(/(?<![\p{L}\p{N}])\*([^\s*](?:[^*\n]*?[^\s*])?)\*(?![\p{L}\p{N}])/gu, "$1");
  const lines = [title, ...clean.split(/\r?\n/)];
  const chunks: string[] = [];
  for (let line of lines) {
    line = line.trim();
    if (!line || /^\|?[\s:|-]+\|?$/.test(line)) continue;
    if (line.startsWith("|") && line.endsWith("|")) {
      line = line.slice(1, -1).split("|").map(cell => cell.trim()).join("; ");
    }
    // Split at word boundaries without dropping long sentences or math operators.
    while (line.length > 200) {
      const sentenceEnd = Math.max(line.lastIndexOf(". ", 198), line.lastIndexOf("? ", 198), line.lastIndexOf("! ", 198));
      const space = line.lastIndexOf(" ", 200);
      const end = sentenceEnd >= 80 ? sentenceEnd + 1 : space > 0 ? space : 200;
      chunks.push(line.slice(0, end).trim());
      line = line.slice(end).trim();
    }
    if (line) chunks.push(line);
  }
  return chunks;
}
