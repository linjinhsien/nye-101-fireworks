"use strict";
// Requirement: a button shuts down all fireworks (and a second press resumes).
const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./harness");

function stopped(app) { return app.elements["btn-stop"].getAttribute("aria-pressed") === "true"; }

test("button exists in index.html", () => {
  const html = require("node:fs").readFileSync(require("node:path").join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="btn-stop"/);
});

test("pressing stop clears the sky and nothing new is drawn", () => {
  const app = createApp({ search: "" });
  app.advance(4000);
  assert.ok(app.fireworkDraws(app.startMs) > 0, "precondition: fireworks running");
  app.elements["btn-stop"].click();
  assert.ok(stopped(app));
  const t = app.clock.now + 1;
  app.advance(15000);
  assert.equal(app.fireworkDraws(t), 0);
});

test("stop blocks clicks on the sky", () => {
  const app = createApp({ search: "" });
  app.elements["btn-stop"].click();
  app.advance(500);
  const t = app.clock.now;
  for (let i = 0; i < 10; i++) { app.pointer(100 + i * 20, 300); app.advance(300); }
  assert.equal(app.fireworkDraws(t), 0);
});

test("stop blocks the climax button and the preview finale", () => {
  const app = createApp({ search: "" });
  app.elements["btn-stop"].click();
  app.advance(500);
  const t = app.clock.now;
  app.elements["btn-climax"].click();
  app.advance(3000);
  app.elements["btn-preview"].click();
  app.advance(15000);
  assert.equal(app.fireworkDraws(t), 0);
});

test("stop also silences the real New Year finale; countdown and banner continue", () => {
  const app = createApp({ search: "?t=15" });
  app.advance(2000);
  app.elements["btn-stop"].click();
  app.advance(20000);
  assert.equal(app.fireworkDraws(app.startMs + 2001), 0);
  assert.ok(app.elements.happy.classList.contains("show"), "banner should still show");
});

test("pressing again resumes fireworks", () => {
  const app = createApp({ search: "" });
  app.elements["btn-stop"].click();
  app.advance(3000);
  app.elements["btn-stop"].click();
  assert.equal(stopped(app), false);
  const t = app.clock.now;
  app.advance(4000);
  assert.ok(app.fireworkDraws(t) > 0);
});

test("stop does not leave pending timers that fire later", () => {
  const app = createApp({ search: "?finale=1" });
  app.advance(3000);
  app.elements["btn-stop"].click();
  const t = app.clock.now + 1;
  app.advance(60000);
  assert.equal(app.fireworkDraws(t), 0);
});
