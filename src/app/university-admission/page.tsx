import OfferGallery from "./OfferGallery";
import Hero from "./Hero";
import Questionnaire from "./Questionnaire";
import Link from "next/link";
import { T } from "@/components/T";
import Booking from "./Booking";
import CoursePreview from "./CoursePreview";
import WorldMap from "./WorldMap";
import styles from "./admissions.module.css";

export const metadata = {
  title: "University Admissions Consulting in Singapore",
  description:
    "Plan subject choices, explore university majors in Grades 9–10 and prepare applications with EduStar. Compare QS top 100 universities across eight destinations.",
};

const stages = [
  [
    "Subject choices & academic profile",
    "选科与学术规划",
    "We review your subjects, grades and activities alongside course prerequisites. Together we identify gaps and choose projects that let you test your interests.",
    "对照大学课程要求，梳理科目、成绩和活动经历，找出需要补足的部分，并通过实践项目探索兴趣。",
  ],
  [
    "University shortlist & deadlines",
    "选校与时间规划",
    "Compare programmes by course content, entry requirements, budget and scholarships. We organise application dates and supporting documents into one plan.",
    "根据课程内容、入学要求、预算和奖学金机会筛选大学，整理申请时间和材料清单。",
  ],
  [
    "Personal statements & essays",
    "个人陈述与文书",
    "Choose experiences that show how you think. We give feedback on structure, evidence and clarity while you write in your own voice.",
    "从个人经历中挑选能体现思考过程的事例。我们就结构、细节和表达提出建议，保留学生本人的写作风格。",
  ],
  [
    "Interviews & offer decisions",
    "面试与录取选择",
    "Practise course-specific questions in a mock interview, then review your answers with an adviser. When offers arrive, compare their conditions and response deadlines.",
    "通过专业模拟面试练习回答，与顾问一起复盘。收到录取后，逐一比较录取条件及回复期限。",
  ],
];

export default function UniversityAdmissionPage() {
  return (
    <div className={styles.page}>
      <Hero />
      <section className={styles.cream}>
        <div className={"container-x " + styles.split}>
          <div>
            <p className={styles.label}>
              <T
                en="Grades 9–10  /  Early guidance"
                zh="九至十年级  /  早期规划"
              />
            </p>
            <h2>
              <T en="Which major might suit me?" zh="什么专业适合我？" />
            </h2>
            <p className={styles.copy}>
              <T
                en="For students in Grades 9–10, we usually begin with a two-hour, in-depth discussion with our university counsellor. Students complete EduStar’s bilingual Major Exploration Questionnaire and talk through their interests, strengths and priorities to identify three fields worth exploring."
                zh="九至十年级学生的首次会面通常是与升学顾问进行两小时的深入交流。学生会填写 EduStar 中英双语大学专业探索问卷，并与顾问一起梳理兴趣、优势与个人目标，选出三个值得深入探索的专业方向。"
              />
            </p>
            <Link
              className={styles.link}
              href="/university-admission/major-exploration/"
            >
              <T en="Preview the questionnaire →" zh="预览问卷与探索流程 →" />
            </Link>
          </div>
          <Link
            href="/university-admission/major-exploration/"
            className={styles.paper}
          >
            <Questionnaire />
          </Link>
        </div>
      </section>
      <WorldMap />
      <CoursePreview />
      <OfferGallery />
      <section className={styles.cream}>
        <div className={"container-x " + styles.split}>
          <div>
            <p className={styles.label}>
              <T en="Advisory services" zh="咨询服务" />
            </p>
            <h2>
              <T en="Your application plan" zh="你的升学计划" />
            </h2>
          </div>
          <div>
            {stages.map(([en, zh, body, cn], i) => (
              <details key={en} open={i === 0} className={styles.row}>
                <summary>
                  <small>0{i + 1}</small>
                  <T en={en} zh={zh} />
                </summary>
                <p className="pb-6 text-slate-600">
                  <T en={body} zh={cn} />
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.end}>
        <div className="container-x">
          <h2>
            <T en="Talk through your next decision" zh="和顾问一起规划下一步" />
          </h2>
          <p className="mt-5 mb-8 text-white/85">
            <T
              en="Bring your current subjects, any courses you’re considering and the questions you want to resolve."
              zh="带上目前所学科目、感兴趣的专业和想解决的问题，与升学顾问一起讨论。"
            />
          </p>
          <Booking />
        </div>
      </section>
    </div>
  );
}
