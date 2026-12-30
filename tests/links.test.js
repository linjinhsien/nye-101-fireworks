"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");

test("footer links to all five YouTube videos, opening safely in a new tab", () => {
  const m = html.match(/<footer id="video-links"[\s\S]*?<\/footer>/);
  assert.ok(m, "footer#video-links missing");
  for (const id of ["UX3xr3rY6v4", "wziGuHAZyeQ", "BtuUaZfaWv8", "F8d3zBT_fsU", "HL8GsZOqEZg"]) {
    const a = m[0].match(new RegExp(`<a [^>]*href="https://youtu\\.be/${id}"[^>]*>`));
    assert.ok(a, `link to ${id} missing`);
    assert.match(a[0], /target="_blank"/);
    assert.match(a[0], /rel="noopener noreferrer"/);
  }
});

test("each video is linked only once (no duplicate tracking-param copies)", () => {
  assert.equal((html.match(/youtu\.be\/UX3xr3rY6v4/g) || []).length, 1);
  assert.equal((html.match(/youtu\.be\/wziGuHAZyeQ/g) || []).length, 1);
  assert.equal((html.match(/youtu\.be\/BtuUaZfaWv8/g) || []).length, 1);
  assert.equal((html.match(/youtu\.be\/F8d3zBT_fsU/g) || []).length, 1);
  assert.equal((html.match(/youtu\.be\/HL8GsZOqEZg/g) || []).length, 1);
  assert.doesNotMatch(html, /\?si=/);
});
