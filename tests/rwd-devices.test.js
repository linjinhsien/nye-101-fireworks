"use strict";
// RWD coverage for iPad (classic + modern iPadOS desktop-UA + Split View / Slide Over),
// Android & Surface tablets, mainstream iPhones, and Pro Max / Ultra flagships.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createApp } = require("./harness");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

const TOWER_X = {
  main: 0.497,
  breeze: 0.50,
  cathay: 0.51,
  wtc: 0.50,
  "breeze-night": 0.35,
  "cathay-night": 0.54,
  "rain-night": 0.185,
};

const DEVICE_VIEWPORTS = [
  // Mainstream iPhones (portrait & landscape)
  [375, 667, "iPhone SE"],
  [667, 375, "iPhone SE landscape"],
  [375, 812, "iPhone 13 mini"],
  [812, 375, "iPhone 13 mini landscape"],
  [393, 852, "iPhone 15 / 16"],
  [852, 393, "iPhone 15 / 16 landscape"],
  [402, 874, "iPhone 16 Pro / 17 / 17 Pro"],
  [874, 402, "iPhone 16 Pro / 17 / 17 Pro landscape"],
  // Pro Max & Ultra flagships across brands (portrait & landscape)
  [428, 926, "iPhone 13/14 Plus & Pro Max"],
  [926, 428, "iPhone 13/14 Plus & Pro Max landscape"],
  [430, 932, "iPhone 15 Pro Max / 16 Plus"],
  [932, 430, "iPhone 15 Pro Max / 16 Plus landscape"],
  [440, 956, "iPhone 16 Pro Max / 17 Pro Max"],
  [956, 440, "iPhone 16 Pro Max / 17 Pro Max landscape"],
  [360, 780, "Galaxy S24/S25 Ultra (Display Zoom)"],
  [780, 360, "Galaxy S24/S25 Ultra (Display Zoom) landscape"],
  [384, 832, "Galaxy S24/S25 Ultra (default FHD+)"],
  [832, 384, "Galaxy S24/S25 Ultra landscape"],
  [412, 915, "Galaxy S25 Ultra / Xiaomi 15 Ultra / vivo X200 Ultra"],
  [915, 412, "Android Ultra landscape"],
  [448, 998, "Pixel 9/10 Pro XL"],
  [998, 448, "Pixel 9/10 Pro XL landscape"],
  [480, 1067, "Android Ultra QHD small-DPI"],
  [1067, 480, "Android Ultra QHD small-DPI landscape"],
  // iPad family & iPadOS Split View / Slide Over
  [320, 1080, "iPad Slide Over"],
  [585, 820, "iPad Air 11 Split View 1/2"],
  [678, 1024, "iPad Pro 12.9 Split View 1/2"],
  [744, 1133, "iPad mini 6/7"],
  [1133, 744, "iPad mini 6/7 landscape"],
  [810, 1080, "iPad 10.2"],
  [1080, 810, "iPad 10.2 landscape"],
  [820, 1180, "iPad 10.9 / iPad Air 11"],
  [1180, 820, "iPad 10.9 / iPad Air 11 landscape"],
  [834, 1194, "iPad Pro 11 (M2)"],
  [1194, 834, "iPad Pro 11 (M2) landscape"],
  [834, 1210, "iPad Pro 11 (M4)"],
  [1210, 834, "iPad Pro 11 (M4) landscape"],
  [1024, 1366, "iPad Air 13 / iPad Pro 12.9"],
  [1366, 1024, "iPad Air 13 / iPad Pro 12.9 landscape"],
  [1032, 1376, "iPad Pro 13 (M4)"],
  [1376, 1032, "iPad Pro 13 (M4) landscape"],
  // Android & Windows tablets
  [600, 960, "8-inch Android Tablet"],
  [960, 600, "8-inch Android Tablet landscape"],
  [800, 1280, "Galaxy Tab S9/S10 / Pixel Tablet"],
  [1280, 800, "Galaxy Tab S9/S10 / Pixel Tablet landscape"],
  [884, 1408, "Galaxy Tab S9+/S10+"],
  [1408, 884, "Galaxy Tab S9+/S10+ landscape"],
  [912, 1368, "Surface Pro"],
  [1368, 912, "Surface Pro landscape"],
  [1184, 1892, "Galaxy Tab S9/S10 Ultra"],
  [1892, 1184, "Galaxy Tab S9/S10 Ultra landscape"],
];

function sharpImageRect(app) {
  const calls = app.bgLog.filter((c) => c.op === "drawImage" && c.args.length === 5);
  assert.ok(calls.length, "background photo was never drawn");
  const [, dx, dy, dw, dh] = calls[calls.length - 1].args;
  return { dx, dy, dw, dh };
}

