/* nye-101-fireworks v2 — plan-web-fireworks-v2 compliant */
(function () {
"use strict";

// ── CONFIG (唯一替換點) ──────────────────────────────
var CONFIG = {
  ASSET_101_URL: "./assets/taipei101-v7-main.webp",
  ASSET_BREEZE_URL: "./assets/breeze-nanshan-11923.webp",
  ASSET_CATHAY_URL: "./assets/cathay-19f-reference.webp",
  ASSET_WTC_URL: "./assets/wtc-reference.webp",
  WORK_TITLE: "台北 101 跨年煙火｜互動滿天煙火",
  TARGET_ISO: "2027-01-01T00:00:00+08:00",
  ASSET_TIMEOUT_MS: 5000,
  BUILD_ID: "20261230-v27"
};

// ── URL params ───────────────────────────────────────
var params = new URLSearchParams(location.search);
var paramTier = params.has("tier") ? parseInt(params.get("tier"), 10) : -1;
var paramT = params.has("t") ? parseInt(params.get("t"), 10) : -1;
var paramFinale = params.get("finale") === "1";
var paramDebug = params.get("debug") === "1";

// ── DOM ──────────────────────────────────────────────
var bgCanvas = document.getElementById("bg");
var fxCanvas = document.getElementById("fx");
var bgCtx = bgCanvas.getContext("2d");
var fxCtx = fxCanvas.getContext("2d");
var timerEl = document.getElementById("timer");
var subEl = document.getElementById("sub");
var happyEl = document.getElementById("happy");
var hintEl = document.getElementById("hint");
var bigNumEl = document.getElementById("big-num");
var debugEl = document.getElementById("debug");
var fallbackLabel = document.getElementById("fallback-label");

var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var TARGET = paramT > 0
  ? Date.now() + paramT * 1000
  : new Date(CONFIG.TARGET_ISO).getTime();

// ── Tier system (T0=desktop, T1, T2=mobile, T3=low) ─
var TIERS = [
  { rate: 3.5, salvo: 5, capTarget: 7000, cap: 15000, scale: 1.0 },
  { rate: 2.6, salvo: 4, capTarget: 4500, cap: 9000,  scale: 0.8 },
  { rate: 1.8, salvo: 3, capTarget: 2800, cap: 5000,  scale: 0.55 },
  { rate: 1.0, salvo: 2, capTarget: 1500, cap: 2500,  scale: 0.35 }
];
var ua = navigator.userAgent || "";
var isPad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1);
var isTablet = isPad || (/Android/i.test(ua) && !/Mobi/i.test(ua));
var isMobile = isTablet || /Mobi|Android|iPhone/i.test(ua);
var currentTier = paramTier >= 0 ? Math.min(paramTier, 3) : (isTablet ? 1 : (isMobile ? 2 : 0));
function T() { return TIERS[currentTier]; }

// ── Canvas sizing ────────────────────────────────────
var W, H, DPR;
// Dual-screen phones (e.g. Surface Duo) spanned across both screens: the scene
// uses only the left screen; controls and the video player use the right one.
var segProbe = document.getElementById("seg-probe");
function segmentSize(vertical) {
  var q = vertical ? "(vertical-viewport-segments: 2)" : "(horizontal-viewport-segments: 2)";
  if (window.matchMedia && window.matchMedia(q).matches && segProbe && segProbe.getBoundingClientRect) {
    var r = segProbe.getBoundingClientRect();
    var v = vertical ? r.height : r.width;
    if (v >= 100) return v;
  }
  return 0;
}
function sceneWidth() { return segmentSize(false) || window.innerWidth; }
function sceneHeight() { return segmentSize(true) || window.innerHeight; }
function resize() {
  var maxDpr = isMobile ? 1.5 : 2;
  DPR = Math.min(window.devicePixelRatio || 1, maxDpr);
  W = sceneWidth();
  H = sceneHeight();
  bgCanvas.width = fxCanvas.width = W * DPR;
  bgCanvas.height = fxCanvas.height = H * DPR;
  bgCanvas.style.width = fxCanvas.style.width = W + "px";
  bgCanvas.style.height = fxCanvas.style.height = H + "px";
  bgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
  fxCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
  needBgRedraw = true;
}
var needBgRedraw = true;
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", resize);
resize();

// ── 101 image loading with fallback ──────────────────
var img101 = null;
var img101Loaded = false;
var useFallback = true;
var assetSettled = false;

// Eight distinct night views; retain the original user-provided copies of the four Flow scenes.
var VIEWS = [
  { id: "main", url: CONFIG.ASSET_101_URL, label: "主畫面", caption: "原主畫面｜v7 直式夜景・煙火模擬" },
  { id: "breeze", url: CONFIG.ASSET_BREEZE_URL, label: "夜景・正面", caption: "夜景正面｜101 居中對稱夜景" },
  { id: "cathay", url: CONFIG.ASSET_CATHAY_URL, label: "夜景・側面", anchorX: 0.51, caption: "夜景側面｜101 與信義區群樓夜景" },
  { id: "wtc", url: CONFIG.ASSET_WTC_URL, label: "夜景・俯瞰", caption: "夜景俯瞰｜101 塔頂鳥瞰夜景" },
  {"id":"breeze-night","url":"./assets/v12-breeze-night-12413.webp","label":"微風12F夜景","anchorX":0.355,"caption":"微風南山12F｜夜景示意・煙火模擬","userNight":true},
  {"id":"cathay-night","url":"./assets/v12-cathay-night-12410.webp","label":"國泰19F夜景","anchorX":0.54,"caption":"國泰置地19F｜夜景・煙火模擬","userNight":true},
  {"id":"wtc-exit4","url":"./assets/v12-wtc-exit4-night-12412.webp","label":"世貿4號出口","caption":"世貿站4號出口｜101 隱於霧中・天空煙火示意","userNight":true,"fogged101":true},
  {"id":"rain-night","url":"./assets/v12-rainy-street-night-12411.webp","label":"雨夜街景","anchorX":0.19,"caption":"世貿雨夜街景｜101 雲霧與四季酒店・煙火模擬","userNight":true}
];
var activeView = 0;
var viewRequest = 0;
var viewCache = [];
var viewStatus = document.getElementById("view-status");
var viewButtons = document.querySelectorAll("[data-view]");
var viewSwitcher = document.getElementById("view-switcher");

function syncViewUi(index, message) {
  viewButtons.forEach(function (button, i) {
    button.setAttribute("aria-pressed", i === index ? "true" : "false");
  });
  viewStatus.textContent = message || VIEWS[index].caption;
}

function selectView(index, writeUrl) {
  if (index < 0 || index >= VIEWS.length) return;
  var request = ++viewRequest;
  var view = VIEWS[index];
  var timer;
  viewSwitcher.setAttribute("aria-busy", "true");
  if (viewCache[index]) {
    finish(viewCache[index]);
    return;
  }
  viewStatus.textContent = "載入 " + view.label + "…";
  var img = new Image();
  function finish(loaded) {
    if (request !== viewRequest) return;
    clearTimeout(timer);
    if (VIEWS[index].fogged101 || VIEWS[activeView].fogged101) fxCtx.clearRect(0, 0, W, H);
    activeView = index;
    img101 = loaded;
    img101Loaded = true;
    useFallback = false;
    assetSettled = true;
    needBgRedraw = true;
    syncViewUi(activeView);
    viewSwitcher.setAttribute("aria-busy", "false");
    if (writeUrl) {
      var next = new URL(location.href);
      next.searchParams.set("view", view.id);
      history.replaceState(null, "", next);
    }
  }
  function fail() {
    if (request !== viewRequest) return;
    clearTimeout(timer);
    img.onload = img.onerror = null;
    assetSettled = true;
    needBgRedraw = true;
    viewSwitcher.setAttribute("aria-busy", "false");
    syncViewUi(activeView, view.label + " 載入失敗" + (img101Loaded ? "，保留目前畫面" : "，使用示意背景"));
  }
  img.onload = function () {
    viewCache[index] = img;
    finish(img);
  };
  img.onerror = fail;
  timer = setTimeout(fail, CONFIG.ASSET_TIMEOUT_MS);
  img.src = view.url;
}

viewButtons.forEach(function (button, index) {
  button.addEventListener("click", function () { selectView(index, true); });
});

// ── In-page YouTube player ───────────────────────────
// Video ids come only from this allowlist; the DOM's data-video value is looked up here.
var VIDEOS = [
  { id: "UX3xr3rY6v4", title: "台北101 天空塔 四季酒店夜景" },
  { id: "wziGuHAZyeQ", title: "台北101 環狀飛行 象山到虎山" },
  { id: "BtuUaZfaWv8", title: "虎山看台北101夜景" },
  { id: "F8d3zBT_fsU", title: "台北101 連續合成 16:9" },
  { id: "HL8GsZOqEZg", title: "台北101 白模28幀環繞 V8" }
];
var videoModal = document.getElementById("video-modal");
var videoFrame = document.getElementById("video-frame");
var videoCloseBtn = document.getElementById("video-close");
var videoTitleEl = document.getElementById("video-title");
var videoExternal = document.getElementById("video-external");
var videoEls = document.querySelectorAll("[data-video]");
var videoOpener = null;
var currentVideo = "";

function findVideo(id) {
  for (var i = 0; i < VIDEOS.length; i++) if (VIDEOS[i].id === id) return VIDEOS[i];
  return null;
}
function isVideoOpen() { return !!videoModal && videoModal.classList.contains("show"); }

function openVideo(id, opener) {
  var v = findVideo(id);
  if (!v || !videoModal || !videoFrame) return;
  if (!isVideoOpen() && opener) videoOpener = opener;
  currentVideo = v.id;
  videoFrame.setAttribute("src", "https://www.youtube-nocookie.com/embed/" + v.id + "?autoplay=1&rel=0&playsinline=1");
  if (videoTitleEl) videoTitleEl.textContent = v.title;
  if (videoExternal) videoExternal.setAttribute("href", "https://youtu.be/" + v.id);
  videoEls.forEach(function (el) {
    el.setAttribute("aria-current", el.dataset.video === v.id ? "true" : "false");
  });
  videoModal.classList.add("show");
  videoModal.setAttribute("aria-hidden", "false");
  if (videoCloseBtn) videoCloseBtn.focus();
}

function closeVideo() {
  if (!isVideoOpen()) return;
  videoFrame.removeAttribute("src"); // unload: stops playback and network use
  videoModal.classList.remove("show");
  videoModal.setAttribute("aria-hidden", "true");
  currentVideo = "";
  if (videoOpener && videoOpener.focus) videoOpener.focus();
  videoOpener = null;
}

videoEls.forEach(function (el) {
  el.addEventListener("click", function (event) {
    if (event && event.preventDefault) event.preventDefault();
    openVideo(el.dataset.video, el);
  });
});
if (videoCloseBtn) videoCloseBtn.addEventListener("click", closeVideo);
if (videoModal) {
  videoModal.addEventListener("click", function (event) {
    if (event.target === videoModal) closeVideo();
  });
}

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && isVideoOpen()) { closeVideo(); return; }
  if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
  if (isVideoOpen()) return;
  var key = event.key.toLowerCase();
  if (/^[1-8]$/.test(key)) selectView(Number(key) - 1, true);
  else {
    // Preserve the four v13 keyboard aliases after deduplication.
    var alias = { "0": "cathay-night", a: "rain-night", b: "wtc-exit4", c: "breeze-night" }[key];
    if (alias) selectView(VIEWS.findIndex(function (view) { return view.id === alias; }), true);
  }
});
// Old Flow links resolve to the identical user-supplied copies. The retired daylight view opens main.
var legacyViews = { flow1: "breeze-night", flow2: "cathay-night", flow3: "wtc-exit4", flow4: "rain-night", panorama: "main" };
var requestedView = params.get("view");
if (Object.prototype.hasOwnProperty.call(legacyViews, requestedView)) requestedView = legacyViews[requestedView];
var initialView = VIEWS.findIndex(function (view) { return view.id === requestedView; });
selectView(initialView < 0 ? 0 : initialView, false);

