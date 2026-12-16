import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

/**
 * Renders Markdown + LaTeX ($...$ and $$...$$) using react-markdown, remark-math, and rehype-katex.
 * Styled for both Obsidian Dark Mode and Crisp Light Mode.
 */
export default function MathMarkdown({ content, className = '', inline = false }) {
  if (!content || typeof content !== 'string') return null;

  const components = {
    h1: ({ children }) => (
      <h1 className="mt-4 mb-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="mt-4 mb-2 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-3 mb-1.5 text-base font-bold text-slate-900 dark:text-slate-100">
        {children}
      </h3>
    ),
    p: ({ children }) =>
      inline ? (
        <span>{children}</span>
      ) : (
        <p className="leading-relaxed text-slate-700 dark:text-slate-300 [&:not(:last-child)]:mb-3">
          {children}
        </p>
      ),
    strong: ({ children }) => (
      <strong className="font-semibold text-slate-900 dark:text-white">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic text-slate-800 dark:text-slate-200">{children}</em>
    ),
    ul: ({ children }) => (
      <ul className="my-2.5 list-disc space-y-1.5 pl-5 text-slate-700 dark:text-slate-300">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-2.5 list-decimal space-y-1.5 pl-5 text-slate-700 dark:text-slate-300">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="my-3 rounded-r-xl border-l-4 border-violet-500 bg-violet-500/10 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200">
        {children}
      </blockquote>
    ),
    code: ({ className: codeClassName, children, ...props }) => {
      const isBlock = Boolean(codeClassName && codeClassName.includes('language-'));
      if (isBlock) {
        return (
          <code className={`font-mono ${codeClassName}`} {...props}>
            {children}
          </code>
        );
      }
      return (
        <code
          className="rounded-md border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800/80 px-1.5 py-0.5 font-mono text-[0.88em] text-violet-600 dark:text-violet-300"
          {...props}
        >
          {children}
        </code>
      );
    },
    hr: () => <hr className="my-4 border-slate-200 dark:border-white/10" />,
  };

  const Wrapper = inline ? 'span' : 'div';

  const renderMarkdownSegment = (text, key) => (
    <ReactMarkdown
      key={key}
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={components}
    >
      {text}
    </ReactMarkdown>
  );

  if (inline) {
    return (
      <Wrapper className={`math-markdown text-[15px] leading-relaxed ${className}`}>
        {renderMarkdownSegment(content, 'inline')}
      </Wrapper>
    );
  }

  // Split content into prose segments and GFM Markdown table blocks
  const lines = content.split(/\r?\n/);
  const blocks = [];
  let i = 0;
  let proseBuf = [];

  const isTableRow = (line) => /^\s*\|.+\|\s*$/.test(line);
  const isSeparatorRow = (line) => /^\s*\|[\s:|-]+\|\s*$/.test(line) && line.includes('-');

  while (i < lines.length) {
    if (i + 1 < lines.length && isTableRow(lines[i]) && isSeparatorRow(lines[i + 1])) {
      if (proseBuf.length > 0) {
        blocks.push({ type: 'prose', text: proseBuf.join('\n') });
        proseBuf = [];
      }
      const headerLine = lines[i];
      i += 2;
      const bodyLines = [];
      while (i < lines.length && isTableRow(lines[i])) {
        bodyLines.push(lines[i]);
        i += 1;
      }
      const parseCells = (row) => {
        const trimmed = row.trim().replace(/^\|/, '').replace(/\|$/, '');
        const cells = [];
        let current = '';
        let inMath = false;
        for (let idx = 0; idx < trimmed.length; idx += 1) {
          const ch = trimmed[idx];
          const prev = idx > 0 ? trimmed[idx - 1] : '';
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
      };
      blocks.push({
        type: 'table',
        headers: parseCells(headerLine),
        rows: bodyLines.map(parseCells),
      });
    } else {
      proseBuf.push(lines[i]);
      i += 1;
    }
  }
  if (proseBuf.length > 0) {
    blocks.push({ type: 'prose', text: proseBuf.join('\n') });
  }

  return (
    <Wrapper className={`math-markdown text-[15px] leading-relaxed [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_.katex-display]:py-1 ${className}`}>
      {blocks.map((block, idx) =>
        block.type === 'prose' ? (
          renderMarkdownSegment(block.text, `prose-${idx}`)
        ) : (
          <div
            key={`table-${idx}`}
            className="my-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15"
          >
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-white/15">
                  {block.headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-3 py-2.5 font-bold text-slate-900 dark:text-white border-r last:border-r-0 border-slate-200 dark:border-white/10"
                    >
                      {renderMarkdownSegment(h, `th-${idx}-${hIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b last:border-b-0 border-slate-200 dark:border-white/10 odd:bg-white/60 even:bg-slate-50/60 dark:odd:bg-slate-950/40 dark:even:bg-slate-900/40"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-3 py-2 align-top text-slate-700 dark:text-slate-300 border-r last:border-r-0 border-slate-200 dark:border-white/10"
                      >
                        {renderMarkdownSegment(cell, `td-${idx}-${rIdx}-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </Wrapper>
  );
}
