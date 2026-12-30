"use strict";
// Requirement: Taipei 101 is horizontally centred on screen in every view.
const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp, VIEW_IDS } = require("./harness");

// Horizontal position of the 101 spire as a fraction of image width,
// measured by eye from each asset. wtc-exit4 is excluded: 101 is not visible
// there (only the Four Seasons tower), so there is nothing to centre.
const TOWER_X = {
  main: 0.497,
  breeze: 0.50,
  cathay: 0.51,
  wtc: 0.50,
  "breeze-night": 0.35,
  "cathay-night": 0.54,
  "rain-night": 0.185,
};

const VIEWPORTS = [
  [390, 844],   // phone portrait
  [768, 1024],  // tablet portrait
  [1440, 900],  // desktop landscape
  [2560, 1080], // ultrawide 21:9
  [3440, 1440], // ultrawide 21:9 (QHD)
  [411, 960],   // 21:9 phone, portrait
  [960, 411],   // 21:9 phone, landscape
  [382, 618],   // iPhone Duo closed, upright (WebKit-published Safari viewport)
  [594, 406],   // iPhone Duo closed, sideways
  [669, 902],   // iPhone Duo open, upright
  [951, 620],   // iPhone Duo open, sideways
  [385, 609],   // iPhone Duo open, two windows side by side (each)
  [412, 901],   // Pixel 10 Pro Fold closed
  [755, 783],   // Pixel 10 Pro Fold open
  [783, 755],   // Pixel 10 Pro Fold open, sideways
  [540, 720],   // dual-screen phone, one screen
  [720, 540],   // dual-screen phone, one screen rotated
];

const TOLERANCE = 0.02; // of viewport width

function sharpImageRect(app) {
  // The last drawImage on #bg is the sharp photo (either drawn directly or via
  // the feathered offscreen canvas); the blurred backdrop is drawn before it.
  const calls = app.bgLog.filter((c) => c.op === "drawImage" && c.args.length === 5);
  assert.ok(calls.length, "background photo was never drawn");
  const [, dx, dy, dw, dh] = calls[calls.length - 1].args;
  return { dx, dy, dw, dh };
}

for (const [w, h] of VIEWPORTS) {
  for (const id of Object.keys(TOWER_X)) {
    test(`101 is centred: view=${id} viewport=${w}x${h}`, () => {
      const app = createApp({ search: "?view=" + id, width: w, height: h });
      app.advance(200);
      const r = sharpImageRect(app);
      const towerX = r.dx + TOWER_X[id] * r.dw;
      const off = Math.abs(towerX - w / 2) / w;
      assert.ok(off <= TOLERANCE, `101 at x=${towerX.toFixed(1)}, centre is ${w / 2} (off by ${(off * 100).toFixed(1)}% of width)`);
    });
  }
}

test("switching views with the buttons keeps 101 centred", () => {
  const app = createApp({ width: 1440, height: 900 });
  app.advance(200);
  VIEW_IDS.forEach((id, i) => {
    if (!(id in TOWER_X)) return;
    app.viewButtons[i].click();
    app.advance(200);
    const r = sharpImageRect(app);
    const towerX = r.dx + TOWER_X[id] * r.dw;
    assert.ok(Math.abs(towerX - 720) / 1440 <= TOLERANCE, `${id}: 101 at x=${towerX.toFixed(1)}`);
  });
});

test("the photo always reaches the bottom edge (no floating image)", () => {
  for (const [w, h] of VIEWPORTS) {
    for (const id of Object.keys(TOWER_X)) {
      const app = createApp({ search: "?view=" + id, width: w, height: h });
      app.advance(200);
      const r = sharpImageRect(app);
      assert.ok(Math.abs(r.dy + r.dh - h) < 1, `${id} ${w}x${h}: bottom at ${r.dy + r.dh}`);
    }
  }
});

