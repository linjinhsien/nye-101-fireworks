// Real-browser layout check (optional, not part of `npm test`).
// Checks at each viewport: countdown vs toolbar overlap, toolbar vs view switcher overlap,
// toolbar labels wrapping, bars outside the viewport, horizontal scroll.
// Setup once:  npm i --no-save playwright && npx playwright install chromium
// Run:         npm run test:layout            (or: node tests/layout/layout-check.js 382x618,669x902)
// CJK glyph widths matter; set FONT_DIR to a folder with NotoSansTC-Regular.otf / -Bold.otf
// if the machine has no Traditional Chinese font.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..", "..");
const FONT_DIR = process.env.FONT_DIR || "";
const mime = { ".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".otf":"font/otf", ".webp":"image/webp" };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  const p = u.startsWith("/__fonts/") ? path.join(FONT_DIR, u.slice(9)) : path.join(root, u === "/" ? "/index.html" : u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, {"content-type": mime[path.extname(p)]||"application/octet-stream"}); r.end(d); } });
}).listen(0);
const PORT = () => srv.address().port;
const FONT = `@font-face{font-family:'Noto Sans TC';src:url(/__fonts/NotoSansTC-Regular.otf);font-weight:400}@font-face{font-family:'Noto Sans TC';src:url(/__fonts/NotoSansTC-Bold.otf);font-weight:600 900}`;
// iPhone Duo sizes are the Safari viewports WebKit published for Safari 27.1; Pixel 10 Pro Fold from Chrome presets.
const SIZES = (process.argv[2] || [
  "382x618", "385x609", "594x406", "669x902", "951x620", // iPhone Duo: closed, split view, closed sideways, open, open sideways
  "412x901", "755x783", "783x755",                       // Pixel 10 Pro Fold: closed, open, open sideways
  "390x844", "411x960", "768x1024", "960x411",            // phones, 21:9 phone, tablet
  "1024x768", "1440x900", "1440x600", "2560x1080", "3440x1440",
].join(",")).split(",");
(async () => {
  const b = await chromium.launch(); let fails = 0;
  for (const s of SIZES) {
    const [w,h] = s.split("x").map(Number);
    const pg = await b.newPage({ viewport: { width: w, height: h } });
    await pg.goto(`http://localhost:${PORT()}/?t=99999`, {waitUntil:"load"});
    if (FONT_DIR) await pg.addStyleTag({ content: FONT }); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(400);
    const res = await pg.evaluate(() => {
      const R = (el) => { const r = el.getBoundingClientRect(); return r.width && r.height && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden" ? r : null; };
      const hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const tb = R(document.getElementById("toolbar"));
      const probs = [];
      for (const sel of ["#countdown .label", "#countdown .time", "#countdown .sub"]) {
        const r = R(document.querySelector(sel)); if (hit(r, tb)) probs.push(`${sel} overlaps toolbar`);
      }
      const vs = R(document.getElementById("view-switcher"));
      if (hit(tb, vs)) probs.push("toolbar overlaps view switcher");
      document.querySelectorAll("#toolbar button").forEach((bt) => {
        const rg = document.createRange(); rg.selectNodeContents(bt);
        const tops = new Set([...rg.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
        const lines = tops.size;
        if (lines > 1) probs.push(`toolbar button "${bt.textContent.trim()}" wraps to ${lines} lines`);
      });
      for (const el of document.querySelectorAll("#toolbar, #countdown, #view-switcher")) {
        const r = R(el); if (r && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)) probs.push(`#${el.id} outside viewport`);
      }
      if (document.documentElement.scrollWidth > innerWidth) probs.push("horizontal scroll");
      return probs;
    });
    if (res.length) fails++;
    console.log((res.length ? "FAIL " : "ok   ") + s.padEnd(10) + res.join("; "));
    await pg.close();
  }
  srv.close(); await b.close(); console.log(fails ? `${fails} size(s) failing` : "all sizes ok"); process.exit(fails ? 1 : 0);
})();
