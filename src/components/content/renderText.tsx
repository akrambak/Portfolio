import type { ReactNode } from "react";
import { site } from "@/config/site";
import { Link } from "@/i18n/navigation";

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

/**
 * `{email}` → site.email, `[label](href)` → a link. Nothing else is interpreted.
 *
 * A path such as `/contact` goes through the locale-aware Link: a plain anchor would
 * send a French reader to the English page.
 */
export function renderText(text: string): ReactNode[] {
  const filled = text.replaceAll("{email}", site.email ?? "");
  const parts: ReactNode[] = [];
  let last = 0;

  for (const match of filled.matchAll(LINK)) {
    const [whole, label, href] = match;
    const index = match.index ?? 0;
    if (index > last) parts.push(filled.slice(last, index));
    parts.push(
      href.startsWith("/") ? (
        <Link key={index} href={href}>
          {label}
        </Link>
      ) : (
        <a
          key={index}
          href={href}
          {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {label}
        </a>
      ),
    );
    last = index + whole.length;
  }

  if (last < filled.length) parts.push(filled.slice(last));
  return parts;
}
