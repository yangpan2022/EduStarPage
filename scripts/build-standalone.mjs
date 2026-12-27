/* Packs the staff course finder into one HTML file that opens without a server:
     node scripts/build-internal.mjs && node scripts/build-standalone.mjs
   Output: build/EduStar-course-finder.html. Text, styles, data and logos are all inside. */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const site = join(root, "build/course-finder-internal");
const source = join(root, "src/app/university-admission/courses");
const text = (path) => readFileSync(path, "utf8");
const types = { ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const inline = (path) => `data:${types[extname(path)]};base64,${readFileSync(path).toString("base64")}`;
const once = (all, from, to) => {
  if (all.split(from).length !== 2) throw new Error(`Expected exactly one: ${from}`);
  return all.replace(from, () => to);
};

// Page: the prerendered HTML without Next's scripts and links.
let page = text(join(site, "index.html"));
const styles = [...page.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map((m) => /href="([^"]+)"/.exec(m[0])[1]);
page = page.replace(/<script\b[\s\S]*?<\/script>/g, "").replace(/<link\b[^>]*>/g, "");
page = page.replace(/src="(\/images\/[^"]+)"/g, (_, src) => `src="${inline(join(site, src))}"`);

// Styles: keep the Latin fonts, drop alphabets the page never uses.
let css = styles.map((href) => text(join(site, href.split("?")[0]))).join("\n");
css = css.replace(/@font-face\s*\{[^}]*\}/g, (face) => (/-latin-/.test(face) ? face : ""));
const media = join(site, "_next/static/media");
const files = readdirSync(media);
css = css.replace(/url\(["']?([^"')]+)["']?\)/g, (whole, url) => {
  if (/^(data:|#)/.test(url)) return whole;
  const file = files.find((f) => url.endsWith(f));
  return file ? `url(${inline(join(media, file))})` : "none";
});

// Code: the same finder and translations, joined into one script.
const zh = stripTypeScriptTypes(text(join(source, "zh.ts"))).replace(/^export /gm, "");
// engine.js has its own scope: some of its short names are also used in finder.js.
const engine = text(join(source, "engine.js")).replace(/^export /gm, "");
const names = /import \{ (.*PAGE.*) \} from "\.\/engine\.js";/.exec(text(join(source, "finder.js")));
let finder = once(text(join(source, "finder.js")), 'import { translate, universityNames } from "./zh";', "");
finder = once(finder, names[0], "");
finder = once(finder, 'import { CLEAR, tease } from "./tease.js";', text(join(source, "tease.js")));
finder = once(finder, 'import { fold, glide, grouped, rearrange } from "./saved.js";', once(text(join(source, "saved.js")), 'import { num } from "./engine.js";', ""));
finder = once(finder, "/images/universities/${D.logos[u]}", "${D.logos[u]}").replace(/^export /gm, "");
if (/^import /m.test(finder + zh + engine)) throw new Error("An import was left in the script");

// Labels React would switch with t(en, zh).
const shell = text(join(source, "CourseFinder.tsx"));
const labels = Object.fromEntries(
  [...shell.matchAll(/\bt\(\s*"([^"]+)",\s*"([^"]+)",?\s*\)/g)].map((m) => [m[1], m[2]]),
);

const data = JSON.parse(text(join(site, "data/course-finder.json")));
for (const [name, file] of Object.entries(data.logos)) data.logos[name] = inline(join(site, "images/universities", file));

const boot = `
const read = k => { try { return localStorage.getItem(k) } catch { return null } };
const data = JSON.parse(document.getElementById("course-data").textContent);
for (const [name, uri] of Object.entries(data.logos)) {
  const [head, body] = uri.split(",");
  const bytes = Uint8Array.from(atob(body), c => c.charCodeAt(0));
  data.logos[name] = URL.createObjectURL(new Blob([bytes], { type: /:(.*?);/.exec(head)[1] }));
}
const labels = ${JSON.stringify(labels)};
const root = document.querySelector(".course-finder");
root.querySelector(".loading")?.remove();
root.querySelectorAll(":scope > div[hidden], .study > div[hidden]").forEach(e => { e.hidden = false });
const spots = [];
const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
while (walk.nextNode()) {
  const n = walk.currentNode, en = n.data.trim();
  if (labels[en] && !n.parentElement.closest("[data-lang]")) spots.push([en, s => { n.data = n.data.replace(n.data.trim(), s) }]);
}
for (const e of root.querySelectorAll("[placeholder], [aria-label]"))
  for (const a of ["placeholder", "aria-label"]) {
    const en = e.getAttribute(a);
    if (labels[en]) spots.push([en, s => e.setAttribute(a, s)]);
  }
let lang = read("lang") === "zh" ? "zh" : "en";
const buttons = [...document.querySelectorAll('header [role="group"] button')];
const on = buttons[0].className, off = buttons[1].className;
const show = () => {
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
  document.documentElement.dataset.lang = lang;
  buttons.forEach((b, i) => {
    const active = (i === 1) === (lang === "zh");
    b.className = active ? on : off;
    b.setAttribute("aria-pressed", active);
  });
  spots.forEach(([en, set]) => set(lang === "zh" ? labels[en] : en));
};
show();
const app = mount(root, { source: localSource(data), lang });
saveAsImage(root);
buttons.forEach((b, i) => b.addEventListener("click", () => {
  lang = i ? "zh" : "en";
  try { localStorage.setItem("lang", lang) } catch {}
  show();
  app.setLang(lang);
}));`;
const safe = (js) => js.replace(/<\/(script)/gi, "<\\/$1");
const script = `(() => {\n"use strict";\nconst { translate, universityNames } = (() => {\n${zh}\nreturn { translate, universityNames };\n})();\nconst { localSource, ${names[1].replace(/ as /g, ": ")}, num } = (() => {\n${engine}\nreturn { localSource, ${names[1].replace(/ as \w+/g, "")}, num };\n})();\n${finder}\n${text(join(source, "shortlist-image.js")).replace(/^export /gm, "")}\n${boot}\n})();`;

page = once(page, "</head>", `<style>${css}</style></head>`);
page = once(
  page,
  "</body>",
  `<script type="application/json" id="course-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script><script>${safe(script)}</script></body>`,
);
const out = join(root, "build/EduStar-course-finder.html");
writeFileSync(out, page);
console.log(`Ready: ${(page.length / 1e6).toFixed(1)} MB, ${Object.keys(labels).length} labels`);
