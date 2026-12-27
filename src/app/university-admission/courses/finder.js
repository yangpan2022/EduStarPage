/* Course finder page: draws the filters, list, saved cards and details.
   React draws the page around it; this file fills the lists by id inside `root`.
   `source` finds the courses: the server for the public site, or engine.js for staff copies.
   Without a member, `gate(resume)` asks the visitor to register and then carries on. */
import { translate, universityNames } from "./zh";
import { PAGE, SUB, fit as fitRule, has as hasRule, nz } from "./engine.js";
import { CLEAR, tease } from "./tease.js";
import { fold, glide, grouped, rearrange } from "./saved.js";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[c]);
/** @param {HTMLElement} root @param {{source: any, lang: any, gate?: (resume: () => void) => void}} options */
export function mount(root, {
  source,
  lang,
  gate = () => {}
}) {
  const D = source.meta;
  const abort = new AbortController(),
    {
      signal
    } = abort,
    $ = i => root.querySelector('#' + i);
  const t = (text, vars) => translate(lang, text, vars);
  const im = u => D.logos[u] ? `<img src="/images/universities/${D.logos[u]}" alt="" loading="lazy">` : '',
    logo = c => `<span class="logo${D.logos[c.us] ? '' : ' tx'}">${im(c.us) || esc(c.us)}</span>`;
  const DEP = 'Depends on the option',
    opn = new Map(),
    full = new Map(); // full records, by qualification and id
  const rec = id => full.get(S.qual + id) || cur.find(c => c.id === id);
  /* fetches the full records that are not held yet */
  async function fetchFull(ids) {
    const q = S.qual,
      need = ids.filter(i => !full.has(q + i));
    for (let i = 0; i < need.length; i += 40) (await source.get(need.slice(i, i + 40), q)).forEach(c => full.set(q + c.id, c));
  }
  const QN = {
      ib: 'IB Diploma',
      al: 'International A-Level',
      sg: 'Singapore A-Level',
      dse: 'HKDSE',
      sat: 'SAT'
    },
    qn = q => t(QN[q]);
  const S0 = {
    qual: 'ib',
    picks: {
      ib: {},
      al: {}
    },
    saved: [],
    f: {},
    only: false,
    sort: 'qs',
    view: 'card', // saved programmes: card or list
    spread: [], // universities whose saved programmes are showing
    ticked: [], // saved programmes picked for the image and the comparison
    own: false, // the visitor has dragged them into their own order
    more: false
  };
  let S = structuredClone(S0),
    cur = [],
    total = 0,
    cutAt = -1,
    most = Infinity,
    turn = 0,
    trouble = '';
  try {
    const o = JSON.parse(localStorage.getItem('course-finder') || 'null');
    if (o) S = {
      ...S,
      ...o,
      picks: {
        ib: {},
        al: {},
        ...o.picks
      }
    };
  } catch {}
  if (!QN[S.qual]) S.qual = 'ib';
  if (!Array.isArray(S.spread)) S.spread = [];
  if (!Array.isArray(S.ticked)) S.ticked = [];
  if (!source.member) S.only = false;
  const UL = {
      Singapore: [],
      'Hong Kong': [],
      'United Kingdom': [],
      Australia: []
    },
    LOC = {};
  D.unis.forEach(u => {
    LOC[u.us] = u.loc;
    UL[u.loc].push(u.us);
  });
  {
    const f = S.f;
    if (f.loc && !(f.unis || []).length) f.unis = [...UL[f.loc]];
    S.f = {
      q: f.q,
      field: f.field,
      miss: f.miss,
      unis: (f.unis || []).filter(u => LOC[u])
    };
  }
  const allOf = l => UL[l].every(u => (S.f.unis || []).includes(u)),
    setLoc = (l, on) => {
      S.f.unis = [...(S.f.unis || []).filter(u => LOC[u] !== l), ...(on ? UL[l] : [])];
    };
  const keep = () => {
    try {
      localStorage.setItem('course-finder', JSON.stringify(S));
    } catch {}
  };
  const match = () => S.qual === 'ib' || S.qual === 'al',
    picks = () => match() ? S.picks[S.qual] : {},
    any = () => Object.keys(picks()).length > 0;
  const has = o => hasRule(o, picks(), S.qual),
    fit = r => fitRule(r, picks(), S.qual),
    LANG = ['English', 'Chinese'];
  /* subject names and bands are matched in English and translated only when shown */
  const lv = l => S.qual !== 'ib' ? '' : l === 'H' ? 'HL' : l === 'S' ? t('SL or HL') : '';
  function groups(r, f) {
    return r.g.map(([need, flag, os], i) => {
      const by = new Map();
      os.forEach(o => by.set(o[0], [...(by.get(o[0]) || []), o]));
      const miss = f && f.g[i] === 'n';
      const ch = [...by].map(([n, a]) => {
        const lvls = a.map(o => [a.length > 1 && o[1] === 'S' && S.qual === 'ib' && a.some(x => x[1] === 'H') ? 'SL' : lv(o[1]), t(o[2])].filter(Boolean).join(' ')).join(t(', or '));
        const y = f && a.some(has) && !(miss && /^Any /.test(n));
        return `<span class="c${miss && !y ? ' no' : ''}">${y ? '✓ ' : ''}${esc(t(n))}${lvls ? ` <small>${esc(lvls)}</small>` : ''}</span>`;
      });
      const lead = by.size > 1 ? `<span class="w">${need > 1 ? t(need === 3 ? 'any three of' : 'any two of') : t('one of')}</span>` : '';
      return lead + ch.join(' ') + (flag === 'j' ? '<span class="w">' + t('at IGCSE or O-Level stage') + '</span>' : '');
    }).join('<span class="w"><b>' + t('and') + '</b></span>');
  }
  const HEAD = {
    R: 'Required',
    P: 'Preferred',
    N: 'No specific subject needed',
    X: 'No subject rule published',
    H: 'Rule given for HKDSE only',
    U: 'Not collected: ask the university',
    V: 'Subjects depend on the option',
    W: 'Subjects named in the official wording'
  };
  const RX = /Mathematics: [A-Z][a-z]+ and [A-Z][a-z]+|(?:Additional |Further |Pure |Applied )?Mathematics(?: AA| AI)?|Maths(?: Extended Module 1 or 2| M1\/M2)?|\bMA[AI]\b|Physics|Physical Sciences?|Chemistry|Biology|Computer Science|Computing|Information (?:and communication )?technology|\bICT\b|Economics|Business(?: Management|, accounting and financial studies(?: \([^)]*\))?)?|\bBAFS\b|Accounting|Geography|Design (?:&amp;|and) (?:applied )?technology|Design Technology|Visual arts|Music|(?:Ancient |Modern )?History|Further Maths|Maths|Human Biology|Psychology|Sociology|Geology|Statistics|Electronics|Philosophy|Religious Studies|Politics|Humanities|French|German|Spanish|Italian|Russian|Latin|(?:Ancient |Classical )?Greek|Classical Civili[sz]ation|(?:core |another )?science subjects?|Literature in English|Chinese (?:Language|Literature|history)|General Paper|English (?:Language|Literature|A|B)\b/gi;
  const hl = (text, k) => {
    const x = esc(t(text));
    if (k === 'dse') {
      const i = x.search(/Electives:|Programme subjects/);
      if (/Core:/.test(x) && i < 0) return x;
      if (i >= 0) return x.slice(0, i) + x.slice(i).replace(RX, '<mark>$&</mark>');
    }
    return x.replace(RX, '<mark>$&</mark>');
  };
  // A note can hold several sentences. Translate the ones with a Chinese label and keep the rest as published.
  const noteText = n => {
    if (t(n) !== n) return t(n) + t('.');
    const label = 'Assumed knowledge: ';
    let known = false;
    const out = n.split(/(?<=\.)\s+(?=[A-Z])/).map(s => {
      const k = s.replace(/\.$/, '');
      if (t(k) !== k) return known = true, t(k) + t('.');
      if (k.startsWith(label) && t(label) !== label) return known = true, t(label) + k.slice(label.length) + '. ';
      return k + '. ';
    }).join('').trim();
    return known ? out : n + t('.');
  };
  const fitLine = (cls, text) => `<p class="${cls}">${t(text)}</p>`;
  function reqHTML(c, full) {
    if (!match()) return `<div class="req"><b>${qn(S.qual)}</b></div><p class="${full ? '' : 'clamp'}">${hl(c[S.qual], S.qual)}</p>`;
    const r = c[S.qual],
      f = any() && r.g.length ? fit(r) : null;
    let v = '';
    if (f && r.s === 'R') v = f.s === 'y' ? fitLine('fit y', 'Your subjects cover this') : f.s === 'n' ? fitLine('fit n', 'A required subject is missing') : fitLine('fit', r.g.some((g, i) => f.g[i] === 'c' && g[1] === 'j') ? 'Subjects covered so far. Check the IGCSE or O-Level rule' : r.g.some((g, i) => f.g[i] === 'c' && !g[2].every(o => LANG.includes(o[0]))) ? 'Subjects covered so far. Check the subject rule' : 'Subjects covered so far. Check the language rule');
    if (f && r.s === 'P') v = f.s === 'c' ? fitLine('fit', 'Preferred subjects covered so far. Check the language preference') : f.s === 'n' ? fitLine('fit', 'Preferred subjects not all covered. You can still apply') : fitLine('fit y', 'Your subjects fit the preference');
    const f2 = r.s === 'P' && f ? {
      g: f.g.map(x => x === 'n' ? 'c' : x)
    } : f;
    return `<div class="req ${r.s === 'P' ? 'p' : ''}"><b>${t(HEAD[r.s])}${r.g.length ? t(':') : ''}</b>${groups(r, f2)}</div>${r.s === 'W' && !r.n ? `<p class="${full ? '' : 'clamp'}">${hl(c[S.qual === 'ib' ? 'ibt' : 'alt'])}</p>` : ''}${r.n ? `<p class="note">${esc(noteText(r.n))}</p>` : ''}${v}`;
  }
  const F = ['q', 'field'];
  /* what the server or the engine is asked for */
  const query = () => ({ q: S.f.q || '', field: S.f.field || '', unis: S.f.unis || [], qual: S.qual, picks: picks(), miss: !!S.f.miss, only: S.only ? S.saved : undefined, sort: S.sort });
  /* a value too long for one line goes under its label, cut after a few lines; the details show all of it */
  const fact = (a, b) => `<div${String(b).length > 20 ? ' class="long"' : ''}><span>${t(a)}</span><b>${esc(t(b))}</b></div>`;
  const IV = {
    'Yes, all applicants': 'Everyone',
    'Yes, if shortlisted': 'If shortlisted',
    'Possible, some applicants': 'Possible',
    'None stated in the pages checked': 'None stated',
    Yes: 'Yes',
    Normally: 'Normally',
    Optional: 'Optional',
    No: 'No',
    [DEP]: 'By option'
  };
  const KN = {
      m: ['second major', 'Second majors'],
      s: ['specialisation', 'Specialisations'],
      v: ['other version', 'Study abroad, placement and foundation versions']
    },
    same = (a, b) => JSON.stringify([a.s, a.g]) === JSON.stringify([b.s, b.g]);
  /* what the official link opens: only c is a page about this exact course */
  const LK = { c: 'Official course page', w: 'Official programme website', m: 'Official page for the main degree', d: 'Official department page', l: 'Official programme list', g: 'Official government listing' },
    link = c => c.url ? `<a class="olink" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t(LK[c.lk]) + ': ' + c.name + ' (' + t('opens in a new tab') + ')')}">${t(LK[c.lk])} <span aria-hidden="true">↗</span></a>` : '';
  function optList(h, l, full) {
    return '<div class="ol">' + Object.keys(KN).map(k => {
      const x = l.filter(c => c.kind === k);
      return x.length ? `${x.length < l.length || full ? `<h4>${t(KN[k][1])}</h4>` : ''}<ul aria-label="${t(KN[k][1])}">${x.map(c => {
        const q = S.qual,
          d = match() && (h.syn ? h[q].s === 'V' : !same(c[q], h[q]));
        return `<li><button type="button" data-open="${c.id}" aria-label="${esc(t('Details of {x}', {
          x: c.name
        }))}">${esc(c.opt)}</button>${S.saved.includes(c.id) ? ' <small>' + t('Saved') + '</small>' : ''}${full || h.syn ? ' ' + link(c) : ''}${d ? reqHTML(c) : ''}</li>`;
      }).join('')}</ul>` : '';
    }).join('') + '</div>';
  }
  function optBox(h) {
    const m = Object.values(h.ko || {}).reduce((a, b) => a + b, 0);
    if (!m || !h.vis.length) return '';
    const n = h.vis.length,
      part = n < m,
      open = opn.has(h.id) ? opn.get(h.id) : !h.self && !h.syn || part && !!S.f.q;
    const w = part ? t(n > 1 ? '{n} matching options of {m}' : '{n} matching option of {m}', {
      n,
      m
    }) : Object.keys(KN).map(k => {
      const z = h.ko[k] || 0;
      return z ? t('{n} ' + KN[k][0] + (z > 1 ? 's' : ''), {
        n: z
      }) : '';
    }).filter(Boolean).join(t(' and '));
    return `<details class="opt"${open ? ' open' : ''}><summary data-g="${esc(h.id)}">${h.syn ? t('Choose from {x}', {
      x: w
    }) : w}</summary>${optList(h, h.vis)}</details>`;
  }
  function card(c) {
    const s = S.saved.includes(c.id);
    return `<li><div class="tile">${logo(c)}</div><div class="hd"><h3><button type="button" data-open="${c.id}">${esc(c.name)}</button></h3>
