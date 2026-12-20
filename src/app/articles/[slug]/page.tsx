import { SchoolFees } from "../SchoolFees";
import { ArticlePhoto } from "../ArticlePhoto";
import { readFile } from "node:fs/promises";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { editions, origin } from "@/lib/articles";
import "./guide.css";

export function generateStaticParams() {
  return editions.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function getEdition({ params }: Props) {
  const { slug } = await params;
  return editions.find((item) => item.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const { base, title, description, url, image, lang, updated } =
    await getEdition(props);
  const en = origin + "/articles/" + base + "/";
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { en, "zh-Hans": en.slice(0, -1) + "-zh/", "x-default": en },
    },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      images: [image],
      locale: lang === "zh" ? "zh_CN" : "en_SG",
      modifiedTime: updated,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function Guide(props: Props) {
  const {
    slug,
    photo,
    lang,
    title,
    updated,
    image,
    url,
    description,
    category,
    base,
  } = await getEdition(props);
  const zh = lang === "zh";
  const school = [
    "international-school-fees-singapore",
    "international-school-rankings-singapore",
    "ib-vs-a-levels-singapore",
    "singapore-ib-results-november-2026",
  ].includes(base);
  // Only reviewed Markdown from the repository is trusted to contain HTML.
  const markdown = await readFile("content/articles/" + slug + ".md", "utf8");
  const [html, afterFees] = await Promise.all(
    markdown.split("<!-- school-fees -->").map((part) => marked.parse(part)),
  );
  const author = {
    "@type": "Organization",
    name: "EduStar Academic Centre",
    url: origin,
  };
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    image: photo ? [origin + photo.src, image] : image,
    mainEntityOfPage: url,
    inLanguage: lang,
    author,
    publisher: author,
    dateModified: updated,
  };
  return (
    <article
      lang={zh ? "zh-Hans" : "en"}
      className="mx-auto max-w-4xl px-5 py-10 sm:px-10 sm:py-16"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, "\\u003c"),
        }}
      />
      <nav className="mb-8 flex justify-between text-sm font-semibold text-tertiary">
        <Link href="/articles/">
          ← {zh ? "文章与指南" : "Articles & Guides"}
        </Link>
        <Link href={"/articles/" + base + (zh ? "/" : "-zh/")}>
          {zh ? "English" : "中文版"}
        </Link>
      </nav>
      <header className="border-l-4 border-accent pl-5">
        <p className="font-bold tracking-widest text-tertiary">{category}</p>
        <h1 className="my-3 text-3xl font-bold leading-tight sm:text-5xl">
          {title}
        </h1>
        <p className="text-sm text-tertiary">
          {author.name} · {zh ? "资料核对日期" : "Facts checked"}{" "}
          <time dateTime={updated}>{updated}</time>
        </p>
      </header>
      <ArticlePhoto
        photo={photo}
        illustration={image.slice(origin.length)}
        lang={lang}
      />
      <div className="guide" dangerouslySetInnerHTML={{ __html: html }} />
      {afterFees && (
        <>
          <SchoolFees zh={zh} />
          <div
            className="guide"
            dangerouslySetInnerHTML={{ __html: afterFees }}
          />
        </>
      )}
      <aside className="mt-10 rounded-card bg-mist p-6">
        <h2 className="mb-3 text-xl">
          {school
            ? zh
              ? "正在选择国际学校？"
              : "Comparing international schools?"
            : zh
              ? "正在规划大学申请？"
              : "Planning your university applications?"}
        </h2>
        <Link
          className="underline"
          href={
            school
              ? "/singapore-international-school/"
              : "/university-admission/"
          }
        >
          {school
            ? zh
              ? "打开国际学校筛选器"
              : "Open the school picker"
            : zh
              ? "了解升学指导"
              : "Explore admissions support"}
        </Link>{" "}
        ·{" "}
        <Link className="font-bold underline" href="/contact/">
          {zh ? "联系 EduStar" : "Contact EduStar"}
        </Link>
      </aside>
    </article>
  );
}
