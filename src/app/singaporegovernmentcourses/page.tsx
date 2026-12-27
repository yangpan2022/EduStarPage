import type { Metadata } from "next";
import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";
import { T } from "@/components/T";
import CourseCards, { CourseButton } from "@/components/CourseCards";
import { CtaSection, PageBanner, SectionHeading } from "@/components/sections";

export const metadata: Metadata = {
  title: { absolute: "PSLE, O-Level/SEC & A-Level Tuition Singapore | EduStar" },
  description:
    "Tuition for Singapore local schools: PSLE, O-Level and the new SEC from 2027, and JC A-Level. Compare stages and book a free trial lesson.",
  alternates: { canonical: "/singaporegovernmentcourses/" },
};

const stages: {
  titleEn: string;
  titleZh: string;
  bodyEn: ReactNode;
  bodyZh: ReactNode;
  supportEn: string;
  supportZh: string;
  slug: string;
}[] = [
  {
    titleEn: "Primary School (P1–P6)",
    titleZh: "小学（P1–P6）",
    bodyEn: (
      <p>
        Students build foundational skills in English, Mathematics, Science, and Mother Tongue. At
        the end of Primary 6, they sit for the{" "}
        <strong>Primary School Leaving Examination (PSLE)</strong>, which is used to place them in
        secondary schools through Posting Groups 1, 2 and 3.
      </p>
    ),
    bodyZh: (
      <p>
        学生在英语、数学、科学与母语方面打下基础。小学六年级结束时参加
        <strong>小学离校考试（PSLE）</strong>，该成绩用于通过派位组别 1、2、3 分配中学。
      </p>
    ),
    supportEn:
      "MOE-aligned PSLE tuition with targeted practice, exam strategies, and confidence-building for all core subjects.",
    supportZh: "紧扣 MOE 大纲的 PSLE 辅导，针对核心科目提供专项练习、应试策略与信心培养。",
    slug: "psle-tuition-singapore",
  },
  {
    titleEn: "Secondary School (Full Subject-Based Banding)",
    titleZh: "中学（全面科目编班）",
    bodyEn: (
      <p>
        The Express and Normal streams have been replaced by{" "}
        <strong>Full Subject-Based Banding</strong>. Students can take subjects at G1, G2 or G3,
        according to their strengths, with G3 comparable to the former Express level.
      </p>
    ),
    bodyZh: (
      <p>
        快捷与普通源流已由<strong>全面科目编班</strong>取代。学生可根据自身强项，以 G1、G2 或 G3
        级别修读各科，其中 G3 相当于以往的快捷课程水平。
      </p>
    ),
    supportEn:
      "Subject teaching at the level your child takes in school, with a clear check of the gaps before any move from G2 to G3.",
    supportZh: "按孩子在校修读的级别授课，并在从 G2 升至 G3 之前先评估知识缺口。",
    slug: "o-level-tuition-singapore",
  },
  {
    titleEn: "O-Level and the New SEC Examination",
    titleZh: "O-Level 与全新 SEC 考试",
    bodyEn: (
      <p>
        From 2027, the{" "}
        <strong>Singapore-Cambridge Secondary Education Certificate (SEC)</strong> replaces the GCE
        O-Level and N-Level examinations. Results are used to apply to Junior Colleges (JC),
        Millennia Institute, polytechnics and ITE.
      </p>
    ),
    bodyZh: (
      <p>
        自 2027 年起，<strong>新加坡剑桥中学教育证书（SEC）</strong>取代 GCE O 水准与 N
        水准考试。学生凭成绩申请初级学院（JC）、励仁高中、理工学院或工艺教育学院（ITE）。
      </p>
    ),
    supportEn:
      "Exam preparation with topic practice, past-paper questions that still match the syllabus, and exam technique.",
    supportZh: "提供专题练习、符合现行考纲的历年试题训练与应试技巧。",
    slug: "o-level-tuition-singapore",
  },
  {
    titleEn: "Singapore GCE A-Level",
    titleZh: "新加坡 GCE A-Level",
    bodyEn: (
      <p>
        A 2-year pre-university programme taken in Junior Colleges, the{" "}
        <strong>Singapore-Cambridge GCE A-Level</strong> is highly regarded by local and
        international universities. Students typically take 3–4 H2 subjects, 1 H1 subject, General
        Paper (GP), and Project Work (PW).
      </p>
    ),
    bodyZh: (
      <p>
        这是初级学院为期两年的大学预备课程，<strong>新加坡剑桥 GCE A-Level</strong>
        深受本地与国际大学认可。学生通常修读 3–4 门 H2 科目、1 门 H1 科目、通用论文（GP）与专题作业（PW）。
      </p>
    ),
    supportEn:
      "Expert A-Level tuition with in-depth content coverage, critical thinking development, and rigorous exam preparation to achieve top grades.",
    supportZh:
      "专业的 A-Level 辅导，深入覆盖课程内容，培养批判性思维，并提供严谨的备考训练以取得优异成绩。",
    slug: "a-level-tuition-singapore",
  },
];

