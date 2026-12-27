/* Saved programmes: grouped by university, best QS rank first, until the visitor drags them into their own order. */
import { num } from "./engine.js";

/** Groups courses by university. `own` keeps the order given. @param {any[]} courses @param {boolean} own @returns {any[][]} */
export function grouped(courses, own) {
  const by = new Map();
  for (const c of courses) by.set(c.us, [...(by.get(c.us) || []), c]);
  const groups = [...by.values()];
  if (own) return groups;
  for (const g of groups) g.sort((a, b) => num(a.sr) - num(b.sr) || a.name.localeCompare(b.name));
  return groups.sort((a, b) => num(a[0].qs) - num(b[0].qs) || a[0].uni.localeCompare(b[0].uni));
}

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const key = (x) => (x.dataset.pin ? "c" + x.dataset.pin : "u" + x.dataset.us);
const items = (list) => [...list.querySelectorAll("[data-us], [data-pin]")];

/** Opens or folds a university. @param {HTMLElement} pg @param {boolean} on */
export function fold(pg, on) {
  pg.classList.toggle("open", on);
  pg.querySelector("ul").inert = !on;
  pg.querySelector("[data-fold]").setAttribute("aria-expanded", String(on));
}

/* Runs `change`, then slides every university and course from where it was to where it is now.
   Positions come from the layout, so a slide that is interrupted carries on from where it is on screen. */
