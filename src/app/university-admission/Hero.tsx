"use client";
import Image from "next/image";
import { useState } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { useLang } from "@/components/LanguageProvider";
import Booking from "./Booking";
import photos from "./photos.json";
import destinations from "./destinations.json";
import styles from "./admissions.module.css";

export default function Hero() {
  const { t } = useLang();
  const [index, setIndex] = useState(0);
  const current = destinations[index];
  const photo = photos[current.code as keyof typeof photos];
  const name = ["UK", "US", "NL"].includes(current.code)
    ? "the " + current.en
    : current.en;
  function move(step: number) {
    setIndex((i) => (i + step + destinations.length) % destinations.length);
  }
  return (
    <section
      className={styles.hero}
      aria-label={t("Study destinations", "留学目的地")}
      aria-roledescription={t("carousel", "轮播")}
    >
      <div className={styles.photo}>
        {destinations.map((d, i) => (
          <Image
            key={d.code}
            src={"/images/destinations/" + d.code + ".jpg"}
            alt={i === index ? photo.city : ""}
            fill
            priority={i === 0}
            fetchPriority={i === index ? "high" : "low"}
            data-current={i === index}
            data-country={d.code}
            className="object-cover"
          />
        ))}
      </div>
      <div className="container-x relative z-10 max-[761px]:flex max-[761px]:flex-col max-[761px]:pb-10">
        <p className={styles.label}>
          {t("EduStar  /  University admissions", "EduStar  /  大学申请规划")}
        </p>
        <h1 aria-live="polite" aria-atomic="true">
          {t("Study in", "留学目的地")}
          <br />
          <em key={current.code}>{t(name, current.zh)}</em>
        </h1>
        <p className="max-[761px]:order-1 max-w-lg text-base sm:text-lg leading-relaxed text-white/90">
          {t(
            "Explore majors, compare universities and prepare your application with a counsellor who knows your goals.",
            "从探索专业、比较院校到准备申请材料，升学顾问会根据你的兴趣和目标，全程陪伴你。",
          )}
        </p>
        <div className="max-[761px]:order-2 mt-8 flex flex-wrap gap-x-7 gap-y-4 items-center">
          <Booking />
          <a className={styles.link} href="#map">
            {t("Explore universities ↓", "探索全球大学 ↓")}
          </a>
        </div>
        <div className={styles.controls}>
          <button
            type="button"
            aria-label={t("Previous destination", "上一个目的地")}
            onClick={() => move(-1)}
          >
            <FaArrowLeft />
          </button>
          <span>0{index + 1} / 08</span>
          <button
            type="button"
            aria-label={t("Next destination", "下一个目的地")}
            onClick={() => move(1)}
          >
            <FaArrowRight />
          </button>
          <div className={styles.credits}>
            <a href={photo.source} target="_blank" rel="noopener noreferrer">
              {photo.city} · {photo.artist}
            </a>{" "}
            ·{" "}
            <a href={photo.url} target="_blank" rel="noopener noreferrer">
              {photo.license}
            </a>
          </div>
        </div>
        <div className={styles.countries}>
          {destinations.map((d, i) => (
            <button
              type="button"
              key={d.code}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              {t(d.en, d.zh)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
