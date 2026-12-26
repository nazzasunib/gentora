// @ts-nocheck
import { sized } from "./html";
/**
 * Storefront animation engine, ported from the owner's store template (src/client.js, "Maison Editorial"):
 * hero (one of four designs, chosen in the admin) → hands over to New arrivals → 3D box of new arrivals → shuffled deal cards
 * → sliding banners → curtain-reveal best sellers → scroll reveals, plus the paper-bag "Add to bag".
 *
 * Everything started here is stopped by the returned function, so it is safe with client-side navigation.
 */
export function startHome(root, hooks) {
  let alive = true;
  const ac = new AbortController(), bin = [], timers = new Set();
  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const on = (t, ev, fn, o) => t.addEventListener(ev, fn, { ...(o || {}), signal: ac.signal });
  const raf = (fn) => window.requestAnimationFrame((t) => { if (alive) fn(t); });
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; };
  const every = (fn, ms) => { const id = setInterval(fn, ms); bin.push(() => clearInterval(id)); return id; };
  // A stopped page never resolves its sleeps, which ends every endless loop below.
  const sleep = (ms) => new Promise((r) => { later(r, ms); });
  const observer = (cb, o) => { const io = new window.IntersectionObserver((es, ob) => { if (alive) cb(es, ob); }, o); bin.push(() => io.disconnect()); return io; };
  const badges = () => hooks.syncWish(root);
  const G0 = {};

// ---- shared by the heroes: page offsets, and New arrivals cards that come out of the hero picture
const docBox = (el) => { let x = 0, y = 0, e = el; while (e) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight }; };
const cl01 = (t) => Math.max(0, Math.min(1, t)), lerp = (a, b, t) => a + (b - a) * t;
const io3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out3 = (t) => 1 - Math.pow(1 - t, 3);
const RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const NA = (function () {
  const bento = $(".m-bento"), sec = bento && bento.closest("section");
  let C = [], done = null, dirty = false;
  const px = (el, o, tr) => { el.style.opacity = o; el.style.translate = tr || ""; };
  return {
    bento: bento, sec: sec,
    pull(h) { if (sec) sec.style.marginTop = h ? -Math.round(h) + "px" : ""; },
    measure() { C = bento ? $$(":scope > .mc", bento).map((el) => { const d = docBox(el); return { el: el, x: d.x + d.w / 2, y: d.y + d.h / 2 }; }) : []; },
    /** q 0→1: the cards travel out of the point (fx, fy) (page coordinates) and settle in place. */
    scrub(q, fx, fy, firstToo) {
      if (!sec) return;
      C.forEach((o) => o.el.classList.remove("rv", "up"));
      if (q >= 0.999) {
        if (done === true) return;
        done = true; dirty = true; sec.classList.remove("scrub");
        C.forEach((o) => { o.el.style.opacity = o.el.style.translate = o.el.style.scale = o.el.style.rotate = ""; });
        $$(".m-head > *,.m-nas", sec).forEach((x) => px(x, ""));
        return;
      }
      done = false; sec.classList.add("scrub");
      if (dirty && q < 0.2) { dirty = false; if (G0.naReset) G0.naReset(); }
      C.forEach((o, i) => {
        const s = o.el.style;
        if (!i && !firstToo) { s.opacity = cl01((q - 0.82) / 0.18).toFixed(2); s.translate = s.scale = s.rotate = ""; return; }
        const j = firstToo ? i : i - 1, k = out3(cl01((q - 0.1 - j * 0.08) / 0.55)), r = 1 - k;
        s.opacity = cl01(k * 1.8).toFixed(2);
        s.translate = ((fx - o.x) * r).toFixed(1) + "px " + ((fy - o.y) * r).toFixed(1) + "px";
        s.scale = (0.3 + 0.7 * k).toFixed(3);
        s.rotate = ((i % 2 ? -8 : 8) * r).toFixed(2) + "deg";
      });
      $$(".m-head > *", sec).forEach((x, i) => { const k = out3(cl01((q - 0.15 - i * 0.08) / 0.4)); px(x, k.toFixed(2), "0 " + (30 * (1 - k)).toFixed(1) + "px"); });
      const nl = $(".m-nas", sec); if (nl) { const k = out3(cl01((q - 0.45) / 0.45)); px(nl, k.toFixed(2), (-50 * (1 - k)).toFixed(1) + "px 0"); }
    },
    off() { G0.flyOn = false; this.pull(0); this.scrub(1); },
  };
})();
/** A fixed picture that travels between two on-screen boxes (used to drop a hero photo into the first card). */
function makeFly(src) {
  const fly = document.createElement("div"), fi = document.createElement("img");
  fly.className = "c-fly"; fi.alt = ""; fi.src = src || ""; fly.appendChild(fi); document.body.appendChild(fly); bin.push(() => fly.remove());
  return {
    img: fi,
    hide() { fly.style.opacity = "0"; },
    /** a, b: viewport boxes {left, top, width, height}; k 0→1 along the way; q drives the fade at the end. */
    step(a, b, k, q, r0) {
      const x = lerp(a.left, b.left, k), y = lerp(a.top, b.top, k), w = lerp(a.width, b.width, k), h = lerp(a.height, b.height, k);
      fly.style.width = w.toFixed(1) + "px"; fly.style.height = h.toFixed(1) + "px";
      fly.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      fly.style.borderRadius = lerp(r0, 4, k).toFixed(1) + "px";
      fly.style.opacity = cl01((1 - q) / 0.14).toFixed(2);
      fi.style.objectPosition = "50% " + lerp(28, 18, k).toFixed(0) + "%";
      return { x: x + w / 2 + window.scrollX, y: y + h / 2 + window.scrollY };
    },
  };
}
/** Where a hero photo has landed: the first card sits a little below the header (not centred, so it never waits on a tall card). */
const landAt = (tgt, s0) => Math.max(s0 + 200, docBox(tgt).y - Math.min(window.innerHeight * 0.3, 220));
/** When the visitor stops scrolling half way through a hand-over, finish it on its own so cards never stay half faded. */
function makeSettle(update) {
  let boost = 0, raw = 0, t = 0;
  const settle = () => {
    if (raw < 0.3 || raw >= 0.999 || boost >= 1) return;
    const a = Math.max(raw, boost), t0 = performance.now();
    const step = (now) => { if (raw < 0.2) { boost = 0; return; } const k = cl01((now - t0) / 420); boost = a + (1 - a) * out3(k); update(); if (k < 1) raf(step); };
    raf(step);
  };
  return {
    q(r) { raw = r; if (r < 0.2) boost = 0; return Math.max(r, boost); },
    poke() { clearTimeout(t); t = later(settle, 220); },
  };
}
/** Slideshow of the looks while the hero is at rest. */
function looksShow(n, show, idle) {
  let cur = 0, t = 0;
  const go = (k) => { cur = (k + n) % n; show(cur); restart(); };
  const restart = () => { clearInterval(t); if (n > 1 && !RM) t = every(() => { if (idle() && !document.hidden) go(cur + 1); }, 5500); };
  restart();
  return { go: go, cur: () => cur };
}
const heroKind = (($("#mrun") || {}).dataset || {}).hero;

