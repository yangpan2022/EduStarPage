export const site = {
  name: "EduStar Academic Centre",
  tagline:
    "Shaping futures, One student at a time. MOE registered education centre dedicated to academic excellence.",
  taglineZh: "塑造未来，从每一位学生开始。MOE 注册教育中心，致力于学术卓越。",
  phone: "+65 8858 2378",
  phoneHref: "tel:+6588582378",
  whatsapp: "https://wa.me/6588582378",
  instagram: "https://www.instagram.com/edustar_sg/",
  linkedin: "https://www.linkedin.com/company/edustar-academic-centre",
  xiaohongshu:
    "https://www.xiaohongshu.com/user/profile/5b3ed56811be106353c752e9?xsec_token=ABk-IfoIYdfUuhGuG4u0MYCNImQu3hrrd-8tMqhIFUPYE%3D&xsec_source=pc_search",
  email: "ops@edustarcorp.com",
  emailAlt: "alexzhaile@gmail.com",
  hours: "9:00 AM - 9:00 PM",
  hoursZh: "上午 9:00 - 晚上 9:00",
  addressLines: ["190 Middle Road, #15-06 Fortune Centre", "Singapore 188979"],
  mapEmbed:
    "https://maps.google.com/maps?q=190%20Middle%20Road%2C%20%2315-06%20Fortune%20Centre%20Singapore%20188979&t=m&z=16&output=embed&iwloc=near",
  // Campus-LAN-only learning platform. The hostname resolves on the campus
  // network only (no public A record), so it is unreachable from the internet.
  // See docs/learn-edustarcorp-lan-prompt.md for the interface contract.
  learnUrl: "https://learn.edustarcorp.com/",
  // A 1x1 transparent PNG served by the static platform. An <img> load needs no
  // CORS response headers, and an HTML hijack page cannot be decoded as an
  // image — so a successful load is a reliable "on the campus network" signal.
  learnProbeUrl: "https://learn.edustarcorp.com/_lan_probe.png",
  learnProbeTimeoutMs: 2000,
};

export type NavItem = {
  label: string;
  labelZh: string;
  href: string;
  /** Separate Chinese URL, for pages that have one. */
  hrefZh?: string;
  children?: NavItem[];
};

/** Course pages have one URL per language: /path and /path-zh. */
function course(label: string, labelZh: string, href: string): NavItem {
  return { label, labelZh, href, hrefZh: href + "-zh" };
}

export const nav: NavItem[] = [
  { label: "Home", labelZh: "首页", href: "/" },
  {
    label: "About Us",
    labelZh: "关于我们",
    href: "/about-us",
    children: [
      { label: "Testimonial", labelZh: "学员评价", href: "/testimonial" },
      { label: "Meet Our Team", labelZh: "师资团队", href: "/meet-our-team" },
    ],
  },
  {
    label: "Services",
    labelZh: "服务项目",
    href: "/services",
    children: [
      {
        label: "International Courses",
        labelZh: "国际课程",
        href: "/internationalcourse",
        children: [
          course("IB Diploma (IBDP)", "IB 文凭课程", "/internationalcourse/ib-tuition-singapore"),
          course("IGCSE", "IGCSE", "/internationalcourse/igcse-tuition-singapore"),
          course(
            "International A-Level",
            "国际 A-Level",
            "/internationalcourse/international-a-level-tuition-singapore",
          ),
          course("IB MYP", "IB MYP", "/internationalcourse/ib-myp-tuition-singapore"),
        ],
      },
      {
        label: "Singapore Government Courses",
        labelZh: "新加坡政府学校课程",
        href: "/singaporegovernmentcourses",
        children: [
          course("PSLE", "PSLE 小六会考", "/singaporegovernmentcourses/psle-tuition-singapore"),
          course(
            "O-Level / SEC",
            "O-Level / SEC",
            "/singaporegovernmentcourses/o-level-tuition-singapore",
          ),
          course(
            "A-Level (JC)",
            "A-Level（初院）",
            "/singaporegovernmentcourses/a-level-tuition-singapore",
          ),
        ],
      },
      { label: "University Admission", labelZh: "大学申请", href: "/university-admission" },
      {
        label: "Primary/Secondary School Admission",
        labelZh: "中小学入学",
        href: "/primary-secondary-school-admission",
      },
    ],
  },
  {
    label: "Resources",
    labelZh: "学习资源",
    href: "/resources",
    children: [
      { label: "IELTS Vocab Quest", labelZh: "雅思词汇闯关", href: "/resources/ielts-vocab" },
      { label: "University Test", labelZh: "升学测评", href: "/university-test" },
      { label: "Competitions", labelZh: "竞赛", href: "/competitions" },
      {
        label: "Questionbank",
        labelZh: "题库",
        href: "/questionbank",
        children: [
          { label: "Primary School", labelZh: "小学", href: "/questionbank/primary-school" },
          { label: "Secondary School", labelZh: "中学", href: "/questionbank/secondary-school" },
          // Routed through /questionbank/ib so off-campus visitors get a friendly
          // notice and on-campus visitors are forwarded on automatically.
          { label: "IB Questionbank", labelZh: "IB 题库", href: "/questionbank/ib" },
        ],
      },
      {
        label: "International School Picker",
        labelZh: "新加坡国际学校筛选器",
        href: "/singapore-international-school",
      },
    ],
  },
  { label: "Articles", labelZh: "文章与指南", href: "/articles" },
  { label: "Contact", labelZh: "联系我们", href: "/contact" },
];
