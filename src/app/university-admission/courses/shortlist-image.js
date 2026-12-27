/* "Save as image" for the saved courses, on the website (members) and in the staff file.
   Draws the cards at the top of the page as one PNG, in the language on screen. */
/** Adds the button. Call the returned function to take it away again. @param {HTMLElement} root @returns {() => void} */
export function saveAsImage(root) {
  const $ = (id) => root.querySelector("#" + id);
  const zh = () => document.documentElement.dataset.lang === "zh";
  const say = (en, cn) => (zh() ? cn : en);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn";
  button.id = "pin-img";
  button.style.marginLeft = "auto";
  $("pin-cmp").before(button);
  const label = () => {
    const n = +$("pin-list").dataset.ticked || 0;
    button.hidden = $("pin-list").hidden;
    if (!button.disabled) button.textContent = n ? say(`Save ${n} as image`, `将 ${n} 门保存为图片`) : say("Save as image", "保存为图片");
  };
  const watch = new MutationObserver(label);
  watch.observe($("pin-list"), { childList: true, attributes: true });
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
  label();

  const load = (src) => new Promise((ok) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => ok(null);
    i.src = src;
  });
  /* the requirement as pieces: plain words, bold words and subject labels */
  const pieces = (node, bold, out = []) => {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) {
        for (const s of n.data.match(/[\u2e80-\uffef]|[^\s\u2e80-\uffef]+|\s+/g) || []) out.push({ s: s.trim() ? s : " ", bold });
      } else if (n.matches(".c, mark")) out.push({ s: n.textContent.trim(), chip: n.matches(".no") ? "no" : n.closest(".req.p") ? "pref" : "yes", pad: n.matches("mark") ? 3 : 8, bold: true });
      else {
        // the page sets these apart with margins, the picture needs spaces
        const apart = n.matches(".w, .req > b");
        if (apart) out.push({ s: " " });
        pieces(n, bold || n.matches("b, .fit"), out);
        if (apart) out.push({ s: " " });
      }
    }
    return out;
  };

  async function draw() {
    const W = 1240, M = 44, LX = M + 160, RW = 250, RX = W - M, TW = RX - RW - 40 - LX;
    const sans = getComputedStyle(root).fontFamily.replace(/,|$/, ', "PingFang SC", "Microsoft YaHei",').replace(/,\s*$/, ""), serif = getComputedStyle($("pin-title")).fontFamily;
    await Promise.race([
      Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 16px ${sans}`))).catch(() => 0),
      new Promise((r) => setTimeout(r, 3000)),
    ]);
    const all = [...$("pin-list").querySelectorAll(".pin")], ticked = all.filter((c) => c.querySelector("[data-tick]").checked);
    const cards = ticked.length ? ticked : all;
    const brand = await load(document.querySelector("header img").src);
    const logos = await Promise.all(cards.map((c) => (c.querySelector(".logo img") ? load(c.querySelector(".logo img").src) : null)));
    const canvas = document.createElement("canvas"), g = canvas.getContext("2d");
    const font = (w, s, f = sans) => { g.font = `${w} ${s}px ${f}`; };
    const wrap = (s, w) => {
      const out = [];
      let a = "";
      for (const p of s.match(/[\u2e80-\uffef]|[^\s\u2e80-\uffef]+\s*|\s+/g) || []) {
        if (a && g.measureText((a + p).trimEnd()).width > w) { out.push(a.trimEnd()); a = p.trimStart(); } else a += p;
      }
      if (a.trim()) out.push(a.trimEnd());
      return out;
    };
    const short = (l) => {
      if (l.length < 7) return l;
      let end = l[5];
      const cut = () => end.replace(/[\s,;:.，；：。]*$/, "…");
      while (g.measureText(cut()).width > RW) end = end.replace(/\s*\S+$/, "") || end.slice(0, -1);
      return [...l.slice(0, 5), cut()];
    };
    /* measure */
    const rows = cards.map((card, i) => {
      font(700, 21);
      const name = wrap(card.querySelector("h3").textContent, TW);
      font(600, 15);
      const uni = wrap(card.querySelector(".uni").textContent, TW);
      const lines = [];
      for (const block of card.querySelector(".pin-req").children) {
        let line = [], x = 0, count = 0;
        const max = block.matches(".clamp") ? 8 : 99;
        const push = () => { if (line.length) { lines.push(line); count++; } line = []; x = 0; };
        for (const p of pieces(block, block.matches(".fit"))) {
          font(p.bold ? 700 : 400, 15);
          const pad = p.chip ? p.pad : 0;
          const parts = pad && g.measureText(p.s).width + 2 * pad > TW ? wrap(p.s, TW - 2 * pad) : [p.s];
          for (const s of parts) {
            const w = g.measureText(s).width + 2 * pad;
            if (x && x + w > TW) push();
            if (count === max) break;
            if (s === " " && (!x || line.at(-1).s === " ")) continue;
            line.push({ ...p, s, x, w });
            x += w + (pad === 8 ? 4 : 0);
          }
          if (count === max) break;
        }
        push();
        if (count > max || (count === max && max < 99)) {
          font(400, 15);
          const s = say("… Read the full wording on the official course page.", "……完整要求请见官方课程页面。");
          lines.push([{ s, x: 0, w: g.measureText(s).width, soft: true }]);
        }
      }
      const facts = [...card.querySelectorAll(".facts > div")].map((d) => {
        const key = d.querySelector("span").textContent;
        font(400, 14);
        const kw = g.measureText(key).width;
        font(700, 14.5);
        const v = d.querySelector("b").textContent;
        const one = g.measureText(v).width + kw + 14 <= RW;
        return { key, value: one ? [v] : short(wrap(v, RW)), one };
      });
      const text = 24 + name.length * 28 + uni.length * 22 + 10 + lines.length * 28 + 18;
      const side = 20 + facts.reduce((a, f) => a + (f.one ? 30 : 26 + f.value.length * 20), 0) + 18;
      return { name, uni, lines, facts, logo: logos[i], text: card.querySelector(".logo").textContent.trim(), h: Math.max(120, text, side) };
    });
    font(400, 13.5);
    const foot = wrap(say(
      "For 2027 entry. Scores are published minimums, and an offer often needs higher. Check every requirement on the university’s own course page before you apply.",
      "适用于2027年入学。所列分数为官方公布的最低要求，实际录取往往更高。申请前请在大学官方课程页面核对各项要求。",
    ), W - 2 * M);
    const top = 150, H = top + rows.reduce((a, r) => a + r.h, 0) + 36 + foot.length * 20 + 24;
    const k = Math.min(2, 16000 / H, Math.sqrt(16e6 / (W * H)));
    canvas.width = Math.floor(W * k);
    canvas.height = Math.floor(H * k);
    g.scale(k, k);
    const write = (s, x, y, color, align = "left") => { g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); };
    const fitIn = (i, x, y, w, h) => {
      const iw = i.naturalWidth || w, ih = i.naturalHeight || h, s = Math.min(w / iw, h / ih);
      g.drawImage(i, x + (w - iw * s) / 2, y + (h - ih * s) / 2, iw * s, ih * s);
    };
    const line = (y) => { g.fillStyle = "#d9dde4"; g.fillRect(M, y, W - 2 * M, 1); };
    /* draw */
    g.fillStyle = "#fff";
    g.fillRect(0, 0, W, H);
    font(400, 38, serif);
    write(say("My course shortlist", "我的课程清单"), M, 74, "#102341");
    font(400, 16);
    const day = new Date().toLocaleDateString(zh() ? "zh-CN" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
    const n = rows.length, study = $("quals").querySelector('[aria-pressed="true"]')?.textContent.trim();
    write([say(n === 1 ? "1 course" : `${n} courses`, `${n} 门课程`), study && say(`${study} requirements`, `${study} 要求`), day].filter(Boolean).join(" · "), M, 106, "#535e72");
    if (brand) fitIn(brand, W - M - 170, 34, 170, 76);
    let y = top - 16;
    for (const r of rows) {
      line(y);
      if (r.logo) fitIn(r.logo, M, y + 22, 130, 64);
      else { font(600, 14); wrap(r.text, 130).slice(0, 4).forEach((s, j) => write(s, M, y + 38 + j * 18, "#142540")); }
      let ty = y + 42;
      font(700, 21);
      for (const s of r.name) { write(s, LX, ty, "#1a1d4f"); ty += 28; }
      font(600, 15);
      for (const s of r.uni) { write(s, LX, ty - 3, "#80531c"); ty += 22; }
      ty += 10;
      for (const l of r.lines) {
        for (const p of l) {
          font(p.bold ? 700 : 400, 15);
          if (p.chip) {
            g.beginPath();
            g.roundRect(LX + p.x, ty - 17, p.w, 24, 4);
            if (p.chip === "yes") { g.fillStyle = "#ffc468"; g.fill(); } else { g.strokeStyle = p.chip === "no" ? "#a5261c" : "#bf893c"; g.lineWidth = 1.5; g.stroke(); }
          }
          write(p.s, LX + p.x + (p.chip ? p.pad : 0), ty, p.chip === "no" ? "#a5261c" : p.soft ? "#535e72" : "#142540");
        }
        ty += 28;
      }
      let fy = y + 40;
      for (const f of r.facts) {
        font(400, 14);
        write(f.key, RX - RW, fy, "#535e72");
        font(700, 14.5);
        if (f.one) write(f.value[0], RX, fy, "#142540", "right");
        else for (const s of f.value) { fy += 20; write(s, RX - RW, fy, "#142540"); }
        fy += f.one ? 30 : 26;
      }
      y += r.h;
    }
    line(y);
    font(400, 13.5);
    foot.forEach((s, j) => write(s, M, y + 34 + j * 20, "#535e72"));
    return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("no image"))), "image/png"));
  }

  let url = "";
  const download = () => {
    const a = document.createElement("a"), d = new Date();
    a.href = url;
    a.download = `EduStar-course-shortlist-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.png`;
    document.body.append(a);
    a.click();
    a.remove();
  };
  button.addEventListener("click", async () => {
    button.disabled = true;
    button.textContent = say("Making image…", "正在生成图片…");
    try {
      const blob = await draw();
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      const box = $("dlg");
      box.className = "";
      box.innerHTML = `<div class="dh"><div><h2 id="dt">${say("Your shortlist image", "你的课程清单图片")}</h2><p role="status">${say("Saved to your downloads. You can also right-click the picture to copy it.", "已保存到下载文件夹。也可右键点击图片进行复制。")}</p></div><button class="btn" type="button" id="img-again">${say("Save image", "保存图片")}</button><button class="btn" type="button" data-close>${say("Close", "关闭")}</button></div><div class="db"><img src="${url}" alt="${say("My course shortlist", "我的课程清单")}" style="display:block;width:100%;height:auto"></div>`;
      box.querySelector("#img-again").addEventListener("click", download);
      if (!box.open) box.showModal();
      download();
      button.disabled = false;
      label();
    } catch (e) {
      console.error(e);
      button.disabled = false;
      button.textContent = say("Could not make the image", "无法生成图片");
    }
  });
  return () => {
    watch.disconnect();
    button.remove();
    if (url) URL.revokeObjectURL(url);
  };
}