export default function SingaporeGovernmentCoursesPage() {
  return (
    <div>
      <PageBanner
        kicker={<T en="Local Pathways" zh="本地升学路径" />}
        title={<T en="PSLE, O-Level/SEC and A-Level Tuition" zh="PSLE、O-Level/SEC 与 A-Level 补习" />}
        intro={
          <T
            en="From PSLE to A-Levels — structured, exam-focused support at every milestone of the MOE system."
            zh="从 PSLE 到 A-Level —— 在 MOE 体系的每个里程碑提供结构化、以考试为重点的支持。"
          />
        }
      />

      <section className="container-x pt-16">
        <SectionHeading title={<T en="Choose Your Course" zh="选择课程" />} />
        <CourseCards hub="singaporegovernmentcourses" />
      </section>

      <section className="section-pad">
        <div className="container-x space-y-7">
          <h2 className="pb-4 text-center text-2xl font-bold text-navy sm:text-3xl">
            <T en="Singapore’s Local Education Pathway" zh="新加坡本地教育路径" />
          </h2>
          {stages.map((stage, index) => (
            <Reveal key={stage.titleEn} delay={index * 80}>
              <article className="relative rounded-[16px] border-l-4 border-accent bg-white py-8 pl-20 pr-8 shadow-[0_12px_32px_rgba(26,29,79,0.08)] sm:pl-24">
                <span className="absolute left-6 top-8 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-lg font-extrabold text-navy">
                  {index + 1}
                </span>
                <h3 className="text-xl font-bold text-navy sm:text-2xl">
                  <T en={stage.titleEn} zh={stage.titleZh} />
                </h3>
                <div className="mt-3 text-[15px] leading-relaxed text-navy-2/90">
                  <T en={stage.bodyEn} zh={stage.bodyZh} />
                </div>
                <p className="mt-5 rounded-xl bg-mist px-5 py-4 text-[15px] text-navy-2">
                  <strong className="text-navy">
                    <T en="Edu Star Support: " zh="Edu Star 支持：" />
                  </strong>
                  <T en={stage.supportEn} zh={stage.supportZh} />
                </p>
                <CourseButton slug={stage.slug} />
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaSection
        title={<T en="Master Each Stage with Edu Star" zh="与 Edu Star 一起攻克每个阶段" />}
        description={
          <T
            en="As an MOE-registered education centre, we provide personalized, exam-focused tuition for PSLE, O-Level/SEC and A-Level — helping students build strong foundations and achieve top results at every milestone."
            zh="作为 MOE 注册教育中心，我们为 PSLE、O-Level/SEC 与 A-Level 提供个性化、以考试为重点的辅导，帮助学生在每个里程碑打好基础并取得优异成绩。"
          />
        }
        buttonLabel={<T en="WhatsApp Us" zh="WhatsApp 联系我们" />}
        buttonHref="https://wa.me/6588582378"
      />
    </div>
  );
}
