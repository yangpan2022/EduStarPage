import Image from "next/image";
import { T } from "@/components/T";
import styles from "./admissions.module.css";

export default function Questionnaire() {
  return (
    <figure>
      <div className={styles.sample}>
        <Image
          src="/images/major-exploration.png"
          alt="EduStar 大学专业探索问卷 · Major Exploration Questionnaire, section A"
          width={1106}
          height={1370}
        />
        {/* The PDF was redacted before rendering. Only decorative lines fill these cells. */}
        {[74, 93, 79, 68, 84, 70].map((width, i) => (
          <span
            aria-hidden
            key={i}
            style={{ top: 63.4 + i * 5.625 + "%", width: width * 0.6 + "%" }}
          />
        ))}
      </div>
      <figcaption className="mt-3 text-center text-sm text-slate-600">
        <T
          en="Questionnaire preview · Prompts hidden"
          zh="问卷节选 · 具体题目已隐藏"
        />
      </figcaption>
    </figure>
  );
}
