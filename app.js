(function(){
"use strict";

var canvas = document.getElementById("scene");
var ctx = canvas.getContext("2d");
var timer = document.getElementById("timer");
var sub = document.getElementById("sub");
var happy = document.getElementById("happy");
var hint = document.getElementById("hint");

var TARGET = new Date("2027-01-01T00:00:00+08:00").getTime();

var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

var W, H;
function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function draw101(c) {
  var cx = W * 0.5;
  var base = H * 0.95;
  var totalH = H * 0.55;
  var bw = Math.max(28, W * 0.038);

  c.save();
  c.fillStyle = "#0d0d2a";
  c.strokeStyle = "#1a1a3a";
  c.lineWidth = 1;

  c.beginPath();

  var fbw = bw * 2.2;
  var fbh = totalH * 0.06;
  c.rect(cx - fbw / 2, base - fbh, fbw, fbh);
  c.fill();

  var y = base - fbh;
  var sections = 8;
  var secH = totalH * 0.085;
  for (var i = 0; i < sections; i++) {
    var taper = 1 - i * 0.055;
    var sw = bw * 1.8 * taper;
    var topW = sw * 0.88;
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
      c.moveTo(cx - sw / 2 - bw * 0.15, y);
      c.lineTo(cx - sw / 2, y - secH * 0.12);
      c.moveTo(cx + sw / 2 + bw * 0.15, y);
      c.lineTo(cx + sw / 2, y - secH * 0.12);
      c.stroke();
    }

    y -= secH;
  }

  var spireBase = bw * 0.35;
  var spireH = totalH * 0.22;
  c.beginPath();
  c.moveTo(cx - spireBase, y);
  c.lineTo(cx - spireBase * 0.15, y - spireH * 0.7);
  c.lineTo(cx, y - spireH);
  c.lineTo(cx + spireBase * 0.15, y - spireH * 0.7);
  c.lineTo(cx + spireBase, y);
  c.closePath();
  c.fill();

  c.beginPath();
  c.moveTo(cx, y - spireH);
  c.lineTo(cx, y - spireH - totalH * 0.08);
  c.lineWidth = 2;
  c.stroke();

  c.fillStyle = "rgba(255,220,130,0.25)";
  var wy = base - fbh;
  for (var si = 0; si < sections; si++) {
    var t2 = 1 - si * 0.055;
    var sw2 = bw * 1.8 * t2 * 0.5;
    for (var r = 0; r < 3; r++) {
      var ry = wy - secH * (0.25 + r * 0.25);
      for (var cc = -2; cc <= 2; cc++) {
        c.fillRect(cx + cc * sw2 * 0.35 - 1.5, ry - 1, 3, 2);
      }
    }
    wy -= secH;
  }

  c.restore();

  c.save();
  c.fillStyle = "#0d0d22";
  var skyY = base - fbh * 0.3;
  c.beginPath();
  c.moveTo(0, H);
  c.lineTo(0, skyY + H * 0.02);
  var buildings = 30;
  for (var bi = 0; bi <= buildings; bi++) {
    var bx = (W / buildings) * bi;
    var bh = Math.random() * H * 0.08 + H * 0.015;
    var distFrom101 = Math.abs(bx - cx) / (W * 0.5);
    var scale = Math.max(0.3, 1 - distFrom101 * 0.5);
    if (Math.abs(bx - cx) > bw * 2.5) {
      c.lineTo(bx, skyY - bh * scale);
      c.lineTo(bx + W / buildings * 0.8, skyY - bh * scale);
      c.lineTo(bx + W / buildings * 0.8, skyY - bh * scale * 0.4);
    } else {
      c.lineTo(bx, skyY);
    }
  }
  c.lineTo(W, skyY + H * 0.02);
  c.lineTo(W, H);
  c.closePath();
  c.fill();
  c.restore();
}

var cityCanvas;
function renderCity() {
  cityCanvas = document.createElement("canvas");
  cityCanvas.width = W;
  cityCanvas.height = H;
  draw101(cityCanvas.getContext("2d"));
}
renderCity();
window.addEventListener("resize", function(){ resize(); renderCity(); });

var stars = [];
function initStars() {
  stars = [];
  var count = Math.floor(W * H / 3000);
  for (var i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H * 0.6,
      r: Math.random() * 1.2 + 0.3,
      a: Math.random() * 0.6 + 0.2,
      speed: Math.random() * 0.005 + 0.002
    });
  }
}
initStars();
window.addEventListener("resize", initStars);

