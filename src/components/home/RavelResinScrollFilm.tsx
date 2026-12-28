"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

const TIME_POINTS: Point[] = [
  { x: 0, y: 0 },
  { x: 0.5, y: 0.9 },
  { x: 1.4, y: 4.75 },
  { x: 2.1, y: 5.2 },
  { x: 2.9, y: 6.95 },
  { x: 3.6, y: 7.9 },
  { x: 4.2, y: 10.7 },
  { x: 4.6, y: 11.25 },
  { x: 5.25, y: 14.2 },
  { x: 6, y: 15 },
];

const ZOOM_POINTS: Point[] = [
  { x: 0, y: 0.62 },
  { x: 8.6, y: 0.62 },
  { x: 10.2, y: 0.34 },
  { x: 11.4, y: 0.34 },
  { x: 13.6, y: 0.72 },
  { x: 15, y: 0.72 },
];

const PAN_POINTS: Point[] = [
  { x: 0, y: 0.58 },
  { x: 2, y: 0.56 },
  { x: 4.2, y: 0.42 },
  { x: 5.6, y: 0.38 },
  { x: 7, y: 0.64 },
  { x: 8.6, y: 0.66 },
  { x: 10.2, y: 0.54 },
  { x: 11.4, y: 0.54 },
  { x: 13.6, y: 0.5 },
  { x: 15, y: 0.5 },
];