// ── Stars ────────────────────────────────────────────
var stars = [];
function initStars() {
  stars = [];
  var count = Math.min(Math.floor(W * H / 2500), 600);
  for (var i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H * 0.55,
      r: Math.random() * 1.3 + 0.3,
      a: Math.random() * 0.5 + 0.2,
      sp: Math.random() * 0.004 + 0.002
    });
  }
}
initStars();
window.addEventListener("resize", initStars);

// ── Draw 101 fallback silhouette ─────────────────────
function drawFallback101(c) {
  var cx = W * 0.5;
  var base = H * 0.92;
  var totalH = H * 0.54;
  var bw = Math.max(30, W * 0.04);

  c.save();
  c.fillStyle = "#1b2233";
  c.strokeStyle = "#3a4766";
  c.lineWidth = 1;

  // 101 base platform
  var fbw = bw * 2.4;
  var fbh = totalH * 0.06;
  c.fillRect(cx - fbw / 2, base - fbh, fbw, fbh);

  // 101 tower: 8 tiered sections (each slightly narrower)
  var y = base - fbh;
  var sections = 8;
  var secH = totalH * 0.085;
  for (var i = 0; i < sections; i++) {
    var taper = Math.pow(0.92, i);
    var sw = bw * 2.0 * taper;
    var topW = sw * 0.92;
    c.beginPath();
    c.moveTo(cx - sw / 2, y);
    c.lineTo(cx - topW / 2, y - secH);
    c.lineTo(cx + topW / 2, y - secH);
    c.lineTo(cx + sw / 2, y);
    c.closePath();
    c.fill();
    c.stroke();

    if (i > 0) {
      c.beginPath();
      c.moveTo(cx - sw / 2 - bw * 0.18, y);
      c.lineTo(cx - sw / 2, y - secH * 0.15);
      c.moveTo(cx + sw / 2 + bw * 0.18, y);
      c.lineTo(cx + sw / 2, y - secH * 0.15);
      c.strokeStyle = "#3a4766";
      c.stroke();
    }

    c.fillStyle = "rgba(255,220,130,0.3)";
    for (var r = 0; r < 3; r++) {
      var ry = y - secH * (0.25 + r * 0.25);
      var winW = topW * 0.4;
      for (var wc = -2; wc <= 2; wc++) {
        c.fillRect(cx + wc * winW * 0.4 - 1.5, ry - 1, 3, 2.5);
      }
    }
    c.fillStyle = "#1b2233";

    y -= secH;
  }

  // spire
  var spireBase = bw * 0.4;
  var spireH = totalH * 0.22;
  c.beginPath();
  c.moveTo(cx - spireBase, y);
  c.lineTo(cx - spireBase * 0.15, y - spireH * 0.7);
  c.lineTo(cx, y - spireH);
  c.lineTo(cx + spireBase * 0.15, y - spireH * 0.7);
  c.lineTo(cx + spireBase, y);
  c.closePath();
  c.fill();

  // antenna
  c.beginPath();
  c.moveTo(cx, y - spireH);
  c.lineTo(cx, y - spireH - totalH * 0.08);
  c.lineWidth = 2;
  c.strokeStyle = "#3a4766";
  c.stroke();

  // top red blink
  var blink = (Date.now() % 1200) < 600 ? 1.0 : 0.3;
  c.beginPath();
  c.arc(cx, y - spireH - totalH * 0.08, 3, 0, Math.PI * 2);
  c.fillStyle = "rgba(255,60,60," + blink + ")";
  c.fill();

  c.restore();

  // Ground plane only (no fake buildings — P0-1 地理誠實)
  c.save();
  c.fillStyle = "#0f0f28";
  var skyY = base - fbh * 0.2;
  c.fillRect(0, skyY, W, H - skyY);
  c.restore();
}

