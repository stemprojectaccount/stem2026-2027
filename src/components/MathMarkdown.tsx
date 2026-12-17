// Markdown with math (KaTeX). Loaded on demand so the formula engine is not part of app startup.
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { mathRemarkPlugins, richMathRemarkPlugins, mathRehypePlugins, normalizeMathInText } from "../lib/mathFormatter";

// inline: đoạn văn render thành <span> thay vì <p>, để đặt được trong <p>/<button>
// mà không sinh lỗi "<p> cannot be a descendant of <p>". [Claude Code 2]
const INLINE_COMPONENTS = {
  p: ({ children }: { children?: ReactNode }) => <span className="block">{children}</span>,
};

export default function MathMarkdown({ text, inline = false }: { text: string; inline?: boolean }) {
  return (
    <ReactMarkdown remarkPlugins={inline ? mathRemarkPlugins : richMathRemarkPlugins} rehypePlugins={mathRehypePlugins} components={inline ? INLINE_COMPONENTS : {
      table: ({node, ...props}) => <div className="my-3 overflow-x-auto rounded-lg border border-slate-200"><table className="w-full border-collapse text-left" {...props} /></div>,
      th: ({node, ...props}) => <th className="border-b border-slate-200 bg-teal-50 px-3 py-2 font-semibold text-teal-900" {...props} />,
      td: ({node, ...props}) => <td className="border-b border-slate-200 px-3 py-2" {...props} />,
    }}>
      {normalizeMathInText(text)}
    </ReactMarkdown>
  );
}
