import { Fragment, type ReactNode } from "react";

/** Renders **bold** and *italic* inside a line of text. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

const cells = (row: string) =>
  row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

/**
 * A small Markdown renderer for AI-written plans: headings, bullet and numbered
 * lists, tables, bold/italic and paragraphs. Anything else is shown as text.
 */
export default function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line || /^(-{3,}|\*{3,})$/.test(line)) {
      i++;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const cls =
        level <= 2
          ? "mt-7 mb-3 font-display text-xl font-bold text-foreground first:mt-0"
          : "mt-5 mb-2 font-display text-base font-bold text-primary first:mt-0";
      out.push(<p key={i} className={cls}>{inline(heading[2].replace(/:$/, ""))}</p>);
      i++;
      continue;
    }

    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const row = lines[i].trim();
        if (!/^\|[\s:|-]+\|$/.test(row)) rows.push(cells(row));
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        <div key={i} className="my-4 overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-secondary/70 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>{head?.map((c, j) => <th key={j} className="px-3 py-2 font-semibold">{inline(c)}</th>)}</tr>
            </thead>
            <tbody>
              {body.map((r, k) => (
                <tr key={k} className="border-t border-border">
                  {r.map((c, j) => <td key={j} className="px-3 py-2 align-top">{inline(c)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    const bullet = /^(\s*)([-*•]|\d+[.)])\s+/;
    if (bullet.test(lines[i])) {
      const ordered = /^\s*\d+[.)]/.test(lines[i]);
      const items: { depth: number; text: string }[] = [];
      while (i < lines.length && bullet.test(lines[i])) {
        const m = lines[i].match(bullet)!;
        items.push({ depth: m[1].length >= 2 ? 1 : 0, text: lines[i].replace(bullet, "") });
        i++;
      }
      const List = ordered ? "ol" : "ul";
      out.push(
        <List key={i} className={`my-3 space-y-1.5 ${ordered ? "list-decimal" : "list-disc"} pl-5 marker:text-primary`}>
          {items.map((it, k) => (
            <li key={k} className={it.depth ? "ml-5 list-[circle]" : ""}>{inline(it.text)}</li>
          ))}
        </List>
      );
      continue;
    }

    out.push(<p key={i} className="my-2.5">{inline(line)}</p>);
    i++;
  }

  return <div className="text-sm leading-relaxed text-muted-foreground">{out}</div>;
}
