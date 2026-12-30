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
// iPhone Duo sizes are WebKit Safari 27.1 viewports; iPad / iPhone / Galaxy Ultra / Tab Ultra from Apple & Chrome presets.
const SIZES = (process.argv[2] || [
  // Mainstream iPhones (portrait & landscape)
  "375x667", "667x375", "375x812", "812x375", "390x844", "844x390",
  "393x852", "852x393", "402x874", "874x402",
  // Pro Max & Ultra flagships across brands (portrait & landscape)
  "428x926", "926x428", "430x932", "932x430", "440x956", "956x440",
  "360x780", "780x360", "384x832", "832x384", "412x915", "915x412",
  "448x998", "998x448", "480x1067", "1067x480",
  // Foldables & 21:9
  "382x618", "385x609", "594x406", "669x902", "951x620",
  "412x901", "755x783", "783x755", "411x960", "960x411",
  // iPad family & iPadOS Split View / Slide Over
  "320x1080", "585x820", "678x1024",
  "744x1133", "1133x744", "768x1024", "1024x768", "810x1080", "1080x810",
  "820x1180", "1180x820", "834x1194", "1194x834", "834x1210", "1210x834",
  "1024x1366", "1366x1024", "1032x1376", "1376x1032",
  // Android & Windows tablets + Desktops
  "600x960", "960x600", "1024x600",
  "800x1280", "1280x800", "884x1408", "1408x884", "912x1368", "1368x912",
  "1184x1892", "1892x1184",
  "1440x900", "1440x600", "2560x1080", "3440x1440",
].join(",")).split(",");
(async () => {
  const launchOpts = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : undefined;
  const b = await chromium.launch(launchOpts); let fails = 0;
  for (const s of SIZES) {
    const [w,h] = s.split("x").map(Number);
    const pg = await b.newPage({ viewport: { width: w, height: h } });
    await pg.goto(`http://localhost:${PORT()}/?t=99999`, {waitUntil:"load"});
    if (FONT_DIR) await pg.addStyleTag({ content: FONT }); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(200);
    const res = await pg.evaluate(() => {
      const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width && r.height && cs.display !== "none" && cs.visibility !== "hidden" ? r : null; };
      const hit = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const tb = R(document.getElementById("toolbar"));
      const vs = R(document.getElementById("view-switcher"));
      const vl = R(document.getElementById("video-links"));
      const probs = [];
      for (const sel of ["#countdown .label", "#countdown .time", "#countdown .sub"]) {
        const r = R(document.querySelector(sel)); if (hit(r, tb)) probs.push(`${sel} overlaps toolbar`);
      }
      if (hit(tb, vs)) probs.push("toolbar overlaps view switcher");
      if (hit(vs, vl)) probs.push("view switcher overlaps video links");
      if (innerWidth >= 600) {
        const cd = R(document.getElementById("countdown"));
        const dh = Math.min(innerWidth / 941, innerHeight / 1672) * 1672;
        const spireY = (innerHeight - dh) + 0.095 * dh;
        if (cd && cd.left < innerWidth / 2 + 20 && cd.right > innerWidth / 2 - 20 && cd.bottom > spireY) {
          probs.push("countdown covers 101 spire");
        }
      }
      document.querySelectorAll("#toolbar button").forEach((bt) => {
        const rg = document.createRange(); rg.selectNodeContents(bt);
        const tops = new Set([...rg.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
        const lines = tops.size;
        if (lines > 1) probs.push(`toolbar button "${bt.textContent.trim()}" wraps to ${lines} lines`);
      });
      for (const el of document.querySelectorAll("#toolbar, #countdown, #view-switcher, #video-links")) {
        const r = R(el); if (r && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)) probs.push(`#${el.id} outside viewport`);
      }
      if (document.documentElement.scrollWidth > innerWidth) probs.push("horizontal scroll");
      // Check in-page video modal fits viewport without internal scroll overflow
      document.querySelector("#video-links a").click();
      const dlgEl = document.getElementById("video-dialog");
      const dlg = R(dlgEl);
      if (dlg) {
        if (dlg.left < -1 || dlg.right > innerWidth + 1 || dlg.top < -1 || dlg.bottom > innerHeight + 1) probs.push("video modal outside viewport");
        if (dlgEl.scrollHeight > dlgEl.clientHeight + 2) probs.push(`video modal scrolls (${dlgEl.scrollHeight}>${dlgEl.clientHeight})`);
      }
      return probs;
    });
    if (res.length) fails++;
    console.log((res.length ? "FAIL " : "ok   ") + s.padEnd(10) + res.join("; "));
    await pg.close();
  }
  srv.close(); await b.close(); console.log(fails ? `${fails} size(s) failing` : "all sizes ok"); process.exit(fails ? 1 : 0);
})();
