/**
 * The builds listed on /work, under the client reviews.
 *
 * Real projects only, each with something a visitor can read: an entry goes in here when
 * there is an article or a public page behind it, and not before.
 *
 * Titles and descriptions are translated, so they live in messages/*.json, under
 * `workPage.items.<slug>`.
 */
export interface WorkItem {
  slug: "prestashop-claude-agent" | "llm-eval-harness" | "career-os";
  stack: string[];
  href: string;
}

export const WORK: readonly WorkItem[] = [
  {
    slug: "prestashop-claude-agent",
    stack: ["PrestaShop", "PHP", "Claude SDK"],
    href: "/blog/claude-agent-prestashop-5-files",
  },
  {
    slug: "llm-eval-harness",
    stack: ["Claude SDK", "Testing", "CI"],
    href: "/blog/evaluating-claude-features-before-production",
  },
  {
    slug: "career-os",
    stack: ["Python", "Claude SDK", "Prompt caching", "Evals"],
    href: "/blog/career-os-architecture",
  },
];