test("viewport meta enables viewport-fit=cover for notched / Dynamic Island phones and iPads", () => {
  const meta = html.match(/<meta[^>]*name="viewport"[^>]*>/i);
  assert.ok(meta, "viewport meta tag missing");
  assert.match(meta[0], /viewport-fit=cover/i);
});

test("101 stays centred and grounded across all iPad, tablet, iPhone, and Pro Max / Ultra viewports", () => {
  for (const [w, h, label] of DEVICE_VIEWPORTS) {
    for (const id of ["main", "breeze-night", "cathay-night", "rain-night"]) {
      const app = createApp({ search: "?view=" + id, width: w, height: h });
      app.advance(80);
      const r = sharpImageRect(app);
      const towerX = r.dx + TOWER_X[id] * r.dw;
      const off = Math.abs(towerX - w / 2) / w;
      assert.ok(off <= 0.02, `${label} (${w}x${h}) ${id}: 101 at x=${towerX.toFixed(1)}, centre=${w / 2}`);
      assert.ok(Math.abs(r.dy + r.dh - h) < 1, `${label} (${w}x${h}) ${id}: bottom at ${r.dy + r.dh}`);
    }
  }
});

test("device tiering: modern iPadOS Safari (Macintosh UA + touch) and Android tablets use T1; phones use T2; desktops use T0", () => {
  // Modern iPadOS 13–26 Safari sends Macintosh UA with maxTouchPoints = 5
  const ipadModern = createApp({
    search: "?debug=1",
    width: 834,
    height: 1210,
    dpr: 2,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
    maxTouchPoints: 5,
  });
  ipadModern.advance(50);
  assert.match(ipadModern.elements.debug.textContent, /Tier: T1/, "iPadOS desktop-UA should default to tablet Tier T1");

  // Android tablet (Android UA without 'Mobile')
  const androidTab = createApp({
    search: "?debug=1",
    width: 800,
    height: 1280,
    dpr: 2,
    userAgent: "Mozilla/5.0 (Linux; Android 15; SM-X920) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    maxTouchPoints: 5,
  });
  androidTab.advance(50);
  assert.match(androidTab.elements.debug.textContent, /Tier: T1/, "Android tablet should default to Tier T1");

  // iPhone 16 Pro Max / Android Ultra phone -> Tier T2 + DPR capped at 1.5
  const proMax = createApp({
    search: "?debug=1",
    width: 440,
    height: 956,
    dpr: 3,
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1",
    maxTouchPoints: 5,
  });
  proMax.advance(50);
  assert.match(proMax.elements.debug.textContent, /Tier: T2/, "iPhone Pro Max should default to phone Tier T2");
  assert.equal(proMax.elements.bg.width, 440 * 1.5, "phone DPR should cap at 1.5");

  // True desktop Mac (Macintosh UA with maxTouchPoints = 0) -> Tier T0
  const macDesktop = createApp({
    search: "?debug=1",
    width: 1440,
    height: 900,
    dpr: 2,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
    maxTouchPoints: 0,
  });
  macDesktop.advance(50);
  assert.match(macDesktop.elements.debug.textContent, /Tier: T0/, "non-touch Mac desktop should stay Tier T0");
});

test("live rotation and iPad Split View resizing re-centres 101 without reload", () => {
  const transitions = [
    [[440, 956], [956, 440], "iPhone 16/17 Pro Max rotate"],
    [[412, 915], [915, 412], "Galaxy S25 Ultra rotate"],
    [[834, 1210], [1210, 834], "iPad Pro 11 rotate"],
    [[1210, 834], [585, 820], "iPad Split View enter"],
    [[585, 820], [320, 1080], "iPad Slide Over"],
    [[1032, 1376], [1376, 1032], "iPad Pro 13 M4 rotate"],
    [[1184, 1892], [1892, 1184], "Galaxy Tab S10 Ultra rotate"],
  ];
  for (const [from, to, label] of transitions) {
    const app = createApp({ search: "?view=rain-night", width: from[0], height: from[1] });
    app.advance(100);
    app.resize(to[0], to[1]);
    app.advance(50);
    const r = sharpImageRect(app);
    const towerX = r.dx + TOWER_X["rain-night"] * r.dw;
    assert.ok(Math.abs(towerX - to[0] / 2) / to[0] <= 0.02, `${label}: 101 at x=${towerX.toFixed(1)}, centre=${to[0] / 2}`);
    assert.ok(Math.abs(r.dy + r.dh - to[1]) < 1, `${label}: photo bottom at ${r.dy + r.dh}`);
  }
});
