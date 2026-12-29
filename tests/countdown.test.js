"use strict";
// Requirement: fireworks are launched only after the final countdown ends.
// During the last 10 seconds (big numbers 10…1) the sky stays clear; the
// finale begins at 0.
const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./harness");

// Leftover sparks from before the countdown may fade out, but must be gone
// quickly so the big numbers appear over a clear sky.
const FADE_GRACE_MS = 1500;

function appWithCountdown(seconds, opts) {
  const app = createApp(Object.assign({ search: "?t=" + seconds }, opts));
  return { app, target: app.startMs + seconds * 1000 };
}

test("fireworks run normally before the final 10 seconds", () => {
  const { app, target } = appWithCountdown(20);
  app.advanceTo(target - 10500);
  assert.ok(app.fireworkDraws(app.startMs, target - 10500) > 0, "expected auto fireworks before the countdown");
});

test("no fireworks are drawn during the final countdown", () => {
  const { app, target } = appWithCountdown(20);
  app.advanceTo(target - 1);
  const draws = app.fireworkDraws(target - 10000 + FADE_GRACE_MS, target);
  assert.equal(draws, 0, `found ${draws} firework draw calls between T-${(10000 - FADE_GRACE_MS) / 1000}s and T`);
});

test("big countdown numbers 10…1 are shown during the silent window", () => {
  const { app, target } = appWithCountdown(20);
  const seen = [];
  for (let s = 10; s >= 1; s--) {
    app.advanceTo(target - s * 1000 + 100);
    assert.ok(app.bigNumberShown(), `big number hidden at T-${s}s`);
    seen.push(Number(app.elements["big-num"].textContent));
  }
  assert.deepEqual(seen, [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
});

test("clicking the sky during the final countdown launches nothing", () => {
  const { app, target } = appWithCountdown(20);
  app.advanceTo(target - 10000 + FADE_GRACE_MS);
  for (let i = 0; i < 20; i++) {
    app.pointer(100 + i * 10, 200);
    app.advance(300);
  }
  app.advanceTo(target - 1);
  assert.equal(app.fireworkDraws(target - 10000 + FADE_GRACE_MS, target), 0);
});

test("the climax button does nothing during the final countdown", () => {
  const { app, target } = appWithCountdown(20);
  app.advanceTo(target - 5000);
  app.elements["btn-climax"].click();
  app.advanceTo(target - 1);
  assert.equal(app.fireworkDraws(target - 5000, target), 0);
  assert.notEqual(app.elements["btn-climax"].getAttribute("aria-pressed"), "true");
});

test("a page opened inside the final countdown stays silent (no opening salvo)", () => {
  const { app, target } = appWithCountdown(5);
  app.advanceTo(target - 1);
  assert.equal(app.fireworkDraws(app.startMs, target), 0);
});

test("the finale starts within 1 second after the countdown hits 0", () => {
  const { app, target } = appWithCountdown(12);
  app.advanceTo(target + 1000);
  assert.ok(app.fireworkDraws(target, target + 1000) > 0, "no fireworks in the first second of the new year");
  assert.ok(app.elements.happy.classList.contains("show"), "happy new year banner not shown");
  assert.equal(app.bigNumberShown(), false);
});

test("the finale keeps going for the next 30 seconds", () => {
  const { app, target } = appWithCountdown(12);
  app.advanceTo(target + 30000);
  for (let s = 0; s < 30; s += 5) {
    assert.ok(app.fireworkDraws(target + s * 1000, target + (s + 5) * 1000) > 0, `quiet gap at T+${s}s`);
  }
});

test("preview: clears the sky, stays silent for 10 s, then plays the finale", () => {
  const app = createApp({ search: "" });
  app.advance(3000); // normal fireworks are running
  assert.ok(app.fireworkDraws(app.startMs) > 0);

  app.elements["btn-preview"].click();
  const start = app.clock.now + 1; // frames stamped at the click time were drawn before it
  app.advance(10000 - 50);
  assert.equal(app.fireworkDraws(start, app.clock.now), 0, "fireworks drawn during the preview countdown");

  app.advance(1050);
  assert.ok(app.fireworkDraws(start + 10000) > 0, "preview finale did not start");
});

test("preview pressed twice ends the preview and restores normal fireworks", () => {
  const app = createApp({ search: "" });
  app.advance(1000);
  app.elements["btn-preview"].click();
  app.advance(3000);
  app.elements["btn-preview"].click();
  assert.equal(app.bigNumberShown(), false);
  const t = app.clock.now;
  app.advance(4000);
  assert.ok(app.fireworkDraws(t) > 0, "fireworks did not resume after cancelling the preview");
});
