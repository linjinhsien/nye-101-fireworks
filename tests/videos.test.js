"use strict";
// Requirement: the five YouTube videos play inside the page (modal player),
// without leaving the fireworks page.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createApp } = require("./harness");

const IDS = ["UX3xr3rY6v4", "wziGuHAZyeQ", "BtuUaZfaWv8", "F8d3zBT_fsU", "HL8GsZOqEZg"];
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const embed = (id) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;

// ── markup ──
test("footer has a link per video; each keeps a real YouTube href as no-JS fallback", () => {
  const footer = html.match(/<footer id="video-links"[\s\S]*?<\/footer>/)[0];
  for (const id of IDS) {
    const a = footer.match(new RegExp(`<a [^>]*data-video="${id}"[^>]*>`));
    assert.ok(a, `footer link for ${id}`);
    assert.match(a[0], new RegExp(`href="https://youtu\\.be/${id}"`));
    assert.match(a[0], /target="_blank"/);
    assert.match(a[0], /rel="noopener noreferrer"/);
  }
});

test("modal markup: dialog, iframe with required attributes, close button, external link, one tab per video", () => {
  const modal = html.match(/<div id="video-modal"[\s\S]*?<script/)[0];
  assert.match(modal, /role="dialog"/);
  assert.match(modal, /aria-modal="true"/);
  const frame = modal.match(/<iframe [^>]*id="video-frame"[^>]*>/)[0];
  assert.match(frame, /allowfullscreen/);
  assert.match(frame, /allow="[^"]*autoplay[^"]*fullscreen[^"]*"|allow="[^"]*fullscreen[^"]*autoplay[^"]*"/);
  assert.match(frame, /referrerpolicy="strict-origin-when-cross-origin"/);
  assert.doesNotMatch(frame, /\ssrc=/, "iframe must not load anything until a video is chosen");
  assert.match(modal, /id="video-close"/);
  assert.match(modal, /id="video-external"/);
  for (const id of IDS) assert.match(modal, new RegExp(`<button [^>]*data-video="${id}"`), `tab for ${id}`);
});

test("page contains no YouTube iframe/network reference outside the modal until opened", () => {
  assert.equal((html.match(/youtube(-nocookie)?\.com\/embed/g) || []).length, 0, "embed URLs must be built in JS from the allowlist");
});

// ── behaviour ──
test("nothing is loaded at start", () => {
  const app = createApp();
  assert.equal(app.frameSrc(), null);
  assert.equal(app.modalOpen(), false);
});

for (const [i, id] of IDS.entries()) {
  test(`clicking the link for ${id} opens the modal and plays it inline`, () => {
    const app = createApp();
    const ev = app.videoLinks[i].click();
    assert.equal(ev.prevented, true, "link must not navigate away");
    assert.equal(app.modalOpen(), true);
    assert.equal(app.frameSrc(), embed(id));
    assert.equal(app.elements["video-external"].getAttribute("href"), `https://youtu.be/${id}`);
    assert.ok(app.elements["video-title"].textContent.length > 0);
  });
}

test("switching tabs changes the video and marks only the current tab", () => {
  const app = createApp();
  app.videoLinks[0].click();
  app.videoLinks[2].click();
  assert.equal(app.frameSrc(), embed(IDS[2]));
  app.videoLinks.forEach((el, i) => assert.equal(el.getAttribute("aria-current"), i === 2 ? "true" : "false"));
});

test("close button closes and unloads the iframe (playback stops)", () => {
  const app = createApp();
  app.videoLinks[1].click();
  app.elements["video-close"].click();
  assert.equal(app.modalOpen(), false);
  assert.equal(app.frameSrc(), null);
});

test("Escape closes the player", () => {
  const app = createApp();
  app.videoLinks[1].click();
  app.key("Escape");
  assert.equal(app.modalOpen(), false);
  assert.equal(app.frameSrc(), null);
});

test("clicking the dark backdrop closes; clicking inside the dialog does not", () => {
  const app = createApp();
  app.videoLinks[0].click();
  app.elements["video-modal"].dispatch("click", { target: app.elements["video-title"] });
  assert.equal(app.modalOpen(), true);
  app.elements["video-modal"].dispatch("click", { target: app.elements["video-modal"] });
  assert.equal(app.modalOpen(), false);
});

test("focus moves to the close button on open and back to the opener on close", () => {
  const app = createApp();
  app.videoLinks[3].click();
  assert.equal(app.focusLog[app.focusLog.length - 1], "video-close");
  app.key("Escape");
  assert.equal(app.focusLog[app.focusLog.length - 1], "video-" + IDS[3]);
});

test("view hotkeys (1-8) are ignored while the player is open", () => {
  const app = createApp();
  app.advance(200);
  const before = app.imagesCreated.length;
  app.videoLinks[0].click();
  app.key("5");
  app.advance(200);
  assert.equal(app.imagesCreated.length, before, "a view switch loaded an image");
  app.key("Escape");
  app.key("5");
  app.advance(200);
  assert.ok(app.imagesCreated.length > before, "hotkeys should work again after closing");
});

test("only allowlisted ids can be played (no URL injection through the DOM)", () => {
  const app = createApp();
  app.videoLinks[0].dataset.video = '"><script>alert(1)</script>';
  app.videoLinks[0].click();
  assert.equal(app.modalOpen(), false);
  assert.equal(app.frameSrc(), null);
});

test("opening the player does not stop the fireworks or the countdown", () => {
  const app = createApp({ search: "?t=40" });
  app.advance(3000);
  app.videoLinks[0].click();
  const t = app.clock.now + 1;
  app.advance(5000);
  assert.ok(app.fireworkDraws(t) > 0);
  assert.notEqual(app.elements.timer.textContent, "--:--:--");
});
