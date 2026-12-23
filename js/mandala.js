/* Wisdom Well mandala menu — the petal art is Jezrah's (from the pastel single-file app, 2026-12-19),
   driven by the real Academy: 5 levels → 14 courses → 10 modules → 10 lessons.
   v2 (2026-12-19): learner progress + level fold-and-bloom (Jezrah's idea: when a level is
   completed it folds itself up and blooms the next layer of petals). Generated into the
   widget and the standalone page by build.py — edit here, then run build.py. */
(function () {
  "use strict";
  const LEVELS = window.WW_DATA, READ = window.WW_READ || null;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const HUES10 = [275, 345, 357, 325, 145, 170, 190, 215, 240, 262];
  // Each level is a new layer with its own colour band. Level 1 keeps the approved rainbow.
  const BANDS = [[275, 360], [312, 118], [168, 96], [96, 92], [26, 52]];
  const C = 320;
  const petal = (a, t, W) => { const d = t - a, y = (k) => C - (a + d * k); return `M${C} ${C - a}C${C - W} ${y(0.3)} ${C - W * 0.85} ${y(0.8)} ${C} ${C - t}C${C + W * 0.85} ${y(0.8)} ${C + W} ${y(0.3)} ${C} ${C - a}Z`; };
  const halfPetal = (a, t, W) => { const d = t - a, y = (k) => C - (a + d * k); return `M${C} ${C - a}C${C - W} ${y(0.3)} ${C - W * 0.85} ${y(0.8)} ${C} ${C - t}Z`; };
  const ringPoint = (r, deg) => { const x = ((deg - 90) * Math.PI) / 180; return [C + r * Math.cos(x), C + r * Math.sin(x)]; };
  const FR = 26, FOL = [];
  for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) if (Math.abs(q + r) <= 3) FOL.push([C + FR * (q + r / 2), C + FR * r * 0.866025]);
  const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const FRESH = { v: 2, lv: 0, c: null, m: null, sel: null, bloomed: true, done: {}, preview: 0 };
  let S = { ...FRESH, done: {} };
  let busy = false, centerMsg = null;
  const save = () => { if (window.__mB) window.__mB.setState(S); };

  /* ---------- data helpers ---------- */
  const course = (lv, ci) => LEVELS[lv].courses[ci];
  const key = (lv, ci, mi, li) => `${lv}-${ci}-${mi}-${li}`;
  function lessonsOf(lv, ci, mi) { const L = course(lv, ci).lessons; return L && L[String(mi + 1)] ? L[String(mi + 1)] : null; }
  const written = (lv, ci, mi, li) => { const l = lessonsOf(lv, ci, mi); return !!(l && l[li]); };
  const modWritten = (lv, ci, mi) => { const l = lessonsOf(lv, ci, mi); return l ? l.filter(Boolean).length : 0; };
  const courseWrittenMods = (lv, ci) => { let n = 0; for (let i = 0; i < 10; i++) if (modWritten(lv, ci, i) === 10) n++; return n; };
  const courseAnyWritten = (lv, ci) => { for (let i = 0; i < 10; i++) if (modWritten(lv, ci, i)) return true; return false; };
  const isDone = (k) => !!S.done[k];
  function modDone(lv, ci, mi) { for (let li = 0; li < 10; li++) if (!isDone(key(lv, ci, mi, li))) return false; return true; }
  function modCount(lv, ci, mi) { let n = 0; for (let li = 0; li < 10; li++) if (isDone(key(lv, ci, mi, li))) n++; return n; }
  function courseDoneMods(lv, ci) { let n = 0; for (let mi = 0; mi < 10; mi++) if (modDone(lv, ci, mi)) n++; return n; }
  const courseDone = (lv, ci) => courseDoneMods(lv, ci) === 10;
  function levelDone(lv) { for (let ci = 0; ci < LEVELS[lv].courses.length; ci++) if (!courseDone(lv, ci)) return false; return true; }
  const unlocked = (lv) => lv === 0 || levelDone(lv - 1) || lv <= S.preview;
  const earned = (lv) => lv === 0 || levelDone(lv - 1);
  const modName = (lv, ci, mi) => { const m = course(lv, ci).mods; return m && m[mi] ? m[mi] : "Module " + (mi + 1); };
  const shortName = (s) => { s = s.replace(/:.*$/, ""); return s.length > 15 ? s.split(" ").slice(0, 2).join(" ").slice(0, 15) : s; };

  function items() {
    const lv = S.lv;
    if (S.c == null) return LEVELS[lv].courses.map((c, i) => {
      const w = courseWrittenMods(lv, i), d = courseDoneMods(lv, i), any = courseAnyWritten(lv, i);
      return { num: c.code, nm: c.s, full: c.n, done: d === 10, soon: !any,
        sub: any ? `${w} of 10 modules written · ${d} completed` : (c.mods ? "Coming soon · modules planned" : "Coming soon · modules being planned") };
    });
    if (S.m == null) return Array.from({ length: 10 }, (_, i) => {
      const w = modWritten(lv, S.c, i), d = modCount(lv, S.c, i);
      return { num: i + 1, nm: course(lv, S.c).mods ? shortName(modName(lv, S.c, i)) : "Module " + (i + 1), full: modName(lv, S.c, i) + (course(lv, S.c).mods ? "" : " (planned)"),
        done: d === 10, soon: !w, sub: w ? `${w === 10 ? "All 10" : w + " of 10"} lessons written · ${d} completed` : "Coming soon" };
    });
    const l = lessonsOf(lv, S.c, S.m);
    return Array.from({ length: 10 }, (_, i) => {
      const has = !!(l && l[i]), d = isDone(key(lv, S.c, S.m, i));
      return { num: i + 1, nm: has ? shortName(l[i]) : "Lesson " + (i + 1), full: has ? l[i] : "Lesson " + (i + 1), done: d, soon: !has, written: has,
        sub: has ? (d ? "Completed ✓" : "Written · reading + coursework") : "Coming soon" };
    });
  }

  /* ---------- drawing (art unchanged from the approved menu) ---------- */
  function svg(list) {
    const n = list.length, step = 360 / n, W = 82 * Math.min(1, 10 / n), Wi = 52 * Math.min(1, 10 / n);
    const band = BANDS[S.lv] || BANDS[0];
    const hue = (i) => (S.lv === 0 && n === 10 ? HUES10[i] : (band[0] + (i * band[1]) / n) % 360);
    const fs = n > 10 ? 13 : 15;
    const grads = list.map((_, i) => `<linearGradient id="mm-g${i}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="hsl(${hue(i)},70%,22%)" stop-opacity="0.75"/><stop offset="0.5" stop-color="hsl(${hue(i)},85%,50%)" stop-opacity="0.68"/><stop offset="1" stop-color="hsl(${hue(i)},100%,76%)" stop-opacity="0.9"/></linearGradient>`).join("");
    // Faint gold outline ring left behind by each finished (or previewed) level below this one.
    let ghosts = "";
    for (let k = 0; k < S.lv; k++) {
      const gn = LEVELS[k].courses.length, gs = 360 / gn, off = (k + 1) * 7;
      ghosts += `<g class="lv-ghost" data-k="${k}">` + Array.from({ length: gn }, (_, i) => `<path d="${petal(104, 300 + k * 4, 70 * Math.min(1, 10 / gn))}" transform="rotate(${gs * i + off} ${C} ${C})"/>`).join("") + "</g>";
    }
    const outer = list.map((_, i) => { const rot = `rotate(${step * i + step / 2} ${C} ${C})`, [x, y] = ringPoint(268, step * i + step / 2); return `<g><path d="${petal(120, 305, 92 * Math.min(1, 10 / n))}" transform="${rot}"/><path d="${petal(130, 290, 80 * Math.min(1, 10 / n))}" transform="${rot}" stroke-opacity="0.6"/><circle cx="${x}" cy="${y}" r="4" fill="url(#mm-ogr)" stroke="none"/></g>`; }).join("");
    const back = list.map((_, i) => { const nx = (i + 1) % n; return `<g class="mm-ip" style="--a:${step * i + step / 2}deg;--d:${i * 30 + 140}ms"><path d="${petal(90, 215, Wi)}" fill="url(#mm-g${nx})" stroke="hsl(${hue(nx)},100%,80%)" stroke-opacity="0.7"/></g>`; }).join("");
    const gems = list.map((d, i) => { const a = step * i, flip = a > 90 && a < 270; return `<g class="mm-pt${d.done ? " done" : ""}${d.soon ? " soon" : ""}${S.sel === i ? " sel" : ""}" data-i="${i}" role="button" tabindex="0" style="--a:${a}deg;--d:${i * 30}ms;--rim:hsl(${hue(i)},100%,80%)" aria-label="${esc(d.full)}${d.done ? " (completed)" : d.soon ? " (coming soon)" : ""}">
      <path d="${petal(90, 262, W)}" fill="url(#mm-g${i})"/>
      <path d="${halfPetal(90, 262, W)}" fill="#fff" fill-opacity="0.14" pointer-events="none"/>
      <path class="rim" d="${petal(90, 262, W)}"/>
      <path class="facet" d="${petal(115, 228, W * 0.56)}"/>
      <line class="facet" x1="${C}" y1="${C - 95}" x2="${C}" y2="${C - 255}"/>
      <ellipse cx="${C}" cy="${C - 225}" rx="${n > 10 ? 4 : 6}" ry="20" fill="#fff" fill-opacity="0.28" pointer-events="none"/>
      <text class="num" x="${C}" y="${C - 238}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${-a} ${C} ${C - 238})" style="font-size:${n > 10 ? 17 : 22}px">${d.done ? "✓" : esc(d.num)}</text>
      <text class="nm" x="${C}" y="${C - 168}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${flip ? 90 : -90} ${C} ${C - 168})" style="font-size:${fs}px">${esc(d.nm)}</text>
    </g>`; }).join("");
    const fol = FOL.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${FR}"/>`).join("");
    let top = S.c == null ? "LEVEL " + (S.lv + 1) : S.m == null ? course(S.lv, S.c).code : "MODULE " + (S.m + 1);
    let bottom = S.c == null ? (S.bloomed ? "tap to fold" : "tap to bloom") : "‹ back";
    if (centerMsg) { top = centerMsg[0]; bottom = centerMsg[1]; }
    return `<svg viewBox="0 0 640 640" role="group" aria-label="Wisdom Well mandala menu"><defs>
      <linearGradient id="mm-ogr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5c6b8"/><stop offset="0.5" stop-color="#b9b4f0"/><stop offset="1" stop-color="#5fc8ff"/></linearGradient>
      <linearGradient id="mm-fl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3c4ff"/><stop offset="1" stop-color="#6fd6ff"/></linearGradient>
      <linearGradient id="mm-rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9af0ff"/><stop offset="1" stop-color="#2f7dff"/></linearGradient>
      <radialGradient id="mm-disc"><stop offset="0" stop-color="#2a1d6b"/><stop offset="0.7" stop-color="#120c3a"/><stop offset="1" stop-color="#0a0726"/></radialGradient>
      <radialGradient id="mm-cg"><stop offset="0" stop-color="#fff"/><stop offset="0.3" stop-color="#bfe3ff" stop-opacity="0.9"/><stop offset="1" stop-color="#6a4fc9" stop-opacity="0"/></radialGradient>
      <radialGradient id="mm-gold"><stop offset="0" stop-color="#fff"/><stop offset="0.35" stop-color="#ffe58a" stop-opacity="0.95"/><stop offset="1" stop-color="#d9a95f" stop-opacity="0"/></radialGradient>
      <filter id="mm-sh" x="-20%" y="-20%" width="140%" height="145%"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#000" flood-opacity="0.65"/></filter>
      <filter id="mm-glow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#6fd6ff" flood-opacity="0.9"/></filter>
      <clipPath id="mm-dclip"><circle cx="${C}" cy="${C}" r="104"/></clipPath>${grads}</defs>
      <g fill="none" stroke="#d9a95f" stroke-width="1.3">${ghosts}</g>
      <g fill="none" stroke="url(#mm-ogr)" stroke-width="1.6" opacity="0.85">${outer}</g>
      <g filter="url(#mm-sh)">${back}</g><g filter="url(#mm-sh)">${gems}</g>
      <g class="mm-ctr${centerMsg ? " lvdone" : ""}" role="button" tabindex="0" aria-label="${S.c == null ? "Fold or bloom" : "Back"}" filter="url(#mm-sh)">
        <circle cx="${C}" cy="${C}" r="116" fill="url(#mm-disc)"/>
        <g clip-path="url(#mm-dclip)" fill="none" stroke="url(#mm-fl)" stroke-width="1.1" stroke-opacity="0.85">${fol}</g>
        <circle class="mm-core" cx="${C}" cy="${C}" r="46" fill="url(#mm-cg)"/>
        <circle class="mm-burst" cx="${C}" cy="${C}" r="70" fill="url(#mm-gold)"/>
        <circle class="ring" cx="${C}" cy="${C}" r="110" fill="none" stroke="url(#mm-rg)" stroke-width="7" filter="url(#mm-glow)"/>
        <circle cx="${C}" cy="${C}" r="102" fill="none" stroke="url(#mm-rg)" stroke-width="1.2" stroke-opacity="0.7"/>
        <text class="ctr-t" x="${C}" y="${C - 4}" text-anchor="middle"${top.length > 12 ? ' style="font-size:19px"' : ""}>${esc(top)}</text>
        <text class="ctr-s" x="${C}" y="${C + 26}" text-anchor="middle">${esc(bottom)}</text>
      </g></svg>`;
  }

  function markBtn(k) {
    const d = isDone(k);
    return `<button class="go mark${d ? " is-done" : ""}" data-mark="${k}" aria-pressed="${d}">${d ? "Completed ✓ · tap to undo" : "Mark lesson complete ✓"}</button>`;
  }

  function levelRow() {
    const out = [], locked = [];
    for (let k = 0; k < LEVELS.length; k++) {
      if (unlocked(k)) out.push(`<button class="lvb${k === S.lv ? " on" : ""}" data-lv="${k}" aria-current="${k === S.lv}">Level ${k + 1}${levelDone(k) ? " ✓" : ""}</button>`);
      else locked.push(k + 1);
    }
    if (locked.length) out.push(`<span class="lvlock" aria-label="Locked levels ${locked.join(", ")}">🔒 ${locked.join(" ")}</span>`);
    return out.join('<span class="sep">·</span>');
  }

  function render(opts) {
    opts = opts || {};
    const list = items();
    const mm = $("#mm");
    mm.innerHTML = svg(list);
    mm.classList.toggle("closed", !!opts.closed || (S.c == null && !S.bloomed));
    $("#lvrow").innerHTML = levelRow();
    const crumbs = [`<button class="crumb" data-go="0">Level ${S.lv + 1}</button>`];
    if (S.c != null) crumbs.push(`<button class="crumb" data-go="1">${esc(course(S.lv, S.c).s)}</button>`);
    if (S.m != null) crumbs.push(`<span class="crumb on">Module ${S.m + 1}</span>`);
    $("#crumbs").innerHTML = crumbs.join('<span class="sep">›</span>');
    const title = S.c == null ? "Choose a course" : S.m == null ? `${course(S.lv, S.c).code} ${course(S.lv, S.c).n}` : modName(S.lv, S.c, S.m);
    $("#ttl").textContent = title;
    const card = $("#card");
    const pvNote = !earned(S.lv) ? `<p class="hint pvnote">Preview of Level ${S.lv + 1}: it unlocks for real when Level ${S.lv} is complete.</p>` : "";
    if (S.sel == null || S.sel >= list.length) {
      card.innerHTML = `${pvNote}<p class="hint">Tap a petal${S.m == null ? " to see what's inside" : " to see the lesson"}.</p>`;
    } else {
      const d = list[S.sel];
      let btn = "";
      if (S.m == null) btn = `<button class="go" data-open="1">Open ${S.c == null ? "course" : "module"} →</button>`;
      else if (d.written) {
        const k = key(S.lv, S.c, S.m, S.sel);
        btn = `<div class="btns">${READ ? `<button class="go" data-read="${k}">Read lesson →</button>` : ""}${markBtn(k)}</div>`;
      }
      card.innerHTML = `${pvNote}<div class="cnum">${S.c == null ? "Course " + esc(d.num) : (S.m == null ? "Module " : "Lesson ") + esc(d.num)}</div><h2>${esc(d.full)}</h2><p class="hint">${esc(d.sub)}</p>${btn}`;
    }
    const pv = $("#pvw");
    if (pv) pv.hidden = S.lv >= LEVELS.length - 1;
  }

  /* ---------- fold → bloom ---------- */
  function playBloom(from, to, real) {
    if (busy || to >= LEVELS.length) return;
    busy = true;
    S = { ...S, lv: from, c: null, m: null, sel: null, bloomed: true };
    centerMsg = null;
    render();
    const mm = $("#mm");
    const rm = reduced();
    const hold = rm ? 1200 : 1800;
    requestAnimationFrame(() => {
      centerMsg = [`LEVEL ${from + 1} COMPLETE ✦`, real ? "" : "preview"];
      render({ closed: true });                 // petals fold into the centre (existing stagger)
      setTimeout(() => {
        centerMsg = null;
        S = { ...S, lv: to, preview: real ? S.preview : Math.max(S.preview, to) };
        save();
        render({ closed: true });               // next layer starts folded…
        void mm.getBoundingClientRect();
        requestAnimationFrame(() => requestAnimationFrame(() => {
          mm.classList.remove("closed");        // …and blooms out
          setTimeout(() => { busy = false; }, rm ? 50 : 1300);
        }));
      }, hold);
    });
  }

  function toggleMark(k) {
    const [lv] = k.split("-").map(Number);
    const wasDone = levelDone(lv);
    const done = { ...S.done };
    if (done[k]) delete done[k]; else done[k] = 1;
    S = { ...S, done };
    save();
    document.querySelectorAll(`[data-mark="${k}"]`).forEach((b) => { const d = !!done[k]; b.classList.toggle("is-done", d); b.setAttribute("aria-pressed", String(d)); b.textContent = d ? "Completed ✓ · tap to undo" : "Mark lesson complete ✓"; });
    if (!wasDone && levelDone(lv) && lv < LEVELS.length - 1) {
      const mm = $("#mm"); if (mm.scrollIntoView) mm.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      playBloom(lv, lv + 1, true);
    } else render();
  }

  function drill() {
    if (S.c == null) S = { ...S, c: S.sel, sel: null };
    else if (S.m == null) S = { ...S, m: S.sel, sel: null };
    save(); render();
  }
  function back() {
    if (S.m != null) S = { ...S, sel: S.m, m: null };
    else if (S.c != null) S = { ...S, sel: S.c, c: null };
    else S = { ...S, bloomed: !S.bloomed };
    save(); render();
  }
  document.addEventListener("click", (e) => {
    const mk = e.target.closest("[data-mark]"); if (mk) { toggleMark(mk.dataset.mark); return; }
    if (busy) return;
    const pt = e.target.closest(".mm-pt");
    if (pt) { const i = +pt.dataset.i; if (S.sel === i && S.m == null) drill(); else { S = { ...S, sel: i }; save(); render(); } return; }
    if (e.target.closest(".mm-ctr")) { back(); return; }
    if (e.target.closest("[data-open]")) { drill(); return; }
    const r = e.target.closest("[data-read]"); if (r && READ) { READ(r.dataset.read, isDone(r.dataset.read)); return; }
    const lb = e.target.closest("[data-lv]");
    if (lb) { const k = +lb.dataset.lv; if (unlocked(k)) { S = { ...S, lv: k, c: null, m: null, sel: null, bloomed: true }; save(); render(); } return; }
    if (e.target.closest("#pvw")) { playBloom(S.lv, S.lv + 1, false); return; }
    const g = e.target.closest("[data-go]");
    if (g) { if (g.dataset.go === "0") S = { ...S, c: null, m: null, sel: null }; else S = { ...S, m: null, sel: null }; save(); render(); }
  });
  document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(".mm-pt,.mm-ctr")) { e.preventDefault(); e.target.closest(".mm-pt,.mm-ctr").dispatchEvent(new MouseEvent("click", { bubbles: true })); } });

  // Small hook for testing and for the real app to read progress.
  window.WWMandala = { state: () => S, setState: (s) => { S = { ...FRESH, ...s }; save(); render(); }, isBusy: () => busy };

  if (window.__mB) {
    Promise.resolve(window.__mB.getState(S)).then((s) => { if (s && s.v === 2) S = { ...FRESH, ...s }; render(); });
    window.addEventListener("ww-m-state", (e) => { if (e.detail && e.detail.state && e.detail.state.v === 2 && !busy) { S = { ...FRESH, ...e.detail.state }; render(); } });
  }
  render();
})();