function drawCoverBackdrop(c, img, iw, ih) {
  var r = Math.max(W / iw, H / ih);
  var cw = iw * r, ch = ih * r;
  c.save();
  if (typeof c.filter === "string") c.filter = "blur(28px) brightness(0.4) saturate(0.7)";
  c.drawImage(img, (W - cw) / 2, H - ch, cw, ch);
  c.restore();
  c.fillStyle = typeof c.filter === "string" ? "rgba(5,12,45,0.35)" : "rgba(5,10,35,0.6)";
  c.fillRect(0, 0, W, H);
}

var featherCanvas = null;
function drawFeathered(c, img, dx, dy, dw, dh, sides, top) {
  var fw = Math.ceil(dw * DPR), fh = Math.ceil(dh * DPR);
  if (!featherCanvas) featherCanvas = document.createElement("canvas");
  featherCanvas.width = fw;
  featherCanvas.height = fh;
  var f = featherCanvas.getContext("2d");
  f.drawImage(img, 0, 0, fw, fh);
  f.globalCompositeOperation = "destination-in";
  var g;
  if (sides) {
    var ex = Math.min(0.12, 60 * DPR / fw);
    g = f.createLinearGradient(0, 0, fw, 0);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(ex, "rgba(0,0,0,1)");
    g.addColorStop(1 - ex, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    f.fillStyle = g;
    f.fillRect(0, 0, fw, fh);
  }
  if (top) {
    var ey = Math.min(0.15, 80 * DPR / fh);
    g = f.createLinearGradient(0, 0, 0, fh);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(ey, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,1)");
    f.fillStyle = g;
    f.fillRect(0, 0, fw, fh);
  }
  c.drawImage(featherCanvas, dx, dy, dw, dh);
}
// Image placement. The 101 tower (anchorX, as a fraction of image width) is
// always placed at the horizontal centre of the screen.
function viewLayout() {
  var iw = img101.naturalWidth, ih = img101.naturalHeight;
  var ratio = Math.min(W / iw, H / ih);
  var dw = iw * ratio, dh = ih * ratio;
  var ax = VIEWS[activeView].anchorX;
  var dx = ax === undefined ? (W - dw) / 2 : W / 2 - ax * dw;
  return { iw: iw, ih: ih, dw: dw, dh: dh, dx: dx, dy: H - dh,
           gaps: dx > 1 || dx + dw < W - 1 || dh < H - 2 };
}
// Conservative sky-only occlusion for Exit 4: the real 101 is fog-obscured.
// Do not pretend that the Four Seasons tower is 101 or invent a precise launch origin.
function clipFoggedSky(c) {
  if (!img101Loaded || useFallback || !VIEWS[activeView].fogged101) return;
  var L = viewLayout();
  var dw = L.dw, dh = L.dh, dx = L.dx, dy = L.dy;
  var polygon = [[0,0],[1,0],[1,.53],[.66,.53],[.61,.21],[.59,.17],[.60,.085],[.40,.075],[.39,.16],[.31,.16],[.27,.35],[.23,.53],[0,.53]];
  c.beginPath();
  polygon.forEach(function (p, i) {
    if (i === 0) c.moveTo(dx + p[0] * dw, dy + p[1] * dh);
    else c.lineTo(dx + p[0] * dw, dy + p[1] * dh);
  });
  c.closePath();
  c.clip();
}

// ── Draw background (static layer) ──────────────────
function drawBg(t) {
  if (!needBgRedraw) return;
  needBgRedraw = false;

  var grad = bgCtx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#050520");
  grad.addColorStop(0.4, "#0a0a30");
  grad.addColorStop(1, "#0f0f25");
  bgCtx.fillStyle = grad;
  bgCtx.fillRect(0, 0, W, H);

  // stars on bg
  for (var i = 0; i < stars.length; i++) {
    var s = stars[i];
    bgCtx.beginPath();
    bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    bgCtx.fillStyle = "rgba(255,255,240," + s.a + ")";
    bgCtx.fill();
  }

  if (img101Loaded && !useFallback) {
    var L = viewLayout();
    var iw = L.iw, ih = L.ih, dw = L.dw, dh = L.dh, dx = L.dx, dy = L.dy;

    // Wide screens: fill the empty side bands with a blurred, darkened
    // cover-fit copy, then feather the sharp image edges into it.
    if (L.gaps) {
      drawCoverBackdrop(bgCtx, img101, iw, ih);
      drawFeathered(bgCtx, img101, dx, dy, dw, dh, dx > 1 || dx + dw < W - 1, dh < H - 2);
    } else {
      bgCtx.drawImage(img101, dx, dy, dw, dh);
    }

    // A subtle display-only tint gives simulated fireworks contrast on daytime photos.
    // The original WebP pixels and building geometry remain unchanged.
    if (activeView !== 0 && !VIEWS[activeView].userNight) {
      bgCtx.fillStyle = "rgba(5,12,35,0.26)";
      bgCtx.fillRect(0, 0, W, H);
    }
    if (fallbackLabel) fallbackLabel.style.display = "none";
  } else {
    drawFallback101(bgCtx);
    if (fallbackLabel && assetSettled) fallbackLabel.style.display = "";
  }
}

// ── Object pool (SoA TypedArrays) ────────────────────
var MAX_PARTICLES = 15000;
var px  = new Float32Array(MAX_PARTICLES);
var py  = new Float32Array(MAX_PARTICLES);
var pvx = new Float32Array(MAX_PARTICLES);
var pvy = new Float32Array(MAX_PARTICLES);
var plife = new Float32Array(MAX_PARTICLES);
var pdecay = new Float32Array(MAX_PARTICLES);
var psize = new Float32Array(MAX_PARTICLES);
var pgrav = new Float32Array(MAX_PARTICLES);
var pr = new Uint8Array(MAX_PARTICLES);
var pg = new Uint8Array(MAX_PARTICLES);
var pb = new Uint8Array(MAX_PARTICLES);
var psparkle = new Uint8Array(MAX_PARTICLES);
var ptrail = new Uint8Array(MAX_PARTICLES);
var liveCount = 0;

function addParticle(x, y, vx, vy, life, decay, size, grav, cr, cg, cb, sparkle, trail) {
  if (liveCount >= T().cap) return;
  var i = liveCount++;
  px[i] = x; py[i] = y;
  pvx[i] = vx; pvy[i] = vy;
  plife[i] = life; pdecay[i] = decay;
  psize[i] = size; pgrav[i] = grav;
  pr[i] = cr; pg[i] = cg; pb[i] = cb;
  psparkle[i] = sparkle ? 1 : 0;
  ptrail[i] = trail ? 1 : 0;
}

function removeParticle(i) {
  liveCount--;
  if (i < liveCount) {
    px[i] = px[liveCount]; py[i] = py[liveCount];
    pvx[i] = pvx[liveCount]; pvy[i] = pvy[liveCount];
    plife[i] = plife[liveCount]; pdecay[i] = pdecay[liveCount];
    psize[i] = psize[liveCount]; pgrav[i] = pgrav[liveCount];
    pr[i] = pr[liveCount]; pg[i] = pg[liveCount]; pb[i] = pb[liveCount];
    psparkle[i] = psparkle[liveCount]; ptrail[i] = ptrail[liveCount];
  }
}

// ── Color palettes ───────────────────────────────────
var PALETTES = [
  [[255,68,68],[255,136,68],[255,204,68]],
  [[255,105,180],[255,20,147],[255,182,193]],
  [[68,170,255],[68,136,255],[136,204,255]],
  [[68,255,136],[136,255,68],[204,255,68]],
  [[255,215,0],[255,170,0],[255,136,0]],
  [[255,68,255],[170,68,255],[255,136,255]],
  [[255,255,255],[255,255,204],[255,221,170]]
];
var GOLD = [[255,200,96],[255,180,60],[255,220,130],[255,160,40]];
var HEART_COL = [[255,77,122],[255,100,140],[255,50,100]];
var WILLOW_COL = [[255,200,96],[230,180,80],[200,160,70]];

function randPalette() { return PALETTES[Math.floor(Math.random() * PALETTES.length)]; }
function randColor(pal) { return pal[Math.floor(Math.random() * pal.length)]; }

// ── 6 Firework types ─────────────────────────────────
// 0=Sphere 1=Peony 2=Willow 3=Ring 4=Heart 5=Crossette
var TYPE_WEIGHTS = [20, 30, 15, 12, 10, 13];
var TYPE_WEIGHT_SUM = 100;

function pickType() {
  var r = Math.random() * TYPE_WEIGHT_SUM;
  var acc = 0;
  for (var i = 0; i < TYPE_WEIGHTS.length; i++) {
    acc += TYPE_WEIGHTS[i];
    if (r < acc) return i;
  }
  return 0;
}

function explode(x, y, type) {
  if (fireworksBlocked()) return;
  if (type === undefined) type = pickType();
  var sc = T().scale;
  var pal, col, count, i, angle, speed, decay, sz, grav, life;

  switch (type) {
    case 0: // Sphere — 140 particles, uniform angle ±2°
      pal = randPalette();
      col = randColor(pal);
      count = Math.round(140 * sc);
      for (i = 0; i < count; i++) {
        angle = (Math.PI * 2 / count) * i + (Math.random() - 0.5) * 0.07;
        speed = 2.5 + Math.random() * 2.5;
        addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
          1, 0.01 + Math.random() * 0.008, (1.8 + Math.random() * 1.2) * sc,
          0.035, col[0], col[1], col[2], Math.random() < 0.25, 0);
      }
      break;

    case 1: // Peony — 200, sqrt fill, 80% main + 20% white
      pal = randPalette();
      count = Math.round(200 * sc);
      for (i = 0; i < count; i++) {
        angle = Math.random() * Math.PI * 2;
        speed = Math.sqrt(Math.random()) * 5;
        col = Math.random() < 0.8 ? randColor(pal) : [255, 255, 240];
        addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
          1, 0.008 + Math.random() * 0.01, (2.0 + Math.random() * 1.5) * sc,
          0.03, col[0], col[1], col[2], Math.random() < 0.3, 0);
      }
      break;

    case 2: // Willow — 160, long life 3-4s equiv, gold
      count = Math.round(160 * sc);
      for (i = 0; i < count; i++) {
        angle = Math.random() * Math.PI * 2;
        speed = 1.5 + Math.random() * 3;
        col = randColor(WILLOW_COL);
        addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
          1, 0.004 + Math.random() * 0.003, (1.5 + Math.random() * 1.0) * sc,
          0.045, col[0], col[1], col[2], 0, 1);
      }
      break;

    case 3: // Ring — 100, fixed speed, y squash
      pal = randPalette();
      col = randColor(pal);
      count = Math.round(100 * sc);
      var squash = 0.3 + Math.random() * 0.7;
      speed = 3 + Math.random() * 1.5;
      for (i = 0; i < count; i++) {
        angle = (Math.PI * 2 / count) * i;
        addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed * squash,
          1, 0.012 + Math.random() * 0.006, (1.6 + Math.random() * 1.0) * sc,
          0.025, col[0], col[1], col[2], Math.random() < 0.4, 0);
      }
      break;

    case 4: // Heart — 120, parametric curve
      count = Math.round(120 * sc);
      for (i = 0; i < count; i++) {
        var t = (i / count) * Math.PI * 2;
        var hx = 16 * Math.pow(Math.sin(t), 3);
        var hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        var mag = 0.22 + Math.random() * 0.08;
        col = randColor(HEART_COL);
        addParticle(x, y, hx * mag, hy * mag,
          1, 0.009 + Math.random() * 0.007, (1.8 + Math.random() * 1.2) * sc,
          0.02, col[0], col[1], col[2], Math.random() < 0.2, 0);
      }
      break;

    case 5: // Crossette — 36 mother + 6 children each = 36+216
      pal = randPalette();
      var motherCount = Math.round(36 * sc);
      for (i = 0; i < motherCount; i++) {
        angle = Math.random() * Math.PI * 2;
        speed = 2 + Math.random() * 2;
        col = randColor(pal);
        // mother particles — short life, then spawn children
        addParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed,
          0.45, 0.015, (2.0 + Math.random()) * sc,
          0.03, col[0], col[1], col[2], 0, 0);
      }
      // schedule secondary explosions
      setTimeout(function () {
        if (fireworksBlocked()) return;
        crossetteSecondary(x, y, pal, sc);
      }, 350);
      break;
  }
}