function drawStars(t) {
  for (var i = 0; i < stars.length; i++) {
    var s = stars[i];
    var a = s.a + Math.sin(t * s.speed + s.x) * 0.2;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,240," + a + ")";
    ctx.fill();
  }
}

var particles = [];
var rockets = [];

var palettes = [
  ["#ff4444","#ff8844","#ffcc44"],
  ["#ff69b4","#ff1493","#ffb6c1"],
  ["#44aaff","#4488ff","#88ccff"],
  ["#44ff88","#88ff44","#ccff44"],
  ["#ffd700","#ffaa00","#ff8800"],
  ["#ff44ff","#aa44ff","#ff88ff"],
  ["#ffffff","#ffffcc","#ffddaa"],
  ["#ff0000","#ff4400","#ff8800","#ffcc00"]
];

function randomPalette() {
  return palettes[Math.floor(Math.random() * palettes.length)];
}

function launchRocket(x, targetY) {
  if (reducedMotion) {
    explode(x, targetY || H * 0.25 + Math.random() * H * 0.15);
    return;
  }
  var ty = targetY || H * 0.15 + Math.random() * H * 0.2;
  rockets.push({
    x: x,
    y: H,
    targetY: ty,
    speed: 4 + Math.random() * 3,
    trail: []
  });
}

function explode(x, y) {
  var palette = randomPalette();
  var count = reducedMotion ? 20 : 60 + Math.floor(Math.random() * 60);
  var type = Math.random();

  for (var i = 0; i < count; i++) {
    var angle, speed;

    if (type < 0.3) {
      angle = (Math.PI * 2 / count) * i + Math.random() * 0.1;
      speed = 2 + Math.random() * 3;
    } else if (type < 0.6) {
      angle = Math.random() * Math.PI * 2;
      speed = (i % 2 === 0) ? 3 + Math.random() : 5 + Math.random();
    } else {
      angle = Math.random() * Math.PI * 2;
      speed = 1 + Math.random() * 5;
    }

    var color = palette[Math.floor(Math.random() * palette.length)];
    particles.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.008 + Math.random() * 0.012,
      color: color,
      size: 1.5 + Math.random() * 2,
      gravity: 0.03 + Math.random() * 0.02,
      sparkle: Math.random() < 0.3
    });
  }
}

