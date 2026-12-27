"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { T } from "@/components/T";
import Booking from "../Booking";
import { mount } from "./finder";
import FinderTop from "./FinderTop";
import meta from "./meta.json";
import Register, { type Member } from "./Register";
import { ask, remoteSource } from "./remote";
import { saveAsImage } from "./shortlist-image";
import "./finder.css";

/** Staff copies hold every course; the public page asks the server for a few at a time. */
type Source = { meta: unknown; member: unknown; remote?: boolean };

const notes = [
  [
    "Scores are published minimums, which are often lower than the grades needed for an offer. HKU publishes an “expected lower boundary” instead, and Edinburgh a range of typical offers.",
    "分数为大学公布的最低要求，实际录取成绩往往更高。香港大学公布的是“预期下限”，爱丁堡大学公布的是常见录取范围。",
  ],
  [
    "UK courses cover the 16 universities in the QS 2027 top 100. Some courses still lack subject, grade or test details, because the sources we could read do not state them. These say “not collected”.",
    "英国课程涵盖 QS 2027 世界百强中的 16 所大学。部分课程仍缺少科目、成绩或考试要求，因为我们能查阅的资料没有列明。这些课程会显示“暂未收录”。",
  ],
  [
    "Australian courses cover the 9 universities in the QS 2027 top 100. Scores are the universities’ published minimums or guide scores for international students, and majors are listed inside their degree. Where a page names only an Australian subject, we show that wording and do not convert it. Ask the university which IB or A-Level subject counts.",
    "澳大利亚课程涵盖 QS 2027 世界百强中的 9 所大学。分数为大学公布的国际学生最低要求或参考分数，各专业方向列在所属学位之内。如官方页面只写明澳大利亚本地科目，我们会照原文显示，不作换算。请向大学确认可接受的 IB 或 A-Level 科目。",
  ],
  [
    "“No subject rule published” means the pages we checked list none for that course. It does not mean any subjects will do.",
    "“未公布科目要求”表示所查官方页面没有列出要求，不代表任何科目组合都可以申请。",
  ],
  [
    "Subject matching compares subjects and IB levels, not grades. Always read the official wording in the course details, and confirm with the university before applying.",
    "科目匹配只比较科目和 IB 级别，不比较成绩。申请前请阅读课程详情中的官方原文，并向大学确认。",
  ],
  [
    "Fields of study and QS subject matches were assigned from course titles for this directory. Universities do not publish them.",
    "学科领域及对应的 QS 学科由本目录根据课程名称归类，并非大学公布。",
  ],
  [
    "Information collected on 22 and 23 December 2026. Offers can change, so check the course page before applying. QS and THE overall rankings are the 2027 editions. QS subject rankings are 2026.",
    "资料收集日期为 2026 年 12 月 22 日至 23 日。录取要求可能调整，申请前请查看课程官网。QS 与 THE 综合排名为 2027 年版，QS 学科排名为 2026 年版。",
  ],
  [
    "University names and logos belong to the universities. Showing them does not mean they endorse EduStar.",
    "大学名称及标志归各大学所有，展示并不代表其认可或推荐 EduStar。",
  ],
];
const staffNotes = [
  [
    "Staff: many UCL, Durham and Oxford figures have not been checked against the universities’ own pages. Some UCL and Durham offers and course lengths come from UCAS only. Check them before advising a family.",
    "内部提示：伦敦大学学院（UCL）、杜伦大学及牛津大学的许多数据尚未与大学官网核对，部分 UCL 及杜伦课程的录取要求和学制仅来自 UCAS。向家长提供建议前请先核实。",
  ],
];