<p class="uni">${esc(c.uni)}</p><p class="meta">${esc(t(c.loc))}${/^[A-Z]*\d/.test(c.code) ? ' · ' + esc(c.code) : ''}${c.cn ? ' · <span lang="zh-Hant">' + esc(c.cn) + '</span>' : ''}</p>${link(c)}</div><div class="rq">${reqHTML(c)}</div>
<div class="side"><div class="facts">${S.qual === 'ib' ? fact('IB minimum', c.pts != null ? t('{n} points', {
      n: c.pts
    }) : c.ptx) : ''}${fact('IELTS', c.iel != null ? c.iel.toFixed(1) : c.loc === 'United Kingdom' ? 'Not collected' : 'Not published')}${fact('Test/interview', IV[c.iv] || 'Not collected')}${fact('QS world rank', c.qs)}${/\d/.test(c.sr) ? fact('QS subject rank', c.sr) : ''}</div>
<div class="acts"><button class="btn" type="button" data-open="${c.id}" aria-label="${esc(t('Details of {x}', {
      x: c.name
    }))}">${t('Details')}</button><button class="btn" type="button" data-save="${c.id}" aria-pressed="${s}">${t(s ? 'Saved' : 'Save')}</button></div></div>${optBox(c)}</li>`;
  }
  function chips() {
    const f = S.f,
      l = [];
    const L = {
      field: t
    };
    F.forEach(k => {
      if (L[k] && f[k]) l.push([k, L[k](f[k])]);
    });
    for (const g in UL) if (allOf(g)) l.push(['g:' + g, t('All ' + g + ' universities')]);else (f.unis || []).filter(u => LOC[u] === g).forEach(u => l.push(['u:' + u, u]));
    $('chips').innerHTML = l.map(([k, x]) => `<button type="button" data-x="${esc(k)}" aria-label="${esc(t('Remove filter {x}', {
      x
    }))}">${esc(x)} ×</button>`).join('');
  }
  /* saved programmes at the top of the page */
  function pinCard(c) {
    const score = S.qual === 'ib' ? fact('IB minimum', c.pts != null ? t('{n} points', { n: c.pts }) : c.ptx) : S.qual === 'al' ? fact('A-Level grades', c.alg) : '';
    return `<li class="pin" data-pin="${c.id}">${tools(c.name, c.id)}${logo(c)}<div class="pin-hd"><h3><button type="button" data-open="${c.id}">${esc(c.name)}</button></h3>
<p class="uni">${esc(c.uni)}</p>${link(c)}</div><div class="pin-req">${reqHTML(c)}</div>
<div class="facts">${score}${fact('IELTS', c.iel != null ? c.iel.toFixed(1) : c.loc === 'United Kingdom' ? 'Not collected' : 'Not published')}${fact('Test/interview', IV[c.iv] || 'Not collected')}${fact('QS world rank', c.qs)}</div>
<div class="acts"><button class="btn" type="button" data-open="${c.id}" aria-label="${esc(t('Details of {x}', { x: c.name }))}">${t('Details')}</button><button class="btn" type="button" data-drop="${c.id}" aria-label="${esc(t('Remove {x}', { x: c.name }))}">${t('Remove')}</button></div></li>`;
  }
  const grip = x => `<button class="grip" type="button" data-grip aria-label="${esc(t('Move {x}. Use the arrow keys.', { x }))}" title="${esc(t('Drag to move'))}"><svg viewBox="0 0 10 16" width="10" height="16" fill="currentColor" aria-hidden="true"><path d="M1 1h3v3H1zM6 1h3v3H6zM1 6.5h3v3H1zM6 6.5h3v3H6zM1 12h3v3H1zM6 12h3v3H6z"/></svg></button>`;
  /* a tick box and a handle; a university's own box has no id and stands for all its courses */
  const tools = (x, id = '') => `<span class="tools"><label class="tick"><input type="checkbox" data-tick="${id}" aria-label="${esc(t('Tick {x} to compare it or save it as an image', { x }))}"></label>${grip(x)}</span>`;
  /* shows what is ticked. With nothing ticked, the image has every saved course and the comparison the first five. */
  function ticks() {
    const list = $('pin-list'),
      n = S.ticked.length;
    list.querySelectorAll('.pg').forEach(pg => {
      const [own, ...rest] = pg.querySelectorAll('[data-tick]');
      rest.forEach(x => x.checked = S.ticked.includes(x.dataset.tick));
      const on = rest.filter(x => x.checked).length;
      own.checked = on === rest.length;
      own.indeterminate = on > 0 && on < rest.length;
      pg.querySelector('small em').textContent = on ? ' · ' + t('{n} ticked', { n: on }) : '';
    });
    list.dataset.ticked = n;
    $('pin-untick').hidden = !n;
    $('pin-cmp').disabled = n === 1;
    $('pin-cmp').textContent = n === 1 ? t('Tick 1 more to compare') : n ? t('Compare {n} ticked', { n }) : t('Compare saved');
  }
  /* the line above the saved programmes: how they are sorted, and the view */
  function pinBar() {
    const all = [...$('pin-list').children].every(x => x.classList.contains('open'));
    $('pin-note').textContent = t(S.own ? 'Grouped by university, in your own order.' : 'Grouped by university, highest QS world rank first. Drag to rearrange.');
    $('pin-qs').hidden = !S.own;
    $('pin-all').textContent = t(all ? 'Close all' : 'Open all');
    $('pin-all').dataset.all = all ? '' : '1';
    root.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === (S.view === 'list' ? 'list' : 'card')));
  }
  function pinGroup(g) {
    const { us, uni, qs } = g[0],
      ranked = /\d/.test(qs),
      rank = ranked ? `${t('QS world rank')} ${esc(qs)}` : t('Not ranked by QS'),
      on = S.spread.includes(us);
    return `<li class="pg${on ? ' open' : ''}" data-us="${esc(us)}"><div class="pg-h">${tools(uni)}<p class="pg-r">${ranked ? `<b>${esc(qs)}</b>${t('QS world rank')}` : rank}</p>${logo(g[0])}<div class="pg-t"><button type="button" data-fold aria-expanded="${on}">${esc(uni)}</button><small><span>${rank} · </span>${t(g.length === 1 ? '1 course' : '{n} courses', { n: g.length })}<em></em></small></div><i class="pg-go" aria-hidden="true"><span>${t('Show courses')}</span><span>${t('Hide courses')}</span></i></div><div class="fold"><ul${on ? '' : ' inert'}>${g.map(pinCard).join('')}</ul></div></li>`;
  }
  function pins() {
    const n = source.member ? S.saved.length : 0,
      list = $('pin-list');
    const found = n ? S.saved.map(rec).filter(Boolean) : [],
      groups = grouped(found, S.own);
    if (n && found.length === n) S.saved = groups.flat().map(c => c.id);
    $('pin-count').textContent = n ? `(${n})` : '';
    $('pin-cmp').hidden = n < 2;
    $('pin-empty').hidden = n > 0;
    $('pin-bar').hidden = list.hidden = !n;
    glide(list, () => {
      list.innerHTML = groups.map(pinGroup).join('');
    });
    if (source.member) S.ticked = S.ticked.filter(i => S.saved.includes(i));
    pinBar();
    ticks();
  }
  /* opens or folds universities: a fan of cards in card view, a folding list in list view */
  function spread(pgs, on) {
    const list = $('pin-list'),
      ids = pgs.map(x => x.dataset.us),
      change = () => pgs.forEach(x => fold(x, on));
    S.spread = [...S.spread.filter(u => !ids.includes(u)), ...(on ? ids : [])];
    if (S.view === 'list') change();else glide(list, change, { ms: 520, gap: 28 });
    pinBar();
    keep();
    const pg = pgs[0];
    if (on && pgs.length === 1 && S.view !== 'list' && pg.offsetLeft + pg.offsetWidth > list.scrollLeft + list.clientWidth) list.scrollTo({ left: pg.offsetLeft - 3, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  const TROUBLE = {
    slow: 'That was a lot of searches in a short time. Please wait a little, then try again.',
    limit: 'You have reached today’s limit for viewing courses. Please come back tomorrow, or book a session with our counsellor.',
    limitGuest: 'You have reached today’s preview limit. Register to keep searching.',
    other: 'The search didn’t load. Check your connection and try again.'
  };
  /* more: add the next page instead of starting again */
  async function draw(more) {
    const mine = ++turn,
      q = query();
    keep();
    chips();
    try {
      if (source.member && S.saved.length) {
        const ids = [...S.saved];
        await fetchFull(ids);
        if (mine !== turn) return;
        S.saved = S.saved.filter(i => !ids.includes(i) || full.has(S.qual + i));
      }
      const x = await source.search(q, more ? cur.length : 0);
      if (mine !== turn) return;
      cur = more ? [...cur, ...x.rows] : x.rows;
      total = x.n;
      cutAt = x.cut;
      most = x.max ?? Infinity;
      trouble = '';
    } catch (e) {
      if (mine !== turn || signal.aborted) return;
      if (e.message === 'register') {
        /* the sign-in ran out */
        source.member = null;
        S.only = false;
        return draw();
      }
      trouble = TROUBLE[e.message === 'limit' && !source.member ? 'limitGuest' : e.message] || TROUBLE.other;
      if (!more) cur = [], total = 0;
    }
    paint();
  }
  function paint() {
    /* the row above grows or shrinks as courses are saved: keep the list where the reader left it */
    const list = root.querySelector('.cols'),
      before = list.getBoundingClientRect().top;
    pins();
    const moved = list.getBoundingClientRect().top - before;
    if (moved && before < innerHeight / 2) scrollBy({ top: moved, behavior: 'instant' });
    $('count').textContent = trouble && !cur.length ? '' : t(total === 1 ? '{n} course' : '{n} courses', {
      n: total.toLocaleString('en')
    });
    $('saved').textContent = t('Saved') + (source.member ? ` (${S.saved.length})` : '');
    $('saved').setAttribute('aria-pressed', S.only);
    $('cmp').hidden = !source.member || S.saved.length < 2;
    const div = cutAt > 0 && S.f.q ? cutAt : -1,
      rest = total - cur.length;
    const join = `<button class="btn nv" type="button" data-join>${t('Register free')}</button>`;
    const cards = cur.map((c, i) => (i === div && (source.member || i < CLEAR) ? `<li class="more"><h3>${t('Related courses')}</h3><p class="note">${t('Your search words are not in these titles. They match the university, faculty or field.')}</p></li>` : '') + card(c));
    $('list').innerHTML = trouble ? cards.join('') + `<li class="empty" role="alert"><div><h3>${t(trouble)}</h3>${source.member ? '' : join}</div></li>`
      : !cur.length ? `<li class="empty"><div><h3>${t('No courses match')}</h3><p class="note">${t(S.only && !S.saved.length ? 'You have not saved any courses yet.' : 'Try a different search, or remove a filter.')}</p></div></li>`
      : !source.member ? tease(cards, `<h3>${total > CLEAR ? t('Register to see all {n} courses', { n: total.toLocaleString('en') }) : t('Register to see the full entry requirements')}</h3><p>${t('Registering is free. You can then see every result, open full entry requirements, and save and compare courses.')}</p>${join}`)
      : cards.join('') + (rest > 0 && cur.length >= most ? `<li class="empty"><div><p class="note">${t('These are the first {n} results. Add a filter or a more exact search to see others.', { n: most })}</p></div></li>` : '');
    $('more').hidden = !source.member || !rest || cur.length >= most || !!trouble;
    $('more').textContent = t('Show {n} more', {
      n: Math.min(PAGE, rest)
    });
    $('key').innerHTML = match() ? `<span><span class="c">${t('Gold')}</span> ${t('required subject')}</span><span class="p"><span class="c">${t('Outlined')}</span> ${t('preferred, not required')}</span>${any() ? `<span><span class="c no">${t('Red')}</span> ${t('missing from your list')}</span><label style="display:flex;gap:7px;align-items:center;font-weight:500;font-size:14px;color:var(--ink)"><input type="checkbox" id="miss" ${S.f.miss ? 'checked' : ''}>${t('Also show courses with a missing subject')}</label>` : ''}` : `<span><mark>${t('Gold')}</mark> ${t('subject named in the official wording')}</span>`;
    keep();
  }
  function head() {
    const q = S.qual,
      p = S.picks[q] || {};
    $('quals').innerHTML = Object.entries(QN).map(([k, n]) => `<button type="button" data-qual="${k}" aria-pressed="${k === q}">${t(n)}</button>`).join('');
    $('ph').textContent = match() ? t('Choose your subjects') : t('Showing {x} requirements', {
      x: qn(q)
    });
    $('pp').textContent = q === 'ib' ? t('Choose SL or HL. Courses with a missing required subject are then hidden.') : q === 'al' ? t('Tap each subject. Courses with a missing required subject are then hidden.') : t('Subjects named in the official {x} wording are highlighted in the list. Subject matching works for the IB Diploma and International A-Level.', {
      x: qn(q)
    });
    if (match()) {
      const all = SUB[q],
        vis = S.more ? all : all.filter((n, i) => i < 8 || p[n]);
      $('subs').innerHTML = vis.map(n => q === 'ib' ? `<div class="sub" role="group" aria-label="${t(n)}"><span>${t(n)}</span>${['S', 'H'].map(l => `<button type="button" data-sub="${n}" data-l="${l}" aria-pressed="${p[n] === l}">${l}L</button>`).join('')}</div>` : `<div class="sub one"><button type="button" data-sub="${n}" data-l="A" aria-pressed="${!!p[n]}">${t(n)}</button></div>`).join('') + `<button type="button" class="txt" id="mores">${t(S.more ? 'Fewer subjects' : 'More subjects')}</button>` + (any() ? '<button type="button" class="txt" id="nosub">' + t('Clear subjects') + '</button>' : '');
    } else $('subs').innerHTML = '';
  }
  /* everything a university can be found by: full and short name, initials, Chinese name and place */
  const names = new Map(D.unis.map(c => {
    const initials = c.uni.replace(/\(.*?\)|:.*|['’]/g, '').match(/\b(?!(?:of|and|the)\b)[A-Za-z]/gi)?.join('') ?? '';
    return [c.us, nz([c.uni, c.us, initials, universityNames[c.us], c.loc, translate('zh', c.loc), c.loc === 'United Kingdom' ? 'UK' : ''].join(' ').replace(/['’]/g, ''))];
  }));
  let grpOpen = null; // countries whose university list is open
  function menus() {
    $('field').innerHTML = `<option value="">${t('All fields')}</option>` + D.fields.map(([v, n]) => `<option value="${esc(v)}">${esc(t(v))} (${n})</option>`).join('');
    const m = new Map(D.unis.map(u => [u.us, [u.loc, u.qs, u.n]]));
    if (!grpOpen) grpOpen = new Set(Object.keys(UL).filter(g => !allOf(g) && UL[g].some(u => (S.f.unis || []).includes(u))));
    $('unis').innerHTML = Object.keys(UL).map((g, j) => `<div class="grp" data-names="${esc(nz(`${g} ${translate('zh', g)} ${g === 'United Kingdom' ? 'UK' : ''}`))}"><div class="gh"><input type="checkbox" id="g${j}" data-g="${g}" aria-label="${t('All ' + g + ' universities')}"><button type="button" data-grp="${g}" aria-expanded="false" aria-controls="ul${j}"><span>${t('All ' + g)}</span><i>${UL[g].reduce((a, u) => a + m.get(u)[2], 0)}</i><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></div><div class="ul" id="ul${j}" role="group" aria-label="${t(g)}"><div>` + [...m].filter(x => x[1][0] === g).sort((a, b) => a[1][1] - b[1][1] || a[0].localeCompare(b[0])).map(([u, e], i) => `<label for="u${j}-${i}" data-names="${esc(names.get(u))}"><input type="checkbox" id="u${j}-${i}" value="${esc(u)}"><span class="im">${im(u)}</span>${esc(u)}<i>${e[2]}</i></label>`).join('') + '</div></div></div>').join('');
    findUni();
  }
  /* typing in the filter's own search narrows the list of universities and opens the countries that match;
     it never changes what is ticked, and clearing it puts the lists back as they were */
  function findUni() {
    const words = nz($('uni-q').value.replace(/['’]/g, '')).split(' ').filter(Boolean),
      hit = x => words.every(w => x.dataset.names.includes(/^[\x00-\x7f]/.test(w) ? ' ' + w : w));
    let n = 0;
    $('unis').querySelectorAll('.grp').forEach(x => {
      const b = x.querySelector('[data-grp]'),
        whole = hit(x);
      let k = 0;
      x.querySelectorAll('label').forEach(l => {
        l.hidden = !(whole || hit(l));
        k += !l.hidden;
      });
      x.hidden = !k;
      n += k;
      b.setAttribute('aria-expanded', String(words.length ? k > 0 : grpOpen.has(b.dataset.grp)));
    });
    $('uni-none').textContent = n ? '' : t('No universities match');
  }
  const sync = () => {
    F.forEach(k => $(k).value = S.f[k] || '');
    $('sort').value = S.sort;
    $('unis').querySelectorAll('input').forEach(i => {
      const g = i.dataset.g;
      if (g) {
        i.checked = allOf(g);
        i.indeterminate = !i.checked && UL[g].some(u => (S.f.unis || []).includes(u));
      } else i.checked = (S.f.unis || []).includes(i.value);
    });
  };
  const all = () => {
    head();
    sync();
    return draw();
  };
  const row = (a, b) => b ? `<dt>${t(a)}</dt><dd>${b}</dd>` : '';
  let shownId = '';
  async function open(id) {
    if (!source.member) return gate(() => open(id));
    if (!(await ready([id]))) return;
    const c = full.get(S.qual + id),
      kids = c.kids,
      s = S.saved.includes(id);
    shownId = id;
    $('dlg').className = $('dlg').open ? 'swap' : '';
    $('dlg').innerHTML = `<div class="dh">${logo(c)}<div><h2 id="dt">${esc(c.name)}</h2><p>${esc(c.uni)}, ${esc(t(c.loc))}</p>${link(c)}${c.hd ? `<p class="part"><button type="button" data-open="${esc(c.hd)}">${esc(t('See the main degree: {x}', {
      x: c.hn
    }))}</button></p>` : ''}</div><button class="btn" type="button" data-save="${id}" aria-pressed="${s}">${t(s ? 'Saved' : 'Save')}</button><button class="btn" type="button" data-close>${t('Close')}</button></div><div class="db">
<section><h3>${t('Subject prerequisites for {x}', {
      x: qn(S.qual)
    })}</h3>${reqHTML(c, 1)}</section>${kids.length ? `<section><h3>${t(kids[0].kind === 'v' ? 'Other versions of this degree' : 'Second majors and specialisations')}</h3><p class="note" style="margin:0 0 10px">${t('Requirements can differ by option. Open one to see its own.')}</p>${optList(c, kids, 1)}</section>` : ''}
<section><h3>${t('Requirements by qualification')}</h3><dl>${row('IB score', esc(t(c.ibs)))}${row('IB subjects', hl(c.ibt))}${row('International A-Level grades', esc(t(c.alg)))}${row('International A-Level subjects', hl(c.alt))}${row('Singapore A-Level', hl(c.sg))}${row('HKDSE', hl(c.dse, 'dse'))}${row('SAT', esc(t(c.sat)))}</dl></section>
<section><h3>${t('English requirement')}</h3><p class="note" style="margin:0 0 10px">${t('Applicants need one accepted route, not all of them.')}</p><dl>${row('IELTS Academic', esc(t(c.e1)))}${row('TOEFL iBT', esc(t(c.e2)))}${row('IB English', esc(t(c.e3)))}${row('A-Level English', esc(t(c.e4)))}</dl></section>
<section><h3>${t('Extra test or interview')}</h3><dl>${row('Needed?', esc(t(c.iv)))}${row('Details', esc(t(c.ivd)))}</dl></section>
<section><h3>${t('Rankings')}</h3><dl>${row('QS World 2027', esc(t(c.qs)))}${row('THE World 2027', esc(t(c.the)))}${row('QS subject 2026', /clear match/.test(c.qsn) ? t('No matching QS subject') : esc(c.qsn) + (c.sr ? ': ' + esc(c.sr) : ''))}${row('Other QS subjects', esc(t(c.qso)))}</dl></section>
<section><h3>${t('About the course')}</h3><dl>${row('Focus areas', esc(t(c.sub)))}${row('Chinese name', esc(t(c.cn)))}${row('Programme code', esc(t(c.code)))}${row('Faculty', esc(t(c.fac)))}${row('Degree type', esc(t(c.aw)))}${row('Duration', esc(t(c.dur)))}${row('Place type', esc(t(c.pl)))}${row('Field', esc(c.fields.map(f => t(f)).join(', ')))}${row('Notes', esc(t(c.note)))}</dl></section></div>`;
    if (!$('dlg').open) $('dlg').showModal();
    $('dlg').querySelector('.db').scrollTop = 0;
  }
  /* loads records before a dialog opens; says so on the page if that fails */
  async function ready(ids) {
    try {
      await fetchFull(ids);
      if (signal.aborted) return false;
      if (ids.every(i => full.has(S.qual + i))) return true;
      trouble = TROUBLE.other;
    } catch (e) {
      if (e.message === 'register') source.member = null;
      trouble = TROUBLE[e.message] || TROUBLE.other;
    }
    if ($('dlg').open) $('dlg').close();
    paint();
    $('list').querySelector('[role=alert]')?.scrollIntoView({ block: 'center' });
    trouble = '';
    return false;
  }
  const MOST = 5; // courses side by side in the comparison
  async function compare() {
    if (S.ticked.length > MOST) {
      shownId = '';
      $('dlg').className = 'brief';
      $('dlg').innerHTML = `<div class="dh"><div><h2 id="dt">${t('You can compare up to {n} courses', { n: MOST })}</h2></div></div><div class="db"><p>${t('You have ticked {n}. Untick some until {m} or fewer are left, then press Compare again.', { n: S.ticked.length, m: MOST })}</p><button class="btn" type="button" data-close>${t('OK')}</button></div>`;
      if (!$('dlg').open) $('dlg').showModal();
      return;
    }
    const some = S.ticked.length > 1,
      ids = some ? S.saved.filter(i => S.ticked.includes(i)) : S.saved.slice(0, MOST);
    if (!(await ready(ids))) return;
    const l = ids.map(i => full.get(S.qual + i)),
      r = (h, f) => `<tr><th scope="row">${t(h)}</th>${l.map(c => `<td>${f(c)}</td>`).join('')}</tr>`;
    shownId = '';
    $('dlg').className = 'wide';
    $('dlg').innerHTML = `<div class="dh"><div><h2 id="dt">${t('Compare saved courses')}</h2>${some ? `<p>${t('Showing the {n} courses you ticked.', { n: ids.length })}</p>` : S.saved.length > MOST ? `<p>${t('Showing your first {n} saved courses. Tick courses to choose your own.', { n: MOST })}</p>` : ''}</div><button class="btn" type="button" data-close>${t('Close')}</button></div><div class="db"><div class="scroll" tabindex="0"><table style="min-width:${150 + 190 * l.length}px"><thead><tr><td></td>${l.map(c => `<th scope="col">${logo(c)}${esc(c.name)}</th>`).join('')}</tr></thead><tbody>${r('University', c => esc(c.uni))}${r('Official page', link)}${r('Subject prerequisites', c => reqHTML(c, 1))}${r('IB score', c => esc(t(c.ibs)))}${r('A-Level grades', c => esc(t(c.alg)))}${r('IELTS', c => esc(t(c.e1)))}${r('TOEFL iBT', c => esc(t(c.e2)))}${r('Test or interview', c => esc(t(c.iv)))}${r('Duration', c => esc(t(c.dur)))}${r('QS World 2027', c => esc(c.qs))}${r('THE World 2027', c => esc(c.the))}${r('QS subject 2026', c => /clear match/.test(c.qsn) ? t('No matching subject') : esc(c.qsn) + (c.sr ? ': ' + esc(c.sr) : ''))}</tbody></table></div></div>`;
    if (!$('dlg').open) $('dlg').showModal();
  }
  root.addEventListener('click', async e => {
    if (e.target.closest('#gate')) return;
    if (!source.member && e.target.id === 'list') return gate(() => {}); // a blurred course
    const y = e.target.closest('summary[data-g]');
    if (y) opn.set(y.dataset.g, !y.parentElement.open);
    const b = e.target.closest('button');
    if (!b) {
      if (e.target === $('dlg')) $('dlg').close();
      return;
    }
    const d = b.dataset;
    if (d.qual) {
      S.qual = d.qual;
      all();
      $('quals').querySelector(`[data-qual=${d.qual}]`).focus();
    } else if (d.sub) {
      const p = S.picks[S.qual];
      if (p[d.sub] === d.l) delete p[d.sub];else p[d.sub] = d.l;
      head();
      draw();
      $('subs').querySelector(`[data-sub="${d.sub}"][data-l=${d.l}]`)?.focus();
    } else if ('join' in d) gate(() => {});else if (d.open) open(d.open);else if ('close' in d) $('dlg').close();else if (d.save) {
      if (!source.member) return gate(() => {
        if (!S.saved.includes(d.save)) S.saved.push(d.save);
        draw();
      });
      S.saved = S.saved.includes(d.save) ? S.saved.filter(i => i !== d.save) : [...S.saved, d.save];
      const s = S.saved.includes(d.save);
      await draw();
      root.querySelectorAll(`[data-save="${d.save}"]`).forEach(x => {
        x.textContent = t(s ? 'Saved' : 'Save');
        x.setAttribute('aria-pressed', s);
      });
      if (!$('dlg').open) $('list').querySelector(`[data-save="${d.save}"]`)?.focus();
    } else if (d.drop) {
      const pg = b.closest('[data-us]')?.dataset.us,
        at = pg ? [...b.closest('ul').querySelectorAll('[data-drop]')].indexOf(b) : 0;
      S.saved = S.saved.filter(i => i !== d.drop);
      await draw();
      const rest = [...$('pin-list').children].find(x => x.dataset.us === pg)?.querySelectorAll('[data-drop]') ?? [];
      (rest[Math.min(at, rest.length - 1)] ?? $('pin-title')).focus();
    } else if (d.x) {
      if (d.x.startsWith('g:')) setLoc(d.x.slice(2), false);else if (d.x.startsWith('u:')) S.f.unis = S.f.unis.filter(u => u !== d.x.slice(2));else S.f[d.x] = '';
      all();
    } else if (d.view) {
      if (S.view === d.view) return;
      S.view = d.view;
      const list = $('pin-list');
      list.getAnimations({ subtree: true }).forEach(a => a.cancel());
      list.classList.toggle('as-list', S.view === 'list');
      list.animate({ opacity: [0, 1] }, { duration: 240, easing: 'ease-out' });
      pinBar();
      keep();
    } else if ('fold' in d) {
      const pg = b.closest('[data-us]');
      spread([pg], !pg.classList.contains('open'));
    } else if (b.id === 'pin-all') {
      spread([...$('pin-list').children], Boolean(d.all));
    } else if (b.id === 'pin-untick') {
      S.ticked = [];
      ticks();
      keep();
      $('pin-title').focus();
    } else if (b.id === 'pin-qs') {
      S.own = false;
      pins();
      keep();
      $('pin-title').focus();
    } else if (b.id === 'mores') {
      S.more = !S.more;
      head();
      draw();
      $('mores').focus();
    } else if (b.id === 'nosub') {
      S.picks[S.qual] = {};
      all();
    } else if (b.id === 'clear') {
      S.f = {
        q: S.f.q
      };
      S.only = false;
      $('uni-q').value = '';
      findUni();
      all();
    } else if (b.id === 'saved') {
      if (!source.member) return gate(() => {});
      S.only = !S.only;
      draw();
    } else if (b.id === 'cmp' || b.id === 'pin-cmp') compare();else if (b.id === 'more') {
      const n = cur.length;
      await draw(true);
      $('list').querySelectorAll('.hd button')[n]?.focus();
    }
  }, {
    signal
  });
  $('pin-list').classList.toggle('as-list', S.view === 'list');
  $('pin-list').addEventListener('change', e => {
    const box = e.target.closest('[data-tick]');
    if (!box) return;
    const ids = box.dataset.tick ? [box.dataset.tick] : [...box.closest('.pg').querySelectorAll('[data-pin]')].map(x => x.dataset.pin);
    S.ticked = [...S.ticked.filter(i => !ids.includes(i)), ...(box.checked ? ids : [])];
    ticks();
    keep();
  }, {
    signal
  });
  rearrange($('pin-list'), {
    signal,
    moved(ids) {
      S.saved = ids;
      S.own = true;
      pinBar();
      keep();
    }
  });
  let typing;
  F.forEach(k => $(k).addEventListener('input', () => {
    opn.clear();
    S.f[k] = $(k).value;
    clearTimeout(typing);
    typing = setTimeout(draw, source.remote && k === 'q' ? 350 : 0);
  }, {
    signal
  }));
  $('sort').addEventListener('change', () => {
    S.sort = $('sort').value;
    draw();
  }, {
    signal
  });
  $('uni-q').addEventListener('input', findUni, {
    signal
  });
  $('unis').addEventListener('click', e => {
    const b = e.target.closest('[data-grp]');
    if (!b) return;
    const on = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(on));
    grpOpen[on ? 'add' : 'delete'](b.dataset.grp);
  }, {
    signal
  });
  $('unis').addEventListener('change', e => {
    const i = e.target,
      g = i.dataset.g;
    if (g) setLoc(g, i.checked);else S.f.unis = i.checked ? [...(S.f.unis || []), i.value] : S.f.unis.filter(u => u !== i.value);
    sync();
    draw();
  }, {
    signal
  });
  $('key').addEventListener('change', e => {
    if (e.target.id === 'miss') {
      S.f.miss = e.target.checked;
      draw();
    }
  }, {
    signal
  });
  const wide = matchMedia('(min-width:901px)');
  $('filters').open = wide.matches;
  menus();
  wide.addEventListener('change', () => {
    $('filters').open = wide.matches;
  }, {
    signal
  });
  all();
  return {
    setLang(next) {
      if (next === lang) return;
      lang = next;
      menus();
      all();
      if ($('dlg').open) {
        if (shownId) open(shownId);else {
          compare();
        }
      }
    },
    /* a visitor has just registered or signed out */
    setMember() {
      full.clear();
      if (!source.member) S.only = false, S.saved = [];
      return draw();
    },
    destroy() {
      clearTimeout(typing);
      abort.abort();
      if ($('dlg')?.open) $('dlg').close();
    }
  };
}
