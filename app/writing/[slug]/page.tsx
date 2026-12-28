import {AppearFade} from "@/components/appear";
import {NavControl} from "@/components/nav-control";
import {WritingBody} from "@/components/writing-body";
import {WritingChart} from "@/components/writing-chart";
import {WritingSignature} from "@/components/writing-signature";
import {formatArticleDate} from "@/lib/dates";
import {site} from "@/lib/site";
import {wordCount} from "@/lib/word-count";
import {getArticle, posts} from "@/content/writing";
import type {Metadata} from "next";
import {notFound} from "next/navigation";

type WritingPageProps = {
  params: Promise<{slug: string}>;
};

export function generateStaticParams() {
  return posts.map(({slug}) => ({slug}));
}

export async function generateMetadata({
  params,
}: WritingPageProps): Promise<Metadata> {
  const {slug} = await params;
  const post = getArticle(slug);
  if (!post) return {title: "Writing"};

  return {
    title: post.title,
    description: site.description,
  };
}

export default async function WritingPage({
  params,
}: WritingPageProps) {
  const {slug} = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const words = wordCount(article.body);

  return (
    <div className="flex min-h-full flex-col">
      <NavControl href="/" label="Back to home" icon="home" position="left" />
      <AppearFade delay={0} className="flex flex-1 flex-col">
        <main className="flex flex-1 flex-col items-center pb-16 pt-24">
          <article className="site-column flex w-full flex-col gap-8 px-4">
            <header className="flex flex-col gap-8">
              <div className="flex items-center justify-between gap-3 text-overline text-subdued">
                <time dateTime={article.publishedAt}>
                  {formatArticleDate(article.publishedAt)}
                </time>
                <span className="inline-flex items-center gap-1.5">
                  <WordsIcon />
                  {words} words
                </span>
              </div>
              <h1 className="max-w-[80%] text-heading-1 text-ink md:max-w-none">
                {article.title}
              </h1>
            </header>
            {article.slug === "charts" ? <WritingChart /> : null}
            <WritingBody body={article.body} />
            <WritingSignature key={slug} />
          </article>
        </main>
      </AppearFade>
    </div>
  );
}

function WordsIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
      <path
        d="M1.5 3h9M1.5 6h6.5M1.5 9h3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