/** `load` gives a staff copy its own data. It also drops the registration, links and booking call. */
export default function CourseFinder({ load }: { load?: () => Promise<Source> }) {
  const internal = Boolean(load);
  const { lang, t } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const finder = useRef<ReturnType<typeof mount> | null>(null);
  const language = useRef(lang);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [member, setMember] = useState<Member | undefined>(undefined);
  const [joining, setJoining] = useState(false);
  const source = useRef<Source | null>(null);
  const resume = useRef<(() => void) | null>(null);

  useEffect(() => {
    language.current = lang;
    finder.current?.setLang(lang);
  }, [lang]);

  useEffect(() => {
    let gone = false;
    let removeImage = () => {};
    const start = load
      ? load()
      : ask({ a: "me" }).then(({ member }) => {
          if (!gone) setMember(member);
          return remoteSource(meta, member) as Source;
        });
    start
      .then((ready) => {
        if (gone || !root.current) return;
        source.current = ready;
        finder.current = mount(root.current, {
          source: ready,
          lang: language.current,
          gate: (next: () => void) => {
            resume.current = next;
            setMember(null);
            setJoining(true);
          },
        });
        removeImage = saveAsImage(root.current);
        setStatus("ready");
      })
      .catch((error) => {
        if (gone) return;
        console.error(error);
        setStatus("error");
      });
    return () => {
      gone = true;
      removeImage();
      finder.current?.destroy();
      finder.current = null;
    };
  }, [attempt, load]);

  async function changeMember(next: Member) {
    if (source.current) source.current.member = next;
    setMember(next);
    setJoining(false);
    await finder.current?.setMember();
    if (next) resume.current?.();
    resume.current = null;
  }
  const ready = status === "ready";

  return (
    <div className="course-finder" ref={root}>
      {/* finder.js fills the empty elements by id. */}
      {!internal && (
        <FinderTop
          member={member}
          onJoin={() => setJoining(true)}
          onSignOut={() => ask({ a: "signout" }).then(() => changeMember(null), console.error)}
        />
      )}
      <section className="pins band" aria-labelledby="pin-title">
        {!internal && (
          <p className="eye">
            <Link href="/university-admission/">
              <T en="← University admissions" zh="← 返回大学申请" />
            </Link>
          </p>
        )}
        <div className="pin-head">
          <h2 id="pin-title" tabIndex={-1}>
            <T en="Saved programmes" zh="已收藏的课程" />{" "}
            <span id="pin-count" />
          </h2>
          <button className="btn" id="pin-cmp" type="button" hidden>
            {t("Compare saved", "比较收藏")}
          </button>
        </div>
        <p id="pin-empty">
          {internal || member ? (
            <T
              en="Tap Save on any course below and its card will appear here."
              zh="点击下方任一课程的“收藏”，课程卡片就会显示在这里。"
            />
          ) : (
            <T
              en="Register free to save courses and compare them here."
              zh="免费注册后，即可在这里收藏和比较课程。"
            />
          )}
        </p>
        <div id="pin-bar" hidden>
          <p id="pin-note" role="status" />
          <button id="pin-qs" type="button" hidden>
            {t("Sort by QS rank", "按 QS 排名排序")}
          </button>
          <button id="pin-untick" type="button" hidden>
            {t("Clear ticks", "清除勾选")}
          </button>
          <button id="pin-all" type="button" />
          <div className="views" role="group" aria-label={t("View", "显示方式")}>
            <button type="button" data-view="card">
              {t("Cards", "卡片")}
            </button>
            <button type="button" data-view="list">
              {t("List", "列表")}
            </button>
          </div>
        </div>
        <ul id="pin-list" hidden />
      </section>
      <section className="study band">
        <h1>
          <T en="Choose your curriculum" zh="选择课程体系" />
        </h1>
        <div hidden={!ready}>
          <div
            className="seg"
            id="quals"
            role="group"
            aria-label={t("Qualification", "学历")}
          />
          <div id="picker">
            <h3 id="ph" />
            <p id="pp" />
            <div id="subs" />
          </div>
        </div>
      </section>

      {!ready && (
        <div className="band loading" role="status">
          {status === "loading" ? (
            <T en="Loading courses…" zh="正在载入课程…" />
          ) : (
            <>
              <p>
                <T
                  en="The course list didn’t load. Check your connection and try again."
                  zh="课程列表未能载入，请检查网络后重试。"
                />
              </p>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setStatus("loading");
                  setAttempt((n) => n + 1);
                }}
              >
                <T en="Try again" zh="重试" />
              </button>
            </>
          )}
        </div>
      )}

      <div hidden={!ready}>
        <div className="cols band">
          <div className="find" role="search">
            <label className="vh" htmlFor="q">
              {t("Search courses", "搜索课程")}
            </label>
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16.5 16.5 4.5 4.5" />
            </svg>
            <input
              type="search"
              id="q"
              placeholder={t(
                "Course, university or code",
                "课程、大学或代码（建议用英文搜索）",
              )}
              autoComplete="off"
            />
          </div>
          <details id="filters" open>
            <summary>{t("Filters", "筛选")}</summary>
            <div className="in">
              <div role="group" aria-labelledby="ul">
                <span className="lab" id="ul">
                  {t("Universities", "大学")}
                </span>
                <input
                  type="search"
                  id="uni-q"
                  aria-label={t("Search universities", "搜索大学")}
                  aria-controls="unis"
                  placeholder={t("Search universities", "搜索大学")}
                  autoComplete="off"
                />
                <div id="unis" />
                <p id="uni-none" className="note" role="status" />
              </div>
              <div>
                <label htmlFor="field">{t("Field of study", "学科领域")}</label>
                <select id="field" />
              </div>
              <button className="btn" id="clear" type="button">
                {t("Clear all filters", "清除全部筛选")}
              </button>
            </div>
          </details>
          <section aria-label={t("Courses", "课程")}>
            <div className="bar">
              <p id="count" role="status" />
              <button
                className="btn"
                id="saved"
                type="button"
                aria-pressed="false"
              />
              <button className="btn" id="cmp" type="button">
                {t("Compare saved", "比较收藏")}
              </button>
              <label htmlFor="sort">
                {t("Sort", "排序")}{" "}
                <select id="sort">
                  <option value="qs">{t("University rank", "大学排名")}</option>
                  <option value="sr">{t("Subject rank", "学科排名")}</option>
                  <option value="name">{t("Course name", "课程名称")}</option>
                  <option value="pts">
                    {t("IB points, low to high", "IB 分数由低至高")}
                  </option>
                  <option value="ptsd">
                    {t("IB points, high to low", "IB 分数由高至低")}
                  </option>
                </select>
              </label>
            </div>
            <div id="chips" />
            <div id="key" />
            <ul id="list" />
            <button className="btn nv" id="more" type="button" />
          </section>
        </div>
      </div>

      <section className="rely band">
        <p className="eye">
          <T en="Good to know" zh="使用须知" />
        </p>
        <h2>
          <T en="Before you rely on this" zh="参考前请先了解" />
        </h2>
        <ul>
          {(internal ? [...staffNotes, ...notes] : notes).map(([en, zh]) => (
            <li key={en}>
              <T en={en} zh={zh} />
            </li>
          ))}
        </ul>
      </section>
      {!internal && (
        <section className="cta band">
          <h2>
            <T en="Need help choosing a course?" zh="需要选课建议？" />
          </h2>
          <p>
            <T
              en="Bring your subjects and shortlist, and talk them through with our university counsellor."
              zh="带上修读科目和初步选校名单，与升学顾问一起讨论。"
            />
          </p>
          <Booking />
        </section>
      )}
      <dialog id="dlg" aria-labelledby="dt" />
      {!internal && (
        <Register
          open={joining}
          onClose={() => {
            setJoining(false);
          }}
          onMember={changeMember}
        />
      )}
    </div>
  );
}
