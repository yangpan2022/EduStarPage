import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { T } from "@/components/T";
import { PageBanner } from "@/components/sections";
import { FaSchool, FaBook, FaCalendarAlt, FaSpellCheck, FaChevronRight, FaClipboardCheck, FaTrophy } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "International school picker, university fit test, IELTS vocabulary, question banks and competitions — tools to support every student’s journey.",
};

const resources = [
  {
    titleEn: "University Fit Test",
    titleZh: "升学匹配测评",
    descriptionEn:
      "Answer five quick questions to see which study destinations match your academic profile.",
    descriptionZh: "回答五个快速问题，看看哪些留学目的地与你的学术背景匹配。",
    href: "/university-test",
    Icon: FaClipboardCheck,
    available: true,
  },
  {
    titleEn: "International School Picker",
    titleZh: "新加坡国际学校筛选器",
    descriptionEn: "Filter 13 Singapore schools by curriculum, stage and budget. Compare your shortlist side by side.",
    descriptionZh: "根据课程、学段和预算筛选 13 所新加坡国际学校，并排比较心仪学校。",
    href: "/singapore-international-school",
    Icon: FaSchool,
    available: true,
  },
  {
    titleEn: "Question Banks",
    titleZh: "题库",
    descriptionEn:
      "Choose from primary, secondary, and IB question banks. The campus IB question bank is available now.",
    descriptionZh: "选择小学、中学或 IB 题库；校园内网 IB 题库现已开放。",
    href: "/questionbank",
    Icon: FaBook,
    available: true,
  },
  {
    titleEn: "IELTS Vocab Quest",
    titleZh: "雅思词汇闯关",
    descriptionEn:
      "5,500+ words from Cambridge IELTS 14–19 in 7 levels, with daily goals, spaced repetition and games. Installable on your phone.",
    descriptionZh: "剑桥雅思 14–19 真题 5,500+ 词汇，分 7 级，含每日目标、间隔复习与小游戏，可安装到手机。",
    href: "/resources/ielts-vocab",
    Icon: FaSpellCheck,
    available: true,
  },
  {
    titleEn: "Competition",
    titleZh: "竞赛",
    descriptionEn: "AMC, UKMT, SASMO and more — explore the competitions we prepare students for.",
    descriptionZh: "AMC、UKMT、SASMO 等 —— 了解我们为学生准备的竞赛。",
    href: "/competitions",
    Icon: FaTrophy,
    available: true,
  },
  {
    titleEn: "Calendar",
    titleZh: "学术日历",
    descriptionEn:
      "Key academic dates, exam windows, and registration deadlines — coming soon.",
    descriptionZh: "重要学术日期、考试时间与报名截止 —— 即将上线。",
    href: "#",
    Icon: FaCalendarAlt,
    available: false,
  },
];

export default function ResourcesPage() {
  return (
    <div>
      <PageBanner
        kicker={<T en="Tools & Insights" zh="工具与洞察" />}
        title={<T en="Resources" zh="学习资源" />}
        intro={
          <T
            en="Practical tools and curated material to help students plan, practise, and progress."
            zh="帮助学生规划、练习与进步的实用工具与精选资料。"
          />
        }
      />

      <section className="section-pad">
        <div className="container-x grid gap-7 sm:grid-cols-2">
          {resources.map((resource, index) => (
            <Reveal key={resource.titleEn} delay={index * 80}>
              <Link
                href={resource.href}
                className="group flex h-full items-start gap-5 rounded-[18px] border-t-4 border-accent bg-white p-7 shadow-[0_10px_30px_rgba(26,29,79,0.07)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(26,29,79,0.14)]"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-mist text-2xl text-accent transition-transform duration-300 group-hover:scale-110">
                  <resource.Icon aria-hidden />
                </span>
                <span className="flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-xl font-bold text-navy">
                      <T en={resource.titleEn} zh={resource.titleZh} />
                    </span>
                    {!resource.available && (
                      <span className="rounded-pill bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
                        <T en="Soon" zh="即将上线" />
                      </span>
                    )}
                  </span>
                  <span className="mt-2 block text-[15px] leading-relaxed text-navy-2/85">
                    <T en={resource.descriptionEn} zh={resource.descriptionZh} />
                  </span>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent">
                    <T en="Explore" zh="查看" /> <FaChevronRight className="h-2.5 w-2.5" aria-hidden />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
