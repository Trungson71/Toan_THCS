import React, { useMemo, useEffect, useState, useRef, startTransition } from 'react';
import katex from 'katex';
import 'katex/dist/katex-swap.min.css';

export interface MathRendererProps {
  content: string | number | undefined | null;
  className?: string;
  block?: boolean;
  allowZoom?: boolean;
}

interface Segment {
  type: 'text' | 'inline-math' | 'block-math';
  content: string;
}

// Bounded in-memory cache for rendered formula HTML to avoid re-parsing identical formulas
const MAX_FORMULA_CACHE = 1500;
const formulaHtmlCache = new Map<string, string>();

function setCachedFormula(key: string, html: string) {
  if (formulaHtmlCache.size >= MAX_FORMULA_CACHE) {
    const firstKey = formulaHtmlCache.keys().next().value;
    if (firstKey !== undefined) {
      formulaHtmlCache.delete(firstKey);
    }
  }
  formulaHtmlCache.set(key, html);
}

// Global hook & lazy loader for MathJax 3
let isMathJaxReadyGlobal = typeof window !== 'undefined' && !!(window.MathJax && window.MathJax.tex2chtml);
let mathJaxLoadStarted = false;
const mathJaxListeners = new Set<() => void>();

function notifyMathJaxReady() {
  isMathJaxReadyGlobal = true;
  startTransition(() => {
    mathJaxListeners.forEach((fn) => fn());
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('mathjax-ready', notifyMathJaxReady);
}

function ensureMathJaxLoaded() {
  if (typeof window === 'undefined' || isMathJaxReadyGlobal || mathJaxLoadStarted) return;
  if (document.getElementById('MathJax-script')) {
    mathJaxLoadStarted = true;
    return;
  }

  mathJaxLoadStarted = true;

  const injectScript = () => {
    if (document.getElementById('MathJax-script')) return;
    const script = document.createElement('script');
    script.id = 'MathJax-script';
    script.async = true;
    script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js';
    script.onload = () => {
      if (window.MathJax && typeof window.MathJax.tex2chtml === 'function') {
        notifyMathJaxReady();
      }
    };
    document.head.appendChild(script);
  };

  // Defer MathJax download slightly so initial KaTeX paint & interactions run uncontested
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(injectScript, { timeout: 1500 });
  } else {
    setTimeout(injectScript, 150);
  }
}

export function useMathJaxReady(shouldLoad: boolean): boolean {
  const [ready, setReady] = useState(isMathJaxReadyGlobal);

  useEffect(() => {
    if (!shouldLoad) return;

    if (isMathJaxReadyGlobal || (typeof window !== 'undefined' && window.MathJax && window.MathJax.tex2chtml)) {
      isMathJaxReadyGlobal = true;
      setReady(true);
      return;
    }

    ensureMathJaxLoaded();
    const listener = () => setReady(true);
    mathJaxListeners.add(listener);
    return () => {
      mathJaxListeners.delete(listener);
    };
  }, [shouldLoad]);

  return ready;
}

/**
 * Removes duplicate option prefix (e.g. "A. ", "B. ", "C) ") from the option text
 * to prevent unsightly "A. A. D = m/V" rendering on student exam sheets.
 */
export function cleanOptionText(text: string | number | undefined | null, label?: string): string {
  if (text === undefined || text === null) return '';
  let cleaned = String(text).trim();
  if (label && new RegExp(`^${label}\\s*[:.)-]\\s*`, 'i').test(cleaned)) {
    cleaned = cleaned.replace(new RegExp(`^${label}\\s*[:.)-]\\s*`, 'i'), '');
  } else if (/^[A-D]\s*[:.)-]\s*/i.test(cleaned)) {
    cleaned = cleaned.replace(/^[A-D]\s*[:.)-]\s*/i, '');
  }
  return cleaned;
}

/**
 * Preprocess raw text:
 * If the string contains bare LaTeX (e.g. `\frac`, `\sqrt`, `^`, `_` in formulas, or option text like `A. D = \frac{m}{V}`)
 * without explicit delimiters, automatically wrap the formula in `$...$` so MathJax typesets it properly.
 */