// Hero "zoom": full-screen looks cross-fade; scrolling pulls the picture back into a window,
// then the window flies down and becomes the first New arrivals card.
(function () {
  const run = $("#mrun");
  if (!run || heroKind !== "zoom") return;
  const stage = $(".c-stage", run), frame = $(".c-frame", run);
  const slides = $$(".c-sl", run), cards = $$(".c-card", run), dots = $$("[data-go]", run);
  const word = $$(".c-word > span", run), copy = $(".c-copy", run), looksEl = $(".c-looks", run);
  const wide = () => window.innerWidth > 760 && !RM;
  run.classList.add("go");
  let p1 = 0;
  const fly = makeFly(slides[0] && (slides[0].currentSrc || slides[0].src));
  const show = looksShow(slides.length, (k) => {
    slides.forEach((s, i) => s.classList.toggle("on", i === k));
    cards.forEach((c, i) => c.classList.toggle("on", i === k));
    dots.forEach((d, i) => d.classList.toggle("on", i === k));
    if (slides[k]) fly.img.src = slides[k].currentSrc || slides[k].src;
  }, () => p1 < 0.02);
  dots.forEach((d) => on(d, "click", () => show.go(+d.dataset.go)));
  let tgt = null, s1 = 0, tick = 0;
  const win = (W, H) => { const w = Math.min(W * 0.36, H * 0.5), h = Math.min(H * 0.68, w * 1.42); return { l: (W - w) / 2, t: (H - h) / 2 + 24, w: w, h: h }; };
  function measure() {
    if (!wide()) {
      NA.off(); fly.hide(); tgt = null;
      ["inset", "left", "top", "width", "height", "borderRadius"].forEach((k) => (frame.style[k] = ""));
      [copy, looksEl].forEach((x) => x && (x.style.opacity = x.style.translate = ""));
      word.forEach((w) => (w.style.translate = w.style.opacity = ""));
      return;
    }
    G0.flyOn = true;
    NA.pull(stage.offsetHeight * 0.3);
    tgt = $(".m-sec .mc .mc-im");
    NA.measure();
    const R = docBox(run), s0 = R.y + R.h - stage.offsetHeight;
    s1 = tgt ? landAt(tgt, s0) : s0 + 1;
    update();
  }
  function update() {
    tick = 0;
    if (!tgt) return;
    const W = stage.offsetWidth, H = stage.offsetHeight, R = docBox(run), total = run.offsetHeight - H, y = window.scrollY;
    p1 = cl01((y - R.y) / (total || 1));
    const e = io3(p1), w = win(W, H);
    const t = lerp(88, w.t, e), l = lerp(20, w.l, e), r = lerp(20, W - w.l - w.w, e), b = lerp(20, H - w.t - w.h, e), rad = lerp(24, 18, e);
    Object.assign(frame.style, { inset: "auto", left: l.toFixed(1) + "px", top: t.toFixed(1) + "px", width: (W - l - r).toFixed(1) + "px", height: (H - t - b).toFixed(1) + "px", borderRadius: rad.toFixed(1) + "px" });
    frame.style.setProperty("--z", (1.08 - 0.08 * e).toFixed(3));
    frame.style.setProperty("--sh", (1 - e).toFixed(3));
    const fo = cl01(1 - p1 * 2.6);
    [copy, looksEl].forEach((x, i) => { if (!x) return; x.style.opacity = fo >= 1 ? "" : fo.toFixed(2); x.style.translate = (i ? 1 : -1) * (60 * (1 - fo)) + "px 0"; x.style.pointerEvents = fo < 0.3 ? "none" : ""; });
    const mid = (word.length - 1) / 2;
    word.forEach((s, i) => { const k = out3(cl01(p1 * 1.6)); s.style.translate = ((i - mid) * k * 7).toFixed(2) + "vw " + (-k * 14).toFixed(1) + "vh"; s.style.opacity = cl01(1 - k * 1.25).toFixed(2); });
    const s0 = R.y + total, q = ST.q(cl01((y - s0) / (s1 - s0))), st = stage.getBoundingClientRect();
    G0.flyBusy = q > 0.001 && q < 0.999;
    if (q >= 0.999) G0.flyLanded = true;
    const from = { left: st.left + w.l, top: st.top + w.t, width: w.w, height: w.h };
    if (q <= 0.001) { frame.style.visibility = ""; fly.hide(); NA.scrub(0, from.left + w.w / 2 + window.scrollX, from.top + w.h / 2 + y); return; }
    frame.style.visibility = "hidden";
    const c = fly.step(from, tgt.getBoundingClientRect(), io3(q), q, 18);
    NA.scrub(q, c.x, c.y);
  }
  const ST = makeSettle(update);
  on(window, "scroll", () => { if (!tick) tick = raf(update); ST.poke(); }, { passive: true });
  on(window, "resize", measure);
  on(window, "load", measure); later(measure, 60); later(measure, 900); later(measure, 2500);
  measure();
})();

// Hero "film": the looks slide sideways like a film reel; the one in focus is larger and sharp.
// At the end the last look drops into the first New arrivals card.
(function () {
  const run = $("#mrun");
  if (!run || heroKind !== "film") return;
  const stage = $(".f-stage", run), track = $(".f-track", run), cards = $$(".f-card", run), no = $("[data-fno]", run), copy = $(".f-copy", run);
  const n = cards.length, wide = () => window.innerWidth > 760 && !RM;
  const last = cards[n - 1], lastImg = last && last.querySelector("img");
  const fly = makeFly(lastImg && (lastImg.currentSrc || lastImg.src));
  let tgt = null, span = 0, focusX = 0, s1 = 0, tick = 0, shown = -1;
  function measure() {
    if (!wide() || !n) {
      NA.off(); fly.hide(); tgt = null; track.style.transform = "";
      cards.forEach((c) => { c.style.transform = c.style.filter = c.style.opacity = c.style.visibility = ""; });
      return;
    }
    G0.flyOn = true;
    NA.pull(stage.offsetHeight * 0.32);
    tgt = $(".m-sec .mc .mc-im");
    NA.measure();
    track.style.transform = "";
    const fl = cards[0].offsetLeft, ll = last.offsetLeft, cw = last.offsetWidth;
    focusX = fl + cw / 2;                // the first card starts in focus
    span = ll - fl;                      // the track moves until the last card is where the first was
    const R = docBox(run), s0 = R.y + R.h - stage.offsetHeight;
    s1 = tgt ? landAt(tgt, s0) : s0 + 1;
    update();
  }
  function update() {
    tick = 0;
    if (!tgt) return;
    const H = stage.offsetHeight, R = docBox(run), total = run.offsetHeight - H, y = window.scrollY;
    const p = cl01((y - R.y) / (total || 1)), e = io3(Math.min(1, p / 0.86));
    const shift = -span * e;
    track.style.transform = "translateX(" + shift.toFixed(1) + "px)";
    const cw = last.offsetWidth;
    cards.forEach((c, i) => {
      const d = (c.offsetLeft + cw / 2 + shift - focusX) / (cw + 28);   // distance from focus in cards
      const a = Math.min(1, Math.abs(d));
      c.style.transform = "translateY(" + (a * 5).toFixed(1) + "%) scale(" + (1 - a * 0.16).toFixed(3) + ") rotate(" + (d * 2.2).toFixed(2) + "deg)";
      c.style.filter = a > 0.02 ? "saturate(" + (1 - a * 0.6).toFixed(2) + ") brightness(" + (1 - a * 0.12).toFixed(2) + ")" : "";
    });
    const k = Math.max(0, Math.min(n - 1, Math.round(e * (n - 1))));
    if (k !== shown) { shown = k; if (no) no.textContent = String(k + 1).padStart(2, "0"); }
    const fo = cl01(1 - Math.max(0, p - 0.82) * 6);
    [copy, no && no.parentNode].forEach((x) => x && (x.style.opacity = fo >= 1 ? "" : fo.toFixed(2)));
    // hand over: the last card drops into New arrivals
    const s0 = R.y + total, q = ST.q(cl01((y - s0) / (s1 - s0)));
    G0.flyBusy = q > 0.001 && q < 0.999;
    if (q >= 0.999) G0.flyLanded = true;
    const others = cl01(1 - q * 3);
    cards.forEach((c, i) => { if (i < n - 1) c.style.opacity = others >= 1 ? "" : others.toFixed(2); });
    const from = last.getBoundingClientRect();
    if (q <= 0.001) { last.style.visibility = ""; fly.hide(); NA.scrub(0, from.left + from.width / 2 + window.scrollX, from.top + from.height / 2 + y); return; }
    last.style.visibility = "hidden";
    const c = fly.step(from, tgt.getBoundingClientRect(), io3(q), q, 20);
    NA.scrub(q, c.x, c.y);
  }
  const ST = makeSettle(update);
  on(window, "scroll", () => { if (!tick) tick = raf(update); ST.poke(); }, { passive: true });
  on(window, "resize", measure);
  on(window, "load", measure); later(measure, 60); later(measure, 900); later(measure, 2500);
  measure();
})();

