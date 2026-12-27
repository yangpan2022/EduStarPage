import Image from "next/image";
import Link from "next/link";
import {
  FaInstagram,
  FaLinkedinIn,
  FaRegStickyNote,
  FaWhatsapp,
} from "react-icons/fa";
import { site } from "@/lib/site";
import { T } from "@/components/T";
import CourseLink from "@/components/CourseLink";
import { mainCourses } from "@/lib/courses";

const footerLinks = [
  { label: "About Us", labelZh: "关于我们", href: "/about-us" },
  { label: "Meet Our Team", labelZh: "师资团队", href: "/meet-our-team" },
  { label: "Services", labelZh: "服务项目", href: "/services" },
  { label: "Testimonial", labelZh: "学员评价", href: "/testimonial" },
  { label: "Contact", labelZh: "联系我们", href: "/contact" },
];

const socials = [
  { label: "Rednotes", href: site.xiaohongshu, Icon: FaRegStickyNote },
  { label: "Instagram", href: site.instagram, Icon: FaInstagram },
  { label: "Linkedin", href: site.linkedin, Icon: FaLinkedinIn },
  { label: "WhatsApp", href: site.whatsapp, Icon: FaWhatsapp },
];

export default function Footer() {
  return (
    <footer className="mt-auto">
      <div className="footer-gradient text-white">
        <div className="container-x grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Image
              src="/images/logo-full.png"
              alt={site.name}
              width={220}
              height={88}
              className="mb-5 h-auto w-[200px]"
            />
            <p className="max-w-sm text-[15px] leading-relaxed text-white/85">
              <T en={site.tagline} zh={site.taglineZh} />
            </p>
          </div>

          <nav aria-label="Footer">
            <h3 className="mb-5 text-lg font-semibold text-white">
              <T en="Quick Links" zh="快速链接" />
            </h3>
            <ul className="flex flex-col gap-3">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[15px] text-white/85 transition-colors hover:text-accent"
                  >
                    <T en={link.label} zh={link.labelZh} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Courses">
            <h3 className="mb-5 text-lg font-semibold text-white">
              <T en="Courses" zh="课程" />
            </h3>
            <ul className="flex flex-col gap-3">
              {mainCourses.map((course) => (
                <li key={course.slug}>
                  <CourseLink
                    course={course}
                    className="text-[15px] text-white/85 transition-colors hover:text-accent"
                  />
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="mb-5 text-lg font-semibold text-white">
              <T en="Stay Connected" zh="关注我们" />
            </h3>
            <Link
              href="/contact"
              className="btn-shine mb-6 inline-flex w-fit whitespace-nowrap rounded-pill bg-gradient-to-br from-accent to-accent-bright px-7 py-3 text-base font-bold text-white shadow-[0_6px_20px_rgba(249,167,30,0.4)] transition-transform hover:-translate-y-0.5"
            >
              <T en="Ask Us ..." zh="联系我们" />
            </Link>
            <ul className="flex flex-wrap gap-x-5 gap-y-3">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-sm text-white/85 transition-colors hover:text-accent"
                  >
                    <Icon className="h-4 w-4 text-accent" aria-hidden />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-navy py-4 text-center">
        <p className="text-sm text-accent-bright">
          <T
            en="Copyright © 2026 | Powered by Edustar Team"
            zh="版权所有 © 2026 | 技术支持 Edustar Team"
          />
        </p>
      </div>
    </footer>
  );
}
