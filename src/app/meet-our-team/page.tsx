import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import { T } from "@/components/T";
import { CtaSection } from "@/components/sections";
import { team } from "@/lib/team";

export const metadata: Metadata = {
  title: "Meet Our Team",
  description:
    "Meet the EduStar teaching team — NUS, NTU, SMU and IB-certified educators with global academic experience.",
};

export default function TeamPage() {
  return (
    <div>
      <section className="section-pad">
        <div className="container-x">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="heading-underline text-3xl font-bold text-navy sm:text-[2.4rem]">
                <T en="Meet Our Expert Team" zh="认识我们的专业团队" />
              </h1>
              <p className="mt-6 text-base text-navy-2/90 sm:text-lg">
                <T
                  en="Accomplished educators from Singapore’s leading universities and international programmes, dedicated to every student’s progress."
                  zh="来自新加坡顶尖学府与国际课程的优秀教育者，致力于每一位学生的成长。"
                />
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member, index) => (
              <Reveal key={member.name} delay={(index % 3) * 90}>
                <article className="mx-auto flex h-full max-w-[460px] flex-col overflow-hidden rounded-[16px] border-t-4 border-accent bg-white text-center shadow-[0_14px_35px_rgba(26,29,79,0.1)] transition-transform duration-300 hover:-translate-y-2">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-mist">
                    <Image
                      src="/images/team-placeholder.png"
                      alt={member.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 360px"
                      className="object-contain p-10"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <h3 className="text-xl font-bold text-navy">{member.name}</h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-navy-2/80">
                      <T en={member.credentialsEn} zh={member.credentialsZh} />
                    </p>
                    <p className="mt-4 rounded-xl bg-mist px-4 py-3 text-sm font-semibold text-navy">
                      <span className="text-tertiary">
                        <T en="Specialisation: " zh="专业方向：" />
                      </span>
                      <T en={member.specEn} zh={member.specZh} />
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaSection
        title={<T en="Learn from Singapore’s top educators" zh="跟随新加坡顶尖教育者学习" />}
        description={
          <T
            en="Book a free trial lesson and experience our personalised teaching approach first-hand."
            zh="预约免费试听课，亲身体验我们的个性化教学方式。"
          />
        }
        buttonLabel={<T en="Book a Free Trial" zh="预约免费试听" />}
        buttonHref="/contact"
      />
    </div>
  );
}
