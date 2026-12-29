/* nye-101-fireworks v2 — plan-web-fireworks-v2 compliant */
(function () {
"use strict";

// ── CONFIG (唯一替換點) ──────────────────────────────
var CONFIG = {
  ASSET_101_URL: "./assets/taipei101.webp",
  ASSET_BREEZE_URL: "./assets/breeze-nanshan-11923.webp",
  WORK_TITLE: "台北 101 跨年煙火｜互動滿天煙火",
  TARGET_ISO: "2027-01-01T00:00:00+08:00",
  ASSET_TIMEOUT_MS: 5000,
  BUILD_ID: "20261229-v7"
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
var isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
var currentTier = paramTier >= 0 ? Math.min(paramTier, 3) : (isMobile ? 2 : 0);
function T() { return TIERS[currentTier]; }

// ── Canvas sizing ────────────────────────────────────
var W, H, DPR;
function resize() {
  var maxDpr = isMobile ? 1.5 : 2;
  DPR = Math.min(window.devicePixelRatio || 1, maxDpr);
  W = window.innerWidth;
  H = window.innerHeight;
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
resize();

// ── 101 image loading with fallback ──────────────────
var img101 = null;
var img101Loaded = false;
var useFallback = true;
var assetSettled = false;

function loadAsset() {
  var url = CONFIG.ASSET_101_URL;
  if (!url || (!url.startsWith("http") && !url.startsWith("./"))) {
    useFallback = true;
    assetSettled = true;
    return;
  }
  var img = new Image();
  var timedOut = false;
  var timer = setTimeout(function () {
    timedOut = true;
    img.onload = img.onerror = null;
    img.src = "";
    console.warn("[nye-101] Asset timeout, using fallback");
    useFallback = true;
    assetSettled = true;
    needBgRedraw = true;
  }, CONFIG.ASSET_TIMEOUT_MS);
  img.onload = function () {
    if (timedOut) return;
    clearTimeout(timer);
    img101 = img;
    img101Loaded = true;
    useFallback = false;
    assetSettled = true;
    needBgRedraw = true;
  };
  img.onerror = function () {
    if (timedOut) return;
    clearTimeout(timer);
    console.warn("[nye-101] Asset load failed, using fallback");
    useFallback = true;
    assetSettled = true;
    needBgRedraw = true;
  };
  img.src = url;
}
loadAsset();

// ── Breeze Nanshan 12F photo loading ─────────────────
var imgBreeze = null;
var imgBreezeLoaded = false;

function loadBreezeAsset() {
  var url = CONFIG.ASSET_BREEZE_URL;
  if (!url || (!url.startsWith("http") && !url.startsWith("./"))) return;
  var img = new Image();
  img.onload = function () {
    imgBreeze = img;
    imgBreezeLoaded = true;
    needBgRedraw = true;
  };
  img.onerror = function () {
    console.warn("[nye-101] Breeze photo load failed");
  };
  img.src = url;
}
loadBreezeAsset();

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

  var fbw = bw * 2.4;
  var fbh = totalH * 0.06;
  c.fillRect(cx - fbw / 2, base - fbh, fbw, fbh);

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

    // flared edges
    if (i > 0) {
      c.beginPath();
      c.moveTo(cx - sw / 2 - bw * 0.18, y);
      c.lineTo(cx - sw / 2, y - secH * 0.15);
      c.moveTo(cx + sw / 2 + bw * 0.18, y);
      c.lineTo(cx + sw / 2, y - secH * 0.15);
      c.strokeStyle = "#3a4766";
      c.stroke();
    }

    // warm window lights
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

  // city skyline
  c.save();
  c.fillStyle = "#0f0f28";
  var skyY = base - fbh * 0.2;
  c.beginPath();
  c.moveTo(0, H);
  c.lineTo(0, skyY);
  var bldgs = 35;
  for (var bi = 0; bi <= bldgs; bi++) {
    var bx = (W / bldgs) * bi;
    var bhRand = (Math.sin(bi * 7.3 + 42) * 0.5 + 0.5);
    var bh = bhRand * H * 0.07 + H * 0.012;
    var dist101 = Math.abs(bx - cx) / (W * 0.5);
    var sc = Math.max(0.3, 1 - dist101 * 0.5);
    if (Math.abs(bx - cx) > bw * 2.8) {
      c.lineTo(bx, skyY - bh * sc);
      c.lineTo(bx + W / bldgs * 0.75, skyY - bh * sc);
      c.lineTo(bx + W / bldgs * 0.75, skyY - bh * sc * 0.35);
    } else {
      c.lineTo(bx, skyY);
    }
  }
  c.lineTo(W, skyY);
  c.lineTo(W, H);
  c.closePath();
  c.fill();
  c.restore();

  // Nanshan Plaza tower (green, right of 101) + Breeze podium at base
  var nsX = cx + bw * 4.5;
  var nsW = bw * 1.4;
  var nsH = totalH * 0.42;
  var nsBase = base - fbh;
  c.save();
  c.fillStyle = "#1a3328";
  c.strokeStyle = "#2a5544";
  c.lineWidth = 1;
  // tapered top
  c.beginPath();
  c.moveTo(nsX - nsW / 2, nsBase);
  c.lineTo(nsX - nsW * 0.35, nsBase - nsH);
  c.lineTo(nsX + nsW * 0.35, nsBase - nsH);
  c.lineTo(nsX + nsW / 2, nsBase);
  c.closePath();
  c.fill();
  c.stroke();
  // green window bands
  c.fillStyle = "rgba(100,180,130,0.2)";
  for (var gi = 0; gi < 8; gi++) {
    var gy = nsBase - nsH * 0.1 - gi * nsH * 0.1;
    var gw2 = nsW * (0.48 - gi * 0.012);
    c.fillRect(nsX - gw2, gy, gw2 * 2, nsH * 0.06);
  }
  c.restore();
  // Breeze podium at base of Nanshan Plaza
  var bpX = nsX - nsW * 0.7;
  var bpY = nsBase - totalH * 0.11;
  var bpW = nsW * 1.4;
  var bpH = totalH * 0.11;
  drawBreezePodium(c, bpX, bpY, bpW, bpH);
}

// ── Draw Breeze Nanshan podium overlay ───────────────
// Breeze Nanshan is the retail podium (~12F) at the base of the
// Nanshan Plaza green tower. White horizontal layered facade,
// warm window lights, rooftop setback.
function drawBreezePodium(c, bx, by, bw, bh) {
  // bx,by = top-left of podium; bw,bh = width,height
  c.save();

  // main body — white/light gray horizontal layers
  var floors = 6;
  var floorH = bh / floors;
  for (var f = 0; f < floors; f++) {
    var fy = by + f * floorH;
    // slight inset per floor (setback at top)
    var inset = f < floors - 2 ? 0 : (f - floors + 3) * bw * 0.04;
    var fw = bw - inset * 2;
    var fx = bx + inset;

    // facade panel
    c.fillStyle = f % 2 === 0 ? "rgba(210,215,225,0.85)" : "rgba(195,200,212,0.80)";
    c.fillRect(fx, fy, fw, floorH - 1);

    // horizontal band line
    c.fillStyle = "rgba(240,240,245,0.5)";
    c.fillRect(fx, fy, fw, 1.5);

    // warm window lights
    c.fillStyle = "rgba(255,220,150,0.6)";
    var winCount = Math.max(3, Math.floor(fw / (bw * 0.12)));
    var winW = fw * 0.06;
    var winH = floorH * 0.45;
    var winGap = (fw - winCount * winW) / (winCount + 1);
    for (var wi = 0; wi < winCount; wi++) {
      var wx = fx + winGap + wi * (winW + winGap);
      var wy = fy + floorH * 0.3;
      c.fillRect(wx, wy, winW, winH);
    }
  }

  // rooftop edge line
  c.fillStyle = "rgba(180,185,195,0.7)";
  c.fillRect(bx, by, bw, 2);

  // subtle shadow at base
  c.fillStyle = "rgba(0,0,0,0.2)";
  c.fillRect(bx, by + bh, bw, 3);

  // "微風南山" label
  var labelSize = Math.max(8, Math.min(bw * 0.14, 14));
  c.font = "bold " + labelSize + "px 'Noto Sans TC',sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "rgba(255,230,180,0.9)";
  c.fillText("\u5FAE\u98A8\u5357\u5C71", bx + bw * 0.5, by + bh * 0.15);

  c.restore();
}

// ── Draw Breeze PiP (picture-in-picture inset) ──────
function drawBreezePiP(c, cx, cy, pipW) {
  if (!imgBreezeLoaded || !imgBreeze) return;
  var iw = imgBreeze.naturalWidth;
  var ih = imgBreeze.naturalHeight;
  var pipH = pipW * (ih / iw);
  var px = cx - pipW / 2;
  var py = cy - pipH;
  var r = Math.max(4, pipW * 0.04);
  var border = Math.max(2, pipW * 0.015);

  c.save();
  // shadow
  c.shadowColor = "rgba(0,0,0,0.5)";
  c.shadowBlur = 8;
  c.shadowOffsetY = 3;

  // border
  c.fillStyle = "rgba(255,255,255,0.85)";
  roundRect(c, px - border, py - border, pipW + border * 2, pipH + border * 2, r + border);
  c.fill();

  c.shadowColor = "transparent";

  // clip rounded rect for image
  c.beginPath();
  roundRect(c, px, py, pipW, pipH, r);
  c.clip();
  c.drawImage(imgBreeze, px, py, pipW, pipH);

  c.restore();

  // label below
  var labelSize = Math.max(8, Math.min(pipW * 0.08, 13));
  c.save();
  c.font = labelSize + "px 'Noto Sans TC',sans-serif";
  c.textAlign = "center";
  c.textBaseline = "top";
  c.fillStyle = "rgba(255,230,180,0.9)";
  c.fillText("\u5FAE\u98A8\u5357\u5C71 12F \u5BE6\u62CD", cx, py + pipH + border + 3);
  c.restore();
}

function drawCoverBackdrop(c, img, iw, ih) {
  var r = Math.max(W / iw, H / ih);
  var cw = iw * r, ch = ih * r;
  c.save();
  if (typeof c.filter === "string") c.filter = "blur(28px) brightness(0.4) saturate(0.7)";
  c.drawImage(img, (W - cw) / 2, H - ch, cw, ch);
  c.restore();
  // navy tint so the backdrop matches the photo's night sky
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

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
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
    var iw = img101.naturalWidth;
    var ih = img101.naturalHeight;
    var ratio = Math.min(W / iw, H / ih);
    var dw = iw * ratio;
    var dh = ih * ratio;
    var dx = (W - dw) / 2;
    var dy = H - dh;

    // Wide screens: fill the empty side bands with a blurred, darkened
    // cover-fit copy, then feather the sharp image edges into it.
    if (dw < W - 2 || dh < H - 2) {
      drawCoverBackdrop(bgCtx, img101, iw, ih);
      drawFeathered(bgCtx, img101, dx, dy, dw, dh, dw < W - 2, dh < H - 2);
    } else {
      bgCtx.drawImage(img101, dx, dy, dw, dh);
    }

    // PiP inset: Breeze 12F daytime photo, bottom-left corner so it
    // doesn't cover 101 or the neighbouring towers.
    var pipW = Math.round(Math.min(Math.max(84, W * 0.13), 180));
    var pipH = pipW * (imgBreezeLoaded ? imgBreeze.naturalHeight / imgBreeze.naturalWidth : 1.33);
    var margin = Math.max(12, W * 0.02);
    var labelGap = 22;
    var pipCx = margin + pipW / 2;
    var pipBottom = H - margin - labelGap - (W <= 640 ? Math.max(H * 0.08, 52) + 44 : 0);
    if (pipBottom - pipH < H * 0.3) pipBottom = H * 0.3 + pipH;
    drawBreezePiP(bgCtx, pipCx, pipBottom, pipW);

    if (fallbackLabel) fallbackLabel.style.display = "none";
  } else {
    drawFallback101(bgCtx);

    // PiP inset in fallback mode too
    if (imgBreezeLoaded) {
      var fpipW = Math.max(80, W * 0.18);
      var fpipCx = W * 0.78;
      var fpipCy = H * 0.72;
      drawBreezePiP(bgCtx, fpipCx, fpipCy, fpipW);
    }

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
        crossetteSecondary(x, y, pal, sc);
      }, 350);
      break;
  }
}

