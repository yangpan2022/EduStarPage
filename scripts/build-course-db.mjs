/* Builds the private course database for the server, and the small public files the pages need:
     node scripts/build-course-db.mjs
   In:  private/course-finder.json, private/us-course-finder.json
   Out: private/course-finder-private/courses.db   upload beside public_html, never inside it
        courses/meta.json, us-courses/meta.json    menus, counts and map outlines, safe to publish
        public/images/universities/us/             logos */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SUB, ibp, load, num, nz, record } from "../src/app/university-admission/courses/engine.js";
import { ALIAS, SYN, kind, rate, usNz } from "../src/app/university-admission/us-courses/shared.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const app = join(root, "src/app/university-admission");
const dir = join(root, "private/course-finder-private");
const json = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
mkdirSync(dir, { recursive: true });
const file = join(dir, "courses.db");
if (existsSync(file)) rmSync(file);
const db = new DatabaseSync(file);
const place = (list, by) => new Map([...new Set(list.map(by))].sort((a, b) => a.localeCompare(b)).map((x, i) => [x, i]));

/* Singapore, Hong Kong, United Kingdom and Australia */
const D = load(json("private/course-finder.json"));
db.exec(`CREATE TABLE kv(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE w(id TEXT PRIMARY KEY, hd TEXT, pos INTEGER, syn INTEGER, us TEXT, uo INTEGER, no INTEGER, qs INTEGER, sr INTEGER, pk REAL,
 t TEXT, bare TEXT, s2 TEXT, un TEXT, sh TEXT, lo TEXT, kind TEXT, cd TEXT, cn TEXT, fields TEXT, ibr TEXT, alr TEXT, hay TEXT, j TEXT);
CREATE INDEX whd ON w(hd);
CREATE TABLE usu(i INTEGER PRIMARY KEY, slug TEXT, state TEXT, st TEXT, usn INTEGER, qs INTEGER, ov REAL, rounds TEXT, tests TEXT, has INTEGER, tx TEXT, no INTEGER, card TEXT, j TEXT);
CREATE TABLE usp(i INTEGER PRIMARY KEY, ui INTEGER, k TEXT, no INTEGER, t TEXT, lo TEXT, e INTEGER, f TEXT, s INTEGER, a INTEGER, rate REAL, card TEXT, j TEXT);
CREATE INDEX uspk ON usp(k);
CREATE INDEX uspt ON usp(t);
BEGIN`);
const kv = db.prepare("INSERT INTO kv VALUES(?, ?)");
const SCI = ["Physics", "Chemistry", "Biology", "Computer Science", "Design Technology", "Environmental Systems", "Sports Science", "Physical Science", "ICT"];
const HUM = ["English", "History", "Geography", "Economics", "Philosophy", "Politics", "Religious Studies", "Psychology", "Sociology", "French", "German", "Spanish", "Latin", "Business"];
kv.run("sets", JSON.stringify({ SUB, SCI, HUM, LANG: ["English", "Chinese"], UN: [...D.UN] }));
const all = [...D.H, ...D.C.filter((c) => c.hd)];
const names = place(all, (c) => c.name), unis = place(all, (c) => c.us);
const rule = (r) => (r.s === "R" ? JSON.stringify(r) : "");
const add = db.prepare(`INSERT INTO w VALUES(${Array(24).fill("?").join()})`);
all.forEach((c, i) => add.run(c.id, c.hd || "", i, c.syn ? 1 : 0, c.us, unis.get(c.us), names.get(c.name), num(c.qs), num(c.sr), ibp(c),
  c.t, c.bare, c.s2, c.un, c.sh, c.lo, c.kind || "", nz(c.code).trim(), c.cn || "", `|${c.fields.join("|")}|`, rule(c.ib), rule(c.al), [c.t, c.bare, c.s2, c.un, c.lo, c.cn].join("|"), JSON.stringify(record(c))));
writeFileSync(join(app, "courses/meta.json"), JSON.stringify(D.meta));

