"use strict";
// Black-box harness: runs app.js in a vm sandbox with a fake DOM, recording
// canvases, a manual clock and seeded randomness. No npm dependencies.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const APP_PATH = process.env.APP_JS || path.join(__dirname, "..", "app.js");

// Real pixel sizes of the assets (see assets/*.webp).
const IMAGE_SIZES = {
  "taipei101-v7-main.webp": [941, 1672],
  "breeze-nanshan-11923.webp": [900, 1599],
  "cathay-19f-reference.webp": [900, 1599],
  "wtc-reference.webp": [850, 1510],
  "v12-breeze-night-12413.webp": [900, 1200],
  "v12-cathay-night-12410.webp": [900, 1606],
  "v12-wtc-exit4-night-12412.webp": [900, 1203],
  "v12-rainy-street-night-12411.webp": [900, 1612],
};

// Same order as the buttons in index.html.
const VIEW_IDS = ["main", "breeze", "cathay", "wtc", "breeze-night", "cathay-night", "wtc-exit4", "rain-night"];

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const focusLog = [];
function makeElement(id, extra) {
  const listeners = {};
  const classes = new Set();
  const attrs = {};
  const el = {
    id,
    textContent: "",
    style: {},
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      toggle: (c, on) => { (on === undefined ? !classes.has(c) : on) ? classes.add(c) : classes.delete(c); },
      contains: (c) => classes.has(c),
    },
    setAttribute: (k, v) => { attrs[k] = String(v); },
    getAttribute: (k) => (k in attrs ? attrs[k] : null),
    removeAttribute: (k) => { delete attrs[k]; },
    focus: () => { focusLog.push(id); },
    addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); },
    dispatch: (type, ev) => { (listeners[type] || []).forEach((fn) => fn(ev || {})); },
    click: () => el.dispatch("click", {}),
  };
  return Object.assign(el, extra);
}

function makeContext(name, log, clock) {
  const state = { fillStyle: "#000", globalAlpha: 1, globalCompositeOperation: "source-over", filter: "none" };
  // #fx draws thousands of particles per frame; only count its arcs per timestamp.
  const record = log.arcCounts
    ? (op) => (op === "arc" ? (x, y) => { const m = log.arcCounts; m.set(clock.now, (m.get(clock.now) || 0) + 1); if (x > log.maxArcX) log.maxArcX = x; if (y > log.maxArcY) log.maxArcY = y; } : () => {})
    : (op) => (...args) => { log.push({ ctx: name, op, args, t: clock.now }); };
  const ctx = new Proxy(state, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === "createLinearGradient" || prop === "createRadialGradient") return () => ({ addColorStop() {} });
      if (prop === "measureText") return () => ({ width: 10 });
      return record(prop);
    },
    set(target, prop, value) { target[prop] = value; return true; },
  });
  return ctx;
}

function makeCanvas(name, log, clock) {
  const canvas = makeElement(name, { width: 300, height: 150 });
  const ctx = makeContext(name, log, clock);
  canvas.getContext = () => ctx;
  canvas.__isCanvas = true;
  return canvas;
}

/**
 * @param {object} opts
 * @param {string} [opts.search]   location.search, e.g. "?t=15"
 * @param {number} [opts.width]    viewport width (CSS px)
 * @param {number} [opts.height]   viewport height (CSS px)
 * @param {boolean} [opts.imagesFail] every image fires onerror
 * @param {number} [opts.seed]
 */