// Hero "curtain": the photo splits down the middle and opens like a curtain; New arrivals rises up behind it.
(function () {
  const run = $("#mrun");
  if (!run || heroKind !== "curtain") return;
  const stage = $(".s-stage", run), L = $(".s-half.l", run), Rh = $(".s-half.r", run), copy = $(".s-copy", run), thumbs = $(".s-looks", run), dots = $$("[data-go]", run);
  const imgs = (h) => $$("img", h);
  const wide = () => window.innerWidth > 760 && !RM;
  let p = 0, tick = 0, active = false;
  const show = looksShow(imgs(L).length, (k) => {
    [L, Rh].forEach((h) => imgs(h).forEach((im, i) => im.classList.toggle("on", i === k)));
    dots.forEach((d, i) => d.classList.toggle("on", i === k));
  }, () => p < 0.02);
  dots.forEach((d) => on(d, "click", () => show.go(+d.dataset.go)));
  function measure() {
    active = wide();
    if (!active) { NA.off(); [L, Rh, copy, thumbs].forEach((x) => x && (x.style.transform = x.style.opacity = x.style.scale = x.style.pointerEvents = "")); return; }
    G0.flyOn = true;
    NA.pull(run.offsetHeight - stage.offsetHeight);   // New arrivals starts right under the photo and rises behind it
    NA.measure();
    update();
  }
  function update() {
    tick = 0;
    if (!active) return;
    const R = docBox(run), total = run.offsetHeight - stage.offsetHeight, y = window.scrollY;
    // the curtain is fully open a little before the end, so New arrivals is settled (and clickable) where the stage lets go
    p = cl01((y - R.y) / ((total || 1) * 0.9));
    const e = io3(p), W = stage.offsetWidth;
    L.style.transform = "translateX(" + (-e * W * 0.62).toFixed(1) + "px) rotateY(" + (e * 24).toFixed(2) + "deg)";
    Rh.style.transform = "translateX(" + (e * W * 0.62).toFixed(1) + "px) rotateY(" + (-e * 24).toFixed(2) + "deg)";
    const ho = cl01((1 - e) / 0.2);
    [L, Rh].forEach((h) => (h.style.opacity = ho >= 1 ? "" : ho.toFixed(2)));
    [L, Rh].forEach((h) => h.style.setProperty("--edge", cl01(e * 4).toFixed(2)));
    if (copy) { const k = cl01(p * 3.2); copy.style.opacity = (1 - k).toFixed(2); copy.style.scale = (1 + k * 0.25).toFixed(3); copy.style.pointerEvents = k > 0.6 ? "none" : ""; }
    if (thumbs) thumbs.style.opacity = cl01(1 - p * 5).toFixed(2);
    [L, Rh].forEach((h) => (h.style.pointerEvents = e > 0.5 ? "none" : ""));
    G0.flyBusy = p > 0.001 && p < 0.999;
    if (p >= 0.999) G0.flyLanded = true;
    const q = cl01((p - 0.18) / 0.82);
    NA.scrub(q, W / 2 + window.scrollX, stage.getBoundingClientRect().top + stage.offsetHeight / 2 + y, true);
  }
  on(window, "scroll", () => { if (!tick) tick = raf(update); }, { passive: true });
  on(window, "resize", measure);
  on(window, "load", measure); later(measure, 60); later(measure, 900); later(measure, 2500);
  measure();
})();