function updateRockets() {
  for (var i = rockets.length - 1; i >= 0; i--) {
    var r = rockets[i];
    r.trail.push({ x: r.x, y: r.y, a: 1 });
    r.y -= r.speed;
    r.x += (Math.random() - 0.5) * 0.5;

    for (var j = r.trail.length - 1; j >= 0; j--) {
      r.trail[j].a -= 0.06;
      if (r.trail[j].a <= 0) {
        r.trail.splice(j, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(r.trail[j].x, r.trail[j].y, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,200,100," + r.trail[j].a + ")";
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe8aa";
    ctx.fill();

    if (r.y <= r.targetY) {
      explode(r.x, r.y);
      rockets.splice(i, 1);
    }
  }
}

function updateParticles() {
  for (var i = particles.length - 1; i >= 0; i--) {
    var p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.life -= p.decay;

    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    var alpha = p.life;
    var flicker = p.sparkle ? (Math.sin(Date.now() * 0.02 + i) * 0.3 + 0.7) : 1;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * p.life * flicker, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = alpha * flicker;
    ctx.fill();

    if (!reducedMotion && p.life > 0.4) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life * 3, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha * 0.1;
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }
}

var autoTimer = 0;
var isNewYear = false;
var newYearTriggered = false;
var autoInterval = 3000;

function autoLaunch(now) {
  if (now - autoTimer > autoInterval) {
    autoTimer = now;
    var count = isNewYear ? (2 + Math.floor(Math.random() * 4)) : 1;
    for (var i = 0; i < count; i++) {
      (function(idx){
        setTimeout(function() {
          var x = W * 0.15 + Math.random() * W * 0.7;
          launchRocket(x);
        }, idx * 300);
      })(i);
    }
    autoInterval = isNewYear
      ? 500 + Math.random() * 1000
      : 2000 + Math.random() * 3000;
  }
}

function updateCountdown() {
  var now = Date.now();
  var diff = TARGET - now;

  if (diff <= 0) {
    isNewYear = true;
    timer.textContent = "\uD83C\uDF86 2027 \uD83C\uDF86";
    sub.textContent = "\u65B0\u5E74\u5FEB\u6A02\uFF01";
    if (!newYearTriggered) {
      newYearTriggered = true;
      happy.classList.add("show");
      hint.style.opacity = "0";
      for (var i = 0; i < 10; i++) {
        (function(idx){
          setTimeout(function() {
            var x = W * 0.1 + Math.random() * W * 0.8;
            var y = H * 0.1 + Math.random() * H * 0.3;
            launchRocket(x, y);
          }, idx * 400);
        })(i);
      }
    }
    return;
  }

  var days = Math.floor(diff / 86400000);
  var hrs = Math.floor((diff % 86400000) / 3600000);
  var mins = Math.floor((diff % 3600000) / 60000);
  var secs = Math.floor((diff % 60000) / 1000);

  if (days > 0) {
    timer.textContent = days + "\u5929 " + pad(hrs) + ":" + pad(mins) + ":" + pad(secs);
    sub.textContent = "\u5373\u5C07\u8FCE\u63A5 2027";
  } else {
    timer.textContent = pad(hrs) + ":" + pad(mins) + ":" + pad(secs);
    sub.textContent = diff < 60000 ? "\u6700\u5F8C\u5012\u6578\uFF01" : "\u5373\u5C07\u8FCE\u63A5 2027";
    if (diff < 60000) {
      autoInterval = Math.max(200, diff / 60);
    }
  }
}

function pad(n) { return n < 10 ? "0" + n : "" + n; }

function handleInteraction(ex, ey) {
  launchRocket(ex, ey);
  if (Math.random() < 0.4) {
    setTimeout(function() {
      launchRocket(ex + (Math.random() - 0.5) * 100, ey + (Math.random() - 0.5) * 60);
    }, 200);
  }
}

canvas.addEventListener("click", function(e) {
  handleInteraction(e.clientX, e.clientY * 0.4);
});
canvas.addEventListener("touchstart", function(e) {
  e.preventDefault();
  for (var i = 0; i < e.touches.length; i++) {
    handleInteraction(e.touches[i].clientX, e.touches[i].clientY * 0.4);
  }
}, { passive: false });

var lastTime = 0;

function loop(time) {
  lastTime = time;

  var grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#050520");
  grad.addColorStop(0.5, "#0a0a30");
  grad.addColorStop(1, "#0f0f25");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  drawStars(time);

  if (cityCanvas) {
    ctx.drawImage(cityCanvas, 0, 0);
  }

  updateRockets();
  updateParticles();
  autoLaunch(time);

  if (time % 250 < 20) {
    updateCountdown();
  }

  requestAnimationFrame(loop);
}

if (reducedMotion) {
  autoInterval = 5000;
}

updateCountdown();
setInterval(updateCountdown, 1000);
requestAnimationFrame(loop);

setTimeout(function() { hint.style.opacity = "0"; }, 5000);

})();
