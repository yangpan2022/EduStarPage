"use client";
import { useState, useSyncExternalStore } from "react";
import { useLang } from "@/components/LanguageProvider";
import { schools, type FeeRange, type School } from "@/lib/schools";
import styles from "./SchoolComparison.module.css";

const pathwayZh: Record<string, string> = {
  "IB pathway": "IB 路径",
  "American / AP": "美式 / AP",
  "British + IB": "英式 + IB",
  "Multi-Diploma": "多文凭",
  "Australian + IB": "澳式 + IB",
};

const filters = [
  { value: "All Schools", en: "All Schools", zh: "全部学校" },
  { value: "IB pathway", en: "IB pathway", zh: "IB 路径" },
  { value: "British + IB", en: "British + IB", zh: "英式 + IB" },
  { value: "American / AP", en: "American / AP", zh: "美式 / AP" },
  { value: "Australian + IB", en: "Australian + IB", zh: "澳式 + IB" },
  { value: "Multi-Diploma", en: "Multi-Diploma", zh: "多文凭" },
];

type Stage = "primary" | "secondary" | "total";
const money = (n: number) => "S$" + n.toLocaleString("en-SG");
function range([low, high]: FeeRange) {
  return low === high
    ? money(low)
    : money(low) + "–" + high.toLocaleString("en-SG");
}
const storageKey = "edustar-school-shortlist";
let fallback: string | null = null;
function readSaved() {
  if (fallback !== null) return fallback;
  try {
    return localStorage.getItem(storageKey) ?? "[]";
  } catch {
    return "[]";
  }
}
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(storageKey, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(storageKey, notify);
  };
}
function setSaved(ids: string[]) {
  const value = JSON.stringify(ids);
  try {
    localStorage.setItem(storageKey, value);
    fallback = null;
  } catch {
    fallback = value;
  }
  window.dispatchEvent(new Event(storageKey));
}
function parseSaved(raw: string): string[] {
  try {
    const ids: unknown = JSON.parse(raw);
    if (Array.isArray(ids))
      return [
        ...new Set(ids.filter((id) => schools.some((s) => s.site === id))),
      ].slice(0, 3);
  } catch {
    /* Ignore invalid saved data. */
  }
  return [];
}