// Hero "runway" (the first design): scrolling walks through the looks, then the picture glides into New arrivals.
// Design 2 runway hero: scrolling walks through the looks; the front model steps forward, the next ones wait blurred behind.
(function () {
  const run = $("#mrun");
  if (!run || heroKind !== "runway") return;
  const imgs = $$(".m-img", run), lists = $$(".m-list", run), n = imgs.length;
  const no = $("[data-lookno]", run), nm = $("[data-lookname]", run), hr = $("[data-lookhref]", run), cur = $("[data-mcur]", run), bar = $(".m-bar", run);
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (k) => String(k).padStart(2, "0");
  let p = 0, target = 0, shown = -1, auto = 0;
  const sticky = () => window.innerWidth > 760;
  // Waiting looks peek out on the left, but never reach the headline.
  let gap = 17;
  const fit = () => { const f = imgs[0]; gap = sticky() && f ? Math.max(6, Math.min(22, (f.offsetLeft / f.offsetWidth) * 100 / 2.4)) : 17; };
  on(window, "resize", fit); fit();
  function paint() {
    imgs.forEach((el, i) => {
      const d = i - p;
      let x, s, o, b;
      if (d >= 0) { x = -d * gap; s = 1 - Math.min(d, 3) * 0.13; o = Math.max(0, 1 - d * 0.32); b = Math.min(d, 3) * 3.5; }
      else { x = -d * 40; s = 1 - d * 0.12; o = Math.max(0, 1 + d * 1.6); b = -d * 6; }
      el.style.transform = "translateX(" + x.toFixed(2) + "%) scale(" + s.toFixed(3) + ")";
      el.style.opacity = o.toFixed(3);
      el.style.filter = b > 0.05 ? "blur(" + b.toFixed(1) + "px)" : "none";
      el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      el.style.pointerEvents = Math.abs(d) < 0.5 ? "auto" : "none";
    });
    const k = Math.max(0, Math.min(n - 1, Math.round(p)));
    if (k !== shown) {
      shown = k;
      lists.forEach((l, i) => l.classList.toggle("on", i === k));
      if (no) no.textContent = pad(k + 1);
      if (cur) cur.textContent = pad(k + 1);
      if (nm && lists[k]) nm.textContent = lists[k].dataset.name;
      if (hr && lists[k]) hr.href = lists[k].dataset.href;
    }
    if (bar) bar.style.setProperty("--pr", (((p + 1) / n) * 100).toFixed(1) + "%");
  }
  function fromScroll() {
    if (!sticky()) return;
    const r = run.getBoundingClientRect(), total = run.offsetHeight - run.querySelector(".m-stage").offsetHeight;
    target = total > 0 ? Math.min(n - 1, Math.max(0, (-r.top) / total * (n - 1) * 1.08)) : 0;
  }
  function loop() { const over = run.getBoundingClientRect().bottom < window.innerHeight - 40; p += (target - p) * (rm || over ? 1 : 0.12); if (Math.abs(target - p) < 0.001) p = target; paint(); raf(loop); }
  on(window, "scroll", fromScroll, { passive: true });
  on(window, "resize", fromScroll);
  $$("[data-mstep]", run).forEach((b) => on(b, "click", () => {
    const k = Math.max(0, Math.min(n - 1, Math.round(target) + +b.dataset.mstep));
    if (sticky()) { const total = run.offsetHeight - run.querySelector(".m-stage").offsetHeight; const y = run.getBoundingClientRect().top + window.scrollY + (k / ((n - 1) * 1.08 || 1)) * total; window.scrollTo({ top: y, behavior: "smooth" }); }
    else { target = k; clearInterval(auto); }
  }));
  if (!sticky() && !rm && n > 1) auto = every(() => { target = (Math.round(target) + 1) % n; }, 4200);
  fromScroll(); p = target; paint(); raf(loop);
})();
// Design 2: after the last look, the hero picture glides down and settles into the first New arrivals card.
(function () {
  const run = $("#mrun");
  if (!run || heroKind !== "runway" || RM) return;
  const stage = $(".m-stage", run), box = $(".m-imgs", run), last = $$(".m-img img", run).pop();
  if (!stage || !box || !last) return;
  const fly = document.createElement("div"), fi = document.createElement("img");
  fly.className = "m-fly"; fi.alt = ""; fi.src = last.currentSrc || last.src; fly.appendChild(fi); document.body.appendChild(fly); bin.push(() => fly.remove());
  const doc = (el) => { let x = 0, y = 0, e = el; while (e) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight }; };
  let G = null, tick = 0;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  function measure() {
    const tg = $(".m-sec .mc .mc-im img");
    if (!tg || window.innerWidth <= 760) { G = null; G0.flyOn = false; fly.style.opacity = "0"; if (sec) { sec.style.marginTop = ""; scrub(1); } fade(0); return; }
    G0.flyOn = true;
    // The picture leaves an empty hero behind it, so New arrivals moves up into that space.
    if (sec) sec.style.marginTop = -Math.round(stage.offsetHeight * 0.44) + "px";
    const R = doc(run), S = doc(stage), B = doc(box), T = doc(tg), H = window.innerHeight;
    const fr = last.parentNode.offsetWidth, w = last.offsetWidth || fr * 0.7, endTop = R.y + R.h - S.h + (B.y - S.y);
    const tw = T.w;
    G = { sx: B.x + last.parentNode.offsetLeft + (fr - w) / 2, sy: endTop, sw: w, sh: B.h, tx: T.x + (T.w - tw) / 2, ty: T.y, tw: tw, th: T.h, s0: R.y + R.h - S.h, s1: Math.max(R.y + R.h - S.h + 120, T.y - H * 0.3) };
    C = bento ? $$(":scope > .mc", bento).map((el) => { const d = doc(el); return { el: el, x: d.x + d.w / 2, y: d.y + d.h / 2 }; }) : [];
    update();
  }
  // New arrivals is drawn by the scroll itself: while the picture moves, the cards come out of it and settle in place.
  const bento = $(".m-bento"), sec = bento && bento.closest("section");
  const cl01 = (t) => Math.max(0, Math.min(1, t)), out3 = (t) => 1 - Math.pow(1 - t, 3);
  let C = [], done = null, dirty = false;
  const px = (el, o, tr) => { el.style.opacity = o; el.style.translate = tr || ""; };
  const side = [$(".m-copy", run), $(".m-side", run), box].filter(Boolean);
  const fade = (q) => side.forEach((x) => { const o = cl01(1 - q * 2.4); x.style.opacity = o >= 1 ? "" : o.toFixed(2); x.style.pointerEvents = o < 0.3 ? "none" : ""; });
  function scrub(q, fx, fy) {
    if (!sec) return;
    C.forEach((o) => o.el.classList.remove("rv", "up"));
    if (q >= 0.999) {
      if (done === true) return;
      done = true; dirty = true; sec.classList.remove("scrub");
      C.forEach((o) => { o.el.style.opacity = o.el.style.translate = o.el.style.scale = o.el.style.rotate = ""; });
      $$(".m-head > *,.m-nas", sec).forEach((x) => px(x, ""));
      return;
    }
    done = false; sec.classList.add("scrub");
    if (dirty && q < 0.2) { dirty = false; if (G0.naReset) G0.naReset(); }
    C.forEach((o, i) => {
      const s = o.el.style;
      if (!i) { s.opacity = cl01((q - 0.8) / 0.2).toFixed(2); return; }
      const k = out3(cl01((q - 0.08 - (i - 1) * 0.09) / 0.55)), r = 1 - k;
      s.opacity = cl01(k * 1.8).toFixed(2);
      s.translate = ((fx - o.x) * r).toFixed(1) + "px " + ((fy - o.y) * r).toFixed(1) + "px";
      s.scale = (0.35 + 0.65 * k).toFixed(3);
      s.rotate = ((i % 2 ? -9 : 9) * r).toFixed(2) + "deg";
    });
    $$(".m-head > *", sec).forEach((x, i) => { const k = out3(cl01((q - 0.1 - i * 0.08) / 0.4)); px(x, k.toFixed(2), "0 " + (30 * (1 - k)).toFixed(1) + "px"); });
    const nl = $(".m-nas", sec); if (nl) { const k = out3(cl01((q - 0.45) / 0.45)); px(nl, k.toFixed(2), (-50 * (1 - k)).toFixed(1) + "px 0"); }
  }
  function update() {
    tick = 0;
    if (!G) return;
    const q = ST.q(Math.max(0, Math.min(1, (window.scrollY - G.s0) / (G.s1 - G.s0)))), e = Math.sin(q * Math.PI / 2);
    last.style.visibility = q > 0.001 ? "hidden" : "";
    const back = last.parentNode.querySelector(".m-fr"); if (back) back.style.opacity = String(Math.max(0, 1 - q * 2.6).toFixed(2));
    fade(q);
    G0.flyBusy = q > 0.001 && q < 0.999;
    if (q >= 0.999) G0.flyLanded = true;
    if (q <= 0.001) { fly.style.transition = "none"; fly.style.opacity = "0"; scrub(0, G.sx + G.sw / 2, G.sy + G.sh / 2); return; }
    const z = ease(Math.min(1, q / 0.6)), x = lerp(G.sx, G.tx, e), y = lerp(G.sy, G.ty, e), w = lerp(G.sw, G.tw, z), h = lerp(G.sh, G.th, z), f = 0;
    scrub(q, x + w / 2, y + h / 2);
    fly.style.width = w.toFixed(1) + "px"; fly.style.height = h.toFixed(1) + "px";
    fly.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
    if (q >= 0.999) { fly.style.transition = "opacity .22s ease"; fly.style.opacity = "0"; } else { fly.style.transition = "none"; fly.style.opacity = "1"; }
    fi.style.objectPosition = "50% " + lerp(20, 50, e).toFixed(0) + "%";
    const m = "linear-gradient(90deg,transparent," + "#000 " + f.toFixed(1) + "%,#000 " + (100 - f).toFixed(1) + "%,transparent)," + "linear-gradient(#000,#000)";
    fi.style.webkitMaskImage = m; fi.style.maskImage = m; fi.style.webkitMaskComposite = "source-in"; fi.style.maskComposite = "intersect";
  }
  const ST = makeSettle(update);
  on(window, "scroll", () => { if (!tick) tick = raf(update); ST.poke(); }, { passive: true });
  on(window, "resize", measure);
  on(window, "load", measure); later(measure, 60); later(measure, 900); later(measure, 2500);
  on(last, "load", measure);
  measure();
})();

