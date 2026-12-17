// Markdown with math (KaTeX) and mobile-safe horizontal-scroll code blocks.
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { mathRemarkPlugins, richMathRemarkPlugins, mathRehypePlugins, normalizeMathInText } from "../lib/mathFormatter";

// inline: đoạn văn render thành <span> thay vì <p>, để đặt được trong <p>/<button>
// mà không sinh lỗi "<p> cannot be a descendant of <p>".
const INLINE_COMPONENTS = {
  p: ({ children }: { children?: ReactNode }) => <span className="block">{children}</span>,
  code: ({ children }: { children?: ReactNode }) => (
    <code className="font-mono text-[0.88em] px-1.5 py-0.5 rounded bg-slate-100 text-teal-900 border border-slate-200">
      {children}
    </code>
  ),
};

export default function MathMarkdown({ text, inline = false }: { text: string; inline?: boolean }) {
  return (
    <ReactMarkdown
      remarkPlugins={inline ? mathRemarkPlugins : richMathRemarkPlugins}
      rehypePlugins={mathRehypePlugins}
      components={
        inline
          ? INLINE_COMPONENTS
          : {
              table: ({ node: _node, ...props }) => (
                <div className="my-3 overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-left" {...props} />
                </div>
              ),
              th: ({ node: _node, ...props }) => (
                <th className="border-b border-slate-200 bg-teal-50 px-3 py-2 font-semibold text-teal-900" {...props} />
              ),
              td: ({ node: _node, ...props }) => (
                <td className="border-b border-slate-200 px-3 py-2" {...props} />
              ),
              pre: ({ node: _node, ...props }) => (
                <pre
                  className="my-4 max-w-full overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs sm:text-sm font-mono leading-relaxed text-slate-100 border border-slate-800 shadow-2xs"
                  {...props}
                />
              ),
              code: ({ node: _node, className, children, ...props }) => {
                const isBlock = Boolean(className?.includes("language-")) || String(children ?? "").includes("\n");
                if (isBlock) {
                  return (
                    <code className={`font-mono text-inherit whitespace-pre ${className || ""}`} {...props}>
                      {children}
                    </code>
                  );
                }
                return (
                  <code
                    className="font-mono text-[0.88em] px-1.5 py-0.5 rounded border bg-slate-50 text-teal-900 border-slate-200 break-words"
                    {...props}
                  >
                    {children}
                  </code>
                );
              },
            }
      }
    >
      {normalizeMathInText(text)}
    </ReactMarkdown>
  );
}