function createApp(opts = {}) {
  const width = opts.width || 390;
  const height = opts.height || 844;
  const startMs = Date.parse("2026-12-31T23:00:00+08:00");
  const clock = { now: startMs };
  const log = [];

  // ── timers ──
  let timerSeq = 0;
  const timers = new Map(); // id -> {at, fn, every}
  const rafs = new Map();
  const setTimeoutF = (fn, ms) => { const id = ++timerSeq; timers.set(id, { at: clock.now + Math.max(0, ms || 0), fn }); return id; };
  const setIntervalF = (fn, ms) => { const id = ++timerSeq; timers.set(id, { at: clock.now + ms, fn, every: ms }); return id; };
  const clearTimer = (id) => { timers.delete(id); };
  const raf = (fn) => { const id = ++timerSeq; rafs.set(id, fn); return id; };
  const caf = (id) => { rafs.delete(id); };

  function runTimersUntil(t) {
    for (;;) {
      let nextId = null, next = null;
      for (const [id, tm] of timers) if (tm.at <= t && (!next || tm.at < next.at || (tm.at === next.at && id < nextId))) { next = tm; nextId = id; }
      if (!next) break;
      clock.now = Math.max(clock.now, next.at);
      if (next.every) next.at += next.every; else timers.delete(nextId);
      next.fn();
    }
  }

  // ── DOM ──
  const fxLog = { arcCounts: new Map(), maxArcX: -Infinity, maxArcY: -Infinity }, bgLog = [];
  const elements = {};
  ["seg-probe", "video-modal", "video-frame", "video-close", "video-title", "video-external", "btn-stop", "timer", "sub", "happy", "hint", "big-num", "debug", "fallback-label", "view-status", "view-switcher", "btn-climax", "btn-preview"]
    .forEach((id) => { elements[id] = makeElement(id); });
  elements["seg-probe"].getBoundingClientRect = () => ({ width: opts.segmentWidth || width, height: opts.segmentHeight || 0 });
  elements["btn-preview"].textContent = "▶ 預覽倒數";
  elements.bg = makeCanvas("bg", bgLog, clock);
  elements.fx = makeCanvas("fx", fxLog, clock);
  const VIDEO_IDS = ["UX3xr3rY6v4", "wziGuHAZyeQ", "BtuUaZfaWv8", "F8d3zBT_fsU", "HL8GsZOqEZg"];
  const videoLinks = VIDEO_IDS.map((v) => makeElement("video-" + v, { dataset: { video: v }, click() { const ev = { prevented: false, preventDefault() { ev.prevented = true; } }; this.dispatch("click", ev); return ev; } }));
  const viewButtons = VIEW_IDS.map((v) => makeElement("view-" + v, { dataset: { view: v } }));
  const docListeners = {};
  const offscreenLog = [];

  const document = {
    hidden: false,
    getElementById: (id) => elements[id] || null,
    querySelectorAll: (sel) => (sel === "[data-view]" ? viewButtons : sel === "[data-video]" ? videoLinks : []),
    createElement: (tag) => (tag === "canvas" ? makeCanvas("offscreen", offscreenLog, clock) : makeElement(tag)),
    addEventListener: (type, fn) => { (docListeners[type] = docListeners[type] || []).push(fn); },
  };

  const imagesCreated = [];
  class FakeImage {
    constructor() { this.onload = null; this.onerror = null; this.naturalWidth = 0; this.naturalHeight = 0; imagesCreated.push(this); }
    set src(url) {
      this._src = url;
      const file = String(url).split("/").pop();
      const size = IMAGE_SIZES[file];
      setTimeoutF(() => {
        if (opts.imagesFail || !size) { this.onerror && this.onerror(); return; }
        this.naturalWidth = size[0]; this.naturalHeight = size[1];
        this.onload && this.onload();
      }, 20);
    }
    get src() { return this._src; }
  }

  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(clock.now); }
    static now() { return clock.now; }
  }

  const search = opts.search || "";
  const href = "https://example.test/" + search;
  const winListeners = {};
  const sandboxMath = Object.create(Math);
  sandboxMath.random = mulberry32(opts.seed || 12345);

  const window = {
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: opts.dpr || 1,
    matchMedia: (q) => ({ matches: /vertical-viewport-segments/.test(String(q)) ? !!opts.segmentHeight : /horizontal-viewport-segments/.test(String(q)) ? !!opts.segmentWidth : false }),
    addEventListener: (type, fn) => { (winListeners[type] = winListeners[type] || []).push(fn); },
  };
  const sandbox = {
    window, document,
    navigator: {
      userAgent: opts.userAgent || "Mozilla/5.0 (X11; Linux x86_64) Chrome/130",
      maxTouchPoints: opts.maxTouchPoints || 0,
    },
    location: { search, href },
    history: { replaceState() {} },
    URL, URLSearchParams,
    Image: FakeImage,
    Date: FakeDate,
    Math: sandboxMath,
    performance: { now: () => clock.now - startMs },
    setTimeout: setTimeoutF, clearTimeout: clearTimer,
    setInterval: setIntervalF, clearInterval: clearTimer,
    requestAnimationFrame: raf, cancelAnimationFrame: caf,
    Float32Array, Uint8Array, Uint16Array, Int32Array,
    console,
  };
  Object.assign(window, sandbox, { window });
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(APP_PATH, "utf8"), sandbox, { filename: "app.js" });

  const FRAME = 1000 / 60;
  const app = {
    clock, elements, videoLinks, focusLog, VIDEO_IDS, fxLog, bgLog, offscreenLog, viewButtons, imagesCreated, width, height, startMs,
    /** Advance simulated time, running timers and animation frames at 60 fps. */
    advance(ms) {
      const end = clock.now + ms;
      while (clock.now < end) {
        const next = Math.min(end, clock.now + FRAME);
        runTimersUntil(next);
        clock.now = next;
        const frames = [...rafs.entries()];
        rafs.clear();
        frames.forEach(([, fn]) => fn(clock.now - startMs));
      }
    },
    /** Advance until an absolute epoch time. */
    advanceTo(t) { if (t > clock.now) app.advance(t - clock.now); },
    /** Simulate folding/unfolding: change the viewport and fire window "resize". */
    resize(w, h) {
      window.innerWidth = w; window.innerHeight = h; app.width = w; app.height = h;
      (winListeners.resize || []).forEach((fn) => fn({}));
    },
    pointer(x, y) { elements.fx.dispatch("pointerdown", { button: 0, clientX: x, clientY: y }); },
    key(k) { (docListeners.keydown || []).forEach((fn) => fn({ key: k })); },
    modalOpen() { return elements["video-modal"].classList.contains("show"); },
    frameSrc() { return elements["video-frame"].getAttribute("src"); },
    /** Firework draw calls (every particle and rocket head is an arc on #fx) in [from, to). */
    fireworkDraws(from, to) {
      let n = 0;
      for (const [t, c] of fxLog.arcCounts) if (t >= from && (to === undefined || t < to)) n += c;
      return n;
    },
    bigNumberShown() { return elements["big-num"].classList.contains("show"); },
  };
  return app;
}

module.exports = { createApp, IMAGE_SIZES, VIEW_IDS };