/** @param {HTMLElement} list @param {() => void} change @param {{ms?: number, gap?: number, held?: Element | null}} [options] */
export function glide(list, change, { ms = 320, gap = 0, held = null } = {}) {
  if (calm()) return change();
  const pose = (x) => getComputedStyle(x).transform.replace("none", "");
  const was = new Map(items(list).map((x) => [key(x), [x.offsetLeft, x.offsetTop, pose(x)]])), left = list.scrollLeft;
  list.classList.add("snap");
  change();
  const now = items(list).map((x) => [x, x.offsetLeft, x.offsetTop, pose(x)]), slid = list.scrollLeft - left;
  for (const [x, nx, ny, to] of now) {
    const old = was.get(key(x));
    if (!old || x === held) continue;
    const dx = old[0] - nx + (x.dataset.us ? slid : 0), dy = old[1] - ny;
    if (!dx && !dy && old[2] === to) continue;
    x.getAnimations().forEach((a) => a.id === "glide" && a.cancel());
    const n = gap && x.dataset.pin ? Math.min(8, [...x.parentElement.children].indexOf(x)) : 0;
    x.animate([{ transform: `translate(${dx}px, ${dy}px) ${old[2]}` }, { transform: to || "none" }],
      { id: "glide", duration: ms, delay: n * gap, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" });
  }
  list.classList.remove("snap");
}

/* Drag with a mouse anywhere on a card or heading, with a finger on the handle, or use the arrow keys on the handle.
   A course moves among its university's courses. Past them, the whole university moves, so groups stay together. */
/** @param {HTMLElement} list @param {{signal: AbortSignal, moved: (ids: string[]) => void}} options */
export function rearrange(list, { signal, moved }) {
  const ids = () => [...list.querySelectorAll("[data-pin]")].map((x) => x.dataset.pin);
  const groupOf = (x) => x.closest("[data-us]");
  const across = () => !list.classList.contains("as-list");
  let drag = null, dragged = false;

  /* where an item starts and how long it is, along the direction things move in, ignoring any slide in progress */
  const place = (x) => {
    const wide = across(), box = list.getBoundingClientRect(), group = groupOf(x);
    const own = x === group ? 0 : wide ? x.offsetLeft : x.offsetTop;
    return wide ? [box.left - list.scrollLeft + group.offsetLeft + own, x.offsetWidth] : [box.top + group.offsetTop + own, x.offsetHeight];
  };
  const under = (all, at) => all.find((x) => { const [start, size] = place(x); return at < start + size; }) || all.at(-1);
  /* the element to move and the one to pass */
  const pair = (item, at) => {
    const from = groupOf(item), to = under([...list.children], at);
    if (to !== from) return [from, to];
    const card = item.dataset.pin && under([...item.parentElement.children], at);
    return card && card !== item ? [item, card] : [];
  };
  function follow() {
    if (!drag?.on) return;
    const { item, x, y } = drag, wide = across();
    if (!item.isConnected) return stop(false);
    const box = list.getBoundingClientRect();
    if (wide) list.scrollLeft += x > box.right - 50 ? 12 : x < box.left + 50 ? -12 : 0;
    const down = y > innerHeight - 60 ? 12 : y < 60 ? -12 : 0;
    if (down && !wide) scrollBy({ top: down, behavior: "instant" });
    const at = wide ? x : y, [a, b] = pair(item, at);
    if (a) {
      const [start, size] = place(b), mine = place(a)[1];
      const later = Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      // swap once past the middle, or as soon as `a` would land under the pointer
      if (later && at > start + Math.min(size / 2, Math.max(0, size - mine))) glide(list, () => b.after(a), { held: item });
      else if (!later && at < start + Math.max(size / 2, Math.min(size, mine))) glide(list, () => b.before(a), { held: item });
    }
    // keep the item under the pointer, whatever its place in the row is now
    const r = item.getBoundingClientRect();
    drag.shift += at - drag.grab - (wide ? r.left : r.top);
    item.style.translate = wide ? `${drag.shift}px 0` : `0 ${drag.shift}px`;
    drag.frame = requestAnimationFrame(follow);
  }
  function stop(keep) {
    if (!drag) return;
    const { item, on, before, frame, reopen } = drag;
    drag = null;
    cancelAnimationFrame(frame);
    if (!on) return;
    dragged = true;
    setTimeout(() => (dragged = false));
    const now = ids(), whole = now.length === before.length && item.isConnected;
    const from = place(item)[0], shift = parseFloat(item.style.translate.split(" ")[across() ? 0 : 1]) || 0;
    if (whole && (!keep || reopen)) {
      glide(list, () => {
        if (reopen) fold(item, true);
        if (!keep) for (const i of before) {
          const card = list.querySelector(`[data-pin="${i}"]`);
          list.append(groupOf(card));
          card.parentElement.append(card);
        }
      }, { held: item });
    }
    // let go: settle into place
    const off = shift + from - place(item)[0], done = () => { list.classList.remove("moving"); item.classList.remove("held"); };
    item.style.translate = "";
    if (calm() || !item.isConnected) done();
    else item.animate([{ translate: across() ? `${off}px 0` : `0 ${off}px` }, { translate: "0 0" }], { duration: 280, easing: "cubic-bezier(.22, 1, .36, 1)" }).finished.then(done, done);
    if (keep && whole && now.join() !== before.join()) moved(now);
  }
  list.addEventListener("pointerdown", (e) => {
    const grip = e.target.closest("[data-grip]");
    if (drag || e.button || (!grip && (e.pointerType !== "mouse" || e.target.closest(".btn, .tick, a")))) return;
    const item = e.target.closest("[data-pin]") || (e.target.closest(".pg-h") && groupOf(e.target));
    if (item) drag = { item, id: e.pointerId, x0: e.clientX, y0: e.clientY, before: ids(), shift: 0 };
  }, { signal });
  addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (drag.on || Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 6) return;
    const { item } = drag, r = item.getBoundingClientRect();
    drag.on = true;
    drag.grab = across() ? drag.x0 - r.left : drag.y0 - r.top;
    getSelection()?.removeAllRanges();
    list.classList.add("moving");
    item.classList.add("held");
    // a spread-out university is gathered up while it moves
    drag.reopen = across() && item.classList.contains("open");
    if (drag.reopen) glide(list, () => fold(item, false), { held: item });
    follow();
  }, { signal });
  addEventListener("pointerup", (e) => drag?.id === e.pointerId && stop(true), { signal });
  addEventListener("pointercancel", (e) => drag?.id === e.pointerId && stop(false), { signal });
  // letting go after a drag is not a click
  list.addEventListener("click", (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); } }, { signal, capture: true });
  list.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") return stop(false);
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    const grip = step && e.target instanceof Element && list.contains(e.target) && e.target.closest("[data-grip]");
    if (!grip) return;
    e.preventDefault();
    const item = grip.closest("[data-pin], [data-us]"), next = (x) => (step > 0 ? x.nextElementSibling : x.previousElementSibling);
    const a = next(item) ? item : groupOf(item), b = next(a);
    if (!b) return;
    glide(list, () => (step > 0 ? b.after(a) : b.before(a)));
    grip.focus({ preventScroll: true });
    item.scrollIntoView({ block: "nearest", inline: "nearest", behavior: calm() ? "instant" : "smooth" });
    moved(ids());
  }, { signal });
}
