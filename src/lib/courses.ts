import { origin } from "@/lib/articles";

export type CourseHub = "internationalcourse" | "singaporegovernmentcourses";

export const hubs = {
  internationalcourse: { en: "International Courses", zh: "国际课程" },
  singaporegovernmentcourses: {
    en: "Singapore Government Courses",
    zh: "新加坡政府学校课程",
  },
} as const;

/** Alt text for photos of the centre. Other course images are decorative. */
export const imageAlt: Record<string, { en: string; zh: string }> = {
  "/images/centre-maths-class.webp": {
    en: "Teacher working through maths on a whiteboard with students at EduStar",
    zh: "EduStar 老师在白板前为学生讲解数学",
  },
  "/images/centre-study-room.webp": {
    en: "Students studying at a shared table at the EduStar centre",
    zh: "学生在 EduStar 中心的自习区学习",
  },
  "/images/centre-books.webp": {
    en: "Bookshelves at the EduStar centre",
    zh: "EduStar 中心的书架",
  },
};

/**
 * One entry per course landing page. The page body lives in
 * content/courses/<slug>.md and content/courses/<slug>-zh.md.
 */
export const courses = [
  {
    slug: "ib-tuition-singapore",
    hub: "internationalcourse",
    updated: "2026-12-27",
    image: "/images/course-ibdp.jpg",
    subjects: ["maths", "science", "english", "economics", "computing", "psychology"],
    related: ["ib-myp-tuition-singapore", "igcse-tuition-singapore", "international-a-level-tuition-singapore"],
    en: {
      name: "IB Diploma (IBDP)",
      title: "IB Tuition Singapore | IBDP Tutors | EduStar",
      h1: "IB Tuition in Singapore",
      description:
        "IBDP tuition near Bugis for HL and SL subjects, with support for internal assessments, the extended essay and final exams. Book a free trial lesson.",
      intro:
        "Subject teaching for the IB Diploma, with a plan that covers exams, internal assessments and the extended essay together.",
      card: "Maths, sciences, English, economics, computer science and psychology at HL and SL, plus IAs and the extended essay.",
      facts: [
        ["Level", "IB Years 5–6 (DP1–DP2)"],
        ["Scored out of", "45 points"],
        ["Subjects", "Six, at HL and SL"],
      ],
    },
    zh: {
      name: "IB 文凭课程（IBDP）",
      title: "新加坡 IB 补习 | IBDP 课程辅导 | EduStar",
      h1: "新加坡 IB 补习（IBDP）",
      description:
        "位于新加坡武吉士附近的 IBDP 补习，覆盖 HL 与 SL 科目，并辅导内部评估、拓展论文与大考备考。欢迎预约免费试听。",
      intro: "为 IB 文凭学生提供学科教学，把大考、内部评估与拓展论文放进同一份学习计划。",
      card: "HL 与 SL 的数学、科学、英语、经济、计算机科学与心理学，并辅导内部评估与拓展论文。",
      facts: [
        ["阶段", "IB 五至六年级（DP1–DP2）"],
        ["满分", "45 分"],
        ["科目", "六科，分 HL 与 SL"],
      ],
    },
  },
  {
    slug: "ib-math-tuition-singapore",
    parent: "ib-tuition-singapore",
    hub: "internationalcourse",
    updated: "2026-12-27",
    image: "/images/centre-maths-class.webp",
    subjects: ["maths"],
    related: ["ib-tuition-singapore", "ib-myp-tuition-singapore", "igcse-tuition-singapore"],
    en: {
      name: "IB Maths (AA & AI)",
      title: "IB Math Tuition Singapore | AA & AI, HL & SL | EduStar",
      h1: "IB Math Tuition in Singapore",
      description:
        "IB Math tuition in Singapore for Analysis & Approaches and Applications & Interpretation, HL and SL. Paper practice and exploration guidance. Free trial.",
      intro:
        "Teaching matched to your exact course: Analysis and Approaches or Applications and Interpretation, at HL or SL.",
      card: "AA and AI at HL and SL, with paper practice and exploration guidance.",
      facts: [
        ["Courses", "AA and AI"],
        ["Levels", "HL and SL"],
        ["Exploration (IA)", "20% of the grade"],
      ],
    },
    zh: {
      name: "IB 数学（AA 与 AI）",
      title: "新加坡 IB 数学补习 | AA 与 AI，HL/SL | EduStar",
      h1: "新加坡 IB 数学补习",
      description:
        "新加坡 IB 数学补习，涵盖 AA（分析与方法）与 AI（应用与诠释）的 HL 和 SL，提供试卷训练与数学探究指导。欢迎预约免费试听。",
      intro: "按你所修的课程教学：AA 或 AI，HL 或 SL。",
      card: "AA 与 AI 的 HL、SL 课程，含试卷训练与数学探究指导。",
      facts: [
        ["课程", "AA 与 AI"],
        ["级别", "HL 与 SL"],
        ["数学探究（IA）", "占总成绩 20%"],
      ],
    },
  },
  {
    slug: "igcse-tuition-singapore",
    hub: "internationalcourse",
    updated: "2026-12-27",
    image: "/images/centre-study-room.webp",
    subjects: ["maths", "science", "english", "economics"],
    related: ["international-a-level-tuition-singapore", "ib-tuition-singapore", "ib-myp-tuition-singapore"],
    en: {
      name: "IGCSE",
      title: "IGCSE Tuition Singapore | Cambridge & Edexcel | EduStar",
      h1: "IGCSE Tuition in Singapore",
      description:
        "IGCSE tuition in Singapore matched to your Cambridge or Pearson Edexcel syllabus. Maths, sciences, English and economics. Book a free trial lesson.",
      intro:
        "Lessons matched to your child’s exam board, syllabus code and tier, so practice looks like the paper they will sit.",
      card: "Cambridge and Pearson Edexcel support, matched to syllabus and tier.",
      facts: [
        ["Level", "Usually Years 10–11"],
        ["Exam boards", "Cambridge, Pearson Edexcel"],
        ["Leads to", "A-Level or IBDP"],
      ],
    },
    zh: {
      name: "IGCSE",
      title: "新加坡 IGCSE 补习 | 剑桥与爱德思 | EduStar",
      h1: "新加坡 IGCSE 补习",
      description:
        "新加坡 IGCSE 补习，按剑桥或培生爱德思考纲教学，涵盖数学、科学、英语与经济。欢迎预约免费试听。",
      intro: "按孩子的考试局、考纲代码与考试等级授课，让平时练习贴近真实试卷。",
      card: "剑桥与培生爱德思课程，按考纲与考试等级教学。",
      facts: [
        ["阶段", "通常为 Year 10–11"],
        ["考试局", "剑桥、培生爱德思"],
        ["衔接", "A-Level 或 IBDP"],
      ],
    },
  },
  {
    slug: "international-a-level-tuition-singapore",
    hub: "internationalcourse",
    updated: "2026-12-27",
    image: "/images/course-alevel.webp",
    subjects: ["maths", "science", "economics"],
    related: ["igcse-tuition-singapore", "ib-tuition-singapore", "a-level-tuition-singapore"],
    en: {
      name: "International A-Level",
      title: "International A-Level Tuition Singapore | EduStar",
      h1: "International A-Level Tuition in Singapore",
      description:
        "Cambridge and Pearson Edexcel International A-Level tuition in Singapore. AS and A2 planning, maths, sciences and economics. Book a free trial lesson.",
      intro:
        "AS and A2 support planned around your board’s exam series and the universities you want to apply to.",
      card: "Cambridge and Pearson Edexcel AS and A2 support with exam-series planning.",
      facts: [
        ["Level", "AS and A2"],
        ["Exam boards", "Cambridge, Pearson Edexcel"],
        ["Grades", "A*–E"],
      ],
    },
    zh: {
      name: "国际 A-Level",
      title: "新加坡国际 A-Level 补习 | 剑桥与爱德思 | EduStar",
      h1: "新加坡国际 A-Level 补习",
      description:
        "新加坡剑桥与培生爱德思国际 A-Level 补习，提供 AS 与 A2 考季规划，涵盖数学、科学与经济。欢迎预约免费试听。",
      intro: "根据考试局的考季安排与目标大学，规划 AS 与 A2 的学习。",
      card: "剑桥与培生爱德思 AS、A2 辅导，配合考季规划。",
      facts: [
        ["阶段", "AS 与 A2"],
        ["考试局", "剑桥、培生爱德思"],
        ["等级", "A*–E"],
      ],
    },
  },
  {
    slug: "ib-myp-tuition-singapore",
    hub: "internationalcourse",
    updated: "2026-12-27",
    image: "/images/course-myp.jpg",
    subjects: ["maths", "science", "english"],
    related: ["ib-tuition-singapore", "igcse-tuition-singapore", "international-a-level-tuition-singapore"],
    en: {
      name: "IB MYP",
      title: "IB MYP Tuition Singapore | MYP Maths, Science | EduStar",
      h1: "IB MYP Tuition in Singapore",
      description:
        "IB MYP tuition in Singapore for maths, sciences and English. Criterion-based feedback, eAssessment practice and preparation for the IB Diploma. Free trial.",
      intro:
        "Support that explains how MYP criteria work, closes gaps early and prepares students for the Diploma Programme.",
      card: "Criterion-based support, eAssessment practice and preparation for the IBDP.",
      facts: [
        ["Level", "MYP Years 1–5"],
        ["Marked on", "Four criteria per subject"],
        ["Leads to", "IBDP and other pre-university routes"],
      ],
    },
    zh: {
      name: "IB MYP",
      title: "新加坡 IB MYP 补习 | 数学、科学、英语 | EduStar",
      h1: "新加坡 IB MYP 补习",
      description:
        "新加坡 IB MYP 补习，涵盖数学、科学与英语，按评估标准给予反馈，并提供 eAssessment 练习与 IBDP 衔接。欢迎预约免费试听。",
      intro: "讲清 MYP 评估标准，及早补上知识缺口，为文凭课程做好准备。",
      card: "按评估标准辅导，提供 eAssessment 练习与 IBDP 衔接。",
      facts: [
        ["阶段", "MYP 1–5 年级"],
        ["评分", "每科四项标准"],
        ["衔接", "IBDP 及其他大学预科课程"],
      ],
    },
  },
  {
    slug: "psle-tuition-singapore",
    hub: "singaporegovernmentcourses",
    updated: "2026-12-27",
    image: "/images/centre-books.webp",
    subjects: ["maths", "science", "english"],
    related: ["o-level-tuition-singapore", "a-level-tuition-singapore"],
    en: {
      name: "PSLE (Primary)",
      title: "PSLE Tuition Singapore | English, Maths, Science | EduStar",
      h1: "PSLE Tuition in Singapore",
      description:
        "PSLE tuition near Bugis for English, Maths and Science. See how AL scores and Posting Groups work, then book a free trial lesson for your child.",
      intro:
        "English, Maths and Science support for upper primary students, built around the current PSLE format and AL scoring.",
      card: "English, Maths and Science for upper primary, built around AL scoring.",
      facts: [
        ["Level", "Primary 4–6"],
        ["PSLE Score", "4 (best) to 32"],
        ["Subjects", "English, Maths, Science"],
      ],
    },
    zh: {
      name: "PSLE（小学）",
      title: "新加坡 PSLE 补习 | 英文、数学、科学 | EduStar",
      h1: "新加坡 PSLE 小六会考补习",
      description:
        "位于武吉士附近的 PSLE 补习，涵盖英文、数学与科学。了解 AL 积分与派位组别，并为孩子预约免费试听。",
      intro: "为小学高年级学生提供英文、数学与科学辅导，紧扣现行 PSLE 题型与 AL 评分。",
      card: "小学高年级英文、数学与科学，紧扣 AL 评分。",
      facts: [
        ["阶段", "小四至小六"],
        ["PSLE 总积分", "4 分（最佳）至 32 分"],
        ["科目", "英文、数学、科学"],
      ],
    },
  },
  {
    slug: "o-level-tuition-singapore",
    hub: "singaporegovernmentcourses",
    updated: "2026-12-27",
    image: "/images/centre-study-room.webp",
    subjects: ["maths", "science", "english"],
    related: ["a-level-tuition-singapore", "psle-tuition-singapore", "igcse-tuition-singapore"],
    en: {
      name: "O-Level / SEC (Secondary)",
      title: "O-Level & SEC Tuition Singapore 2027 | EduStar",
      h1: "O-Level and SEC Tuition in Singapore",
      description:
        "The SEC replaces O-Levels from 2027. Get secondary tuition in Maths, Sciences and English for G2 and G3 subjects. Book a free trial lesson.",
      intro:
        "The Secondary Education Certificate (SEC) replaces the O-Level from 2027. We help secondary students prepare for the exam they will actually sit.",
      card: "Secondary Maths, Sciences and English for the new SEC examination.",
      facts: [
        ["Level", "Secondary 1–4"],
        ["Exam from 2027", "SEC (replaces O- and N-Level)"],
        ["G3 grades", "A1 to 9"],
      ],
    },
    zh: {
      name: "O-Level / SEC（中学）",
      title: "新加坡 O-Level 与 SEC 补习 2027 | EduStar",
      h1: "新加坡 O-Level 与 SEC 中学补习",
      description:
        "2027 年起 SEC 取代 O-Level。EduStar 提供中学数学、科学与英文补习，涵盖 G2 与 G3 科目。欢迎预约免费试听。",
      intro: "中学教育证书（SEC）自 2027 年起取代 O-Level。我们帮助中学生准备他们真正要参加的考试。",
      card: "针对全新 SEC 考试的中学数学、科学与英文辅导。",
      facts: [
        ["阶段", "中一至中四"],
        ["2027 年起", "SEC（取代 O 水准与 N 水准）"],
        ["G3 等级", "A1 至 9"],
      ],
    },
  },
  {
    slug: "a-level-tuition-singapore",
    hub: "singaporegovernmentcourses",
    updated: "2026-12-27",
    image: "/images/course-alevel.webp",
    subjects: ["maths", "science", "english", "economics"],
    related: ["o-level-tuition-singapore", "international-a-level-tuition-singapore", "ib-tuition-singapore"],
    en: {
      name: "A-Level (JC)",
      title: "A-Level Tuition Singapore | JC H1 & H2 | EduStar",
      h1: "A-Level Tuition in Singapore",
      description:
        "JC tuition for Singapore-Cambridge A-Levels: maths, sciences, economics and General Paper. See how the 70-point UAS works. Book a free trial lesson.",
      intro:
        "JC1 and JC2 support for the Singapore-Cambridge A-Level, planned around how universities now calculate your score.",
      card: "Maths, sciences, economics and General Paper for JC1 and JC2, planned around the 70-point UAS.",
      facts: [
        ["Level", "JC1–JC2"],
        ["Maximum UAS", "70 points"],
        ["Counts most", "Three H2 subjects and GP"],
      ],
    },
    zh: {
      name: "A-Level（初院）",
      title: "新加坡 A-Level 补习 | JC H1 与 H2 | EduStar",
      h1: "新加坡 A-Level 初院补习",
      description:
        "新加坡剑桥 A-Level 初院补习，涵盖数学、科学、经济与 GP，并说明满分 70 分的 UAS 如何计算。欢迎预约免费试听。",
      intro: "为 JC1 与 JC2 学生提供新加坡剑桥 A-Level 辅导，并依据大学现行计分方式规划学习。",
      card: "JC1 与 JC2 的数学、科学、经济与 GP 辅导，围绕满分 70 分的 UAS 规划。",
      facts: [
        ["阶段", "JC1–JC2"],
        ["UAS 满分", "70 分"],
        ["主要计分", "三门 H2 与 GP"],
      ],
    },
  },
  {
    slug: "a-level-h2-math-tuition-singapore",
    parent: "a-level-tuition-singapore",
    hub: "singaporegovernmentcourses",
    updated: "2026-12-27",
    image: "/images/centre-maths-class.webp",
    subjects: ["maths"],
    related: ["a-level-tuition-singapore", "o-level-tuition-singapore", "international-a-level-tuition-singapore"],
    en: {
      name: "H2 Maths",
      title: "H2 Math Tuition Singapore | JC Maths | EduStar",
      h1: "H2 Math Tuition in Singapore",
      description:
        "H2 Math tuition in Singapore for JC1 and JC2. Pure maths, probability and statistics, and timed practice for syllabus 9758. Book a free trial lesson.",
      intro:
        "JC maths support for syllabus 9758, from the first functions tutorial to full timed papers.",
      card: "Pure maths, probability and statistics for syllabus 9758.",
      facts: [
        ["Syllabus", "9758"],
        ["Exam", "Two 3-hour papers"],
        ["Weighting", "50% each"],
      ],
    },
    zh: {
      name: "H2 数学",
      title: "新加坡 H2 数学补习 | JC 初院数学 | EduStar",
      h1: "新加坡 H2 数学补习",
      description:
        "新加坡 JC1 与 JC2 的 H2 数学补习，涵盖 9758 考纲的纯数学、概率与统计及限时训练。欢迎预约免费试听。",
      intro: "针对 9758 考纲的初院数学辅导，从函数入门到完整限时模拟。",
      card: "9758 考纲的纯数学、概率与统计。",
      facts: [
        ["考纲", "9758"],
        ["考试", "两份 3 小时试卷"],
        ["比重", "各占 50%"],
      ],
    },
  },
] as const;

export type Course = (typeof courses)[number];
export type CourseLang = "en" | "zh";

export function coursePath(course: Course, lang: CourseLang = "en") {
  return `/${course.hub}/${course.slug}${lang === "zh" ? "-zh" : ""}/`;
}

/** Single-subject pages sit inside a parent course, so menus and cards list only the parent. */
export const mainCourses = courses.filter((course) => !("parent" in course));

export function parentOf(course: Course): Course | undefined {
  return "parent" in course ? courses.find(({ slug }) => slug === course.parent) : undefined;
}

export function coursesIn(hub: CourseHub) {
  return mainCourses.filter((course) => course.hub === hub);
}

export const courseEditions = courses.flatMap((course) =>
  (["en", "zh"] as const).map((lang) => ({
    course,
    lang,
    slug: course.slug + (lang === "zh" ? "-zh" : ""),
    url: origin + coursePath(course, lang),
  })),
);