function crossetteSecondary(ox, oy, pal, sc) {
  if (fireworksBlocked()) return;
  var points = Math.round(36 * sc);
  for (var i = 0; i < points; i++) {
    var angle0 = Math.random() * Math.PI * 2;
    var dist = 2 + Math.random() * 2;
    var sx = ox + Math.cos(angle0) * dist * 20;
    var sy = oy + Math.sin(angle0) * dist * 20;
    for (var j = 0; j < 6; j++) {
      var a2 = Math.random() * Math.PI * 2;
      var sp2 = 1 + Math.random() * 2;
      var col = randColor(pal);
      addParticle(sx, sy, Math.cos(a2) * sp2, Math.sin(a2) * sp2,
        1, 0.015 + Math.random() * 0.01, (1.2 + Math.random() * 0.8) * sc,
        0.035, col[0], col[1], col[2], Math.random() < 0.3, 0);
    }
  }
}

// ── Rockets (SoA pool, no push/splice) ───────────────
var MAX_ROCKETS = 50;
var rx = new Float32Array(MAX_ROCKETS);
var ry = new Float32Array(MAX_ROCKETS);
var rty = new Float32Array(MAX_ROCKETS);
var rsp = new Float32Array(MAX_ROCKETS);
var rtype = new Uint8Array(MAX_ROCKETS);
var rocketCount = 0;

