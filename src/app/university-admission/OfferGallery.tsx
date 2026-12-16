"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  FaChevronDown,
  FaArrowLeft,
  FaArrowRight,
  FaExpand,
  FaTimes,
} from "react-icons/fa";
import { useLang } from "@/components/LanguageProvider";
import offers from "./offers.json";
import styles from "./admissions.module.css";

const previewCount = 3;
const countries = Array.from(
  new Map(offers.map((o) => [o.country, o.countryZh])),
);

export default function OfferGallery() {
  const { t } = useLang();
  const [expanded, setExpanded] = useState(false);
  const gallery = useRef<HTMLElement>(null);
  const [country, setCountry] = useState("");
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = offers.filter((o) => !country || o.country === country);
  const previews = expanded ? visible : visible.slice(0, previewCount);
  const selected = visible[index];
  function change(step: number) {
    setZoom(false);
    setIndex((i) => (i + step + visible.length) % visible.length);
  }
  return (
    <section
      ref={gallery}
      id="offers"
      className={"container-x " + styles.gallery}
    >
      <p className={styles.label}>{t("EduStar students", "EduStar 学生")}</p>
      <h2>{t("Selected university offers", "部分大学录取")}</h2>
      <p className="mt-5 text-slate-600">
        {t(
          "Select a letter to enlarge it. These excerpts show offers received by our students, with personal details removed.",
          "点击录取通知书可放大查看。以下为学生收到的录取通知书节选，已隐去个人信息。",
        )}
      </p>
      <div className={styles.filters}>
        {[["", "全部"], ...countries].map(([en, zh]) => (
          <button
            type="button"
            key={en}
            aria-pressed={country === en}
            onClick={() => {
              setCountry(en);
              setExpanded(false);
              setIndex(0);
            }}
          >
            {t(en || "All offers", zh)}
          </button>
        ))}
      </div>
      <div id="offer-grid" className={styles.grid}>
        {previews.map((o, i) => (
          <button
            type="button"
            key={o.id}
            className={styles.letter}
            aria-haspopup="dialog"
            onClick={() => {
              setIndex(i);
              setZoom(false);
              dialog.current?.showModal();
            }}
          >
            <span className={styles.frame}>
              <Image
                src={"/images/offers/" + o.id + ".jpg"}
                width={1440}
                height={1000}
                alt=""
              />
              <span>
                <FaExpand aria-hidden />
              </span>
            </span>
            <span className="block text-xs font-semibold tracking-widest uppercase mt-5 text-amber-900">
              {t(o.country, o.countryZh)}
            </span>
            <strong className="block my-1 text-lg leading-snug font-semibold">
              {o.uni}
            </strong>
            <span className="text-sm text-slate-600">
              {t(o.course, o.courseZh)}
            </span>
          </button>
        ))}
      </div>
      {visible.length > previewCount && (
        <button
          type="button"
          className={styles.disclosure}
          aria-expanded={expanded}
          aria-controls="offer-grid"
          onClick={() => {
            if (expanded)
              gallery.current?.scrollIntoView({
                block: "start",
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                  .matches
                  ? "instant"
                  : "smooth",
              });
            setExpanded(!expanded);
          }}
        >
          {expanded
            ? t("Show less", "收起")
            : t("Show more offers", "查看更多录取")}
          <FaChevronDown aria-hidden />
        </button>
      )}
      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-labelledby="offer-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            change(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div className={styles.viewerInside}>
          <div className="flex justify-between items-center gap-4">
            <div aria-live="polite">
              <h3 id="offer-title" className="text-base sm:text-xl">
                {selected.uni}
              </h3>
              <p className="text-sm text-slate-600">
                {t(selected.course, selected.courseZh)}
              </p>
            </div>
            <button
              type="button"
              className={styles.icon}
              aria-label={t("Close letter", "关闭通知书")}
              onClick={() => dialog.current?.close()}
            >
              <FaTimes />
            </button>
          </div>
          <div key={selected.id} className={styles.document}>
            <button
              type="button"
              aria-label={zoom ? t("Zoom out", "缩小") : t("Zoom in", "放大")}
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              <Image
                src={"/images/offers/" + selected.id + ".jpg"}
                width={1440}
                height={1000}
                alt={
                  t(
                    "Redacted offer letter from ",
                    "已隐去个人信息的录取通知书 · ",
                  ) + selected.uni
                }
              />
            </button>
          </div>
          <div className="flex justify-between items-center gap-3">
            <button
              type="button"
              className={styles.icon}
              aria-label={t("Previous letter", "上一封")}
              onClick={() => change(-1)}
              disabled={visible.length < 2}
            >
              <FaArrowLeft />
            </button>
            <span className="text-sm">
              {index + 1} / {visible.length} ·{" "}
              {zoom
                ? t("Click to fit", "点击还原")
                : t("Click to zoom", "点击放大")}
            </span>
            <button
              type="button"
              className={styles.icon}
              aria-label={t("Next letter", "下一封")}
              onClick={() => change(1)}
              disabled={visible.length < 2}
            >
              <FaArrowRight />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
