import { getAllPostSlugs, getPostData, PostFrontmatter } from "@/lib/mdxUtils";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { enterLocale } from "@/i18n/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { POST_LANG, type Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo/metadata";
import { blogPosting, breadcrumbs } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { ArrowRight, CTALink } from "@/components/ui/CTALink";
import { META, TAG, TITLE_PAGE } from "@/components/ui/type";

/**
 * An item of the article's date line, and the dot it carries in its left padding. The line
 * is pulled left by that padding and clipped sideways, so the first item's dot, and the dot
 * of any item that starts a new line on a phone, fall outside it: no dot hangs at either end
 * of a line, whatever the length of the date. Sideways only: clipped top and bottom too, it
 * cut the accent off É in the taller fallback face shown while Plex Mono loads.
 */
const META_ITEM = "relative pl-8";
const META_DOT = "absolute left-0 w-8 text-center text-ink-faint";

type BlogPostPageProps = {
  params: Promise<{ locale: Locale; slug: string }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getAllPostSlugs().map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const postData = await getPostData(slug);

  if (!postData) return { title: "Post not found" };

  const { title, excerpt, date, tags } = postData.frontmatter;

  return pageMetadata({
    locale,
    path: `/blog/${slug}`,
    title,
    description: excerpt,
    type: "article",
    // Posts are written in English only; /fr/blog/<slug> canonicalises to it.
    translated: false,
    ownImage: true,
    article: { publishedTime: date, tags },
  });
}

function formatDate(dateString: string, locale: string): string {
  return new Date(dateString).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale, slug } = await params;
  enterLocale(locale);
  const postData = await getPostData(slug);

  if (!postData) notFound();

  const t = await getTranslations();
  const { source, frontmatter, readingMinutes } = postData;
  const { title, date, category, tags, excerpt } = frontmatter as PostFrontmatter;

  return (
    <>
      <JsonLd
        data={blogPosting({ slug, title, description: excerpt, datePublished: date, tags })}
      />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: t("meta.home"), path: "/" },
          { name: t("navigation.writing"), path: "/blog" },
          { name: title, path: `/blog/${slug}` },
        ])}
      />
      <ScrollProgress />

      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <header className="mb-12">
          <Link
            href="/blog"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors duration-200 hover:text-ink"
          >
            <span aria-hidden="true">←</span>
            {t("blogPage.backToAll")}
          </Link>

          <h1 lang={POST_LANG} className={TITLE_PAGE + " text-ink"}>
            {title}
          </h1>

          <div className={"mt-6 overflow-x-clip " + META}>
            <div className="-ml-8 flex flex-wrap gap-y-2">
              <span className={META_ITEM}>
                <span aria-hidden="true" className={META_DOT}>·</span>
                <time dateTime={date}>{formatDate(date, locale)}</time>
              </span>
              <span className={META_ITEM}>
                <span aria-hidden="true" className={META_DOT}>·</span>
                {t("writingSection.readingTime", { minutes: readingMinutes })}
              </span>
              {category && (
                <span
                  lang={POST_LANG}
                  className={META_ITEM + " normal-case tracking-normal text-accent-2"}
                >
                  <span aria-hidden="true" className={META_DOT}>·</span>
                  {category}
                </span>
              )}
            </div>
          </div>

          {tags && tags.length > 0 && (
            <ul lang={POST_LANG} className="mt-5 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <li
                  key={tag}
                  className={TAG}
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </header>

        {/* The articles exist in English only, whatever language the page around them is in. */}
        <div lang={POST_LANG} className="prose prose-lg max-w-none prose-headings:font-medium max-sm:prose-h2:text-[1.625rem]">
          <MDXRemote source={source} components={{}} />
        </div>

        <footer className="mt-16 border border-hairline-strong bg-surface p-6 sm:p-8">
          <p className="font-display text-xl font-medium tracking-tight text-ink">
            {t("articleCta.title")}
          </p>
          <p className="mt-2 text-base leading-relaxed text-ink-muted">{t("articleCta.body")}</p>
          <div className="mt-5">
            <CTALink href="/services" trackId="see_services" trackLocation="article">
              {t("articleCta.link")}
              <ArrowRight />
            </CTALink>
          </div>
        </footer>
      </article>
    </>
  );
}