function crossetteSecondary(ox, oy, pal, sc) {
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

// ── Rockets ──────────────────────────────────────────
var rockets = [];
var MAX_ROCKETS = 50;

function launchRocket(x, targetY, type) {
  if (reducedMotion) {
    explode(x, targetY || H * 0.25 + Math.random() * H * 0.15, type);
    return;
  }
  if (rockets.length >= MAX_ROCKETS) return;
  var ty = targetY || H * 0.12 + Math.random() * H * 0.22;
  rockets.push({ x: x, y: H + 10, ty: ty, sp: 5 + Math.random() * 3, type: type !== undefined ? type : pickType() });
}

function updateRockets(dt) {
  for (var i = rockets.length - 1; i >= 0; i--) {
    var r = rockets[i];
    r.y -= r.sp * dt * 0.06;
    r.x += (Math.random() - 0.5) * 0.4;

    // rocket trail particle
    addParticle(r.x, r.y, (Math.random() - 0.5) * 0.3, Math.random() * 0.5 + 0.3,
      0.6, 0.04, 1.5, 0.01, 255, 220, 150, 0, 0);

    // rocket head glow
    fxCtx.beginPath();
    fxCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
    fxCtx.fillStyle = "#ffe8aa";
    fxCtx.fill();

    if (r.y <= r.ty) {
      explode(r.x, r.y, r.type);
      rockets.splice(i, 1);
    }
  }
}

// ── Update & render particles ────────────────────────
function updateParticles(dt) {
  var dtF = dt * 0.06;
  for (var i = liveCount - 1; i >= 0; i--) {
    px[i] += pvx[i] * dtF;
    py[i] += pvy[i] * dtF;
    pvy[i] += pgrav[i] * dtF;
    pvx[i] *= 0.987;
    pvy[i] *= 0.987;
    plife[i] -= pdecay[i] * dtF;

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

// ── FPS gate & auto-downgrade ────────────────────────
var fpsHistory = [];
var lowFpsStart = 0;

function fpsGate(fps) {
  fpsHistory.push(fps);
  if (fpsHistory.length > 120) fpsHistory.shift();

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

function autoLaunch(now) {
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
  if (openingSalvoDone) return;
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

  var days = Math.floor(diff / 86400000);
  var hrs = Math.floor((diff % 86400000) / 3600000);
  var mins = Math.floor((diff % 3600000) / 60000);
  var secs = Math.floor((diff % 60000) / 1000);

  if (days > 0) {
    timerEl.textContent = days + "\u5929 " + pad(hrs) + ":" + pad(mins) + ":" + pad(secs);
    subEl.textContent = "\u5373\u5C07\u8FCE\u63A5 2027";
  } else {
    timerEl.textContent = pad(hrs) + ":" + pad(mins) + ":" + pad(secs);
    subEl.textContent = diff < 60000 ? "\u6700\u5F8C\u5012\u6578\uFF01" : "\u5373\u5C07\u8FCE\u63A5 2027";
  }

  // big countdown numbers <=10s
  if (diff <= 10500 && diff > 0) {
    var n = Math.ceil(diff / 1000);
    bigNumEl.textContent = n;
    bigNumEl.classList.add("show");
  } else {
    bigNumEl.classList.remove("show");
  }

  // ramp up near midnight
  if (diff < 60000) {
    autoInterval = Math.max(100, diff / 80);
  }
}

function pad(n) { return n < 10 ? "0" + n : "" + n; }

// ── Preview countdown button ─────────────────────────
var REAL_TARGET = TARGET;
var previewing = false;
var previewEndTimer = 0;
var previewBtn = document.getElementById("btn-preview");
var PREVIEW_LABEL = previewBtn ? previewBtn.textContent : "";

function setPreviewUi(on) {
  if (!previewBtn) return;
  previewBtn.textContent = on ? "\u25A0 \u7D50\u675F\u9810\u89BD" : PREVIEW_LABEL;
  previewBtn.classList.toggle("active", on);
  previewBtn.setAttribute("aria-pressed", on ? "true" : "false");
}

function startPreview() {
  clearTimeout(previewEndTimer);
  stopFinale();
  previewing = true;
  TARGET = Date.now() + 10500;
  newYearTriggered = false;
  isNewYear = false;
  happyEl.classList.remove("show");
  setPreviewUi(true);
  updateCountdown();
}

function endPreview() {
  clearTimeout(previewEndTimer);
  stopFinale();
  previewing = false;
  TARGET = REAL_TARGET;
  // if the real new year already passed, don't replay the finale
  newYearTriggered = REAL_TARGET <= Date.now();
  isNewYear = newYearTriggered;
  happyEl.classList.toggle("show", newYearTriggered);
  bigNumEl.classList.remove("show");
  setPreviewUi(false);
  updateCountdown();
}

if (previewBtn) {
  previewBtn.addEventListener("click", function () {
    if (previewing) endPreview(); else startPreview();
  });
}

// ── Climax button ────────────────────────────────────
var climaxBtn = document.getElementById("btn-climax");
function syncClimaxUi() {
  if (!climaxBtn) return;
  var on = isClimax();
  climaxBtn.classList.toggle("active", on);
  climaxBtn.setAttribute("aria-pressed", on ? "true" : "false");
}
if (climaxBtn) {
  climaxBtn.addEventListener("click", function () {
    // extend (never shorten) any running climax, incl. finale W5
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
  if (now - lastPointer < pointerThrottle) return;
  lastPointer = now;
  // burst where clicked; clicks on the skyline burst at 60% height
  var ty = Math.max(H * 0.06, Math.min(ey, H * 0.6));
  launchRocket(ex, ty);
  if (Math.random() < 0.4) {
    setTimeout(function () {
      launchRocket(ex + (Math.random() - 0.5) * 100, ty + (Math.random() - 0.5) * 60);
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

function loop(time) {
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

  updateRockets(dt);
  updateParticles(dt);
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
      " | Rockets: " + rockets.length;
  }

  requestAnimationFrame(loop);
}

// ── Visibility change: pause/resume ──────────────────
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) {
    lastTime = performance.now();
  }
});

// ── Init ─────────────────────────────────────────────
if (reducedMotion) {
  autoInterval = 2000;
}

openingSalvo();
updateCountdown();
setInterval(updateCountdown, 1000);
requestAnimationFrame(loop);

setTimeout(function () { hintEl.style.opacity = "0"; }, 5000);

})();