// Design 2: product cards flip to show other products — one by one, then all together, again and again.
(function () {
  const tpl = $("#mpool");
  if (!tpl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const byId = {};
  $$("article[data-pid]", tpl.content).forEach((a) => { byId[a.dataset.pid] = a; });
  const preload = (src) => new Promise((r) => { if (!src) return r(); const im = new Image(); im.onload = im.onerror = () => r(); im.src = src; setTimeout(r, 2500); });
  async function flip(card, id, loaded) {
    if (!id) return;
    if (!loaded) { const src = byId[id].querySelector("img"); await preload(src && src.getAttribute("src")); }
    const P = "perspective(1400px) ";
    await card.animate([{ transform: P + "rotateY(0deg)" }, { transform: P + "rotateY(90deg)" }], { duration: 300, easing: "cubic-bezier(.55,0,.8,.4)" }).finished;
    card.innerHTML = byId[id].innerHTML; card.dataset.pid = id;
    badges();
    await card.animate([{ transform: P + "rotateY(-90deg)" }, { transform: P + "rotateY(0deg)" }], { duration: 380, easing: "cubic-bezier(.2,.6,.35,1)" }).finished;
  }
  // Best sellers: the new product is revealed by a curtain that wipes up from the bottom with a light line on its edge,
  // the new photo settles from a slow zoom and the old card sinks back. Text rises in after the photo.
  async function reveal(card, id, delay) {
    if (!id) return;
    if (delay) await sleep(delay);
    const cs = getComputedStyle(card), bg = getComputedStyle(document.body).backgroundColor;
    const nu = document.createElement("div"); nu.className = "mc-rv"; nu.innerHTML = byId[id].innerHTML;
    nu.style.padding = cs.padding; nu.style.background = bg;
    const sh = document.createElement("i"); sh.className = "mc-sh";
    card.appendChild(nu); card.appendChild(sh);
    const ease = "cubic-bezier(.76,0,.24,1)", D = 820;
    const old = card.querySelector(":scope > .mc-im");
    if (old) old.animate([{ transform: "scale(1)", filter: "brightness(1)" }, { transform: "scale(.9)", filter: "brightness(.55)" }], { duration: D, easing: ease, fill: "forwards" });
    const img = nu.querySelector(".mc-im img:not(.bk)") || nu.querySelector(".mc-im img");
    if (img) img.animate([{ transform: "scale(1.28)" }, { transform: "scale(1.05)" }], { duration: D + 500, easing: "cubic-bezier(.2,.7,.2,1)", fill: "forwards" });
    $$(".mc-bd, .mc-c, .mc-tag", nu).forEach((el, i) => el.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: D * 0.55 + i * 70, easing: "cubic-bezier(.2,.7,.3,1)", fill: "backwards" }));
    sh.animate([{ top: "100%", opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { top: "0%", opacity: 0 }], { duration: D, easing: ease, fill: "forwards" });
    await nu.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: D, easing: ease, fill: "forwards" }).finished;
    await sleep(520);
    card.innerHTML = byId[id].innerHTML; card.dataset.pid = id;
    badges();
  }
  // Simple per-card changes used by New arrivals and Best sellers (chosen in Admin > Design).
  async function swapCard(card, id, kind, delay) {
    if (!id) return;
    if (delay) await sleep(delay);
    if (kind === "flip") return flip(card, id, true);
    if (kind === "reveal") return reveal(card, id);
    const put = () => { card.innerHTML = byId[id].innerHTML; card.dataset.pid = id; badges(); };
    if (kind === "slide") {
      await card.animate([{ transform: "translateX(0)", opacity: 1, filter: "blur(0)" }, { transform: "translateX(-70px)", opacity: 0, filter: "blur(4px)" }], { duration: 330, easing: "cubic-bezier(.6,0,.9,.5)" }).finished;
      card.style.opacity = "0"; put();
      await card.animate([{ transform: "translateX(90px)", opacity: 0, filter: "blur(4px)" }, { transform: "translateX(0)", opacity: 1, filter: "blur(0)" }], { duration: 520, easing: "cubic-bezier(.2,.75,.25,1)" }).finished;
      card.style.opacity = ""; return;
    }
    // zoom: the old card sinks and blurs away, the new one comes forward out of a soft blur
    await card.animate([{ transform: "scale(1)", opacity: 1, filter: "blur(0)" }, { transform: "scale(.82)", opacity: 0, filter: "blur(8px)" }], { duration: 320, easing: "cubic-bezier(.5,0,.9,.6)" }).finished;
    card.style.opacity = "0"; put();
    await card.animate([{ transform: "scale(1.18)", opacity: 0, filter: "blur(10px)" }, { transform: "scale(1)", opacity: 1, filter: "blur(0)" }], { duration: 560, easing: "cubic-bezier(.2,.75,.25,1)" }).finished;
    card.style.opacity = "";
  }
  // New arrivals: the 5 cards are one side of a box; the box turns to its next side, which holds the next 5 products.
  async function cube(grid, cards, ids) {
    const host = grid.parentElement;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    const W = grid.offsetWidth, h = W / 2;
    const old = grid.cloneNode(true);
    old.removeAttribute("data-groups"); old.removeAttribute("data-names"); old.removeAttribute("id"); old.setAttribute("aria-hidden", "true");
    old.style.cssText = "position:absolute;left:" + grid.offsetLeft + "px;top:" + grid.offsetTop + "px;width:" + W + "px;height:" + grid.offsetHeight + "px;margin:0;pointer-events:none;z-index:2;backface-visibility:hidden";
    host.appendChild(old);
    cards.forEach((card, i) => { if (ids[i] && ids[i] !== card.dataset.pid) { card.innerHTML = byId[ids[i]].innerHTML; card.dataset.pid = ids[i]; } });
    badges();
    const P = "perspective(" + Math.round(W * 2.4) + "px) ", T = (a) => P + "translateZ(" + (-h).toFixed(0) + "px) rotateY(" + a + "deg) translateZ(" + h.toFixed(0) + "px)";
    const ease = "cubic-bezier(.65,0,.35,1)", D = 1150;
    grid.style.backfaceVisibility = "hidden";
    old.animate([{ transform: T(0), filter: "brightness(1)" }, { transform: T(-90), filter: "brightness(.3)" }], { duration: D, easing: ease, fill: "forwards" });
    await grid.animate([{ transform: T(90), filter: "brightness(.3)" }, { transform: T(0), filter: "brightness(1)" }], { duration: D, easing: ease }).finished;
    old.remove(); grid.style.backfaceVisibility = "";
  }
  const canHover = window.matchMedia("(hover: hover)").matches;
  const held = (g) => canHover && g.matches(":hover");
  const flyOk = () => !G0.flyBusy && (!G0.flyOn || G0.flyLanded);
  // Best sellers: 4 of one category, each card turns one by one to 4 more of it, then all 4 turn to the next category.
  $$("[data-seq]").forEach((grid) => {
    const cat = grid.dataset.seq.split("|"), groups = grid.dataset.groups.split("|").map((g) => g.split(",").filter((id) => byId[id]));
    const cards = $$(":scope > article.mc", grid);
    if (groups.length < 2 || !cards.length) return;
    let seen = false, gone = false, gi = 0;
    observer((es) => { const r = es[es.length - 1]; seen = r.intersectionRatio >= 0.25; if (!r.isIntersecting) gone = true; }, { threshold: [0, 0.25] }).observe(grid);
    const put = (card, id) => { card.innerHTML = byId[id].innerHTML; card.dataset.pid = id; };
    // Waits until the row is in view. Returns true when the visitor left and came back: start again from the first category.
    const wait = async () => { let again = false; while (!seen || document.hidden || held(grid)) { if (gone && !seen) { gone = false; again = true; gi = 0; groups[0].forEach((id, i) => { if (cards[i]) put(cards[i], id); }); badges(); } await sleep(150); } if (!again) gone = false; return again; };
    (async function run() {
      await wait(); await sleep(1500);
      for (;;) {
        if (await wait()) { await sleep(1500); continue; }
        const n = (gi + 1) % groups.length, g = groups[n];
        await Promise.all(g.map((id) => { const im = byId[id].querySelector("img"); return preload(im && im.getAttribute("src")); }));
        if (cat[n] === cat[gi]) {
          let back = false;
          for (let i = 0; i < g.length && cards[i]; i++) { if (await wait()) { back = true; break; } await swapCard(cards[i], g[i], grid.dataset.anim || "reveal"); await sleep(600); }
          if (back) { await sleep(1500); continue; }
        } else await Promise.all(g.map((id, i) => (cards[i] ? swapCard(cards[i], id, grid.dataset.anim || "reveal", i * 130) : null)));
        gi = n;
        await sleep(1700);
      }
    })();
  });
  $$("[data-groups]:not([data-seq])").forEach((grid) => {
    const names = (grid.dataset.names || "").split("|"), labels = $$("[data-nasec]", grid.closest("section"));
    const groups = grid.dataset.groups.split("|").map((g) => g.split(",").filter((id) => byId[id])).filter((g) => g.length);
    const cards = $$(":scope > article.mc", grid);
    if (groups.length < 2 || !cards.length) return;
    let seen = false, gi = 0;
    observer((es) => { seen = es[0].isIntersecting; }, { threshold: 0.2 }).observe(grid);
    const ready = async () => { while (!seen || document.hidden || !flyOk() || held(grid)) await sleep(200); };
    let fresh = 0;
    const put0 = () => { gi = 0; groups[0].forEach((id, i) => { if (cards[i] && cards[i].dataset.pid !== id) { cards[i].innerHTML = byId[id].innerHTML; cards[i].dataset.pid = id; } }); labels.forEach((el) => { el.textContent = names[0] || ""; }); badges(); };
    G0.naReset = () => { fresh = 1; put0(); };
    (async function run() {
      await sleep(600); await ready(); await sleep(1500);
      for (;;) {
        await ready();
        if (fresh) { fresh = 0; await sleep(1300); continue; }
        gi = (gi + 1) % groups.length;
        const g = groups[gi], nm = names[gi] || "";
        await Promise.all(g.map((id) => { const im = byId[id].querySelector("img"); return preload(im && im.getAttribute("src")); }));
        labels.forEach((el) => { if (el.textContent === nm) return; el.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(6px)" }], { duration: 280 }).finished.then(() => { el.textContent = nm; el.animate([{ opacity: 0, filter: "blur(6px)", letterSpacing: ".22em" }, { opacity: 1, filter: "blur(0)", letterSpacing: ".02em" }], { duration: 480, easing: "cubic-bezier(.2,.7,.3,1)" }); }); });
        const na = grid.dataset.anim || "cube";
        if (na === "cube") await cube(grid, cards, g);
        else await Promise.all(cards.map((card, i) => (g[i] && g[i] !== card.dataset.pid ? swapCard(card, g[i], na, na === "flip" ? 0 : i * 90) : null)));
        if (fresh) put0();
        await sleep(1500);
      }
    })();
  });
  $$("[data-flip]").forEach((grid) => {
    const pool = grid.dataset.flip.split(",").filter((id) => byId[id]);
    const cards = $$(":scope > article.mc", grid);
    if (cards.length < 2 || pool.length <= cards.length) return;
    let seen = false, ptr = 0;
    observer((es) => { seen = es[0].isIntersecting; }, { threshold: 0.15 }).observe(grid);
    const ready = async () => { while (!seen || document.hidden || held(grid)) await sleep(200); };
    const next = () => { const shown = cards.map((c) => c.dataset.pid); for (let k = 0; k < pool.length; k++) { const id = pool[(ptr + k) % pool.length]; if (!shown.includes(id)) { ptr = (ptr + k + 1) % pool.length; return id; } } return null; };
    (async function run() {
      await sleep(1500);
      for (;;) {
        for (const card of cards) { await ready(); await flip(card, next()); await sleep(820); }
        await ready(); await sleep(700);
        const ids = cards.map(() => next());
        await Promise.all(cards.map((card, i) => flip(card, ids[i])));
        await sleep(1500);
      }
    })();
  });
})();
// Design 2 deals: cards start face down (logo side) in one deck, shuffle like playing cards, deal out, turn over, then keep sliding.
(function () {
  const ul = $(".m-deck .m-hang");
  if (!ul) return;
  const wrap = ul.parentNode, orig = $$(":scope > li", ul);
  if (!orig.length) return;
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (rm) return;
  ul.classList.add("mq");
  orig.forEach((li) => { li.querySelector(".dk").classList.add("down"); li.style.opacity = "0"; });
  let W = 0, T = 0, last = 0, hover = false, started = false;
  const measure = () => { const gap = parseFloat(getComputedStyle(ul).columnGap) || 26; W = orig.reduce((a, li) => a + li.offsetWidth + gap, 0); };
  function fill() {
    measure();
    $$(":scope > li.cl", ul).forEach((x) => x.remove());
    const sets = Math.max(2, Math.ceil(wrap.offsetWidth / Math.max(W, 1)) + 1);
    for (let k = 0; k < sets; k++) orig.forEach((li) => { const c = li.cloneNode(true); c.classList.add("cl"); c.setAttribute("aria-hidden", "true"); $$("a", c).forEach((a) => a.setAttribute("tabindex", "-1")); ul.appendChild(c); });
  }
  function step(t) {
    const dt = last ? Math.min(64, t - last) : 16; last = t;
    if (!hover && !document.hidden) { T -= dt * 0.045; if (T <= -W) T += W; ul.style.transform = "translateX(" + T.toFixed(1) + "px)"; }
    raf(step);
  }
  async function play() {
    if (started) return; started = true;
    const cx = wrap.getBoundingClientRect().left + wrap.offsetWidth / 2;
    const xs = orig.map((li) => { const r = li.getBoundingClientRect(); return cx - (r.left + r.width / 2); });
    const rot = (i, k) => (((i * 7 + k * 5) % 9) - 4) * 1.2;
    const at = (i, dx, dy, r) => "translate(" + (xs[i] + dx).toFixed(1) + "px," + dy + "px) rotate(" + r.toFixed(1) + "deg)";
    const kind = wrap.dataset.anim || "shuffle";
    if (kind !== "shuffle") { await intro(kind, xs); fill(); $$(":scope > li.cl", ul).forEach((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 })); await sleep(700); orig.forEach((li) => { li.style.zIndex = ""; }); raf(step); return; }
    orig.forEach((li, i) => { li.style.zIndex = String(10 + i); li.style.opacity = ""; });
    const riffle = orig.map((li, i) => { const side = i % 2 ? 1 : -1; return li.animate([
      { transform: at(i, 0, 40, rot(i, 1)), opacity: 0 },
      { transform: at(i, 0, -i * 1.5, rot(i, 1)), opacity: 1, offset: 0.12 },
      { transform: at(i, side * 150, -6, side * 9), offset: 0.3 },
      { transform: at(i, side * 20, -i * 1.5, rot(i, 2)), offset: 0.46 },
      { transform: at(i, -side * 150, -6, -side * 9), offset: 0.64 },
      { transform: at(i, -side * 20, -i * 1.5, rot(i, 3)), offset: 0.8 },
      { transform: at(i, 0, -i * 1.5, 0) }
    ], { duration: 2000, easing: "ease-in-out", fill: "forwards" }).finished; });
    await Promise.all(riffle);
    for (let i = orig.length - 1; i >= 0; i--) {
      const li = orig[i], dk = li.querySelector(".dk");
      li.getAnimations().forEach((a) => a.cancel());
      li.style.zIndex = String(100 + (orig.length - i));
      setTimeout(() => dk.classList.remove("down"), 120);
      li.animate([
        { transform: at(i, 0, -i * 1.5, 0) },
        { transform: "translate(" + (xs[i] * 0.45).toFixed(1) + "px,-70px) rotate(" + (i % 2 ? 7 : -7) + "deg) scale(1.06)", offset: 0.55 },
        { transform: "translate(0,0) rotate(0deg) scale(1)" }
      ], { duration: 760, easing: "cubic-bezier(.25,.8,.3,1)" });
      await sleep(240);
    }
    fill();
    $$(":scope > li.cl", ul).forEach((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 }));
    await sleep(700);
    orig.forEach((li) => { li.style.zIndex = ""; });
    raf(step);
  }
  // Other openings (Admin > Design): rain = cards drop in one by one and turn over; fan = a hand of cards opens, then deals out;
  // wave = cards rise from below in a wave and turn over left to right.
  async function intro(kind, xs) {
    const n = orig.length, mid = (n - 1) / 2;
    orig.forEach((li, i) => { li.style.opacity = ""; li.style.zIndex = String(10 + i); });
    if (kind === "rain") {
      await Promise.all(orig.map((li, i) => sleep(i * 150).then(() => { setTimeout(() => li.querySelector(".dk").classList.remove("down"), 380); return li.animate([{ transform: "translateY(-520px) rotate(" + (i % 2 ? 14 : -14) + "deg)", opacity: 0 }, { transform: "translateY(18px) rotate(0deg)", opacity: 1, offset: 0.7 }, { transform: "translateY(-8px)", offset: 0.85 }, { transform: "translateY(0)" }], { duration: 900, easing: "cubic-bezier(.3,.6,.4,1)", fill: "backwards" }).finished; })));
    } else if (kind === "fan") {
      const at = (i, f) => "translate(" + (xs[i] + (i - mid) * 34 * f).toFixed(1) + "px," + (Math.abs(i - mid) * 6 * f - 30 * f) + "px) rotate(" + ((i - mid) * 8 * f).toFixed(1) + "deg)";
      await Promise.all(orig.map((li, i) => li.animate([{ transform: at(i, 0), opacity: 0 }, { transform: at(i, 0), opacity: 1, offset: 0.2 }, { transform: at(i, 1), opacity: 1 }], { duration: 1100, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }).finished));
      await sleep(350);
      for (let i = 0; i < n; i++) {
        const li = orig[i]; li.getAnimations().forEach((a) => a.cancel());
        setTimeout(() => li.querySelector(".dk").classList.remove("down"), 160);
        li.animate([{ transform: at(i, 1) }, { transform: "translate(" + (xs[i] * 0.4).toFixed(1) + "px,-50px) rotate(0deg) scale(1.05)", offset: 0.5 }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.25,.8,.3,1)" });
        await sleep(170);
      }
      await sleep(600);
    } else {
      await Promise.all(orig.map((li, i) => sleep(i * 110).then(() => { setTimeout(() => li.querySelector(".dk").classList.remove("down"), 420); return li.animate([{ transform: "translateY(160px) scale(.9)", opacity: 0 }, { transform: "translateY(-26px) scale(1.03)", opacity: 1, offset: 0.6 }, { transform: "translateY(0) scale(1)" }], { duration: 850, easing: "cubic-bezier(.25,.8,.3,1)", fill: "backwards" }).finished; })));
    }
  }
  observer((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); play(); } }, { threshold: 0.35 }).observe(wrap);
  on(wrap, "mouseenter", () => { hover = true; });
  on(wrap, "mouseleave", () => { hover = false; last = 0; });
  on(window, "resize", () => { if (started) fill(); });
})();
// Design 2 banners: switch every 2 seconds.
(function () {
  const box = $("[data-promo]");
  if (!box) return;
  const sl = $$(".m-ps", box), dots = $$("[data-pdot]", box);
  if (sl.length < 2) return;
  let k = 0, t = 0;
  const show = (n) => { k = (n + sl.length) % sl.length; sl.forEach((x, i) => { x.classList.toggle("on", i === k); const a = $("a", x); if (a) a.tabIndex = i === k ? 0 : -1; }); dots.forEach((d, i) => d.classList.toggle("on", i === k)); };
  const go = () => { clearInterval(t); if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) t = every(() => { if (!document.hidden) show(k + 1); }, 2000); };
  dots.forEach((d) => on(d, "click", () => { show(+d.dataset.pdot); go(); }));
  go();
})();

  // Shop the look: dots highlight their piece.
  $$("[data-dot]").forEach((d) => on(d, "click", () => {
    const i = d.dataset.dot;
    $$("[data-dot]").forEach((x) => x.classList.toggle("on", x === d));
    $$("[data-dotli]").forEach((li) => li.classList.toggle("hl", li.dataset.dotli === i));
    const li = $('[data-dotli="' + i + '"]'); if (li && window.innerWidth < 900) li.scrollIntoView({ behavior: "smooth", block: "center" });
  }));

  // Scroll-reveal: every card type enters differently.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const mark = (els, kind, step) => els.forEach((el, i) => { el.classList.add("rv", kind); el.style.setProperty("--rd", ((i % 4) * step).toFixed(2) + "s"); });
    mark($$(".m-bento > .mc, .m-grid4 > .mc"), "up", 0.1);
    mark($$(".m-cats > li"), "swing", 0.1);
    mark($$(".m-trust li, .m-stats li, .m-vals li"), "drop", 0.08);
    mark($$(".m-head, .m-big"), "up", 0);
    const io = observer((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    $$(".rv").forEach((el) => io.observe(el));
  }
  badges();

  return () => { alive = false; ac.abort(); timers.forEach(clearTimeout); bin.forEach((f) => f()); };
}

