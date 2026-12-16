"use client";

import { useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { T } from "@/components/T";
import destinations from "./destinations.json";
import styles from "./admissions.module.css";

export default function WorldMap() {
  const { t } = useLang();
  const [selected, select] = useState(destinations[0]);
  const count = destinations.reduce((n, d) => n + d.schools.length, 0);
  return (
    <section id="map" className={styles.atlas}>
      <div className="container-x">
        <p className={styles.label}>QS World University Rankings 2027</p>
        <h2>
          <T en="Explore the global top 100" zh="探索 QS 世界百强大学" />
        </h2>
        <p className="text-white/80 mt-4">
          <T
            en={`Choose a destination to view its universities and global ranks. Explore ${count} universities across eight destinations.`}
            zh={`选择留学目的地，查看八个目的地中入围世界百强的 ${count} 所大学及全球排名。`}
          />
        </p>
        <div className={styles.selector}>
          {destinations.map((d) => (
            <button
              key={d.code}
              type="button"
              aria-pressed={selected === d}
              onClick={() => select(d)}
            >
              {t(d.en, d.zh)}
            </button>
          ))}
        </div>
        <div className={styles.explorer}>
          <div className={styles.map}>
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 500"
              className="absolute inset-0 w-full"
            >
              {destinations.map((d) => (
                <g key={d.code} stroke={selected === d ? "#ffbf54" : "#e0e7ef"}>
                  <path
                    d={`M${d.x} ${d.y} L${d.lx} ${d.ly}`}
                    strokeWidth="1.8"
                  />
                  <circle
                    cx={d.x}
                    cy={d.y}
                    r="6"
                    fill={selected === d ? "#ffbf54" : "#fafafa"}
                  />
                </g>
              ))}
              <circle
                aria-hidden="true"
                className={styles.locator}
                cx={selected.x}
                cy={selected.y}
                r="15"
                stroke="#ffbf54"
                strokeWidth="2.5"
                fill="#ffbf5433"
              />
            </svg>
            {destinations.map((d) => (
              <button
                key={d.code}
                type="button"
                style={{ left: d.lx / 10 + "%", top: d.ly / 5 + "%" }}
                aria-label={t(d.en, d.zh)}
                title={t(d.en, d.zh)}
                aria-pressed={selected === d}
                onClick={() => select(d)}
              >
                {d.code}
              </button>
            ))}
          </div>
          <div className={styles.panel}>
            <h3 aria-live="polite">
              {t(selected.en, selected.zh)}{" "}
              <small key={selected.code}>{selected.schools.length}</small>
            </h3>
            <ol
              key={selected.code}
              tabIndex={0}
              aria-label={t("Global rankings", "全球排名")}
            >
              {selected.schools.map((s) => (
                <li key={s.name}>
                  <b>{s.rank}</b>
                  <span>{s.name}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="mt-6 text-xs text-white/75 leading-relaxed">
          <T en="Source" zh="来源" /> ·{" "}
          <a
            className="underline"
            href="https://www.topuniversities.com/qs-top-uni-wur"
            target="_blank"
            rel="noopener noreferrer"
          >
            QS World University Rankings 2027 ↗
          </a>{" "}
          ·{" "}
          <T
            en="An equals sign indicates a tied rank."
            zh="等号表示并列排名。"
          />{" "}
          ·{" "}
          <a
            href="https://github.com/topojson/world-atlas"
            className="underline"
          >
            Natural Earth
          </a>
        </p>
      </div>
    </section>
  );
}
