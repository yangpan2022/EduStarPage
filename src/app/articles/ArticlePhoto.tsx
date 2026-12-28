import Image from "next/image";
import { T } from "@/components/T";
import type { articles } from "@/lib/articles";

type Photo = (typeof articles)[number]["photo"];

export function ArticlePhoto({
  photo,
  illustration,
  lang,
}: {
  photo: Photo;
  illustration: string;
  lang?: "en" | "zh";
}) {
  if (!photo) {
    return (
      <Image
        src={illustration}
        width={1200}
        height={560}
        alt=""
        priority={!!lang}
        className={lang ? "mt-8 h-auto w-full rounded-card" : "w-full h-auto"}
      />
    );
  }
  const { src, author, source, en, zh } = photo;
  const license = "license" in photo ? photo.license : "CC BY-SA 4.0";
  const licenseUrl = "licenseUrl" in photo
    ? photo.licenseUrl
    : "https://creativecommons.org/licenses/by-sa/4.0/";
  const credit = lang === "zh" ? "摄影" : "Photo";
  const label = lang ? photo[lang] : <T en={en} zh={zh} />;
  return (
    <figure className={lang ? "mt-8" : "relative"}>
      <Image
        src={src}
        width={1280}
        height={680}
        alt=""
        priority={!!lang}
        className={
          lang
            ? "h-auto w-full rounded-card"
            : "aspect-[1200/560] w-full object-cover"
        }
      />
      <figcaption
        className={
          lang
            ? "mt-2 text-sm leading-relaxed text-slate-600"
            : "absolute bottom-0 right-0 rounded-tl-md bg-black/70 px-2 py-1 text-xs text-white"
        }
      >
        {lang ? (
          <>
            {label} · {credit}{" "}
          </>
        ) : (
          <span className="sr-only">{label} · </span>
        )}
        <a className="underline underline-offset-2" href={source}>
          {author}
        </a>
        {author === "Mike Peel" && (
          <>
            {" "}
            (
            <a className="underline" href="https://www.mikepeel.net/">
              www.mikepeel.net
            </a>
            )
          </>
        )}
        {" · "}
        <a
          className="underline underline-offset-2"
          href={licenseUrl}
        >
          {license}
        </a>
        {lang ? (
          lang === "zh" ? (
            "（已裁剪）"
          ) : (
            " (cropped)"
          )
        ) : (
          <T en=" (crop)" zh="（裁剪）" />
        )}
      </figcaption>
    </figure>
  );
}