function removeRocket(i) {
  rocketCount--;
  if (i < rocketCount) {
    rx[i] = rx[rocketCount];
    ry[i] = ry[rocketCount];
    rty[i] = rty[rocketCount];
    rsp[i] = rsp[rocketCount];
    rtype[i] = rtype[rocketCount];
  }
}

function launchRocket(x, targetY, type) {
  if (fireworksBlocked()) return;
  var resolvedType = type !== undefined ? type : pickType();
  if (reducedMotion) {
    explode(x, targetY || H * 0.25 + Math.random() * H * 0.15, resolvedType);
    return;
  }
  if (rocketCount >= MAX_ROCKETS) return;
  var i = rocketCount++;
  rx[i] = x;
  ry[i] = H + 10;
  rty[i] = targetY || H * 0.12 + Math.random() * H * 0.22;
  rsp[i] = 5 + Math.random() * 3;
  rtype[i] = resolvedType;
}

function updateRockets(dt) {
  if (fireworksBlocked()) {
    rocketCount = 0;
    return;
  }
  for (var i = rocketCount - 1; i >= 0; i--) {
    ry[i] -= rsp[i] * dt * 0.06;
    rx[i] += (Math.random() - 0.5) * 0.4;

    // rocket trail particle
    addParticle(rx[i], ry[i], (Math.random() - 0.5) * 0.3, Math.random() * 0.5 + 0.3,
      0.6, 0.04, 1.5, 0.01, 255, 220, 150, 0, 0);

    // rocket head glow
    fxCtx.beginPath();
    fxCtx.arc(rx[i], ry[i], 2.5, 0, Math.PI * 2);
    fxCtx.fillStyle = "#ffe8aa";
    fxCtx.fill();

    if (ry[i] <= rty[i]) {
      var ex = rx[i], ey = ry[i], et = rtype[i];
      removeRocket(i);
      explode(ex, ey, et);
    }
  }
}

