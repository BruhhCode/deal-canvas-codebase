import type { ReactNode } from "react";

/**
 * Renders blog body blocks (paragraphs split on blank lines) with structure:
 *  - `# `, `## `, `### ` prefixes become headings (`#` is rendered as a section heading,
 *    since the post title is already the page's h1)
 *  - blocks whose lines all start with `- ` / `* ` become bullet lists, `1. ` numbered lists
 *  - a short, single-line block with no sentence punctuation (typical of headings pasted
 *    from a doc, where the markers are lost) becomes a sub-heading
 *  - `**bold**` and `*italic*` inline
 * Everything else is a normal paragraph.
 */

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

const HEADING = /^(#{1,3})\s+(.+)$/;
const BULLET = /^[-*•]\s+/;
const NUMBERED = /^\d+[.)]\s+/;

function looksLikeHeading(block: string): boolean {
  return (
    !block.includes("\n") &&
    block.length <= 70 &&
    !/[.!?,;:]$/.test(block) &&
    !BULLET.test(block) &&
    !NUMBERED.test(block)
  );
}

export function BlogBody({ blocks }: { blocks: string[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        const heading = HEADING.exec(block);
        if (heading) {
          const level = heading[1]!.length;
          const text = inline(heading[2]!);
          return level >= 3 ? (
            <h3 key={i} className="pt-2 text-xl leading-snug">
              {text}
            </h3>
          ) : (
            <h2 key={i} className="pt-4 text-2xl leading-snug md:text-3xl">
              {text}
            </h2>
          );
        }

        const lines = block.split("\n").map((l) => l.trim());
        if (lines.length > 0 && lines.every((l) => BULLET.test(l))) {
          return (
            <ul key={i} className="list-disc space-y-2 pl-6">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(BULLET, ""))}</li>
              ))}
            </ul>
          );
        }
        if (lines.length > 0 && lines.every((l) => NUMBERED.test(l))) {
          return (
            <ol key={i} className="list-decimal space-y-2 pl-6">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(NUMBERED, ""))}</li>
              ))}
            </ol>
          );
        }

        if (looksLikeHeading(block)) {
          return (
            <h2 key={i} className="pt-4 text-2xl leading-snug md:text-3xl">
              {inline(block)}
            </h2>
          );
        }
        return <p key={i}>{inline(block)}</p>;
      })}
    </>
  );
}
