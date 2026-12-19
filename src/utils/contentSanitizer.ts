export interface SanitizeResult {
  markdown: string;
  warnings: string[];
  headings: { level: number; text: string; slug: string }[];
}

const BOILERPLATE_PATTERNS: RegExp[] = [
  /^\s*#{1,3}\s*khối\s*1\s*[:/\-–—].*$/gim,
  /^\s*#{1,3}\s*bản chất trong\s*3\s*phút\s*[:\-–—]?\s*$/gim,
  /^\s*\*\*(?:bản chất trong\s*3\s*phút|tóm tắt nhanh)\s*:?\*\*\s*$/gim,
  /^\s*>\s*\[!note\]\s*$/gim,
];

/**
 * Normalizes messy Markdown, collapses redundant whitespace, removes repetitive
 * boilerplate headers, repairs common LaTeX delimiter issues, and reports KaTeX warnings.
 */
export function sanitizeLessonMarkdown(rawInput: string | null | undefined): SanitizeResult {
  const warnings: string[] = [];
  if (!rawInput || typeof rawInput !== 'string') {
    return { markdown: '', warnings, headings: [] };
  }

  let text = rawInput
    .replace(/\r\n/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u200b-\u200d\ufeff]/g, '');

  // Strip repetitive boilerplate header lines without deleting substantive prose
  for (const re of BOILERPLATE_PATTERNS) {
    text = text.replace(re, '');
  }

  // Normalize LaTeX bracket delimiters \[...\] and \(...\) into $$...$$ / $...$
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner) => `\n$$\n${inner.trim()}\n$$\n`);
  text = text.replace(/\\\((.+?)\\\)/g, (_m, inner) => `$${inner.trim()}$`);

  // Normalize accidental double-escaped newlines in JSON strings
  text = text.replace(/\\n(?![a-zA-Z])/g, '\n');

  // Fix common Vietnamese + LaTeX spacing artifacts around $$ blocks
  text = text.replace(/([^\n])\$\$/g, '$1\n$$');
  text = text.replace(/\$\$([^\n])/g, '$$\n$1');

  // Collapse 3+ blank lines down to 2
  text = text.replace(/\n{3,}/g, '\n\n');

  // Remove trailing spaces on lines (except Markdown double-space linebreaks)
  text = text
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/, ''))
    .join('\n')
    .trim();

  // Detect unbalanced $$ display math blocks
  const displayMatches = text.match(/(?<!\\)\$\$/g) || [];
  if (displayMatches.length % 2 !== 0) {
    warnings.push('Phát hiện khối công thức $$ chưa đóng cặp; đã tự động khép khối để tránh vỡ trang.');
    text = `${text}\n$$`;
  }

  // Detect unbalanced inline $ delimiters (ignoring $$ and escaped \$)
  const strippedDisplay = text.replace(/(?<!\\)\$\$[\s\S]*?(?<!\\)\$\$/g, '');
  const strippedEscaped = strippedDisplay.replace(/\\\$/g, '');
  const inlineMatches = strippedEscaped.match(/\$/g) || [];
  if (inlineMatches.length % 2 !== 0) {
    warnings.push('Phát hiện dấu $ lẻ chưa đóng cặp trong văn bản.');
    // Safely escape only the trailing orphaned $ so remark-math never swallows the rest of the text
    const lastIdx = text.lastIndexOf('$');
    if (lastIdx > 0 && text[lastIdx - 1] !== '\\' && text[lastIdx - 1] !== '$') {
      text = `${text.slice(0, lastIdx)}\\$${text.slice(lastIdx + 1)}`;
    }
  }

  // Detect common KaTeX risks (unclosed braces inside inline math)
  const inlineMathSpans = text.match(/(?<!\\|\$)\$(?!\$)([^$\n]+?)(?<!\\)\$(?!\$)/g) || [];
  for (const span of inlineMathSpans) {
    const opens = (span.match(/(?<!\\)\{/g) || []).length;
    const closes = (span.match(/(?<!\\)\}/g) || []).length;
    if (opens !== closes) {
      warnings.push(`Dấu ngoặc nhọn không cân bằng trong công thức: ${span.slice(0, 32)}...`);
      break;
    }
  }

  // Extract headings for optional reader outline
  const headings: { level: number; text: string; slug: string }[] = [];
  const headingLines = text.split('\n');
  for (const line of headingLines) {
    const match = line.match(/^(#{1,3})\s+(.+)$/);
    if (match) {
      const cleanText = match[2].replace(/\*\*/g, '').replace(/`/g, '').trim();
      headings.push({
        level: match[1].length,
        text: cleanText,
        slug: slugifyHeading(cleanText),
      });
    }
  }

  return { markdown: text, warnings, headings };
}

/**
 * Safely splits a Markdown GFM table row while preserving `|` inside `$...$` math spans.
 */
export function parseSafeTableRow(row: string): string[] {
  const trimmed = String(row || '').trim().replace(/^\|/, '').replace(/\|$/, '');
  const cells: string[] = [];
  let current = '';
  let inMath = false;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    const prev = i > 0 ? trimmed[i - 1] : '';
    if (ch === '$' && prev !== '\\') {
      inMath = !inMath;
      current += ch;
    } else if (ch === '|' && !inMath && prev !== '\\') {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Normalizes a standalone LaTeX formula string (from coreFormulas[].latex)
 * so KaTeX renders cleanly without leaked outer `$` delimiters.
 */
export function sanitizeFormulaLatex(latex: string | null | undefined): { latex: string; warning: string | null } {
  if (!latex || typeof latex !== 'string') {
    return { latex: '', warning: null };
  }
  let cleaned = latex.trim();
  // Strip outer $$...$$ or $...$ if redundantly stored inside formula.latex
  if (cleaned.startsWith('$$') && cleaned.endsWith('$$') && cleaned.length > 4) {
    cleaned = cleaned.slice(2, -2).trim();
  } else if (cleaned.startsWith('$') && cleaned.endsWith('$') && cleaned.length > 2) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  const opens = (cleaned.match(/(?<!\\)\{/g) || []).length;
  const closes = (cleaned.match(/(?<!\\)\}/g) || []).length;
  let warning: string | null = null;
  if (opens !== closes) {
    warning = 'Cảnh báo: dấu ngoặc nhọn { } chưa cân bằng trong công thức.';
    if (opens > closes) {
      cleaned += '}'.repeat(opens - closes);
    }
  }

  return { latex: cleaned, warning };
}

export function slugifyHeading(str: string): string {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