// ── Update & render particles ────────────────────────
function updateParticles(dt) {
  var dtF = dt * 0.06;
  // Final countdown: fade leftover sparks out within ~0.5 s so the big
  // numbers appear over a clear sky.
  var silence = inFinalCountdown();
  for (var i = liveCount - 1; i >= 0; i--) {
    px[i] += pvx[i] * dtF;
    py[i] += pvy[i] * dtF;
    pvy[i] += pgrav[i] * dtF;
    pvx[i] *= 0.987;
    pvy[i] *= 0.987;
    plife[i] -= (silence ? Math.max(pdecay[i] * 4, 0.04) : pdecay[i]) * dtF;

    if (plife[i] <= 0 || py[i] > H + 20 || px[i] < -50 || px[i] > W + 50) {
      removeParticle(i);
      continue;
    }

    var alpha = plife[i];
    var flk = psparkle[i] ? (Math.sin(Date.now() * 0.025 + i * 3.7) * 0.3 + 0.7) : 1.0;
    var sz = psize[i] * plife[i] * flk;

    fxCtx.globalAlpha = alpha * flk;
    fxCtx.fillStyle = "rgb(" + pr[i] + "," + pg[i] + "," + pb[i] + ")";
    fxCtx.beginPath();
    fxCtx.arc(px[i], py[i], Math.max(0.5, sz), 0, Math.PI * 2);
    fxCtx.fill();

    // glow for bright particles
    if (!reducedMotion && alpha > 0.4 && sz > 1) {
      fxCtx.globalAlpha = alpha * 0.08;
      fxCtx.beginPath();
      fxCtx.arc(px[i], py[i], sz * 3, 0, Math.PI * 2);
      fxCtx.fill();
    }
  }
  fxCtx.globalAlpha = 1;
}

// ── FPS gate & auto-downgrade (ring buffer, no push/shift) ──
var fpsHistory = new Uint16Array(120);
var fpsHistoryIdx = 0;
var lowFpsStart = 0;

function fpsGate(fps) {
  fpsHistory[fpsHistoryIdx] = fps;
  fpsHistoryIdx = (fpsHistoryIdx + 1) % fpsHistory.length;

  if (fps < 48 && currentTier < 3) {
    if (lowFpsStart === 0) lowFpsStart = Date.now();
    else if (Date.now() - lowFpsStart > 2000) {
      currentTier = Math.min(currentTier + 1, 3);
      lowFpsStart = 0;
    }
  } else {
    lowFpsStart = 0;
  }
}

// ── Auto-launch scheduler ────────────────────────────
var autoTimer = 0;
var autoInterval = 1000 / T().rate;
var isFinale = false;
var finaleStart = 0;
var isNewYear = false;
var newYearTriggered = false;
var climaxEnd = 0; // Date.now() based
function isClimax() { return Date.now() < climaxEnd; }

// No fireworks during the final 10-second countdown; the finale starts at 0.
function inFinalCountdown() {
  var d = TARGET - Date.now();
  return d > 0 && d <= 10000;
}

// Manual "stop all fireworks" switch (toggle). Blocks every launch path.
var fireworksOff = false;
function fireworksBlocked() { return fireworksOff || inFinalCountdown(); }

function autoLaunch(now) {
  if (fireworksBlocked()) { autoTimer = now; return; }
  var interval = autoInterval;
  var climax = isClimax();
  if (climax) {
    interval = 1000 / (isMobile ? 4 : 7);
  }

  if (now - autoTimer > interval) {
    autoTimer = now;
    var burstCount = isFinale ? T().salvo : (climax ? 3 : 1);

    for (var i = 0; i < burstCount; i++) {
      var delay = i * (isFinale ? 80 : 200);
      (function (d) {
        setTimeout(function () {
          if (fireworksBlocked()) return;
          var x = W * 0.1 + Math.random() * W * 0.8;
          launchRocket(x);
        }, d);
      })(delay);
    }

    autoInterval = 1000 / (T().rate * (0.6 + Math.random() * 0.8));
  }
}