export default function SchoolComparison() {
  const { t } = useLang();
  const [active, setActive] = useState("All Schools");
  const [stage, setStage] = useState<Stage>("total");
  const [term, setTerm] = useState("");
  const [budget, setBudget] = useState("");
  const [sort, setSort] = useState("default");
  const saved = parseSaved(
    useSyncExternalStore(subscribe, readSaved, () => "[]"),
  );
  const [showComparison, setCompare] = useState(false);
  const compare = showComparison && saved.length >= 2;
  const selected = saved.map((id) => schools.find((s) => s.site === id)!);
  function toggle(s: School) {
    if (saved.includes(s.site)) {
      if (saved.length <= 2) setCompare(false);
      setSaved(saved.filter((id) => id !== s.site));
    } else if (saved.length < 3) setSaved([...saved, s.site]);
  }
  const cap = budget === "" ? Infinity : Number(budget);
  const matches = schools.filter((s) => {
    const fee = s[stage];
    return (
      fee &&
      fee[0] <= cap &&
      (active === "All Schools" || active === s.pathway) &&
      [s.name, s.location, s.site].some((value) =>
        value.toLowerCase().includes(term.trim().toLowerCase()),
      )
    );
  });
  if (sort === "price") matches.sort((a, b) => a[stage]![0] - b[stage]![0]);
  if (sort === "name") matches.sort((a, b) => a.name.localeCompare(b.name));

  const reset = () => {
    setStage("total");
    setTerm("");
    setBudget("");
    setActive("All Schools");
    setSort("default");
    setCompare(false);
  };
  const fees: [Stage, string][] = [
    ["total", t("First year · all stages", "首年总额 · 所有学段")],
    ["primary", t("Primary · annual fee", "小学 · 年费")],
    ["secondary", t("Secondary · annual fee", "中学 · 年费")],
  ];
  const label = (s: School) => t(s.pathway, pathwayZh[s.pathway]);
  const comparisonRows: Array<
    readonly [string, (s: School) => string | number]
  > = [
    [t("Curriculum", "课程"), label],
    [t("Location", "位置"), (s) => s.location],
    [t("Founded", "创办年份"), (s) => s.founded],
    ...fees.map(
      ([key, title]) =>
        [
          title,
          (s: School) => (s[key] ? range(s[key]) : t("No primary", "无小学部")),
        ] as const,
    ),
  ];
  function action(s: School) {
    const picked = saved.includes(s.site);
    return (
      <button
        type="button"
        className={styles.pick}
        aria-pressed={picked}
        aria-label={t("Shortlist ", "收藏 ") + s.name}
        disabled={!picked && saved.length >= 3}
        onClick={() => toggle(s)}
      >
        {picked ? t("✓ Saved", "✓ 已收藏") : t("+ Save", "＋ 收藏")}
      </button>
    );
  }
  function schoolLink(s: School) {
    return (
      <a
        className="font-bold underline decoration-accent underline-offset-4"
        href={"https://" + s.site}
        target="_blank"
        rel="noopener noreferrer"
      >
        {s.name} ↗
      </a>
    );
  }
  return (
    <div className={styles.picker}>
      <div className={styles.controls}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">
            {t("Find your schools", "筛选学校")}
          </h2>
          <button
            type="button"
            className="text-sm font-semibold underline"
            onClick={reset}
          >
            {t("Reset filters", "重置筛选")}
          </button>
        </div>
        <div className={styles.fields}>
          <label>
            {t("School or location", "学校或地点")}
            <input
              type="search"
              placeholder={t("e.g. Dover or UWCSEA", "如 Dover 或 UWCSEA")}
              value={term}
              onChange={(e) => {
                setTerm(e.target.value);
                setCompare(false);
              }}
            />
          </label>
          <label>
            {t("Compare fees for", "对比费用")}
            <select
              value={stage}
              onChange={(e) => {
                setStage(e.target.value as Stage);
                setCompare(false);
              }}
            >
              {fees.map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Budget (SGD)", "预算（新元）")}
            <input
              inputMode="numeric"
              placeholder={t("No limit", "不限")}
              value={budget}
              onChange={(e) => {
                setBudget(e.target.value.replace(/[^0-9]/g, "").slice(0, 7));
                setCompare(false);
              }}
            />
          </label>
          <label>
            {t("Sort by", "排序")}
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setCompare(false);
              }}
            >
              <option value="default">{t("Default order", "默认顺序")}</option>
              <option value="price">
                {t("Lowest starting fee", "起价从低到高")}
              </option>
              <option value="name">{t("School name", "学校名称")}</option>
            </select>
          </label>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={t("Curriculum", "课程")}
        >
          {filters.map((f) => (
            <button
              type="button"
              key={f.value}
              aria-pressed={active === f.value}
              className={styles.filter}
              onClick={() => {
                setActive(f.value);
                setCompare(false);
              }}
            >
              {t(f.en, f.zh)}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-600">
          {t(
            "A school appears if its starting fee fits your budget. Higher grades may cost more. First-year estimates include entry charges across all stages.",
            "按费用区间下限筛选，部分年级可能超出预算。首年预估总额涵盖各学段，并包含入学费用。",
          )}
        </p>
      </div>
      <div className={styles.tray}>
        <strong aria-live="polite">
          {compare
            ? t("Your shortlist", "已选学校")
            : t(
                matches.length + " of " + schools.length + " schools",
                "匹配 " + matches.length + " / " + schools.length + " 所学校",
              )}
        </strong>
        <div className="flex flex-wrap gap-2 items-center">
          {selected.map((s) => (
            <button
              type="button"
              key={s.site}
              onClick={() => toggle(s)}
              className="text-xs rounded-full px-3 py-2 bg-mist"
              aria-label={t("Remove ", "移除 ") + s.name}
            >
              {s.name.split(" (")[0]} ×
            </button>
          ))}
        </div>
        <button
          className={styles.compare}
          type="button"
          disabled={saved.length < 2}
          onClick={() => setCompare(!compare)}
        >
          {compare
            ? t("Back to results", "返回结果")
            : t("Compare", "对比") + " (" + saved.length + "/3)"}
        </button>
      </div>
      {compare ? (
        <div
          className={styles.scroll}
          tabIndex={0}
          role="region"
          aria-label={t("Shortlist", "已选学校")}
        >
          <table className={styles.matrix}>
            <thead>
              <tr>
                <th scope="col">{t("School", "学校")}</th>
                {selected.map((s) => (
                  <th scope="col" key={s.site}>
                    {schoolLink(s)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map(([name, get]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  {selected.map((s) => (
                    <td key={s.site}>{get(s)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : matches.length === 0 ? (
        <div className="text-center py-10 bg-mist rounded-card">
          {t(
            "No schools match. Try a different budget or pathway.",
            "没有匹配的学校，请调整预算或课程筛选。",
          )}{" "}
          <button type="button" className="underline font-bold" onClick={reset}>
            {t("Show all schools", "查看全部学校")}
          </button>
        </div>
      ) : (
        <div className={styles.results}>
          {matches.map((s) => (
            <article key={s.site} className={styles.result}>
              <div>
                <h3>{schoolLink(s)}</h3>
                <p className="text-xs text-slate-600 mt-2">
                  {s.location} · {t("Est. ", "创办于 ")}
                  {s.founded}
                </p>
                <p className="text-sm mt-1">{label(s)}</p>
              </div>
              {fees.map(([key, name]) => (
                <div
                  key={key}
                  className={stage === key ? styles.highlight : ""}
                >
                  <span className="block text-xs mb-1">
                    {name.split(" ·")[0]}
                  </span>
                  <strong className="text-sm">
                    {s[key] ? range(s[key]) : t("No primary", "无小学部")}
                  </strong>
                  {key === stage && s[key]![1] > cap && (
                    <small className="block text-amber-900">
                      {t("Partly over budget", "部分超预算")}
                    </small>
                  )}
                </div>
              ))}
              {action(s)}
            </article>
          ))}
        </div>
      )}
      <p className="mt-5 text-xs leading-relaxed text-slate-600">
        {t(
          "EduStar’s July 2026 comparison covers 2026/27 fee schedules and HCIS’s 2027 schedule. Dover Court figures use Mainstream Pathway 1. Estimates exclude uniforms, transport, meals and exam fees. Select a school name to check its current fees.",
          "数据来自 EduStar 2026 年 7 月整理的 2026/27 学年费用及华侨中学国际学校 2027 年费用。Dover Court 采用主流路径一。预估不含校服、交通、餐费及考试费用。点击学校名称核实最新费用。",
        )}
      </p>
    </div>
  );
}
