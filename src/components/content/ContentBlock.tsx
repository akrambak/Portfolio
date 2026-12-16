import { renderText } from "@/components/content/renderText";
import type { ServiceBlock } from "@/content/services";

/**
 * One block of a long-form page: the service pages and the privacy policies. Meant to
 * sit inside `.prose`, which styles the paragraphs, lists and links.
 */
export function ContentBlock({ block }: { block: ServiceBlock }) {
  switch (block.kind) {
    case "p":
      return <p>{renderText(block.text)}</p>;

    case "list":
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{renderText(item)}</li>
          ))}
        </ul>
      );

    case "table":
      return <DataTable head={block.head} rows={block.rows} />;

    case "steps":
      return (
        <ol className="not-prose my-8 ml-3">
          {block.items.map((item, index) => (
            <li key={item.title} className="relative border-l border-hairline-strong pb-7 pl-7 last:pb-0">
              <span
                aria-hidden="true"
                className="absolute -left-3 top-0 flex h-6 w-6 items-center justify-center border border-accent bg-surface font-mono text-[0.7rem] text-accent"
              >
                {index + 1}
              </span>
              <h3 className="font-display text-lg font-medium leading-6 tracking-tight text-ink">
                {item.title}
              </h3>
              <p className="mt-1.5 max-w-[60ch] text-base leading-relaxed text-ink-muted">
                {renderText(item.body)}
              </p>
            </li>
          ))}
        </ol>
      );

    case "flow":
      return (
        <ol className="not-prose my-8 grid grid-cols-1 gap-6 sm:grid-cols-4 sm:gap-5">
          {block.items.map((item, index) => (
            <li
              key={item.label}
              className={
                "relative border bg-surface p-4 " +
                (item.person ? "border-accent-2" : "border-hairline-strong")
              }
            >
              {/* The line from the box before: down on a phone, across on a wide screen. */}
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-6 left-7 h-6 w-px bg-hairline-strong sm:-left-5 sm:top-8 sm:h-px sm:w-5"
                />
              )}
              <p
                aria-hidden="true"
                className={
                  "font-mono text-[0.68rem] tracking-[0.12em] " +
                  (item.person ? "text-accent-2" : "text-ink-faint")
                }
              >
                {String(index + 1).padStart(2, "0")}
              </p>
              <p className="mt-1 font-display text-base font-medium leading-snug text-ink">
                {item.label}
              </p>
              <p className="mt-1 text-sm leading-snug text-ink-muted">{item.note}</p>
            </li>
          ))}
        </ol>
      );
  }
}

/**
 * A table on a wide screen, one card per row on a phone. A table that scrolls sideways
 * hides its last column, and on the service pages that column is the advice.
 *
 * The roles are spelled out because changing `display` on table elements makes browsers
 * drop the table semantics that screen readers rely on.
 */
function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="not-prose my-6 border border-hairline bg-surface">
      <table role="table" className="block w-full border-collapse text-left text-sm md:table">
        <thead role="rowgroup" className="hidden bg-raised md:table-header-group">
          <tr role="row">
            {head.map((cell) => (
              <th
                key={cell}
                role="columnheader"
                scope="col"
                className="border-b border-hairline px-4 py-3 font-mono text-[0.68rem] font-normal uppercase tracking-[0.12em] text-ink-faint"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block md:table-row-group">
          {rows.map((row) => (
            <tr
              key={row[0]}
              role="row"
              className="block border-b border-hairline p-4 last:border-b-0 md:table-row md:p-0"
            >
              {row.map((cell, index) => (
                <td
                  key={index}
                  role="cell"
                  className={
                    "block align-top leading-relaxed md:table-cell md:px-4 md:py-3 " +
                    (index === 0
                      ? "text-base font-medium text-ink md:text-sm"
                      : "mt-2 text-ink-muted md:mt-0")
                  }
                >
                  {index > 0 && (
                    <span className="block font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint md:hidden">
                      {head[index]}
                    </span>
                  )}
                  {renderText(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
