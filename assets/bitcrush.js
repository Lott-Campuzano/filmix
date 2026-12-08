/* Filmix — bitcrush 8-bit
   Logo pixelado en canvas con ruido, glitch y scanlines.
   Sin dependencias. Respeta prefers-reduced-motion. */

(function () {
  "use strict";

  var canvas = document.getElementById("bitcrush-canvas");
  if (!canvas) return;

  var ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  var W = canvas.width || 240;
  var H = canvas.height || 56;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FONT = {
    F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
    I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"]
  };

  var WORD = "FILMIX";
  var PIXEL = 6;
  var GAP = 6;
  var colors = { accent: "#d6ff00", pink: "#ff3dab", cyan: "#00eaff" };

  function readColor(name, fallback) {
    var value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  }

  function refreshColors() {
    colors.accent = readColor("--lime", "#d6ff00");
    colors.pink = readColor("--pink", "#ff3dab");
    colors.cyan = readColor("--cyan", "#00eaff");
  }

  function drawWord(offsetX, offsetY, color) {
    var width = WORD.length * 5 * PIXEL + (WORD.length - 1) * GAP;
    var startX = Math.round((W - width) / 2) + offsetX;
    var startY = Math.round((H - 7 * PIXEL) / 2) + offsetY;

    ctx.fillStyle = color;
    for (var i = 0; i < WORD.length; i += 1) {
      var glyph = FONT[WORD.charAt(i)];
      if (!glyph) continue;
      var gx = startX + i * (5 * PIXEL + GAP);
      for (var row = 0; row < glyph.length; row += 1) {
        for (var col = 0; col < glyph[row].length; col += 1) {
          if (glyph[row].charAt(col) === "1") {
            ctx.fillRect(gx + col * PIXEL, startY + row * PIXEL, PIXEL, PIXEL);
          }
        }
      }
    }
  }

  function drawNoise(frame) {
    var palette = [colors.accent, colors.pink, colors.cyan];
    ctx.save();
    ctx.globalAlpha = 0.18;
    for (var i = 0; i < 22; i += 1) {
      var x = (i * 37 + frame * 11) % W;
      var y = (i * 13 + frame * 7) % H;
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();
  }

  function drawScanlines() {
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = "#05020a";
    for (var y = 0; y < H; y += 3) {
      ctx.fillRect(0, y, W, 1);
    }
    ctx.restore();
  }

  function drawGlitch(frame) {
    if (frame % 27 > 3) return;
    ctx.save();
    for (var i = 0; i < 3; i += 1) {
      var y = (frame * 9 + i * 17) % H;
      var h = 3 + (i % 3);
      var dx = i % 2 === 0 ? 4 : -4;
      ctx.drawImage(canvas, 0, y, W, h, dx, y, W, h);
    }
    ctx.restore();
  }

  function drawFrame(frame) {
    ctx.fillStyle = "#05020a";
    ctx.fillRect(0, 0, W, H);

    drawNoise(frame);

    ctx.save();
    ctx.globalAlpha = 0.55;
    drawWord(-1, 0, colors.pink);
    drawWord(1, 0, colors.cyan);
    ctx.restore();

    drawWord(0, 0, colors.accent);
    drawGlitch(frame);
    drawScanlines();
  }

  refreshColors();

  if (reduceMotion) {
    drawFrame(0);
    var observer = new MutationObserver(function () {
      refreshColors();
      drawFrame(0);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return;
  }

  var last = 0;
  var frame = 0;
  var raf = 0;

  function loop(timestamp) {
    if (timestamp - last > 90) {
      last = timestamp;
      frame += 1;
      drawFrame(frame);
    }
    raf = window.requestAnimationFrame(loop);
  }

  function start() {
    if (raf) return;
    last = 0;
    raf = window.requestAnimationFrame(loop);
  }

  function stop() {
    if (!raf) return;
    window.cancelAnimationFrame(raf);
    raf = 0;
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  var themeObserver = new MutationObserver(function () {
    refreshColors();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  start();
})();
