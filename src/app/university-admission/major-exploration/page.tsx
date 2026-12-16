import Questionnaire from "../Questionnaire";
import Link from "next/link";
import { T } from "@/components/T";
import Booking from "../Booking";
import styles from "../admissions.module.css";

export const metadata = {
  title: "Grade 9–10 University Major Exploration Questionnaire Preview",
  description:
    "Preview our bilingual questionnaire and see how EduStar counsellors help students explore three possible university majors in English or Chinese.",
};
const steps = [
  [
    "Notice your interests",
    "发现兴趣",
    "Rate how much you would enjoy different activities. You can mark an activity as unfamiliar if you haven’t tried it.",
    "为不同活动的兴趣程度评分。没有尝试过的活动，可以选择“不确定”。",
  ],
  [
    "Look for evidence",
    "结合真实经历",
    "Choose a subject or project that held your attention. What did you enjoy doing, and what would you like to try again?",
    "选一门让你投入的学科或一个项目，回想自己喜欢哪个环节，哪些部分想再尝试。",
  ],
  [
    "Choose three fields to investigate",
    "选出三个探索方向",
    "Discuss your answers and priorities with an adviser. Pick three possible majors and a way to explore each one, such as comparing first-year modules or trying a small project.",
    "与顾问交流问卷答案及个人重视的因素。选出三个可能适合的专业，并为每个专业安排一次探索，例如比较大一课程或尝试一个小项目。",
  ],
];
export default function Preview() {
  return (
    <div className={styles.page}>
      <section className={styles.cream}>
        <div className="container-x pt-10">
          <Link href="/university-admission/" className={styles.link}>
            <T en="← University admissions" zh="← 返回大学申请" />
          </Link>
          <div className={styles.split}>
            <div>
              <p className={styles.label}>
                <T
                  en="Grades 9–10  /  Sample page"
                  zh="九至十年级  /  问卷样页"
                />
              </p>
              <h1 className={styles.previewTitle}>
                <T en="University Major Exploration" zh="大学专业探索问卷" />
              </h1>
              <p className={styles.copy}>
                <T
                  en="The first meeting usually begins with a two-hour, in-depth discussion with our university counsellor. Students complete our Major Exploration Questionnaire in English or Chinese. The questionnaire itself takes about 35–45 minutes and helps us identify three majors to explore together."
                  zh="首次会面通常从与升学顾问进行两小时的深入讨论开始。学生会用中文或英文填写大学专业探索问卷。填写问卷本身约需 35–45 分钟，帮助我们一起找出三个值得探索的专业方向。"
                />
              </p>
            </div>
            <div className={styles.paper}>
              <Questionnaire />
            </div>
          </div>
        </div>
      </section>
      <section className="container-x py-16">
        <h2>
          <T en="How we use the answers" zh="我们如何使用问卷结果" />
        </h2>
        <div className="grid gap-9 md:grid-cols-3 mt-10">
          {steps.map(([en, zh, body, cn], i) => (
            <div key={en} className="border-t border-navy/25 pt-6">
              <p className={styles.label}>0{i + 1}</p>
              <h3 className="text-xl my-4">
                <T en={en} zh={zh} />
              </h3>
              <T en={body} zh={cn} />
            </div>
          ))}
        </div>
      </section>
      <section className={styles.end}>
        <h2 className="mb-8">
          <T en="Meet your university counsellor" zh="预约升学顾问咨询" />
        </h2>
        <Booking />
      </section>
    </div>
  );
}
