import type { Metadata } from "next";
import { PageBanner } from "@/components/sections";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "IELTS Vocab Quest",
  description:
    "Free gamified IELTS vocabulary trainer built from Cambridge IELTS 14–19: 5,500+ words in 7 levels, daily goals, spaced repetition and games. Install it on your phone.",
};

const APP = "/apps/ielts-vocab/";

export default function IeltsVocabPage() {
  return (
    <div>
      <PageBanner
        kicker={<T en="Free IELTS Resource" zh="免费雅思资源" />}
        title={<T en="IELTS Vocab Quest" zh="雅思词汇闯关" />}
        intro={
          <T
            en="Learn the vocabulary of Cambridge IELTS 14–19 a little every day. Play it right here, or open it full-screen and add it to your phone’s home screen (iPhone: Share → Add to Home Screen; Android: ⋮ → Install app)."
            zh="每天一点，掌握剑桥雅思 14–19 真题词汇。可以直接在本页使用，也可以全屏打开并添加到手机主屏幕（iPhone：分享 → 添加到主屏幕；安卓：⋮ → 安装应用）。"
          />
        }
      >
        <a
          href={APP}
          className="btn-shine inline-flex items-center gap-3 whitespace-nowrap rounded-pill bg-gradient-to-br from-accent to-accent-bright px-6 py-3 text-base font-bold text-white shadow-[0_8px_24px_rgba(249,167,30,0.4)] transition-transform hover:-translate-y-0.5"
        >
          <T en="Open Full-Screen App" zh="全屏打开应用" />
        </a>
      </PageBanner>

      <section className="container-x pb-20 pt-10">
        <div className="overflow-hidden rounded-[22px] border border-navy/10 bg-mist shadow-[0_20px_45px_rgba(26,29,79,0.12)]">
          <iframe
            src={APP}
            title="IELTS Vocab Quest"
            className="block h-[82vh] min-h-[560px] w-full border-0"
            allow="autoplay; fullscreen"
          />
        </div>
      </section>
    </div>
  );
}
