"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLang } from "@/components/LanguageProvider";
import { T } from "@/components/T";
import summary from "./courses/summary.json";
import styles from "./admissions.module.css";

/** The two finders are separate pages. This block only sends people to the right one. */
const finders = {
  main: { href: "/university-admission/courses/", total: summary.total.toLocaleString("en") },
  us: { href: "/university-admission/us-courses/", total: summary.us.toLocaleString("en") },
};
type Place = keyof typeof finders;

/** Field names as the course finder stores them, with short labels. */
const fields = [
  ["Medicine and health", "Medicine", "医学"],
  ["Engineering", "Engineering", "工程"],
  ["Computing, data and AI", "Computing and AI", "计算机与 AI"],
  ["Business and management", "Business", "商科"],
  ["Law", "Law", "法律"],
  ["Art, design, music and performance", "Art and design", "艺术与设计"],
];
const rows = [summary.logos, summary.usLogos.map((logo) => "us/" + logo)];

/** Open the chosen finder on this search. Each reads it from its own saved state. */
function prepare(place: Place, filter: { q?: string; field?: string }) {
  try {
    if (place === "us") {
      sessionStorage.setItem("us-start", JSON.stringify(filter));
      return;
    }
    const saved = JSON.parse(localStorage.getItem("course-finder") ?? "null") ?? {};
    localStorage.setItem("course-finder", JSON.stringify({ ...saved, only: false, f: filter }));
  } catch {
    /* The finder still opens, unfiltered. */
  }
}

export default function CoursePreview() {
  const { t } = useLang();
  const router = useRouter();
  const [paused, setPaused] = useState(false);
  const [place, setPlace] = useState<Place>("main");
  const { total } = finders[place];
  const places = useRef<HTMLFieldSetElement>(null);

  // Keep the dark highlight on the chosen option, also when the text or screen size changes.
  useEffect(() => {
    const box = places.current;
    const label = box?.querySelector<HTMLElement>("label:has(input:checked)");
    if (!box || !label) return;
    const follow = () => {
      box.style.setProperty("--x", `${label.offsetLeft}px`);
      box.style.setProperty("--y", `${label.offsetTop}px`);
      box.style.setProperty("--w", `${label.offsetWidth}px`);
      box.style.setProperty("--h", `${label.offsetHeight}px`);
    };
    follow();
    // Switch the movement on only after the first placement, so it does not slide in on load.
    const frame = requestAnimationFrame(() => (box.dataset.ready = "true"));
    const watch = new ResizeObserver(follow);
    watch.observe(box);
    watch.observe(label);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
    };
  }, [place]);
  // The US page opens with a map, so go straight to its results.
  const results = finders[place].href + (place === "us" ? "#courses" : "");

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    prepare(place, { q: String(new FormData(event.currentTarget).get("q") ?? "").trim() });
    router.push(results);
  }

  return (
    <section className={styles.finder}>
      <div className="container-x">
        <h2>
          <T en="What do you want to study?" zh="你想读什么专业？" />
        </h2>
        <fieldset className={styles.places} ref={places}>
          <legend className="sr-only">
            <T en="Where do you want to study?" zh="你想在哪里读书？" />
          </legend>
          {(
            [
              ["main", "Singapore, Hong Kong, UK, Australia", "新加坡、香港、英国、澳大利亚"],
              ["us", "United States", "美国"],
            ] as const
          ).map(([value, en, zh]) => (
            <label key={value}>
              <input type="radio" name="place" checked={place === value} onChange={() => setPlace(value)} />
              <span>
                <T en={en} zh={zh} />
              </span>
            </label>
          ))}
        </fieldset>
        <p aria-live="polite">
          <span key={place} className={styles.swap}>
            {place === "us" ? (
              <T en={`Search ${total} courses at US universities.`} zh={`搜索美国大学的 ${total} 门课程。`} />
            ) : (
              <T
                en={`Search ${total} courses in Singapore, Hong Kong, the UK and Australia.`}
                zh={`搜索新加坡、香港、英国和澳大利亚的 ${total} 门课程。`}
              />
            )}
          </span>
        </p>
        <form className={styles.search} role="search" onSubmit={search}>
          <input
            name="q"
            type="search"
            autoComplete="off"
            aria-label={t("Course or university", "课程或大学")}
            placeholder={t("Course or university", "课程或大学")}
          />
          <button type="submit">{t("Search", "搜索")}</button>
        </form>
        <div className={styles.topics}>
          {fields.map(([field, en, zh]) => (
            <Link key={field} href={results} onClick={() => prepare(place, { field })}>
              {t(en, zh)}
            </Link>
          ))}
        </div>
      </div>
      <div className={styles.logos} data-paused={paused} aria-hidden>
        {rows.map((logos, i) => (
          // about 3.7 seconds a logo, so both rows move at the same speed
          <div key={i} style={{ animationDuration: `${Math.round(logos.length * 3.7)}s` }}>
            {[...logos, ...logos].map((logo, j) => (
              <span key={j} data-dark={logo.includes("marquette") || undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={"/images/universities/" + logo} alt="" loading="lazy" />
              </span>
            ))}
          </div>
        ))}
      </div>
      <button type="button" className={styles.pause} onClick={() => setPaused(!paused)}>
        {paused ? t("Play logos", "播放标志") : t("Pause logos", "暂停标志")}
      </button>
    </section>
  );
}
