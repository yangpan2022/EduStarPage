import { readFile } from "node:fs/promises";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import "@/app/articles/[slug]/guide.css";
import JsonLd from "@/components/JsonLd";
import { CtaSection, PageBanner } from "@/components/sections";
import { origin } from "@/lib/articles";
import { courseEditions, coursePath, courses, hubs, imageAlt, parentOf, type CourseHub } from "@/lib/courses";
import { breadcrumbs, organizationId } from "@/lib/schema";
import { site } from "@/lib/site";
import { team, type Subject } from "@/lib/team";

export function courseParams(hub: CourseHub) {
  return courseEditions
    .filter(({ course }) => course.hub === hub)
    .map(({ slug }) => ({ course: slug }));
}

function getEdition(hub: CourseHub, slug: string) {
  return (
    courseEditions.find((item) => item.slug === slug && item.course.hub === hub) ?? notFound()
  );
}

export function courseMetadata(hub: CourseHub, slug: string): Metadata {
  const { course, lang, url } = getEdition(hub, slug);
  const { title, description } = course[lang];
  const en = origin + coursePath(course, "en");
  const image = origin + course.image;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { en, "zh-Hans": origin + coursePath(course, "zh"), "x-default": en },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url,
      siteName: site.name,
      images: [image],
      locale: lang === "zh" ? "zh_CN" : "en_SG",
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function CoursePage({ hub, slug }: { hub: CourseHub; slug: string }) {
  const { course, lang, url } = getEdition(hub, slug);
  const zh = lang === "zh";
  const copy = course[lang];
  const parent = parentOf(course);
  // Only reviewed Markdown from the repository is rendered as HTML.
  const html = await marked.parse(await readFile(`content/courses/${slug}.md`, "utf8"));
  const teachers = team.filter((member) =>
    member.subjects.some((subject) => (course.subjects as readonly Subject[]).includes(subject)),
  );
  const related = course.related.map((item) => courses.find(({ slug: other }) => other === item)!);
  const whatsapp = `${site.whatsapp}?text=${encodeURIComponent(
    zh ? `你好，我想了解${copy.name}课程。` : `Hi EduStar, I'd like to ask about ${copy.name} lessons.`,
  )}`;

  return (
    <div lang={zh ? "zh-Hans" : "en"}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Service",
              name: copy.h1,
              serviceType: copy.name,
              description: copy.description,
              url,
              areaServed: { "@type": "Country", name: "Singapore" },
              provider: { "@id": organizationId },
            },
            breadcrumbs([
              { name: zh ? "服务项目" : "Services", path: "/services/" },
              { name: hubs[hub][lang], path: `/${hub}/` },
              ...(parent ? [{ name: parent[lang].name, path: coursePath(parent, lang) }] : []),
              { name: copy.name, path: coursePath(course, lang) },
            ]),
          ],
        }}
      />

      <nav
        aria-label={zh ? "面包屑导航" : "Breadcrumb"}
        className="container-x pt-6 text-sm text-tertiary"
      >
        <ol className="flex flex-wrap gap-x-2">
          <li>
            <Link href="/services/" className="hover:underline">
              {zh ? "服务项目" : "Services"}
            </Link>{" "}
            <span aria-hidden>/</span>
          </li>
          <li>
            <Link href={`/${hub}/`} className="hover:underline">
              {hubs[hub][lang]}
            </Link>{" "}
            <span aria-hidden>/</span>
          </li>
          {parent && (
            <li>
              <Link href={coursePath(parent, lang)} className="hover:underline">
                {parent[lang].name}
              </Link>{" "}
              <span aria-hidden>/</span>
            </li>
          )}
          <li aria-current="page" className="font-semibold text-navy">
            {copy.name}
          </li>
        </ol>
      </nav>

      <PageBanner title={copy.h1} intro={copy.intro}>
        <Link
          href="/contact/"
          className="rounded-pill bg-accent px-6 py-3 font-bold text-navy transition-colors hover:bg-accent-bright"
        >
          {zh ? "预约免费试听" : "Book a Free Trial"}
        </Link>
        <a
          href={whatsapp}
          target="_blank"
          rel="noreferrer"
          className="rounded-pill border-2 border-white/60 px-6 py-3 font-bold text-white transition-colors hover:bg-white/10"
        >
          {zh ? "WhatsApp 咨询" : "Ask on WhatsApp"}
        </a>
      </PageBanner>

      <div className="container-x grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="guide course-guide min-w-0" dangerouslySetInnerHTML={{ __html: html }} />

        <aside className="space-y-6">
          <Image
            src={course.image}
            alt={imageAlt[course.image]?.[zh ? "zh" : "en"] ?? ""}
            width={800}
            height={533}
            className="aspect-[3/2] w-full rounded-[16px] object-cover"
          />
          <dl className="rounded-[16px] bg-mist p-6">
            {copy.facts.map(([label, value]) => (
              <div key={label} className="border-b border-tertiary/15 py-3 first:pt-0 last:border-0 last:pb-0">
                <dt className="text-sm text-tertiary">{label}</dt>
                <dd className="font-bold text-navy">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="rounded-[16px] bg-mist p-6">
            <h2 className="text-lg font-bold">{zh ? "上课地点" : "Visit us"}</h2>
            <address className="mt-2 text-[15px] not-italic text-navy-2">
              {site.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              <a href={site.phoneHref} className="mt-2 inline-block font-semibold underline">
                {site.phone}
              </a>
            </address>
            <p className="mt-2 text-[15px] text-navy-2">
              {zh ? "周一至周日：" : "Monday to Sunday: "}
              {zh ? site.hoursZh : site.hours}
            </p>
          </div>
        </aside>
      </div>

      <section className="container-x pb-14">
        <h2 className="text-2xl font-bold sm:text-3xl">
          {zh ? "相关学科教师" : "Teachers in these subjects"}
        </h2>
        <p className="mt-2 text-navy-2/85">
          {zh
            ? "试听前，我们会确认适合孩子级别与考纲的老师。"
            : "Before the trial, we confirm the right teacher for your child’s level and syllabus."}
        </p>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((member) => (
            <li key={member.name} className="rounded-[16px] border border-tertiary/20 p-6">
              <h3 className="font-bold">{member.name}</h3>
              <p className="text-sm font-semibold text-tertiary">
                {zh ? member.specZh : member.specEn}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-navy-2/85">
                {zh ? member.credentialsZh : member.credentialsEn}
              </p>
            </li>
          ))}
        </ul>
        <h2 className="mt-14 text-2xl font-bold sm:text-3xl">{zh ? "相关课程" : "Related courses"}</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <li key={item.slug} className="relative rounded-[16px] bg-mist p-6">
              <h3 className="font-bold">
                <Link
                  href={coursePath(item, lang)}
                  className="after:absolute after:inset-0 hover:underline"
                >
                  {item[lang].name}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy-2/85">{item[lang].card}</p>
            </li>
          ))}
        </ul>
      </section>

      <CtaSection
        title={zh ? "先上一节免费试听课" : "Start with a free trial lesson"}
        description={
          zh
            ? "告诉我们孩子的学校、年级与科目。欢迎附上近期试卷，方便我们了解需要加强的部分。"
            : "Tell us your child’s school, level and subject. A recent test paper helps us see where to begin."
        }
        buttonLabel={zh ? "WhatsApp 咨询" : "Ask on WhatsApp"}
        buttonHref={whatsapp}
      />
    </div>
  );
}
