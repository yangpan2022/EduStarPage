/* The search engine for the course finder: indexing, matching and ordering, with no page code.
   Staff copies run it in the browser over the whole file. The public site runs the same rules on the
   server (public/api/courses.php), so change both together: scripts/check-course-api.mjs compares them. */
/* words only, so "&" and "and" are the same; the bare title drops "Bachelor of ... in" */
export const nz = s => ' ' + String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^\p{L}\p{N}+.]+/gu, ' ').trim() + ' ';
const UKD = /(?:^|(?<= ))(?:b(?:sc|a|eng|asc|socsc|mus|nurs|ds|vsc|arch|medsc|fa|ed|midwif)|m(?:sci|eng|math|phys|chem|pharm|biol|bio|comp|nurs|plan|geol|usb|bchb|bbs|arch)|(?:^ma(?= )|ma(?=(?: hons| socsci)?$))|llb|hons|econ|socsci)(?= |$)/g;
function index(c) {
  c.t = nz(c.name);
  const uk = c.loc === 'United Kingdom';
  c.bare = ' ' + (uk ? c.t.trim().replace(UKD, ' ').replace(/^(?: ?(?:in|and) )+| (?:and)? *$/g, '').replace(/ +/g, ' ').trim() : c.t.trim()).replace(/^(?:(?:bachelor(?: s)?|b[a-z]{1,4}|bsocsc|b\.[a-z.]+)(?: degree)?(?: of (?:arts|science|engineering|business administration|social sciences?|health science|education|fine arts|communication)(?: and (?:arts|science))?)?(?: with)?(?: hons| honours)?(?: scheme)?(?: in)? )(?!(?:hons|honours)$)(?=\S)/, '').replace(/^(?:bachelor )?of /, '') + ' ';
  c.s2 = nz(c.sub);
  c.un = nz([c.uni, c.us, c.loc, c.code].join(' '));
  c.sh = nz([c.us, c.loc, c.code].join(' '));
  c.lo = nz([c.fac, c.fields.join(' ')].join(' '));
}
/* 0 title is the search, 1 starts with it, 2 contains the phrase, 3 has every word, 4 focus area, 5 university or code only, 6 faculty or field, 9 no match */
function rank(c, w, UN) {
return w.includes('ai') ? Math.min(rk(c, w, UN), rk(c, w.flatMap(x => x === 'ai' ? ['artificial', 'intelligence'] : [x]), UN)) : rk(c, w, UN);
}
function rk(c, w, UN) {
if (!w.length) return 0;
const at = (h, x) => UN.has(x) ? h.includes(' ' + x + ' ') : h.includes(/^[\x00-\x7f]/.test(x) ? ' ' + x : x),
  code = nz(c.code).trim();
if (w.length === 1 && (code === w[0] || c.cn === w[0])) return 0;
const a = w.filter(x => at(c.t, x)),
  b = w.filter(x => !at(c.t, x));
for (const p of [w, a]) if (p.length && (p === w || b.every(x => at(c.sh, x)))) {
  const s = ' ' + p.join(' '),
    is = (h, e) => h === s + e,
    st = (h, e) => h.startsWith(s + e);
  for (const [e, n] of [[' ', 0], ['s ', .2]]) if (is(c.bare, e) || is(c.t, e)) return n;
  for (const [e, n] of [[' ', 1], ['s ', 1.2]]) if (st(c.bare, e) || st(c.t, e)) return n;
  if (c.t.includes(s + ' ') || c.t.includes(s + 's ')) return 2;
  if (c.bare.startsWith(s) || c.t.startsWith(s)) return 2.2;
  if (c.t.includes(s)) return 2.5;
}
if (a.length && b.every(x => at(c.sh, x))) return 3;
if (w.every(x => at(c.t, x) || at(c.s2, x) || at(c.un, x)) && w.some(x => at(c.s2, x))) return 4;
if (c.cn && w.every(x => c.cn.includes(x))) return 2;
if (w.every(x => at(c.t, x) || at(c.un, x))) return 5;
return w.every(x => at(c.t, x) || at(c.s2, x) || at(c.un, x) || at(c.lo, x)) ? 6 : 9;
}
export const SUB = {
  ib: ['Maths AA', 'Maths AI', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Economics', 'Business', 'English', 'Chinese', 'Geography', 'Design Technology', 'Visual Arts', 'Music', 'Environmental Systems', 'Sports Science', 'History', 'Psychology', 'Philosophy', 'Politics', 'French', 'German', 'Spanish', 'Latin'],
  al: ['Maths', 'Further Maths', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Economics', 'Business', 'English', 'Chinese', 'Accounting', 'ICT', 'Design Technology', 'Visual Arts', 'Physical Science', 'Geography', 'History', 'Psychology', 'Sociology', 'Politics', 'Philosophy', 'Religious Studies', 'French', 'German', 'Spanish', 'Latin', 'Music', 'Statistics', 'Geology']
};
const SCI = ['Physics', 'Chemistry', 'Biology', 'Computer Science', 'Design Technology', 'Environmental Systems', 'Sports Science', 'Physical Science', 'ICT'],
  HUM = ['English', 'History', 'Geography', 'Economics', 'Philosophy', 'Politics', 'Religious Studies', 'Psychology', 'Sociology', 'French', 'German', 'Spanish', 'Latin', 'Business'],
  LANG = ['English', 'Chinese'];
/* does the chosen list cover one option? Level S = SL or HL, H = HL only */
export const has = ([n, l], p, qual) => {
  const
    ok = k => p[k] && (l !== 'H' || p[k] === 'H');
  if (n === 'Maths') return ok('Maths') || ok('Maths AA') || ok('Maths AI') || ok('Further Maths');
  if (n === 'Further Maths' && qual === 'ib') return p['Maths AA'] === 'H' || p['Maths AI'] === 'H';
  if (n === 'Any humanities') return HUM.some(ok);
  if (n === 'Any science') return SCI.some(ok) || ok('Maths') || ok('Maths AA') || ok('Maths AI');
  return !!ok(n);
};
/* a subject the picker does not offer is checked by hand, never counted as missing */
const KNOWN = (n, qual) => /^(Any |Maths$)/.test(n) || SUB[qual].includes(n) || n === 'Further Maths' && qual === 'ib';
export const fit = (r, p, qual) => {
  /* per group: y covered, c check by hand, n missing */
  const g = r.g.map(([need, flag, os]) => {
    const h = new Set(os.filter(o => has(o, p, qual)).map(o => o[0].startsWith('Maths') ? 'Maths' : o[0])).size;
    return h >= need ? 'y' : flag === 'j' || os.every(o => LANG.includes(o[0])) || os.some(o => !KNOWN(o[0], qual)) ? 'c' : 'n';
  });
  /* "another science" has to be a second subject, not the one already used */
  const some = i => r.g[i][2].some(o => /^Any /.test(o[0]));
  if (g.some((x, i) => x === 'y' && some(i))) {
    const P = Object.entries(p).map(([k, v]) => ({
        [k]: v
      })),
      I = g.flatMap((x, i) => x === 'y' ? Array(r.g[i][0]).fill(i) : []);
    const go = (n, u) => n === I.length || P.some((o, j) => !u.includes(j) && r.g[I[n]][2].some(q => has(q, o, qual)) && go(n + 1, [...u, j]));
    if (!go(0, [])) g.forEach((x, i) => {
      if (x === 'y' && some(i)) g[i] = 'n';
    });
  }
  return {
    g,
    s: g.includes('n') ? 'n' : g.includes('c') ? 'c' : 'y'
  };
};
export const num = s => {
  const m = /\d+/.exec(s);
  return m ? +m[0] : 9999;
};
/* a range such as "38 to 40" sorts by its lower figure; "18 points at HL" is not a total, so it sorts as no score */
export const ibp = c => c.pts ?? (+/^(\d\d) (?:to|out of) \d\d$/.exec(c.ptx)?.[1] || null);

const DEP = 'Depends on the option';
export const PAGE = 30;
/* what a card needs: the full record is sent only when a course is opened */
const CARD = ['id', 'name', 'uni', 'us', 'loc', 'code', 'cn', 'url', 'lk', 'pts', 'ptx', 'iel', 'iv', 'qs', 'sr', 'hd', 'opt', 'kind', 'syn'];
export function lite(c, qual) {
  const o = {};
  CARD.forEach(k => o[k] = c[k]);
  o[qual] = c[qual];
  if (c[qual]?.s === 'W') {
    const k = qual === 'ib' ? 'ibt' : 'alt';
    o[k] = c[k];
  }
  return o;
}
const FULL = ['id', 'loc', 'uni', 'us', 'fac', 'name', 'sub', 'cn', 'code', 'aw', 'dur', 'pl', 'fields', 'ib', 'al', 'pts', 'ptx', 'ibs', 'ibt', 'alg', 'alt', 'sat', 'sg', 'dse', 'iel', 'e1', 'e2', 'e3', 'e4', 'iv', 'ivd', 'qs', 'the', 'qsn', 'sr', 'qso', 'note', 'url', 'lk', 'hd', 'opt', 'kind', 'syn'];
export const record = c => Object.fromEntries(FULL.map(k => [k, c[k]]));

export function load(D) {
  const K = D.keys,
    C = D.rows.map(r => {
      const o = {};
      K.forEach((k, i) => o[k] = D.dict.includes(k) ? D.str[r[i]] : r[i]);
      return o;
    });
  C.forEach(c => {
    c.ib = D.rules[c.ib];
    c.al = D.rules[c.al];
    index(c);
  });
  /* H = one entry per degree; kids = its second majors and specialisations. An id starting ~ is a degree offered only with an option */
  const kids = {},
    H = [];
  C.forEach(c => c.hd ? (kids[c.hd] ??= []).push(c) : H.push(c));
  Object.keys(kids).filter(k => k[0] === '~').forEach(k => {
    const l = kids[k],
      o = {},
      com = (x, d) => l.every(c => JSON.stringify(c[x]) === JSON.stringify(l[0][x])) ? l[0][x] : d;
    K.forEach(x => o[x] = com(x, DEP));
    Object.assign(o, {
      id: k,
      syn: 1,
      name: k.split('|')[1],
      hd: '',
      opt: '',
      kind: '',
      sub: '',
      code: '',
      cn: com('cn', ''),
      url: com('url', ''),
      lk: com('lk', l[0].lk),
      pts: com('pts', null),
      ptx: com('ptx', DEP),
      iel: com('iel', null),
      sr: com('sr', ''),
      qso: com('qso', ''),
      note: com('note', ''),
      fields: [...new Set(l.flatMap(c => c.fields))],
      ib: com('ib', {
        s: 'V',
        g: [],
        n: ''
      }),
      al: com('al', {
        s: 'V',
        g: [],
        n: ''
      })
    });
    index(o);
    H.push(o);
  });
  H.forEach(h => h.af = [...new Set([h, ...(kids[h.id] || [])].flatMap(c => c.fields))]);
  const UN = new Set(C.map(c => nz(c.us).trim())),
    byId = new Map([...C, ...H].map(c => [c.id, c])),
    unis = new Map(),
    fields = new Map();
  C.forEach(c => unis.has(c.us) || unis.set(c.us, { us: c.us, uni: c.uni, loc: c.loc, qs: num(c.qs), n: 0 }));
  H.forEach(h => {
    unis.get(h.us).n++;
    h.af.forEach(f => fields.set(f, (fields.get(f) || 0) + 1));
  });
  return {
    C, H, kids, byId, UN,
    meta: { total: H.length, unis: [...unis.values()], fields: [...fields].sort((a, b) => a[0].localeCompare(b[0])), logos: D.logos }
  };
}
/* q: { q, field, unis, qual, picks, miss, only, sort }. Returns every match in order. */
export function find({ H, kids, UN }, q) {
  const w = nz(q.q).split(' ').filter(Boolean),
    un = q.unis || [],
    p = q.picks || {},
    a = Object.keys(p).length > 0;
  const ok = (c, r) => (!q.only || q.only.includes(c.id) || q.only.includes(c.hd)) && r < 9 && (!un.length || un.includes(c.us)) && (!q.field || c.fields.includes(q.field)) && (!a || q.miss || c[q.qual].s !== 'R' || fit(c[q.qual], p, q.qual).s !== 'n');
  const cur = [];
  for (const h of H) {
    const own = rank(h, w, UN),
      vis = [];
    let sc = own;
    for (const c of kids[h.id] || []) {
      const r = rank(c, w, UN);
      /* a degree whose option matches comes after degrees whose own title matches */
      if (ok(c, r)) vis.push(c), sc = Math.min(sc, r < 5 ? Math.max(3.5, r) : r);
    }
    const self = !h.syn && ok(h, own);
    if (self || vis.length) cur.push({ h, vis, self, sc });
  }
  const k = {
    qs: c => num(c.qs),
    sr: c => num(c.sr),
    name: () => 0,
    pts: c => ibp(c) ?? 99,
    ptsd: c => -(ibp(c) ?? -1)
  }[q.sort] || (() => 0);
  /* The chosen sort decides the order. The match only splits the list into titles with the search as whole words,
     titles with it as part of a word, then everything else; how close the title is just breaks ties. */
  const g = x => x.sc <= 2 ? 0 : x.sc < 3 ? 1 : x.sc;
  return cur.sort((x, y) => g(x) - g(y) || k(x.h) - k(y.h) || (q.sort === 'name' ? 0 : num(x.h.qs) - num(y.h.qs) || x.h.us.localeCompare(y.h.us) || x.sc - y.sc) || x.h.name.localeCompare(y.h.name));
}
/* every course held in the browser: staff copies only */
export function localSource(D) {
  const E = load(D);
  const count = id => (E.kids[id] || []).reduce((o, c) => (o[c.kind] = (o[c.kind] || 0) + 1, o), {});
  return {
    meta: E.meta,
    member: true,
    async search(q, from) {
      const cur = find(E, q);
      return {
        n: cur.length,
        cut: cur.findIndex(x => x.sc >= 5),
        rows: cur.slice(from, from + PAGE).map(x => ({ ...lite(x.h, q.qual), self: x.self, ko: count(x.h.id), vis: x.vis.map(c => lite(c, q.qual)) }))
      };
    },
    async get(ids, qual) {
      return ids.map(i => E.byId.get(i)).filter(Boolean).map(c => ({ ...record(c), hn: E.byId.get(c.hd)?.name || '', kids: (E.kids[c.id] || []).map(k => lite(k, qual)) }));
    }
  };
}
