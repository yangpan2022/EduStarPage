/* Builds the staff-only course finder as its own small site:
     node scripts/build-internal.mjs
   Output: build/course-finder-internal/ and build/course-finder-internal.zip.
   It has no password of its own. Protect the folder on the host BEFORE uploading,
   and never put these files in public/, which is published with the website. */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const build = join(root, "build");
const work = join(build, "internal-src");
const site = join(build, "course-finder-internal");
const zip = site + ".zip";
const copy = (path) => cpSync(join(root, path), join(work, path), { recursive: true });

for (const old of [work, site, zip]) rmSync(old, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
for (const path of [
  "package.json",
  "tsconfig.json",
  "next.config.ts",
  "postcss.config.mjs",
  "src/components/LanguageProvider.tsx",
  "src/components/LangToggle.tsx",
  "src/components/T.tsx",
  "src/lib",
  "src/app/globals.css",
  "src/app/university-admission/Booking.tsx",
  "src/app/university-admission/admissions.module.css",
  "src/app/university-admission/courses",
  "public/images/universities",
  "public/images/logo-full.png",
  "public/images/favicon-32.jpg",
]) copy(path);
cpSync(join(root, "private/course-finder.json"), join(work, "public/data/course-finder.json"));
rmSync(join(work, "src/app/university-admission/courses/page.tsx"));

const css = join(work, "src/app/globals.css");
// build/ is git-ignored, which Tailwind skips unless told otherwise.
writeFileSync(css, readFileSync(css, "utf8").replace(/(@import "tailwindcss"[^;]*;)/, '$1\n@source "../";'));
writeFileSync(join(work, "public/robots.txt"), "User-agent: *\nDisallow: /\n");
writeFileSync(
  join(work, "src/app/layout.tsx"),
  `import type { Metadata } from "next";
import "@fontsource-variable/montserrat/index.css";
import "./globals.css";
import LanguageProvider from "@/components/LanguageProvider";
import LangToggle from "@/components/LangToggle";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Course finder (internal) - EduStar",
  robots: { index: false, follow: false },
  icons: { icon: "/images/favicon-32.jpg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-white">
        <LanguageProvider>
          <header className="bg-white">
            <div className="container-x flex items-center justify-between gap-4 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo-full.png" alt="EduStar Academic Centre" className="h-12 w-auto" />
              <div className="flex items-center gap-4 rounded-full bg-navy py-1.5 pl-4 pr-1.5 text-sm font-semibold text-white">
                <T en="Staff use only" zh="仅供内部使用" />
                <LangToggle />
              </div>
            </div>
          </header>
          <main className="flex-1">{children}</main>
        </LanguageProvider>
      </body>
    </html>
  );
}
`,
);
writeFileSync(
  join(work, "src/app/page.tsx"),
  `"use client";
import CourseFinder from "./university-admission/courses/CourseFinder";
import { localSource } from "./university-admission/courses/engine";

const load = async () => {
  const response = await fetch("/data/course-finder.json");
  if (!response.ok) throw new Error("Course data " + response.status);
  return localSource(await response.json());
};
export default function Page() {
  return <CourseFinder load={load} />;
}
`,
);

execFileSync(join(root, "node_modules/.bin/next"), ["build"], { cwd: work, stdio: "inherit" });
if (!existsSync(join(work, "out/index.html"))) throw new Error("The build has no index.html");
renameSync(join(work, "out"), site);
rmSync(work, { recursive: true, force: true });
execFileSync("zip", ["-qr", zip, "."], { cwd: site });
console.log(`Ready: ${zip}`);
