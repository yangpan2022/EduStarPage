export type Subject = "maths" | "science" | "english" | "economics" | "computing" | "psychology";

export type TeamMember = {
  name: string;
  /** Used to list relevant teachers on course pages; follows the published specialisation. */
  subjects: Subject[];
  credentialsEn: string;
  credentialsZh: string;
  specEn: string;
  specZh: string;
};

export const team: TeamMember[] = [
  {
    name: "Alex",
    subjects: ["maths", "science"],
    credentialsEn:
      "Founder · NUS Graduate · MOE Registered · IB Educator Certificate (University of Toronto)",
    credentialsZh: "创始人 · NUS 毕业 · MOE 注册 · IB 教育者证书（多伦多大学）",
    specEn: "Mathematics and Science",
    specZh: "数学与科学",
  },
  {
    name: "Chloe",
    subjects: ["english", "economics"],
    credentialsEn:
      "Founder · NTU Graduate · Advanced studies at Stanford · MOE Registered · IB Educator Certificate (University of Toronto)",
    credentialsZh: "创始人 · NTU 毕业 · 曾于斯坦福深造 · MOE 注册 · IB 教育者证书（多伦多大学）",
    specEn: "English and Economics",
    specZh: "英语与经济",
  },
  {
    name: "Lau Liyang",
    subjects: ["maths", "science"],
    credentialsEn:
      "Honours Degree in Economics and Statistics from NUS · Advanced studies at UCLA · ASEAN Scholarship recipient",
    credentialsZh: "NUS 经济与统计荣誉学位 · 曾于 UCLA 深造 · 东盟奖学金获得者",
    specEn: "Mathematics and Science",
    specZh: "数学与科学",
  },
  {
    name: "Joel",
    subjects: ["maths"],
    credentialsEn: "NUS Graduate · Head Teacher at SMIL",
    credentialsZh: "NUS 毕业 · SMIL 首席教师",
    specEn: "International Mathematics Education System",
    specZh: "国际数学教育体系",
  },
  {
    name: "Shiyun",
    subjects: ["english"],
    credentialsEn: "SMU Law Graduate · AEIS Program Specialist",
    credentialsZh: "SMU 法学毕业 · AEIS 项目专家",
    specEn: "English",
    specZh: "英语",
  },
  {
    name: "Yang Pan",
    subjects: ["computing"],
    credentialsEn:
      "Master degree in Signal Processing at NTU · Top-tier Chinese university degree in Computer Science/AI · Extensive industry experience",
    credentialsZh:
      "NTU 信号处理硕士 · 中国顶尖高校计算机科学 / 人工智能学位 · 丰富行业经验",
    specEn: "IB Computer Science, Programming, AI and LLM integration",
    specZh: "IB 计算机科学、编程、AI 与大模型集成",
  },
  {
    name: "Lok",
    subjects: ["psychology"],
    credentialsEn: "Honours Degree in Psychology from NUS · Minor in Communication and New Media",
    credentialsZh: "NUS 心理学荣誉学位 · 传播与新媒体辅修",
    specEn: "Psychology, University Admission Consulting",
    specZh: "心理学、大学申请咨询",
  },
  {
    name: "Yueying",
    subjects: ["science"],
    credentialsEn:
      "PhD in Food Science and Human Nutrition (First Class) from NUS · NUS MSc in Food Science and Human Nutrition · BSc in Food Science and Technology from Hong Kong Baptist University",
    credentialsZh:
      "NUS 食品科学与人类营养学博士（一等荣誉）· NUS 食品科学与人类营养学硕士 · 香港浸会大学食品科学与技术学士",
    specEn: "Chemistry, Biology",
    specZh: "化学、生物",
  },
];