/* United States */
const A = json("private/us-course-finder.json"), U = A.u;
const logos = join(root, "public/images/universities/us");
mkdirSync(logos, { recursive: true });
const un = place(U, (u) => u.name), pn = place(A.p, (p) => p[1]);
const has = new Set(A.p.map((p) => p[0]));
const pub = [];
const addU = db.prepare(`INSERT INTO usu VALUES(${Array(14).fill("?").join()})`);
U.forEach((u, i) => {
  let logo = "";
  const m = /^data:image\/([a-z+]+);base64,(.*)$/s.exec(u.logo || "");
  if (m) {
    logo = `${u.slug}.${{ "svg+xml": "svg", jpeg: "jpg" }[m[1]] || m[1]}`;
    writeFileSync(join(logos, logo), Buffer.from(m[2], "base64"));
  } else if (u.logo) throw new Error(`Logo not understood: ${u.slug}`);
  const ov = rate(u, "univ");
  const slim = { i, name: u.name, zh: u.zh, slug: u.slug, city: u.city, state: u.state, control: u.control, usn: u.usn, qs: u.qs, xy: u.xy, logo, kinds: [...new Set(u.rounds.map((r) => kind(r.code)))], tests: u.req.tests, has: has.has(i) ? 1 : 0, ov: ov ? { rate: ov.rate, class: ov.class, ap: ov.ap, scope: "univ" } : null };
  pub.push(slim);
  const card = {
    entry_model: u.entry_model,
    rounds: u.rounds.map(({ code, name, deadline, cycle, binding, restrictive }) => ({ code, name, deadline, cycle, binding, restrictive })),
    rates: u.rates.filter((r) => r.scope === "univ" && r.res === "all").map(({ scope, round, res, class: c, rate, ap }) => ({ scope, round, res, class: c, rate, ap })),
  };
  const full = { ...u, logo: undefined };
  addU.run(i, u.slug, u.state, u.state.toLowerCase(), u.usn, u.qs || 0, ov ? ov.rate : null, JSON.stringify(u.rounds.map((r) => [r.code, r.deadline || "", r.cycle])), u.req.tests, has.has(i) ? 1 : 0,
    usNz([u.name, u.zh, ALIAS[u.slug], u.city].join(" ")), un.get(u.name), JSON.stringify(card), JSON.stringify({ ...full, full: 1 }));
});
const addP = db.prepare(`INSERT INTO usp VALUES(${Array(13).fill("?").join()})`);
A.p.forEach((p, i) => {
  const u = U[p[0]], s = u.schools[p[3]], a = p[4] < 0 ? null : u.schools[p[4]];
  const r = rate(u, "major:" + p[1]) || (a && rate(u, a.id)) || rate(u, "univ");
  const sn = r && (r.scope === "univ" ? "" : r.scope.startsWith("major:") ? r.scope.slice(6) : u.schools.find((x) => x.id === r.scope)?.name || r.scope);
  const card = { i, ui: p[0], n: p[1], deg: p[2], s: s.name, si: p[3], a: a ? a.name : "", ai: p[4], e: p[5], cap: p[6], k: `${u.slug}|${s.id}|${p[1]}|${p[2]}`, rate: r ? { scope: r.scope, sn, class: r.class, rate: r.rate, ap: r.ap } : null };
  addP.run(i, p[0], card.k, pn.get(p[1]), usNz(p[1]), usNz([p[2], s.name, a && a.name, p[7].join(" ")].join(" ")), p[5], `|${p[8].join("|")}|`, p[3], p[4], r ? r.rate : null, JSON.stringify(card), JSON.stringify({ ...card, conc: p[7], f: p[8], url: p[9] || u.url_programs }));
});
kv.run("us", JSON.stringify({ syn: SYN }));
db.exec("COMMIT; VACUUM");
db.close();
writeFileSync(join(app, "us-courses/meta.json"), JSON.stringify({ total: A.p.length, fields: A.fields, u: pub, geo: A.geo }));
console.log(`${D.H.length} courses at ${D.meta.unis.length} universities; US ${A.p.length} courses at ${U.length}`);
// the admissions page shows these totals
const summary = join(app, "courses/summary.json");
writeFileSync(summary, JSON.stringify({ ...JSON.parse(readFileSync(summary, "utf8")), total: D.H.length, us: A.p.length, usLogos: pub.map((u) => u.logo).filter(Boolean) }, null, 2) + "\n");
