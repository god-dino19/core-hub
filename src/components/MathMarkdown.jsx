import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {
  sanitizeLessonMarkdown,
  parseSafeTableRow,
  slugifyHeading,
} from '../utils/contentSanitizer';

/**
 * Renders Markdown + LaTeX ($...$ and $$...$$) cleanly with Swiss Academic typography,
 * sanitized delimiters, pipe-safe GFM tables, and graceful KaTeX fallback (throwOnError: false).
 */
export default function MathMarkdown({ content, className = '', inline = false }) {
  const { markdown } = useMemo(() => {
    if (inline) {
      return { markdown: typeof content === 'string' ? content : '' };
    }
    return sanitizeLessonMarkdown(content);
  }, [content, inline]);

  if (!markdown || typeof markdown !== 'string') return null;

  const components = {
    h1: ({ children }) => {
      const id = slugifyHeading(String(children ?? ''));
      return (
        <h1
          id={id}
          className="mt-6 mb-2.5 text-xl font-bold tracking-tight text-[var(--text-primary)] scroll-mt-20"
        >
          {children}
        </h1>
      );
    },
    h2: ({ children }) => {
      const id = slugifyHeading(String(children ?? ''));
      return (
        <h2
          id={id}
          className="mt-5 mb-2 text-lg font-bold tracking-tight text-[var(--text-primary)] scroll-mt-20"
        >
          {children}
        </h2>
      );
    },
    h3: ({ children }) => (
      <h3 className="mt-4 mb-1.5 text-[15.5px] font-bold text-[var(--text-primary)]">
        {children}
      </h3>
    ),
    p: ({ children }) =>
      inline ? (
        <span>{children}</span>
      ) : (
        <p className="leading-[1.75] text-[var(--text-secondary)] [&:not(:last-child)]:mb-3.5">
          {children}
        </p>
      ),
    strong: ({ children }) => (
      <strong className="font-semibold text-[var(--text-primary)]">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic text-[var(--text-primary)]">{children}</em>
    ),
    ul: ({ children }) => (
      <ul className="my-2.5 list-disc space-y-1.5 pl-5 text-[var(--text-secondary)]">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-2.5 list-decimal space-y-1.5 pl-5 text-[var(--text-secondary)]">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-[1.7]">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="my-4 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-[15px] text-[var(--text-secondary)]">
        {children}
      </blockquote>
    ),
    code: ({ className: codeClassName, children, ...props }) => {
      const isBlock = Boolean(codeClassName && codeClassName.includes('language-'));
      if (isBlock) {
        return (
          <code className={`font-mono text-xs ${codeClassName}`} {...props}>
            {children}
          </code>
        );
      }
      return (
        <code
          className="rounded border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[0.86em] text-[var(--accent)]"
          {...props}
        >
          {children}
        </code>
      );
    },
    pre: ({ children }) => (
      <pre className="my-3 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5 font-mono text-xs text-[var(--text-primary)]">
        {children}
      </pre>
    ),
    hr: () => <hr className="my-5 border-[var(--border)]" />,
  };

  const Wrapper = inline ? 'span' : 'div';

  const renderMarkdownSegment = (text, key) => (
    <ReactMarkdown
      key={key}
      remarkPlugins={[remarkMath]}
      rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false }]]}
      components={components}
    >
      {text}
    </ReactMarkdown>
  );

  if (inline) {
    return (
      <Wrapper className={`math-markdown leading-relaxed ${className}`}>
        {renderMarkdownSegment(markdown, 'inline')}
      </Wrapper>
    );
  }

  // Split content into prose segments and pipe-safe GFM Markdown table blocks
  const lines = markdown.split(/\r?\n/);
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
      blocks.push({
        type: 'table',
        headers: parseSafeTableRow(headerLine),
        rows: bodyLines.map(parseSafeTableRow),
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
    <Wrapper
      className={`math-markdown text-[15.5px] leading-[1.72] [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_.katex-display]:py-1.5 ${className}`}
    >
      {blocks.map((block, idx) =>
        block.type === 'prose' ? (
          renderMarkdownSegment(block.text, `prose-${idx}`)
        ) : (
          <div
            key={`table-${idx}`}
            className="my-4 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]"
          >
            <table className="w-full border-collapse text-left text-xs sm:text-sm tabular">
              <thead>
                <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border)]">
                  {block.headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-3.5 py-2.5 font-semibold text-[var(--text-primary)] border-r last:border-r-0 border-[var(--border)]"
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
                    className="border-b last:border-b-0 border-[var(--border)] hover:bg-[var(--bg-subtle)]/50 transition-colors"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-3.5 py-2.5 align-top text-[var(--text-secondary)] border-r last:border-r-0 border-[var(--border)]"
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
