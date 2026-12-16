import Link from "next/link";
import { ArticlePhoto } from "./ArticlePhoto";
import { T } from "@/components/T";
import { PageBanner } from "@/components/sections";
import { articles, origin } from "@/lib/articles";

export const metadata = {
  title: "Articles & Guides",
  description:
    "Explore EduStar’s bilingual guides to Singapore university admissions, subject rankings, tuition grants, international schools, IB, A levels and SAT dates.",
  alternates: { canonical: origin + "/articles/" },
};

export default function Articles() {
  return (
    <>
      <PageBanner
        kicker={<T en="Resources" zh="学习资源" />}
        title={<T en="Articles & Guides" zh="文章与指南" />}
      />
      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-14 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((post) => (
          <article
            key={post.slug}
            className="flex flex-col overflow-hidden rounded-card border border-navy/10 shadow-lg"
          >
            <ArticlePhoto photo={post.photo} illustration={post.image} />
            <div className="p-6 flex flex-1 flex-col">
              <p className="text-sm font-semibold text-tertiary">
                <T en={post.en.category} zh={post.zh.category} /> ·{" "}
                {post.updated}
              </p>
              <h2 className="my-3 text-2xl font-bold">
                <T
                  en={
                    <Link href={"/articles/" + post.slug + "/"}>
                      {post.en.title}
                    </Link>
                  }
                  zh={
                    <Link href={"/articles/" + post.slug + "-zh/"}>
                      {post.zh.title}
                    </Link>
                  }
                />
              </h2>
              <T en={post.en.description} zh={post.zh.description} />
              <div className="mt-auto pt-5 flex flex-wrap gap-4 text-sm font-bold underline decoration-accent decoration-2 underline-offset-4">
                <Link href={"/articles/" + post.slug + "/"}>
                  Read in English
                </Link>
                <Link href={"/articles/" + post.slug + "-zh/"}>阅读中文版</Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