// ── Opening salvo (0-1s: 3-5 rockets burst) ─────────
var openingSalvoDone = false;
function openingSalvo() {
  if (openingSalvoDone || fireworksBlocked()) return;
  openingSalvoDone = true;
  var count = 3 + Math.floor(Math.random() * 3);
  for (var i = 0; i < count; i++) {
    var x = W * 0.15 + Math.random() * W * 0.7;
    var y = H * 0.12 + Math.random() * H * 0.2;
    // immediate explode for instant fireworks
    explode(x, y);
  }
}

// ── Finale (58s, 6 waves) ────────────────────────────
var finaleTimers = [];
function finaleTimeout(fn, ms) { finaleTimers.push(setTimeout(fn, ms)); }

function stopFinale() {
  for (var i = 0; i < finaleTimers.length; i++) clearTimeout(finaleTimers[i]);
  finaleTimers.length = 0;
  isFinale = false;
  climaxEnd = 0;
  autoInterval = 1000 / T().rate;
}

function startFinale() {
  if (isFinale) return;
  isFinale = true;
  finaleStart = Date.now();

  // W1: 0-8s Ring/Sphere opening
  scheduleWave(0, 8000, [3, 0], 4);
  // W2: 8-18s Peony/Crossette展開
  scheduleWave(8000, 10000, [1, 5], 5);
  // W3: 18-28s Gold Willow
  scheduleWave(18000, 10000, [2], 4);
  // W4: 28-38s Heart + text
  scheduleWave(28000, 10000, [4, 0], 4);
  // W5: 38-50s climax 12/s + salvos
  finaleTimeout(function () {
    climaxEnd = Math.max(climaxEnd, Date.now() + 12000);
  }, 38000);
  // W6: 50-58s big willow finale
  scheduleWave(50000, 8000, [2], 3);

  finaleTimeout(function () {
    finaleTimers.length = 0;
    isFinale = false;
    autoInterval = 1000 / T().rate;
  }, 58000);
}

function scheduleWave(offsetMs, durationMs, types, perSecond) {
  var intervalMs = 1000 / perSecond;
  var count = Math.floor(durationMs / intervalMs);
  for (var i = 0; i < count; i++) {
    (function (idx) {
      finaleTimeout(function () {
        var x = W * 0.08 + Math.random() * W * 0.84;
        var type = types[Math.floor(Math.random() * types.length)];
        launchRocket(x, undefined, type);
      }, offsetMs + idx * intervalMs);
    })(i);
  }
}

// ── Countdown ────────────────────────────────────────
function updateCountdown() {
  var now = Date.now();
  var diff = TARGET - now;

  if (diff <= 0) {
    isNewYear = true;
    timerEl.textContent = "\uD83C\uDF86 2027 \uD83C\uDF86";
    subEl.textContent = "\u65B0\u5E74\u5FEB\u6A02\uFF01";
    bigNumEl.classList.remove("show");
    if (!newYearTriggered) {
      newYearTriggered = true;
      if (!previewing) realNewYearFinalePlayed = true;
      happyEl.classList.add("show");
      hintEl.style.opacity = "0";
      startFinale();
      if (previewing) {
        clearTimeout(previewEndTimer);
        previewEndTimer = setTimeout(endPreview, 60000);
      }
    }
    return;
  }

  // Both displays use the same whole seconds, rounding up until the target.
  var remainingSeconds = Math.ceil(diff / 1000);
  var days = Math.floor(remainingSeconds / 86400);
  var hrs = Math.floor((remainingSeconds % 86400) / 3600);
  var mins = Math.floor((remainingSeconds % 3600) / 60);
  var secs = remainingSeconds % 60;

  if (days > 0) {
    timerEl.textContent = days + "\u5929 " + pad(hrs) + ":" + pad(mins) + ":" + pad(secs);
    subEl.textContent = "\u5373\u5C07\u8FCE\u63A5 2027";
  } else {
    timerEl.textContent = pad(hrs) + ":" + pad(mins) + ":" + pad(secs);
    subEl.textContent = diff < 60000 ? "\u6700\u5F8C\u5012\u6578\uFF01" : "\u5373\u5C07\u8FCE\u63A5 2027";
  }

  // big countdown numbers <=10s
  if (remainingSeconds <= 10) {
    bigNumEl.textContent = remainingSeconds;
    bigNumEl.classList.add("show");
  } else {
    bigNumEl.classList.remove("show");
  }

  // ramp up: 21:00–23:59 gradually increases launch rate
  // last 3h (10800s): rate×1.0→1.5; last 60s: fast ramp to max
  if (diff < 60000) {
    autoInterval = Math.max(100, diff / 80);
  } else if (diff < 10800000) {
    var progress = 1 - diff / 10800000;
    var rateBoost = 1 + progress * 0.5;
    autoInterval = (1000 / T().rate) / rateBoost;
  }
}

function pad(n) { return n < 10 ? "0" + n : "" + n; }

// ── Preview countdown button ─────────────────────────
var REAL_TARGET = TARGET;
var previewing = false;
var previewEndTimer = 0;
var realNewYearFinalePlayed = false;
var previewBtn = document.getElementById("btn-preview");
var PREVIEW_LABEL = previewBtn ? previewBtn.textContent : "";

function setPreviewUi(on) {
  if (!previewBtn) return;
  previewBtn.textContent = on ? "\u25A0 \u7D50\u675F\u9810\u89BD" : PREVIEW_LABEL;
  previewBtn.classList.toggle("active", on);
  previewBtn.setAttribute("aria-pressed", on ? "true" : "false");
}

function clearFireworks() {
  rocketCount = 0;
  liveCount = 0;
  fxCtx.clearRect(0, 0, W, H);
}