/* ---------------- "Add to bag": a paper bag rises, the product flies in and is packed, then the bag flies to the cart ---------------- */
const cuts = {};
/** Product photo on a plain background → only the product itself (transparent PNG). */
function plainCut(im) {
  try {
    const nw = im.naturalWidth, nh = im.naturalHeight, k = Math.min(1, 340 / Math.max(nw, nh)), w = Math.round(nw * k), h = Math.round(nh * k);
    if (!w || !h) return "";
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), p = d.data, edge = [];
    for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
    const mid = [0, 1, 2].map((ch) => edge.map((i) => p[i * 4 + ch]).sort((a, b) => a - b)[edge.length >> 1]);
    const far = (i) => Math.max(Math.abs(p[i * 4] - mid[0]), Math.abs(p[i * 4 + 1] - mid[1]), Math.abs(p[i * 4 + 2] - mid[2]));
    if (edge.filter((i) => far(i) < 34).length < edge.length * 0.93) return "";
    const seen = new Uint8Array(w * h), st = edge.filter((i) => far(i) < 34); st.forEach((i) => { seen[i] = 1; });
    while (st.length) { const i = st.pop(), x = i % w; [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w].forEach((j) => { if (j >= 0 && j < w * h && !seen[j] && far(j) < 34) { seen[j] = 1; st.push(j); } }); }
    let x0 = w, y0 = h, x1 = 0, y1 = 0, n = 0;
    for (let i = 0; i < w * h; i++) { if (seen[i]) p[i * 4 + 3] = 0; else { n++; const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (n < w * h * 0.03 || n > w * h * 0.9) return "";
    g.putImageData(d, 0, 0);
    const o = document.createElement("canvas"); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext("2d").drawImage(cv, -x0, -y0); return o.toDataURL("image/png");
  } catch (e) { return ""; }
}
const small = (u) => sized(u, 360);
function getCut(id, url) {
  if (!cuts[id]) cuts[id] = new Promise((r) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => { const u = plainCut(im); if (!u) return r(null); const j = new Image(); j.onload = () => r(j); j.onerror = () => r(null); j.src = u; };
    im.onerror = () => r(null);
    im.src = small(url);
  });
  return cuts[id];
}
export const warmCut = (id, url) => { if (id && url) getCut(id, url); };

