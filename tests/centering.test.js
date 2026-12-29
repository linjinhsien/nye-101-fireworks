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
  [2560, 1080], // ultrawide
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