function startPreview() {
  clearTimeout(previewEndTimer);
  stopFinale();
  previewing = true;
  TARGET = Date.now() + 10000;
  newYearTriggered = false;
  isNewYear = false;
  clearFireworks();
  happyEl.classList.remove("show");
  setPreviewUi(true);
  updateCountdown();
}

function endPreview() {
  clearTimeout(previewEndTimer);
  stopFinale();
  previewing = false;
  TARGET = REAL_TARGET;
  var realPassed = REAL_TARGET <= Date.now();
  isNewYear = realPassed;
  // restore real finale state: only mark triggered if it actually played for real
  newYearTriggered = realNewYearFinalePlayed;
  happyEl.classList.toggle("show", realPassed && realNewYearFinalePlayed);
  bigNumEl.classList.remove("show");
  setPreviewUi(false);
  updateCountdown();
}

if (previewBtn) {
  previewBtn.addEventListener("click", function () {
    if (previewing) endPreview(); else startPreview();
  });
}

// ── Stop-all-fireworks button (toggle) ──────────────
var stopBtn = document.getElementById("btn-stop");
var STOP_LABEL = stopBtn ? stopBtn.textContent : "";
function setFireworksOff(off) {
  fireworksOff = off;
  if (off) clearFireworks();
  if (!stopBtn) return;
  stopBtn.textContent = off ? "\u25B6 \u6062\u5FA9\u7165\u706B" : STOP_LABEL;
  stopBtn.classList.toggle("active", off);
  stopBtn.setAttribute("aria-pressed", off ? "true" : "false");
}
if (stopBtn) {
  stopBtn.addEventListener("click", function () { setFireworksOff(!fireworksOff); });
}

// ── Climax button (triggers full finale) ────────────
var climaxBtn = document.getElementById("btn-climax");
function syncClimaxUi() {
  if (!climaxBtn) return;
  var on = isClimax() || isFinale;
  climaxBtn.classList.toggle("active", on);
  climaxBtn.setAttribute("aria-pressed", on ? "true" : "false");
}
if (climaxBtn) {
  climaxBtn.addEventListener("click", function () {
    if (fireworksBlocked()) return;
    startFinale();
    climaxEnd = Math.max(climaxEnd, Date.now() + 8000);
    syncClimaxUi();
  });
}

// ── Finale param ─────────────────────────────────────
if (paramFinale) {
  setTimeout(startFinale, 500);
}

// ── Click / touch to launch ──────────────────────────
var lastPointer = 0;
var pointerThrottle = isMobile ? 200 : 120;

function handlePointer(ex, ey) {
  var now = Date.now();
  if (fireworksBlocked() || now - lastPointer < pointerThrottle) return;
  lastPointer = now;
  // burst where clicked; clamp y to 0.06–0.80H per plan-web-fireworks-v2 §3
  var ty = Math.max(H * 0.06, Math.min(ey, H * 0.8));
  launchRocket(ex, ty);
  if (Math.random() < 0.4) {
    setTimeout(function () {
      if (fireworksBlocked()) return;
      var ty2 = Math.max(H * 0.06, Math.min(ty + (Math.random() - 0.5) * 60, H * 0.8));
      launchRocket(ex + (Math.random() - 0.5) * 100, ty2);
    }, 150);
  }
}

fxCanvas.addEventListener("pointerdown", function (e) {
  if (e.button > 0) return;
  handlePointer(e.clientX, e.clientY);
});

// ── Debug overlay ────────────────────────────────────
if (paramDebug) {
  debugEl.style.display = "block";
}

// ── Main loop ────────────────────────────────────────
var lastTime = 0;
var frameCount = 0;
var fpsDisplay = 60;
var fpsAccum = 0;
var fpsSamples = 0;
var rafId = 0;

function loop(time) {
  if (document.hidden) {
    rafId = 0;
    return;
  }
  var dt = Math.min(time - lastTime, 50);
  lastTime = time;

  // FPS calc
  frameCount++;
  fpsAccum += dt;
  fpsSamples++;
  if (fpsAccum >= 500) {
    fpsDisplay = Math.round(1000 / (fpsAccum / fpsSamples));
    fpsGate(fpsDisplay);
    fpsAccum = 0;
    fpsSamples = 0;
  }

  // bg static layer
  drawBg(time);

  // fx layer: fade trail effect
  fxCtx.globalCompositeOperation = "destination-out";
  fxCtx.fillStyle = "rgba(0,0,0,0.12)";
  fxCtx.fillRect(0, 0, W, H);
  fxCtx.globalCompositeOperation = "lighter";

  fxCtx.save();
  clipFoggedSky(fxCtx);
  updateRockets(dt);
  updateParticles(dt);
  fxCtx.restore();
  fxCtx.globalCompositeOperation = "source-over";

  autoLaunch(time);

  if (frameCount % 15 === 0) {
    updateCountdown();
    syncClimaxUi();
    if (useFallback && assetSettled) needBgRedraw = true;
  }

  if (paramDebug) {
    debugEl.textContent = "FPS: " + fpsDisplay + " | Live: " + liveCount +
      " | CAP: " + T().cap + " | Tier: T" + currentTier +
      " | Rockets: " + rocketCount;
  }

  rafId = requestAnimationFrame(loop);
}

// ── Visibility change: pause/resume ──────────────────
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  } else {
    lastTime = performance.now();
    fpsAccum = 0;
    fpsSamples = 0;
    lowFpsStart = 0;
    if (!rafId) {
      rafId = requestAnimationFrame(loop);
    }
  }
});

// ── Init ─────────────────────────────────────────────
if (reducedMotion) {
  autoInterval = 2000;
}

openingSalvo();
updateCountdown();
setInterval(updateCountdown, 1000);
if (!document.hidden) {
  lastTime = performance.now();
  rafId = requestAnimationFrame(loop);
}

setTimeout(function () { hintEl.style.opacity = "0"; }, 5000);

})();