export function preprocessMathText(raw: string): string {
  if (!raw) return '';
  const str = String(raw).trim();

  // If already contains delimiters, return as-is
  if (str.includes('$') || str.includes('\\[') || str.includes('\\(')) {
    return str;
  }

  // Common LaTeX commands and symbols
  const hasLatexCommands = /\\[a-zA-Z]+/.test(str);
  // Check for subscripts/superscripts (e.g. V_1, x^2, m^3)
  const hasSubSup = /([a-zA-Z0-9]+[\^_][a-zA-Z0-9{}]+)/.test(str);

  // Check if option format: e.g. "A. D = \frac{m}{V}" or "A. V = V_2 - V_1"
  const optionMatch = str.match(/^([A-D]\.\s*)(.*)$/);
  if (optionMatch) {
    const prefix = optionMatch[1];
    const formula = optionMatch[2].trim();
    if (hasLatexCommands || hasSubSup || /^[a-zA-Z]\s*=/.test(formula)) {
      return `${prefix}$${formula}$`;
    }
  }

  // If pure formula like "D = \frac{m}{V}" or "\sqrt{2x - 6}" or "V = V_2 - V_1"
  if (hasLatexCommands || hasSubSup || (/^[a-zA-Z]\s*=\s*/.test(str) && /[0-9+\-*/_^{}]/.test(str))) {
    return `$${str}$`;
  }

  return str;
}

/**
 * Parses mixed text containing LaTeX delimiters:
 * - $$ ... $$ (block)
 * - \[ ... \] (block)
 * - $ ... $ (inline)
 * - \( ... \) (inline)
 */
function parseMixedText(raw: string): Segment[] {
  if (!raw) return [];
  const segments: Segment[] = [];

  const text = preprocessMathText(String(raw));

  // Fast path when there are no math delimiters at all
  if (!text.includes('$') && !text.includes('\\[') && !text.includes('\\(')) {
    return [{ type: 'text', content: text }];
  }

  // Regex to match block math $$...$$ or \[...\] and inline math $...$ or \(...\)
  const regex = /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$(?:\\\$|[^$])+\$|\\\([\s\S]*?\\\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const matchIndex = match.index;
    if (matchIndex > lastIndex) {
      segments.push({
        type: 'text',
        content: text.slice(lastIndex, matchIndex),
      });
    }

    const matchedStr = match[0];
    if (matchedStr.startsWith('$$') && matchedStr.endsWith('$$')) {
      segments.push({
        type: 'block-math',
        content: matchedStr.slice(2, -2).trim(),
      });
    } else if (matchedStr.startsWith('\\[') && matchedStr.endsWith('\\]')) {
      segments.push({
        type: 'block-math',
        content: matchedStr.slice(2, -2).trim(),
      });
    } else if (matchedStr.startsWith('\\(') && matchedStr.endsWith('\\)')) {
      segments.push({
        type: 'inline-math',
        content: matchedStr.slice(2, -2).trim(),
      });
    } else if (matchedStr.startsWith('$') && matchedStr.endsWith('$')) {
      segments.push({
        type: 'inline-math',
        content: matchedStr.slice(1, -1).trim(),
      });
    } else {
      segments.push({
        type: 'text',
        content: matchedStr,
      });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      content: text.slice(lastIndex),
    });
  }

  return segments;
}

/**
 * Render math formula with MathJax (v3) CHTML (with KaTeX instant render + LRU cache)
 */
function renderFormulaHtml(latex: string, isBlock: boolean, preferMathJax: boolean): string {
  const engine = preferMathJax && typeof window !== 'undefined' && window.MathJax && typeof window.MathJax.tex2chtml === 'function'
    ? 'mjx'
    : 'katex';
  const cacheKey = `${engine}:${isBlock ? '1' : '0'}:${latex}`;

  const cached = formulaHtmlCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  if (engine === 'mjx') {
    try {
      const chtmlNode = window.MathJax!.tex2chtml!(latex, { display: isBlock });
      if (chtmlNode && chtmlNode.outerHTML) {
        setCachedFormula(cacheKey, chtmlNode.outerHTML);
        return chtmlNode.outerHTML;
      }
    } catch {
      // Fall back to KaTeX below
    }
  }

  try {
    const html = katex.renderToString(latex, {
      displayMode: isBlock,
      throwOnError: false,
      trust: true,
      strict: false,
    });
    setCachedFormula(`katex:${isBlock ? '1' : '0'}:${latex}`, html);
    return html;
  } catch {
    return `<span class="math-error font-mono text-amber-700 bg-amber-50 px-1 rounded text-sm">${latex}</span>`;
  }
}

