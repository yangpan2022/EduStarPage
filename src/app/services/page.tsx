import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { T } from "@/components/T";
import CourseCards from "@/components/CourseCards";
import { CtaSection, PageBanner, SectionHeading, ServiceCard } from "@/components/sections";
import Link from "next/link";
import { FaGraduationCap, FaUserGraduate } from "react-icons/fa";

export const metadata: Metadata = {
  title: { absolute: "Tuition Centre Singapore | IB, IGCSE, PSLE, A-Level | EduStar" },
  description:
    "MOE-registered tuition centre near Bugis. IB, IGCSE, PSLE, O-Level/SEC and A-Level tuition, plus university and school admission support. Free trial.",
  alternates: { canonical: "/services/" },
};

const admissions = [
  {
    icon: <FaGraduationCap aria-hidden />,
    titleEn: "University Admission Consulting",
    titleZh: "大学申请咨询",
    descriptionEn:
      "End-to-end guidance for Singapore & overseas universities — from profile building to interview success.",
    descriptionZh: "面向新加坡及海外大学的全程指导 —— 从背景提升到面试成功。",
    href: "/university-admission",
  },
  {
    icon: <FaUserGraduate aria-hidden />,
    titleEn: "Primary & Secondary School Admission",
    titleZh: "中小学入学",
    descriptionEn:
      "Expert P1 registration, AEIS prep, school shortlisting & interview coaching for Singapore schools.",
    descriptionZh: "专业的 P1 注册、AEIS 备考、择校与面试辅导，助你入读新加坡学校。",
    href: "/primary-secondary-school-admission",
  },
];

const steps = [
  {
    titleEn: "Tell us the course",
    titleZh: "告诉我们课程",
    en: "Send your child’s school, level, subject and exam board. A recent test paper helps too.",
    zh: "告知孩子的学校、年级、科目与考试局，也欢迎附上近期试卷。",
  },
  {
    titleEn: "Try a free lesson",
    titleZh: "免费试听",
    en: "Meet a teacher in the subject and see whether the teaching suits your child.",
    zh: "与该科老师见面，看看教学方式是否适合孩子。",
  },
  {
    titleEn: "Agree a study plan",
    titleZh: "确定学习计划",
    en: "Decide what to work on first, based on the trial and upcoming exams.",
    zh: "根据试听情况与考试时间，确定优先学习的内容。",
  },
];

const textLink =
  "font-bold text-navy underline decoration-accent decoration-2 underline-offset-4 hover:text-tertiary";

export default function ServicesPage() {
  return (
    <div>
      <PageBanner
        kicker={<T en="What We Offer" zh="我们的服务" />}
        title={<T en="Tuition and Admissions Support in Singapore" zh="新加坡课程补习与升学指导" />}
        intro={
          <T
            en="Choose your child’s curriculum to see how it is assessed, what we teach and how to start with a free trial lesson."
            zh="选择孩子就读的课程，了解考核方式、教学内容，并预约免费试听。"
          />
        }
      />

      <section className="container-x pt-16">
        <SectionHeading
          align="left"
          title={<T en="International School Tuition" zh="国际课程补习" />}
          subtitle={
            <T
              en="For students taking the IB, IGCSE or International A-Levels."
              zh="适合修读 IB、IGCSE 或国际 A-Level 的学生。"
            />
          }
        />
        <CourseCards hub="internationalcourse" />
        <p className="mt-6">
          <Link href="/internationalcourse/" className={textLink}>
            <T en="Compare all international courses, including PYP" zh="查看所有国际课程（含 PYP）" />
          </Link>
        </p>
      </section>

      <section className="container-x pt-16">
        <SectionHeading
          align="left"
          title={<T en="Singapore Local School Tuition" zh="新加坡本地课程补习" />}
          subtitle={
            <T
              en="For primary, secondary and junior college students in MOE schools."
              zh="适合就读政府中小学与初级学院的学生。"
            />
          }
        />
        <CourseCards hub="singaporegovernmentcourses" />
        <p className="mt-6">
          <Link href="/singaporegovernmentcourses/" className={textLink}>
            <T en="See the local pathway from PSLE to A-Level" zh="了解从 PSLE 到 A-Level 的升学路径" />
          </Link>
        </p>
      </section>

      <section className="container-x pt-16">
        <SectionHeading
          align="left"
          title={<T en="Admissions Support" zh="升学与入学指导" />}
        />
        <div className="mt-10 grid gap-7 sm:grid-cols-2">
          {admissions.map((service, index) => (
            <Reveal key={service.titleEn} delay={index * 90}>
              <ServiceCard
                icon={service.icon}
                href={service.href}
                title={<T en={service.titleEn} zh={service.titleZh} />}
                description={<T en={service.descriptionEn} zh={service.descriptionZh} />}
                linkLabel={<T en="Learn More" zh="了解更多" />}
              />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-pad">
        <div className="container-x">
          <SectionHeading
            align="left"
            title={<T en="How to Get Started" zh="如何开始" />}
          />
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.titleEn} className="rounded-[16px] bg-mist p-6">
                <h3 className="font-bold text-navy">
                  {index + 1}. <T en={step.titleEn} zh={step.titleZh} />
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-navy-2/85">
                  <T en={step.en} zh={step.zh} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaSection
        title={<T en="Not sure where to start?" zh="不知从何开始？" />}
        description={
          <T
            en="Tell us your goals and we’ll recommend the right programme and study plan for your child."
            zh="告诉我们你的目标，我们会为你的孩子推荐合适的课程与学习计划。"
          />
        }
        buttonLabel={<T en="Book a Free Trial" zh="预约免费试听" />}
        buttonHref="/contact"
      />
    </div>
  );
}