test("fallback silhouette (images fail to load) is centred", () => {
  for (const [w, h] of VIEWPORTS) {
    const app = createApp({ width: w, height: h, imagesFail: true });
    app.advance(6000);
    // The red beacon on top of the fallback spire is a radius-3 arc.
    const beacon = app.bgLog.filter((c) => c.op === "arc" && c.args[2] === 3).pop();
    assert.ok(beacon, "fallback 101 was not drawn");
    assert.ok(Math.abs(beacon.args[0] - w / 2) < 1, `fallback beacon at x=${beacon.args[0]}`);
  }
});

// Dual-screen phone spanned across both screens: the scene lives on the left
// segment only, so 101 must be centred on that segment (not on the hinge).
test("spanned dual-screen: 101 is centred on the left screen, for every view", () => {
  for (const id of Object.keys(TOWER_X)) {
    const app = createApp({ search: "?view=" + id, width: 1114, height: 720, segmentWidth: 540 });
    app.advance(200);
    const r = sharpImageRect(app);
    const towerX = r.dx + TOWER_X[id] * r.dw;
    assert.ok(Math.abs(towerX - 270) / 540 <= TOLERANCE, `${id}: 101 at x=${towerX.toFixed(1)}, left-screen centre is 270`);
  }
});

test("spanned dual-screen: fireworks never launch into the right (controls) screen", () => {
  const app = createApp({ width: 1114, height: 720, segmentWidth: 540 });
  app.advance(6000);
  for (let i = 0; i < 20; i++) { app.pointer(100 + i * 20, 300); app.advance(100); }
  const maxX = app.fxLog.maxArcX;
  assert.ok(maxX > 0, "no fireworks drawn");
  assert.ok(maxX <= 540 + 60, `a particle was drawn at x=${maxX} (> left screen + 60px spread)`);
});

// Dual-screen phone with a horizontal hinge (top screen = scene, bottom = controls).
test("spanned dual-screen (horizontal hinge): scene fits the top screen, 101 stays centred", () => {
  for (const id of Object.keys(TOWER_X)) {
    const app = createApp({ search: "?view=" + id, width: 720, height: 1114, segmentHeight: 540 });
    app.advance(200);
    const r = sharpImageRect(app);
    assert.ok(Math.abs(r.dy + r.dh - 540) < 1, `${id}: photo bottom at ${r.dy + r.dh}, top screen ends at 540`);
    const towerX = r.dx + TOWER_X[id] * r.dw;
    assert.ok(Math.abs(towerX - 360) / 720 <= TOLERANCE, `${id}: 101 at x=${towerX.toFixed(1)}`);
  }
});

test("spanned dual-screen (horizontal hinge): fireworks stay on the top screen", () => {
  const app = createApp({ width: 720, height: 1114, segmentHeight: 540 });
  app.advance(6000);
  for (let i = 0; i < 20; i++) { app.pointer(100 + i * 20, 300); app.advance(100); }
  assert.ok(app.fxLog.maxArcY > 0, "no fireworks drawn");
  assert.ok(app.fxLog.maxArcY <= 540 + 40, `a particle was drawn at y=${app.fxLog.maxArcY}`);
});

// Opening or closing a foldable changes the viewport mid-session (no reload).
for (const [from, to] of [[[382, 618], [669, 902]], [[669, 902], [382, 618]], [[412, 901], [755, 783]], [[669, 902], [951, 620]]]) {
  test(`fold/unfold ${from.join("x")} -> ${to.join("x")}: 101 re-centres without reload`, () => {
    const app = createApp({ search: "?view=rain-night", width: from[0], height: from[1] });
    app.advance(200);
    app.resize(to[0], to[1]);
    app.advance(100);
    const r = sharpImageRect(app);
    const towerX = r.dx + TOWER_X["rain-night"] * r.dw;
    assert.ok(Math.abs(towerX - to[0] / 2) / to[0] <= TOLERANCE, `101 at x=${towerX.toFixed(1)}, centre is ${to[0] / 2}`);
    assert.ok(Math.abs(r.dy + r.dh - to[1]) < 1, `photo bottom at ${r.dy + r.dh}, viewport height ${to[1]}`);
  });
}