/**
 * Universal Responsive MathRenderer Component
 * Memoized and cached for instant rendering across Desktop, Tablets, and Smartphones.
 */
export const MathRenderer: React.FC<MathRendererProps> = React.memo(({
  content,
  className = '',
  block = false,
  allowZoom = false,
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const textContent = content === undefined || content === null ? '' : String(content);

  const segments = useMemo(() => {
    if (!textContent) return [];

    // Pure math block fast path
    if (
      block &&
      !textContent.includes('$') &&
      !textContent.includes('\\[') &&
      (textContent.includes('\\frac') ||
        textContent.includes('\\sqrt') ||
        textContent.includes('\\begin') ||
        textContent.includes('^') ||
        textContent.includes('_'))
    ) {
      return [{ type: 'block-math' as const, content: textContent }];
    }

    return parseMixedText(textContent);
  }, [textContent, block]);

  const hasMath = useMemo(
    () => segments.some((s) => s.type !== 'text'),
    [segments]
  );

  // Only subscribe to MathJax readiness if this component actually renders math
  const isMathJaxReady = useMathJaxReady(hasMath);

  const renderedContent = useMemo(() => {
    if (segments.length === 0) return null;

    if (segments.length === 1 && segments[0].type === 'block-math' && block) {
      const html = renderFormulaHtml(segments[0].content, true, isMathJaxReady);
      return (
        <div
          className={`math-block-responsive my-1.5 overflow-x-auto text-center ${className} ${
            isZoomed ? 'scale-125 transition-transform' : ''
          }`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    return (
      <span className={`inline-math-container leading-relaxed ${className}`}>
        {segments.map((seg, idx) => {
          if (seg.type === 'text') {
            if (!seg.content.includes('\n')) {
              return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
            }
            const lines = seg.content.split('\n');
            return (
              <React.Fragment key={idx}>
                {lines.map((line, lIdx) => (
                  <React.Fragment key={lIdx}>
                    {line}
                    {lIdx < lines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </React.Fragment>
            );
          }

          const isBlockSeg = seg.type === 'block-math' || block;
          const html = renderFormulaHtml(seg.content, isBlockSeg, isMathJaxReady);

          if (isBlockSeg) {
            return (
              <span
                key={idx}
                className="math-block-responsive block my-2 text-center overflow-x-auto py-0.5"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          }

          return (
            <span
              key={idx}
              className="math-formula-responsive inline-block px-0.5 align-middle select-text max-w-full"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        })}
      </span>
    );
  }, [segments, className, block, isMathJaxReady, isZoomed]);

  useEffect(() => {
    if (hasMath && isMathJaxReady && containerRef.current && window.MathJax && window.MathJax.typesetPromise) {
      const hasUnprocessed = containerRef.current.querySelector('script[type^="math/tex"]');
      if (hasUnprocessed) {
        window.MathJax.typesetPromise([containerRef.current]).catch(() => {});
      }
    }
  }, [hasMath, renderedContent, isMathJaxReady]);

  if (!renderedContent) return null;

  if (!hasMath && !allowZoom) {
    return <span className="inline-block max-w-full">{renderedContent}</span>;
  }

  return (
    <span
      ref={containerRef}
      onDoubleClick={allowZoom ? () => setIsZoomed((z) => !z) : undefined}
      title={allowZoom ? 'Nhấn đúp để phóng to công thức' : undefined}
      className="inline-block max-w-full"
    >
      {renderedContent}
    </span>
  );
});

MathRenderer.displayName = 'MathRenderer';

export default MathRenderer;
