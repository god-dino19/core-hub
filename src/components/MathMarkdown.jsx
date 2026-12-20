import { useMemo, Children, Fragment } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {
  sanitizeLessonMarkdown,
  parseSafeTableRow,
  slugifyHeading,
} from '../utils/contentSanitizer';
import { findHighlightSpans } from '../utils/problemSignalMatcher';

/**
 * Renders Markdown + LaTeX ($...$ and $$...$$) cleanly with Swiss Academic typography,
 * sanitized delimiters, pipe-safe GFM tables, graceful KaTeX fallback (throwOnError: false),
 * and optional text-node-only Problem Signal highlighting (never touches KaTeX nodes).
 */
export default function MathMarkdown({
  content,
  className = '',
  inline = false,
  signalHighlights = null,
  onSignalClick = null,
  signalAccent = null,
}) {
  const { markdown } = useMemo(() => {
    if (inline) {
      return { markdown: typeof content === 'string' ? content : '' };
    }
    return sanitizeLessonMarkdown(content);
  }, [content, inline]);

  const activeHighlights =
    Array.isArray(signalHighlights) && signalHighlights.length > 0 ? signalHighlights : null;

  const renderHighlightedChildren = (children) => {
    if (!activeHighlights) return children;
    return Children.map(children, (child, cIdx) => {
      if (typeof child !== 'string' || !child.trim()) return child;
      const spans = findHighlightSpans(child, activeHighlights);
      if (spans.length === 0) return child;
      const nodes = [];
      let cursor = 0;
      spans.forEach((sp, sIdx) => {
        if (sp.start > cursor) {
          nodes.push(
            <Fragment key={`t-${cIdx}-${sIdx}`}>{child.slice(cursor, sp.start)}</Fragment>
          );
        }
        const matchedText = child.slice(sp.start, sp.end);
        const style = signalAccent
          ? { borderBottomColor: signalAccent }
          : { borderBottomColor: 'var(--accent)' };
        if (onSignalClick && sp.signalId) {
          nodes.push(
            <button
              key={`s-${cIdx}-${sIdx}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSignalClick(sp.signalId);
              }}
              style={style}
              title="Nhấn để xem Dạng bài, Bước 1 & Bẫy kinh điển"
              className="inline border-b-2 bg-[var(--accent-soft)]/70 hover:bg-[var(--accent-soft)] rounded-sm px-0.5 font-medium text-[var(--text-primary)] cursor-pointer transition align-baseline"
            >
              {matchedText}
            </button>
          );
        } else {
          nodes.push(
            <mark
              key={`m-${cIdx}-${sIdx}`}
              style={style}
              className="inline border-b-2 bg-[var(--accent-soft)]/70 rounded-sm px-0.5 font-semibold text-[var(--text-primary)]"
            >
              {matchedText}
            </mark>
          );
        }
        cursor = sp.end;
      });
      if (cursor < child.length) {
        nodes.push(<Fragment key={`e-${cIdx}`}>{child.slice(cursor)}</Fragment>);
      }
      return <Fragment key={`wrap-${cIdx}`}>{nodes}</Fragment>;
    });
  };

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
    p: ({ children }) => {
      const rendered = renderHighlightedChildren(children);
      return inline ? (
        <span>{rendered}</span>
      ) : (
        <p className="leading-[1.75] text-[var(--text-secondary)] [&:not(:last-child)]:mb-3.5">
          {rendered}
        </p>
      );
    },
    strong: ({ children }) => (
      <strong className="font-semibold text-[var(--text-primary)]">
        {renderHighlightedChildren(children)}
      </strong>
    ),
    em: ({ children }) => (
      <em className="italic text-[var(--text-primary)]">
        {renderHighlightedChildren(children)}
      </em>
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
    li: ({ children }) => (
      <li className="leading-[1.7]">{renderHighlightedChildren(children)}</li>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-4 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-[15px] text-[var(--text-secondary)]">
        {renderHighlightedChildren(children)}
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
