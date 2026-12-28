"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { PostCard } from "@/components/PostCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Link } from "@/i18n/navigation";
import { POST_LANG } from "@/i18n/config";
import type { Post, PostFrontmatter } from "@/lib/mdxUtils";
import { dur, ease } from "@/lib/motion";

interface BlogClientPageProps {
  allPosts: Post<PostFrontmatter>[];
}

export default function BlogClientPage({ allPosts }: BlogClientPageProps) {
  const t = useTranslations();
  const locale = useLocale();
  const reduced = useReducedMotion();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Only tags that narrow the list: one that keeps a single article, or all of them, is a
  // button that does nothing useful.
  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tag of allPosts.flatMap((post) => post.frontmatter.tags ?? [])) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts]
      .filter(([, count]) => count > 1 && count < allPosts.length)
      .map(([tag]) => tag)
      .sort();
  }, [allPosts]);

  const filteredPosts = useMemo(
    () =>
      selectedTag
        ? allPosts.filter((post) => post.frontmatter.tags?.includes(selectedTag))
        : allPosts,
    [allPosts, selectedTag],
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <PageHeader
        eyebrow={t("blogPage.eyebrow")}
        title={t("blogPage.title")}
        lede={t("blogPage.lede")}
      />

      {/* Store owners land here too, from search or from a shared link. */}
      <p className="-mt-6 mb-12 max-w-[62ch] border-l-2 border-accent-2 pl-5 text-base leading-relaxed text-ink">
        {t.rich("blogPage.ownerNote", {
          link: (chunks) => (
            <Link
              href="/services"
              data-track="see_services"
              data-track-location="blog"
              className="text-accent underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink"
            >
              {chunks}
            </Link>
          ),
        })}
      </p>

      {tags.length > 0 && (
        <div
          role="group"
          aria-label={t("blogPage.filterBy")}
          className="mb-10 flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedTag(null)}
            aria-pressed={selectedTag === null}
            className={
              "relative flex h-9 cursor-pointer items-center rounded-[2px] px-3.5 font-mono text-xs tracking-tight transition-colors duration-200 " +
              (selectedTag === null
                ? "text-accent-on focus-visible:inset-ring-2 focus-visible:inset-ring-accent-on selection:bg-accent-on selection:text-accent-fill"
                : "border border-control text-ink-muted hover:border-ink hover:text-ink")
            }
          >
            {selectedTag === null && (
              <motion.span
                layoutId="tag-pill"
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-[2px] bg-accent-fill"
                transition={
                  reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
                }
              />
            )}
            {t("blogPage.backToAll")}
          </button>

          {tags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(active ? null : tag)}
                aria-pressed={active}
                lang={POST_LANG}
                className={
                  "relative flex h-9 cursor-pointer items-center rounded-[2px] px-3.5 font-mono text-xs tracking-tight transition-colors duration-200 " +
                  (active
                    ? "text-accent-on focus-visible:inset-ring-2 focus-visible:inset-ring-accent-on selection:bg-accent-on selection:text-accent-fill"
                    : "border border-control text-ink-muted hover:border-ink hover:text-ink")
                }
              >
                {active && (
                  <motion.span
                    layoutId="tag-pill"
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-[2px] bg-accent-fill"
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 32 }
                    }
                  />
                )}
                {tag}
              </button>
            );
          })}
        </div>
      )}

      {filteredPosts.length === 0 ? (
        <p className="py-16 text-center text-ink-muted">{t("blogPage.empty")}</p>
      ) : (
        <motion.ul layout className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* initial={false}: the first list is sent visible and stays so. Only articles a
              filter brings in fade in; they were all at opacity 0 until the script ran. */}
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredPosts.map((post) => (
              <motion.li
                key={post.slug}
                layout={!reduced}
                initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -4 }}
                transition={{ duration: reduced ? 0 : dur.base, ease: ease.out }}
              >
                <PostCard
                  level={2}
                  post={post}
                  locale={locale}
                  readingTimeLabel={t("writingSection.readingTime", {
                    minutes: post.readingMinutes,
                  })}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