let bagBusy = false;
/** mode "add": the bag flies to the cart. mode "buy": commit runs as soon as the bag is packed. commit(true) = no animation was played. */
export function bagFx(src, mode, commit, pid) {
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (rm || bagBusy || !document.body.animate) { commit(true); return; }
  bagBusy = true;
  const vw = window.innerWidth, vh = window.innerHeight;
  const W = Math.round(Math.min(210, vw * 0.46)), H = Math.round(W * 1.16), D = Math.round(W * 0.42);
  const left = vw / 2 - W / 2 - W * 0.06, top = vh * 0.5 - H / 2;
  const fx = document.createElement("div"); fx.className = "bfx";
  const rope = '<i class="rope"></i>';
  fx.innerHTML = '<div class="bfx-bg"></div><div class="bag" style="width:' + W + 'px;height:' + H + 'px;left:' + left + 'px;top:' + top + 'px"><div class="bsh"></div><div class="b3" style="--w:' + W + 'px;--h:' + H + 'px;--d:' + D + 'px">'
    + '<div class="fc bbk">' + rope + '</div><div class="fc bl"><span class="side">vestures.online</span></div><div class="fc br"><span class="side">vestures.online</span></div><div class="fc bo"></div>'
    + '<div class="fc ft">' + rope + '<i class="eye e1"></i><i class="eye e2"></i><div class="hem"></div><img class="lg" src="/brand/vestures-logo.png" alt=""><small>Dress sharp. Lead with confidence.</small></div></div></div>';
  document.body.appendChild(fx);
  const bag = fx.querySelector(".bag"), b3 = fx.querySelector(".b3"), bg = fx.querySelector(".bfx-bg");
  bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: "forwards" });
  const finish = () => { try { fx.remove(); } catch (e) {} bagBusy = false; };
  const fly = () => {
    const cart = [...document.querySelectorAll("[data-cart-target]")].find((a) => a.getBoundingClientRect().width > 0);
    if (!cart) { commit(false); bag.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }).onfinish = finish; return; }
    const cr = cart.getBoundingClientRect();
    const dx = cr.left + cr.width / 2 - (left + W / 2), dy = cr.top + cr.height / 2 - (top + H / 2);
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: "forwards" });
    const a = bag.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + (dx * 0.4).toFixed(0) + "px," + (dy * 0.5 - 40).toFixed(0) + "px) scale(.6)", opacity: 1, offset: 0.5 }, { transform: "translate(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px) scale(.08)", opacity: 0.5 }], { duration: 520, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" });
    commit(false);
    a.onfinish = () => { finish(); cart.classList.remove("cart-bump"); void cart.offsetWidth; cart.classList.add("cart-bump"); };
  };
  const pack = () => {
    const sq = bag.animate([{ transform: "scale(1,1)" }, { transform: "scale(1.05,.93)" }, { transform: "scale(.98,1.04)" }, { transform: "scale(1,1)" }], { duration: 280, easing: "ease-out" });
    sq.onfinish = () => { if (mode === "buy") { commit(false); setTimeout(finish, 1500); } else fly(); };
  };
  const rise = bag.animate([{ transform: "translateY(" + (vh - top + 60) + "px)" }, { transform: "translateY(0)" }], { duration: 430, easing: "cubic-bezier(.2,1.1,.3,1)", fill: "forwards" });
  rise.onfinish = async () => {
    const cut = src ? await Promise.race([getCut(pid, src.currentSrc || src.src), new Promise((r) => setTimeout(() => r(null), 1500))]) : null;
    if (!src || !src.isConnected) { pack(); return; }
    // Photos with a real background can't be cut out: the photo itself flies in as a small print.
    const q = src.getBoundingClientRect(), nw = cut ? cut.naturalWidth : 3, nh = cut ? cut.naturalHeight : 4, f = Math.min(q.width * 0.9 / nw, q.height * 0.9 / nh), pw = nw * f, ph = nh * f, kind = cut ? "" : " photo";
    const r = { left: q.left + (q.width - pw) / 2, top: q.top + (q.height - ph) / 2 };
    const sc = Math.min(W * 0.62 / pw, H * 0.62 / ph), w2 = pw * sc, h2 = ph * sc;
    const sx = r.left - left + pw / 2, sy = r.top - top + ph / 2;
    const cx = W / 2, cy = H * 0.1 - h2 / 2 - 6;
    const flat = new Image(); flat.src = cut ? cut.src : small(src.currentSrc || src.src); flat.className = "bp" + kind;
    flat.style.cssText = "left:" + (r.left - left) + "px;top:" + (r.top - top) + "px;width:" + pw + "px;height:" + ph + "px";
    bag.appendChild(flat);
    const t1 = "translate(" + (cx - sx).toFixed(1) + "px," + (cy - sy).toFixed(1) + "px) scale(" + sc.toFixed(3) + ") rotate(0deg)";
    flat.animate([{ transform: "translate(0,0) scale(1) rotate(0deg)" }, { transform: "translate(" + ((cx - sx) * 0.5).toFixed(1) + "px," + ((cy - sy) * 0.6 - 50).toFixed(1) + "px) scale(" + ((1 + sc) / 2).toFixed(3) + ") rotate(-8deg)", offset: 0.5 }, { transform: t1 }], { duration: 480, easing: "cubic-bezier(.3,.7,.3,1)", fill: "forwards" }).onfinish = () => {
      const p3 = new Image(); p3.src = flat.src; p3.className = "bp3" + kind;
      p3.style.cssText = "left:" + (cx - w2 / 2) + "px;top:" + (cy - h2 / 2) + "px;width:" + w2 + "px;height:" + h2 + "px";
      b3.appendChild(p3); flat.remove();
      const drop = (H * 0.34 + h2 / 2) - cy;
      p3.animate([{ transform: "translateY(0)" }, { transform: "translateY(" + drop.toFixed(1) + "px)" }], { duration: 360, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }).onfinish = pack;
    };
  };
}