const OVERLAY_TIMINGS: Record<string, [number, number, number, number]> = {
  s0: [-1, -0.5, 0.3, 0.55],
  s1: [1.4, 1.65, 2.05, 2.25],
  s2: [2.85, 3.1, 3.55, 3.75],
  s3: [4.2, 4.32, 4.55, 4.68],
  s4: [5.15, 5.5, 9, 10],
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const u = 1 - k;
  return 1 - u * u * u;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Monotone cubic Hermite spline with harmonic-mean tangents (zero overshoot).
 */
function buildHermite(pts: Point[]): (x: number) => number {
  const n = pts.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((pts[i + 1].y - pts[i].y) / (pts[i + 1].x - pts[i].x));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number) => {
    if (x <= pts[0].x) return pts[0].y;
    if (x >= pts[n - 1].x) return pts[n - 1].y;
    let i = 0;
    while (i < n - 2 && x > pts[i + 1].x) i++;
    const h = pts[i + 1].x - pts[i].x;
    const t = (x - pts[i].x) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * pts[i].y +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * pts[i + 1].y +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

const evalFilmTime = buildHermite(TIME_POINTS);
const evalZoom = buildHermite(ZOOM_POINTS);
const evalPan = buildHermite(PAN_POINTS);

function blendRgb(c1: [number, number, number], c2: [number, number, number], t: number): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r},${g},${b})`;
}

/**
 * Draws a rich, tactile 60fps procedural Epoxy Resin Pour & Cure visual frame
 * for film time `t` in [0, 15] seconds.
 */
function drawResinFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  isPortrait: boolean
) {
  // Phase weights across 0..15s
  const pCobalt = smoothstep(1.2, 4.6, t) * (1 - smoothstep(5.4, 7.0, t));
  const pAmber = smoothstep(5.3, 7.2, t) * (1 - smoothstep(8.2, 10.6, t));
  const pMacro = smoothstep(8.4, 10.7, t) * (1 - smoothstep(11.3, 13.8, t));
  const pReveal = smoothstep(11.2, 14.3, t);

  // Sky / studio backdrop color
  let bgTop: [number, number, number] = [232, 221, 214];
  let bgBot: [number, number, number] = [220, 206, 196];
  if (pCobalt > 0.01) {
    bgTop = [
      lerp(bgTop[0], 210, pCobalt),
      lerp(bgTop[1], 222, pCobalt),
      lerp(bgTop[2], 236, pCobalt),
    ];
    bgBot = [
      lerp(bgBot[0], 180, pCobalt),
      lerp(bgBot[1], 204, pCobalt),
      lerp(bgBot[2], 232, pCobalt),
    ];
  }
  if (pAmber > 0.01) {
    bgTop = [
      lerp(bgTop[0], 239, pAmber),
      lerp(bgTop[1], 224, pAmber),
      lerp(bgTop[2], 198, pAmber),
    ];
    bgBot = [
      lerp(bgBot[0], 224, pAmber),
      lerp(bgBot[1], 193, pAmber),
      lerp(bgBot[2], 145, pAmber),
    ];
  }
  if (pMacro > 0.01) {
    bgTop = [
      lerp(bgTop[0], 28, pMacro),
      lerp(bgTop[1], 36, pMacro),
      lerp(bgTop[2], 62, pMacro),
    ];
    bgBot = [
      lerp(bgBot[0], 16, pMacro),
      lerp(bgBot[1], 22, pMacro),
      lerp(bgBot[2], 42, pMacro),
    ];
  }
  if (pReveal > 0.01) {
    bgTop = [
      lerp(bgTop[0], 236, pReveal),
      lerp(bgTop[1], 224, pReveal),
      lerp(bgTop[2], 216, pReveal),
    ];
    bgBot = [
      lerp(bgBot[0], 226, pReveal),
      lerp(bgBot[1], 212, pReveal),
      lerp(bgBot[2], 202, pReveal),
    ];
  }

  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, blendRgb(bgTop, bgTop, 0));
  skyGrad.addColorStop(1, blendRgb(bgBot, bgBot, 0));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Virtual 16:9 coordinate framing (with mobile portrait bottom-aligned zoom/pan)
  const vw = 1600;
  const vh = 900;
  ctx.save();
  if (isPortrait) {
    const z = evalZoom(t);
    const pan = evalPan(t);
    const drawnW = w / z;
    const drawnH = (drawnW * vh) / vw;
    const drawX = clamp(w / 2 - pan * drawnW, w - drawnW, 0);
    const drawY = h - drawnH;
    ctx.translate(drawX, drawY);
    ctx.scale(drawnW / vw, drawnH / vh);
  } else {
    const scale = Math.max(w / vw, h / vh);
    const ox = (w - vw * scale) / 2;
    const oy = (h - vh * scale) / 2;
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
  }

  // Scene 1–3: Sculpted Live-Edge Wood & Liquid Resin Horizon Layers (fade out during pull-back reveal)
  const landscapeAlpha = 1 - smoothstep(10.8, 12.6, t);
  if (landscapeAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = landscapeAlpha;

    const shift = t * 115;

    // Back sculptural dune / live-edge walnut contour
    ctx.beginPath();
    ctx.moveTo(-40, vh + 40);
    for (let x = -40; x <= vw + 40; x += 28) {
      const y =
        515 +
        Math.sin((x + shift * 0.45) * 0.0042) * 82 +
        Math.cos((x - shift * 0.25) * 0.009) * 34;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(vw + 40, vh + 40);
    ctx.closePath();

    const backGrad = ctx.createLinearGradient(0, 380, 0, vh);
    if (pCobalt > 0.35) {
      backGrad.addColorStop(0, blendRgb([204, 186, 170], [18, 62, 168], pCobalt));
      backGrad.addColorStop(1, blendRgb([172, 148, 128], [10, 32, 108], pCobalt));
    } else if (pAmber > 0.25) {
      backGrad.addColorStop(0, blendRgb([204, 186, 170], [218, 160, 68], pAmber));
      backGrad.addColorStop(1, blendRgb([172, 148, 128], [132, 78, 14], pAmber));
    } else {
      backGrad.addColorStop(0, "#d7c5b6");
      backGrad.addColorStop(1, "#bfa590");
    }
    ctx.fillStyle = backGrad;
    ctx.fillRect(0, 0, 0, 0);
    ctx.fill();

    // Subtle organic wood-grain / mica swirl bands inside back hill
    ctx.save();
    ctx.clip();
    ctx.lineWidth = 3;
    for (let k = 0; k < 14; k++) {
      ctx.beginPath();
      const baseY = 460 + k * 34;
      for (let x = 0; x <= vw; x += 36) {
        const y =
          baseY +
          Math.sin((x + shift * 0.6 + k * 70) * 0.006) * 28 +
          Math.cos((x - k * 45) * 0.011) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        pCobalt > 0.35
          ? `rgba(170, 215, 255, ${0.14 + (k % 3) * 0.05})`
          : pAmber > 0.25
          ? `rgba(255, 232, 170, ${0.16 + (k % 3) * 0.06})`
          : `rgba(255, 250, 245, ${0.18 + (k % 3) * 0.05})`;
      ctx.stroke();
    }
    ctx.restore();

    // Mid fluid epoxy river wave (transforms from cream resin -> Cobalt Ocean Wave -> Golden Amber)
    ctx.beginPath();
    ctx.moveTo(-40, vh + 40);
    for (let x = -40; x <= vw + 40; x += 24) {
      const waveAmp = lerp(65, 118, pCobalt) + pAmber * 35;
      const y =
        610 +
        Math.sin((x + shift * 0.9) * 0.0055) * waveAmp +
        Math.cos((x * 1.4 - shift * 0.5) * 0.008) * 32;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(vw + 40, vh + 40);
    ctx.closePath();

    const midGrad = ctx.createLinearGradient(0, 460, vw, vh);
    if (pCobalt > 0.08) {
      midGrad.addColorStop(0, blendRgb([238, 228, 220], [14, 58, 178], pCobalt));
      midGrad.addColorStop(0.55, blendRgb([214, 198, 185], [10, 42, 156], pCobalt));
      midGrad.addColorStop(1, blendRgb([184, 162, 146], [7, 24, 92], pCobalt));
    } else if (pAmber > 0.08) {
      midGrad.addColorStop(0, blendRgb([238, 228, 220], [234, 176, 62], pAmber));
      midGrad.addColorStop(0.55, blendRgb([214, 198, 185], [176, 112, 18], pAmber));
      midGrad.addColorStop(1, blendRgb([184, 162, 146], [116, 66, 6], pAmber));
    } else {
      midGrad.addColorStop(0, "#ede1d7");
      midGrad.addColorStop(1, "#cab4a2");
    }
    ctx.fillStyle = midGrad;
    ctx.fill();

    // Ocean white foam cells during Cobalt beat & Gold leaf flakes during Amber beat
    if (pCobalt > 0.15) {
      ctx.save();
      ctx.globalAlpha = pCobalt * 0.8;
      for (let i = 0; i < 36; i++) {
        const cx = ((i * 197 + shift * 0.55) % (vw + 160)) - 80;
        const cy = 580 + Math.sin(i * 1.9 + t) * 95 + (i % 5) * 28;
        const r = 6 + (i % 7) * 4.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.52)";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    if (pAmber > 0.15) {
      ctx.save();
      ctx.globalAlpha = pAmber * 0.85;
      for (let i = 0; i < 28; i++) {
        const fx = ((i * 223 + shift * 0.35) % (vw + 100)) - 50;
        const fy = 540 + Math.cos(i * 2.1 + t * 0.8) * 110 + (i % 4) * 32;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(i * 0.7 + t * 0.3);
        ctx.fillStyle = i % 3 === 0 ? "#ffe38e" : "#f7be4b";
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(14, -2);
        ctx.lineTo(8, 11);
        ctx.lineTo(-10, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // Traveling Crimson Liquid Resin Ribbon & Glossy Sphere (Ravel red ball / thread analogue)
    const dropProgress = clamp(t / 10.6, 0, 1);
    const ballX = lerp(920, 1280, Math.sin(dropProgress * Math.PI * 0.85)) - dropProgress * 310;
    const ballY =
      510 +
      Math.sin(t * 1.15) * 95 -
      pCobalt * 105 +
      pAmber * 65;
    const ballR = lerp(88, 62, dropProgress) * (1 - pMacro * 0.35);

    // Trailing liquid crimson resin stream
    ctx.beginPath();
    ctx.moveTo(-60, 740);
    ctx.bezierCurveTo(
      ballX * 0.35,
      690 + Math.sin(t * 0.8) * 90,
      ballX * 0.72,
      ballY + 120,
      ballX,
      ballY
    );
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.stroke();

    // Specular highlight along the red resin stream
    ctx.beginPath();
    ctx.moveTo(-60, 736);
    ctx.bezierCurveTo(
      ballX * 0.35,
      686 + Math.sin(t * 0.8) * 90,
      ballX * 0.72,
      ballY + 116,
      ballX,
      ballY - 3
    );
    ctx.strokeStyle = "rgba(255,220,220,0.42)";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.stroke();

    // Glossy resin sphere / pigment droplet
    const sphereGrad = ctx.createRadialGradient(
      ballX - ballR * 0.32,
      ballY - ballR * 0.32,
      ballR * 0.08,
      ballX,
      ballY,
      ballR
    );
    sphereGrad.addColorStop(0, "#ff5b62");
    sphereGrad.addColorStop(0.45, "#c8101a");
    sphereGrad.addColorStop(1, "#7d070d");

    ctx.save();
    ctx.shadowColor = "rgba(16, 13, 12, 0.25)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 18;
    ctx.beginPath();
    ctx.arc(ballX, ballY, ballR, 0, Math.PI * 2);
    ctx.fillStyle = sphereGrad;
    ctx.fill();
    ctx.restore();

    // Curved specular sheen on resin droplet
    ctx.beginPath();
    ctx.ellipse(
      ballX - ballR * 0.28,
      ballY - ballR * 0.3,
      ballR * 0.28,
      ballR * 0.14,
      -0.6,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = "rgba(255,255,255,0.58)";
    ctx.fill();

    ctx.restore();
  }

  // Scene 4 (10.5s – 11.4s): Macro Glass-Mirror Leveling & Popping Micro-Bubbles ("Exacto.")
  if (pMacro > 0.01) {
    ctx.save();
    ctx.globalAlpha = pMacro;

    // Deep glossy cured epoxy strata
    const macroGrad = ctx.createLinearGradient(0, 0, vw, vh);
    macroGrad.addColorStop(0, "#091844");
    macroGrad.addColorStop(0.48, "#0a2a9c");
    macroGrad.addColorStop(0.75, "#7a4a00");
    macroGrad.addColorStop(1, "#2a1608");
    ctx.fillStyle = macroGrad;
    ctx.fillRect(0, 0, vw, vh);

    // Metallic mica diagonal sweep
    const sheenX = lerp(-200, vw + 200, smoothstep(9.5, 11.6, t));
    const sheen = ctx.createLinearGradient(sheenX - 240, 0, sheenX + 240, vh);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.22)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, vw, vh);

    // Shrinking/popping micro-bubbles as heat clears the surface
    const bubbleFade = 1 - smoothstep(10.6, 11.4, t);
    for (let i = 0; i < 42; i++) {
      const bx = (i * 173 + 90) % vw;
      const by = (i * 131 + 70) % vh;
      const br = Math.max(1.5, (5 + (i % 6) * 3.5) * (0.35 + bubbleFade * 0.65));
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.45 * bubbleFade + 0.08})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Scene 5 (11.2s – 15s): Studio Pull-Back Reveal — Three Masterwork Cured Resin Pieces
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;

    const scaleIn = lerp(1.22, 1.0, pReveal);
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(scaleIn, scaleIn);
    ctx.translate(-vw / 2, -vh / 2);

    // Subtle studio workbench shadow line
    ctx.fillStyle = "rgba(16, 13, 12, 0.06)";
    ctx.fillRect(0, 745, vw, 155);

    // Left piece: Cobalt River Coaster / Ocean Slab
    drawPieceCard(ctx, 430, 500, 260, 340, -0.05, "#0a2a9c", "#3472e6", "#d8c4b2", "cobalt");

    // Right piece: Amber Botanical Block
    drawPieceCard(ctx, 1170, 500, 260, 340, 0.05, "#9c5e08", "#e5a93c", "#f3e3c8", "amber");

    // Center hero piece: Full River + Amber + Crimson Thread Masterwork
    drawPieceCard(ctx, 800, 470, 340, 430, 0, "#100d0c", "#0a2a9c", "#c8101a", "world");

    ctx.restore();
  }

  ctx.restore();

  // Portrait top sky blend gradient (13% soft seam)
  if (isPortrait) {
    const z = evalZoom(t);
    const drawnW = w / z;
    const drawnH = (drawnW * vh) / vw;
    const drawY = h - drawnH;
    const blendH = drawnH * 0.14;
    if (drawY > 0) {
      const g = ctx.createLinearGradient(0, drawY, 0, drawY + blendH);
      g.addColorStop(0, blendRgb(bgTop, bgTop, 0));
      g.addColorStop(1, "rgba(236, 224, 216, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, drawY - 2, w, blendH + 4);
    }
  }
}

function drawPieceCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pw: number,
  ph: number,
  rot: number,
  cA: string,
  cB: string,
  cC: string,
  variant: "cobalt" | "amber" | "world"
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  ctx.shadowColor = "rgba(16, 13, 12, 0.2)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 24;

  // Rounded glossy cured resin slab
  const r = 34;
  const x = -pw / 2;
  const y = -ph / 2;
  ctx.beginPath();
  ctx.roundRect(x, y, pw, ph, r);
  const g = ctx.createLinearGradient(x, y, x + pw, y + ph);
  if (variant === "world") {
    g.addColorStop(0, "#e7d8cb");
    g.addColorStop(0.36, "#d7c2ae");
    g.addColorStop(0.45, "#0a2a9c");
    g.addColorStop(0.68, "#1646c4");
    g.addColorStop(0.78, "#d49b38");
    g.addColorStop(1, "#7a4a00");
  } else {
    g.addColorStop(0, cA);
    g.addColorStop(0.6, cB);
    g.addColorStop(1, cC);
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = "transparent";

  ctx.save();
  ctx.clip();

  if (variant === "world") {
    // Organic wood grain on top & bottom + crimson resin pour ribbon across center
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2.5;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 10, i * 48);
      ctx.bezierCurveTo(x + pw * 0.3, i * 48 - 28, x + pw * 0.7, i * 48 + 30, x + pw + 10, i * 48);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x + 28, y + ph - 32);
    ctx.bezierCurveTo(x + pw * 0.28, y + ph * 0.55, x + pw * 0.72, y + ph * 0.4, x + pw - 36, y + 58);
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.stroke();

    // Glossy ruby bead at peak
    ctx.beginPath();
    ctx.arc(x + pw - 36, y + 58, 19, 0, Math.PI * 2);
    ctx.fillStyle = "#c8101a";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + pw - 42, y + 52, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fill();
  } else if (variant === "cobalt") {
    // Live-edge timber sides enclosing cobalt river
    ctx.fillStyle = "#5c3d28";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 62, y);
    ctx.bezierCurveTo(x + 44, y + ph * 0.35, x + 76, y + ph * 0.65, x + 52, y + ph);
    ctx.lineTo(x, y + ph);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + pw, y);
    ctx.lineTo(x + pw - 58, y);
    ctx.bezierCurveTo(x + pw - 40, y + ph * 0.4, x + pw - 74, y + ph * 0.7, x + pw - 48, y + ph);
    ctx.lineTo(x + pw, y + ph);
    ctx.closePath();
    ctx.fill();
  } else {
    // Suspended golden botanical petals
    for (let i = 0; i < 9; i++) {
      ctx.save();
      ctx.translate(-55 + (i % 3) * 55, -90 + Math.floor(i / 3) * 85);
      ctx.rotate(i * 0.8);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,244,210,0.75)" : "rgba(255,204,88,0.68)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Crisp mirror glass reflection diagonal
  const glass = ctx.createLinearGradient(x, y, x + pw, y + ph * 0.55);
  glass.addColorStop(0, "rgba(255,255,255,0.34)");
  glass.addColorStop(0.42, "rgba(255,255,255,0.06)");
  glass.addColorStop(0.45, "rgba(255,255,255,0)");
  ctx.fillStyle = glass;
  ctx.fillRect(x, y, pw, ph);

  ctx.restore();

  // Glass edge bevel
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, pw - 2, ph - 2, r);
  ctx.stroke();

  ctx.restore();
}

export default function RavelResinScrollFilm() {
  const topRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!stageEl || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const overlayIds = ["s0", "s1", "s2", "s3", "s4"] as const;
    const overlayEls = overlayIds.map((id) => ({
      id,
      el: document.getElementById(id),
      spans: Array.from(document.querySelectorAll<HTMLElement>(`#${id} .ln > span`)),
      fades: Array.from(document.querySelectorAll<HTMLElement>(`#${id} .fade-cta`)),
    }));

    let stageHeight = stageEl.clientHeight || window.innerHeight || 800;
    let cssW = stageEl.clientWidth || window.innerWidth;
    let cssH = stageHeight;
    let isPortrait = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
    let railHeight = railRef.current?.clientHeight || window.innerHeight * 0.34;

    const layout = () => {
      stageHeight = stageEl.clientHeight || window.innerHeight || 800;
      cssW = stageEl.clientWidth || window.innerWidth;
      cssH = stageHeight;
      isPortrait = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      railHeight = railRef.current?.clientHeight || window.innerHeight * (isPortrait ? 0.26 : 0.34);

      const dpr = Math.min(window.devicePixelRatio || 1, isPortrait ? 2 : 1.5);
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    layout();

    let s = window.scrollY / Math.max(1, stageHeight);
    let lastDrawnS = -999;
    let lastTs = performance.now();
    let rafId = 0;

    const updateOverlays = (curS: number) => {
      for (const item of overlayEls) {
        if (!item.el) continue;
        const [inFrom, inTo, outFrom, outTo] = OVERLAY_TIMINGS[item.id];
        const visible = curS >= inFrom - 0.05 && curS <= outTo + 0.05;
        item.el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const b = seg(curS, outFrom, outTo);
        item.spans.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(curS, inFrom + gap, inTo + gap));
          const yPct = (1 - a - b * b) * 112;
          span.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
        });

        const aBtn = easeOutCubic(seg(curS, inFrom, inTo));
        const alpha = clamp(aBtn * (1 - b), 0, 1);
        item.fades.forEach((el) => {
          el.style.opacity = alpha.toFixed(3);
        });
      }
    };

    const updateRail = (curS: number) => {
      const rail = railRef.current;
      const ball = ballRef.current;
      if (!rail || !ball) return;
      const p = clamp(curS / 6, 0, 1);
      ball.style.transform = `translate3d(0, ${(p * railHeight).toFixed(1)}px, 0) rotate(${(p * 900).toFixed(1)}deg)`;
      rail.style.opacity = curS > 6.3 ? "0" : "1";
    };

    const renderFrame = (curS: number) => {
      let t = evalFilmTime(clamp(curS, 0, 6));
      if (prefersReduced) {
        if (curS < 0.9) t = 0;
        else if (curS < 2.5) t = 5.0;
        else if (curS < 4.0) t = 7.4;
        else if (curS < 5.0) t = 11.0;
        else t = 15.0;
      }
      drawResinFrame(ctx, cssW, cssH, t, isPortrait);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const goal = window.scrollY / Math.max(1, stageHeight);
      if (prefersReduced) {
        s = goal;
      } else {
        s += (goal - s) * (1 - Math.exp(-dt / 0.1));
        if (Math.abs(goal - s) < 0.0003) s = goal;
      }

      if (Math.abs(s - lastDrawnS) > 0.0002) {
        lastDrawnS = s;
        if (s <= 7.1) {
          renderFrame(s);
          updateOverlays(s);
        }
        updateRail(s);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    // Initial immediate paint
    renderFrame(s);
    updateOverlays(s);
    updateRail(s);

    const onResize = () => {
      layout();
      lastDrawnS = -999;
    };
    window.addEventListener("resize", onResize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <>
      {/* Fixed Right Progress Rail with Rotating Crimson Resin Sphere */}
      <div ref={railRef} className="rail" aria-hidden="true">
        <div className="rail-line" />
        <div ref={ballRef} className="rail-ball">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path d="M5.5 8.5C9 6.5 15 6.5 18.5 8.5" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M4 12.5C8.5 10.5 15.5 10.5 20 12.5" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M5.5 16.5C9.5 14.5 14.5 14.5 18.5 16.5" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M9 4.5C7 9 7 15 9 19.5" stroke="#7d070d" strokeWidth="1.15" strokeLinecap="round" />
            <path d="M15 4.5C17 9 17 15 15 19.5" stroke="#7d070d" strokeWidth="1.15" strokeLinecap="round" />
            <circle cx="9" cy="8.2" r="2.2" fill="rgba(255,255,255,0.45)" />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Scroll Film Stage */}
      <div id="top" ref={topRef}>
        <div className="stage" ref={stageRef}>
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Una gota de resina epoxi cristalina recorre madera noble, una mesa río azul cobalto y encapsulados ámbar hasta convertirse en una pieza artesanal curada al espejo"
          />

          {/* s0: Opening Beat */}
          <div
            id="s0"
            className="say"
            style={{
              paddingLeft: "var(--pad)",
              paddingRight: "calc(var(--pad) + 32px)",
              paddingTop: "clamp(92px, 14vh, 148px)",
            }}
          >
            <h1
              className="ravel-h text-[#100d0c]"
              style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
            >
              <span className="ln">
                <span>Todo empieza</span>
              </span>
              <span className="ln">
                <span>al gramo.</span>
              </span>
            </h1>
            <p className="sub max-w-xl text-[#100d0c]" style={{ marginTop: "0.9em" }}>
              <span className="ln">
                <span>Calculadora exacta y guía maestra de resina epoxi.</span>
              </span>
            </p>
            <div className="fade-cta mt-6 flex flex-wrap items-center gap-4">
              <a href="#calculadora" className="btn">
                Abrir calculadora
              </a>
              <a href="#analisis-visuales" className="more text-[#100d0c]">
                Ver comparativas Amazon
              </a>
            </div>
          </div>

          {/* s1: Cobalt River Table Beat */}
          <div
            id="s1"
            className="say flex flex-col items-start md:pl-[45%] pl-[20px] pr-[40px] pt-[92px] md:pt-[32vh]"
          >
            <h2 className="ravel-h big text-[#0a2a9c]">
              <span className="ln">
                <span>Cobalto.</span>
              </span>
            </h2>
            <p className="sub max-w-md text-[#100d0c]">
              <span className="ln">
                <span>Colada profunda de 5 cm sin burbujas ni grietas.</span>
              </span>
            </p>
            <div className="fade-cta">
              <a href="#calculadora" className="more text-[#100d0c]">
                Calcular mesa río
              </a>
            </div>
          </div>

          {/* s2: Amber Botanical Jewelry Beat */}
          <div
            id="s2"
            className="say"
            style={{
              paddingLeft: "var(--pad)",
              paddingRight: "40px",
              paddingTop: "clamp(92px, 13vh, 140px)",
            }}
          >
            <h2 className="ravel-h big text-[#7a4a00]">
              <span className="ln">
                <span>Ámbar.</span>
              </span>
            </h2>
            <p className="sub max-w-md text-[#100d0c]">
              <span className="ln">
                <span>Transparencia espejo y filtro UV anti-amarilleo.</span>
              </span>
            </p>
          </div>

          {/* s3: Mirror Cure Beat */}
          <div
            id="s3"
            className="say flex items-start pl-[48%] md:pl-[62%] pt-[54vh] md:pt-[60vh]"
          >
            <p
              className="ravel-h text-white"
              style={{ fontSize: "clamp(38px, 4.8vw, 88px)" }}
            >
              <span className="ln">
                <span>Exacto.</span>
              </span>
            </p>
          </div>

          {/* s4: Final Pull-Back Reveal Beat */}
          <div id="s4" className="say">
            <h2
              className="ravel-h absolute left-[var(--pad)] right-[calc(var(--pad)+36px)] top-[92px] md:top-[11%] flex flex-col md:flex-row md:justify-between text-[#100d0c]"
              style={{ fontSize: "clamp(54px, 11vw, 200px)" }}
            >
              <span className="ln">
                <span>Cero</span>
              </span>
              <span className="ln">
                <span>errores.</span>
              </span>
            </h2>

            <p className="sub absolute left-[var(--pad)] bottom-[112px] md:bottom-[36px] max-w-[14em] text-[#100d0c]">
              <span className="ln">
                <span>Resina, catalizador, costo real y precio de venta.</span>
              </span>
            </p>

            <div className="fade-cta absolute left-[var(--pad)] md:left-auto md:right-[calc(var(--pad)+36px)] bottom-[32px]">
              <a href="#calculadora" className="btn">
                Calcular mi mezcla
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
