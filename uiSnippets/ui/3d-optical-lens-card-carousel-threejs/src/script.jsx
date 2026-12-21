import React, {
  useEffect,
  useRef,
  useState
} from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import * as THREE from "https://esm.sh/three@0.170.0";
import { animate } from "https://esm.sh/motion@11.15.0";

const DEFAULT_CARDS = [
  {
    id: "intelligence",
    type: "gauge",
    topLines: ["Access to advanced", "intelligence"],
    value: 95,
    suffix: "th",
    bottomText: "GPT 5.2, Claude, Google",
    ringCoreColor: "#f8b4d9",
    ringOuterColor: "#f472b6",
    ringOpacity: 0.42,
    haloColorA: "#f472b6",
    haloColorB: "#fb7185"
  },
  {
    id: "credits",
    type: "waveform",
    topLines: ["Weekly Credit hours /", "Image generation"],
    value: 720,
    bottomText: "Image engine v2.0",
    ringCoreColor: "#fb7185",
    ringOuterColor: "#e11d48",
    ringOpacity: 0.62,
    haloColorA: "#f43f5e",
    haloColorB: "#fb7185"
  },
  {
    id: "tone",
    type: "slider",
    topLines: ["Artificial Intelligence", "vs Human Tone"],
    value: 25,
    suffix: "%",
    leftLabel: "AI",
    rightLabel: "Human",
    bottomText: "Results Customization",
    ringCoreColor: "#00c8ff",
    ringOuterColor: "#38bdf8",
    ringOpacity: 0.78,
    haloColorA: "#2563eb",
    haloColorB: "#00d4ff"
  },
  {
    id: "video",
    type: "version",
    topLines: ["Expand limits with Sora", "video creation"],
    topRightText: "Beta version",
    prefix: "v",
    value: "2.0",
    bottomText: "Support Sora, Kling & RunwayML",
    ringCoreColor: "#c084fc",
    ringOuterColor: "#7c3aed",
    ringOpacity: 0.62,
    haloColorA: "#4f46e5",
    haloColorB: "#00c8ff"
  }
];

/*  Procedural High-DPI Card Texture Generator                                */

const TEX_W = 768;
const TEX_H = 924;
const FONT_FAMILY =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

function fillRadialBlob(ctx, cx, cy, r0, r1, stops) {
  const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
  for (const [offset, color] of stops) {
    g.addColorStop(offset, color);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
}

function renderCardToCanvas(canvas, card, dynamicState = {}) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const padX = w * 0.082;
  const topY = h * 0.112;
  const bottomY = h * 0.916;

  /* ------------------------ 1. Card Mesh Backgrounds ------------------------ */

  if (card.type === "gauge") {
    // Brighter warm apricot-coral base matching frame 00:00
    ctx.fillStyle = "#f47044";
    ctx.fillRect(0, 0, w, h);

    // Generous luminous sunny yellow-gold across top-center
    fillRadialBlob(ctx, w * 0.54, h * 0.14, 0, w * 0.78, [
      [0, "rgba(255, 224, 78, 0.98)"],
      [0.38, "rgba(255, 198, 66, 0.84)"],
      [0.72, "rgba(247, 140, 66, 0.32)"],
      [1, "rgba(244, 112, 68, 0)"]
    ]);

    // Soft warm amber-peach lower-left
    fillRadialBlob(ctx, w * 0.14, h * 0.85, 0, w * 0.68, [
      [0, "rgba(232, 134, 62, 0.9)"],
      [0.5, "rgba(240, 152, 74, 0.5)"],
      [1, "rgba(240, 152, 74, 0)"]
    ]);

    // Fresh luminous moss-olive green center core (brighter than dark forest)
    fillRadialBlob(ctx, w * 0.48, h * 0.51, w * 0.04, w * 0.52, [
      [0, "rgba(82, 128, 42, 0.97)"],
      [0.38, "rgba(96, 146, 48, 0.92)"],
      [0.68, "rgba(146, 176, 68, 0.56)"],
      [1, "rgba(196, 190, 88, 0)"]
    ]);

    // Large airy misty cloud-lavender / cool white lower-right quadrant
    fillRadialBlob(ctx, w * 0.82, h * 0.77, 0, w * 0.5, [
      [0, "rgba(232, 234, 240, 0.96)"],
      [0.44, "rgba(218, 222, 232, 0.72)"],
      [0.78, "rgba(212, 216, 226, 0.22)"],
      [1, "rgba(212, 216, 226, 0)"]
    ]);

    // Bright coral-salmon rim along bottom & right edge
    fillRadialBlob(ctx, w * 0.96, h * 0.96, 0, w * 0.34, [
      [0, "rgba(255, 102, 82, 0.88)"],
      [0.55, "rgba(252, 110, 86, 0.34)"],
      [1, "rgba(252, 110, 86, 0)"]
    ]);
    fillRadialBlob(ctx, w * 0.04, h * 0.04, 0, w * 0.44, [
      [0, "rgba(246, 128, 76, 0.88)"],
      [1, "rgba(246, 128, 76, 0)"]
    ]);
  } else if (card.type === "waveform") {
    // Rich luminous ruby-crimson base
    ctx.fillStyle = "#b80d48";
    ctx.fillRect(0, 0, w, h);

    // Vibrant magenta-crimson sweeping bottom-left & left
    fillRadialBlob(ctx, w * 0.16, h * 0.78, 0, w * 0.88, [
      [0, "rgba(226, 20, 92, 0.98)"],
      [0.52, "rgba(182, 16, 72, 0.72)"],
      [1, "rgba(148, 10, 56, 0)"]
    ]);

    // Deep velvety black shadow focused top-right (keeps center/bottom glowing)
    fillRadialBlob(ctx, w * 0.88, h * 0.28, w * 0.02, w * 0.64, [
      [0, "rgba(8, 2, 6, 0.96)"],
      [0.45, "rgba(26, 4, 16, 0.84)"],
      [0.82, "rgba(104, 10, 42, 0.25)"],
      [1, "rgba(104, 10, 42, 0)"]
    ]);

    // Soft rose-maroon upper-left
    fillRadialBlob(ctx, w * 0.18, h * 0.14, 0, w * 0.56, [
      [0, "rgba(156, 42, 74, 0.84)"],
      [0.6, "rgba(108, 18, 48, 0.42)"],
      [1, "rgba(108, 18, 48, 0)"]
    ]);

    // Luminous warm rose-coral aura behind "720"
    fillRadialBlob(ctx, w * 0.46, h * 0.5, 0, w * 0.46, [
      [0, "rgba(242, 104, 128, 0.68)"],
      [0.55, "rgba(214, 38, 92, 0.34)"],
      [1, "rgba(214, 38, 92, 0)"]
    ]);

    // Rich crimson lower-right edge
    fillRadialBlob(ctx, w * 0.92, h * 0.92, 0, w * 0.46, [
      [0, "rgba(196, 16, 78, 0.92)"],
      [1, "rgba(196, 16, 78, 0)"]
    ]);
  } else if (card.type === "slider") {
    // Deep midnight navy base
    ctx.fillStyle = "#040d21";
    ctx.fillRect(0, 0, w, h);

    // Electric royal blue body
    fillRadialBlob(ctx, w * 0.32, h * 0.68, w * 0.05, w * 0.92, [
      [0, "rgba(10, 96, 250, 0.98)"],
      [0.48, "rgba(8, 78, 218, 0.86)"],
      [0.82, "rgba(6, 36, 112, 0.4)"],
      [1, "rgba(4, 13, 33, 0)"]
    ]);

    // Bright cyan-blue center glow
    fillRadialBlob(ctx, w * 0.62, h * 0.56, 0, w * 0.62, [
      [0, "rgba(44, 184, 255, 0.76)"],
      [0.5, "rgba(14, 118, 246, 0.44)"],
      [1, "rgba(14, 118, 246, 0)"]
    ]);

    // Luminous icy white-cyan bottom-right highlight
    fillRadialBlob(ctx, w * 0.92, h * 0.82, 0, w * 0.46, [
      [0, "rgba(222, 248, 255, 0.94)"],
      [0.38, "rgba(124, 216, 255, 0.64)"],
      [0.75, "rgba(16, 116, 238, 0.2)"],
      [1, "rgba(16, 116, 238, 0)"]
    ]);

    // Deep black-navy top-left vignette
    fillRadialBlob(ctx, w * 0.25, h * 0.08, 0, w * 0.6, [
      [0, "rgba(2, 7, 18, 0.95)"],
      [0.55, "rgba(4, 14, 38, 0.65)"],
      [1, "rgba(4, 14, 38, 0)"]
    ]);
  } else if (card.type === "version") {
    // Rich radiant amethyst-violet base (brighter so mirrored left card glows vividly)
    ctx.fillStyle = "#5b2496";
    ctx.fillRect(0, 0, w, h);

    // Intense neon purple-violet center
    fillRadialBlob(ctx, w * 0.5, h * 0.5, w * 0.04, w * 0.78, [
      [0, "rgba(166, 92, 255, 0.98)"],
      [0.48, "rgba(130, 56, 238, 0.86)"],
      [0.84, "rgba(86, 32, 152, 0.36)"],
      [1, "rgba(91, 36, 150, 0)"]
    ]);

    // Luminous lilac-white right & lower-right glow
    fillRadialBlob(ctx, w * 0.88, h * 0.64, 0, w * 0.58, [
      [0, "rgba(244, 236, 255, 0.95)"],
      [0.4, "rgba(206, 166, 255, 0.68)"],
      [0.78, "rgba(136, 62, 238, 0.16)"],
      [1, "rgba(136, 62, 238, 0)"]
    ]);

    // Bright central radial optical flare behind v2.0
    ctx.save();
    ctx.translate(w * 0.52, h * 0.5);
    const flareGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.46);
    flareGrad.addColorStop(0, "rgba(255, 255, 255, 0.42)");
    flareGrad.addColorStop(0.32, "rgba(220, 186, 255, 0.24)");
    flareGrad.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = flareGrad;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.46, 0, Math.PI * 2);
    ctx.fill();

    // Soft glowing lens streak
    ctx.rotate(-0.24);
    const streak = ctx.createLinearGradient(-w * 0.52, 0, w * 0.52, 0);
    streak.addColorStop(0, "rgba(255,255,255,0)");
    streak.addColorStop(0.5, "rgba(255,255,255,0.28)");
    streak.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = streak;
    ctx.fillRect(-w * 0.52, -h * 0.045, w * 1.04, h * 0.09);
    ctx.restore();

    // Soft deeper plum corners
    fillRadialBlob(ctx, w * 0.06, h * 0.1, 0, w * 0.46, [
      [0, "rgba(68, 28, 114, 0.72)"],
      [1, "rgba(68, 28, 114, 0)"]
    ]);
  }

  /* ------------------------ 2. Top & Bottom Typography ---------------------- */

  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.font = `400 ${Math.round(w * 0.036)}px ${FONT_FAMILY}`;
  const lineGap = w * 0.0465;
  (card.topLines || []).forEach((line, idx) => {
    ctx.fillText(line, padX, topY + idx * lineGap);
  });

  if (card.topRightText) {
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255, 255, 255, 0.76)";
    ctx.font = `400 ${Math.round(w * 0.025)}px ${FONT_FAMILY}`;
    ctx.fillText(card.topRightText, w - padX, topY);
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.font = `400 ${Math.round(w * 0.036)}px ${FONT_FAMILY}`;
  ctx.fillText(card.bottomText || "", padX, bottomY);

  /* ------------------------ 3. Center Hero Elements ------------------------- */

  if (card.type === "gauge") {
    const cx = w * 0.5;
    const cy = h * 0.505;
    const radius = w * 0.258;
    const ticks = 54;
    const tickLen = w * 0.036;
    const tickThick = w * 0.0092;

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < ticks; i++) {
      const angle = -Math.PI + (i / ticks) * Math.PI * 2;
      const topness = Math.sin(-angle);
      const activeArc =
        topness > -0.1
          ? 0.44 + 0.42 * Math.max(0, (topness + 0.1) / 1.1)
          : 0.13 + 0.09 * Math.max(0, topness + 1.0);

      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = `rgba(255, 254, 242, ${activeArc.toFixed(3)})`;
      ctx.beginPath();
      const x0 = radius - tickLen * 0.5;
      const y0 = -tickThick * 0.5;
      const r = tickThick * 0.5;
      ctx.roundRect
        ? ctx.roundRect(x0, y0, tickLen, tickThick, r)
        : ctx.rect(x0, y0, tickLen, tickThick);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Large "95" + crisp close superscript "th"
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(250, 250, 244, 0.94)";
    const mainFontSize = Math.round(w * 0.215);
    ctx.font = `300 ${mainFontSize}px ${FONT_FAMILY}`;
    const mainStr = String(card.value);
    const mainW = ctx.measureText(mainStr).width;
    const textCenterX = cx - w * 0.022;
    ctx.fillText(mainStr, textCenterX, cy + h * 0.01);

    ctx.textAlign = "left";
    ctx.font = `400 ${Math.round(w * 0.068)}px ${FONT_FAMILY}`;
    ctx.fillText(
      card.suffix || "th",
      textCenterX + mainW * 0.5 + w * 0.005,
      cy - h * 0.044
    );
    ctx.restore();
  } else if (card.type === "waveform") {
    const val = dynamicState.credits ?? card.value;
    const phase = dynamicState.wavePhase ?? 0;
    const cx = w * 0.5;
    const cy = h * 0.485;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(255, 195, 214, 0.38)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "rgba(255, 248, 250, 0.96)";
    ctx.font = `300 ${Math.round(w * 0.21)}px ${FONT_FAMILY}`;
    ctx.fillText(String(val), cx, cy);
    ctx.restore();

    // Left frosted circular badge
    const leftBtnX = w * 0.165;
    const btnY = cy - h * 0.004;
    const btnR = w * 0.056;
    ctx.save();
    const discGrad = ctx.createRadialGradient(
      leftBtnX,
      btnY,
      btnR * 0.1,
      leftBtnX,
      btnY,
      btnR
    );
    discGrad.addColorStop(0, "rgba(255, 224, 236, 0.34)");
    discGrad.addColorStop(0.7, "rgba(255, 190, 210, 0.18)");
    discGrad.addColorStop(1, "rgba(255, 180, 200, 0.06)");
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(leftBtnX, btnY, btnR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.beginPath();
    ctx.arc(leftBtnX, btnY, w * 0.007, 0, Math.PI * 2);
    ctx.fill();

    // Right subtle "+" control
    const rightBtnX = w * 0.855;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.68)";
    ctx.lineWidth = w * 0.004;
    ctx.lineCap = "round";
    const plusSize = w * 0.011;
    ctx.beginPath();
    ctx.moveTo(rightBtnX - plusSize, btnY);
    ctx.lineTo(rightBtnX + plusSize, btnY);
    ctx.moveTo(rightBtnX, btnY - plusSize);
    ctx.lineTo(rightBtnX, btnY + plusSize);
    ctx.stroke();
    ctx.restore();

    // Audio waveform equalizer beneath "720"
    const waveY = h * 0.615;
    const waveLeft = w * 0.175;
    const waveRight = w * 0.825;
    const bars = 68;
    const maxBarH = h * 0.065;

    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(waveLeft, waveY);
    ctx.lineTo(waveRight, waveY);
    ctx.stroke();

    for (let i = 0; i < bars; i++) {
      const t = i / (bars - 1);
      const x = waveLeft + t * (waveRight - waveLeft);
      const envelope = Math.pow(Math.sin(t * Math.PI), 1.45);
      const organic =
        0.35 +
        0.35 * Math.abs(Math.sin(i * 0.85 + phase)) +
        0.3 * Math.abs(Math.cos(i * 1.93 - phase * 0.7));
      const barH = Math.max(4, maxBarH * envelope * organic);

      ctx.fillStyle = `rgba(255, 240, 245, ${(0.28 + 0.62 * envelope).toFixed(2)})`;
      ctx.fillRect(x - 1.5, waveY - barH * 0.5, 3, barH);
    }
    ctx.restore();
  } else if (card.type === "slider") {
    const pct = Math.round(dynamicState.tone ?? card.value);
    const cx = w * 0.5;
    const cy = h * 0.475;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(86, 204, 255, 0.48)";
    ctx.shadowBlur = 28;
    ctx.fillStyle = "#91dcff";
    const mainFontSize = Math.round(w * 0.22);
    ctx.font = `300 ${mainFontSize}px ${FONT_FAMILY}`;
    const mainStr = String(pct);
    const mainW = ctx.measureText(mainStr).width;
    const textCenterX = cx - w * 0.032;
    ctx.fillText(mainStr, textCenterX, cy);

    ctx.textAlign = "left";
    ctx.font = `300 ${Math.round(w * 0.072)}px ${FONT_FAMILY}`;
    ctx.fillText(
      card.suffix || "%",
      textCenterX + mainW * 0.5 + w * 0.01,
      cy - h * 0.048
    );
    ctx.restore();

    const trackLeft = w * 0.105;
    const trackRight = w * 0.895;
    const trackY = h * 0.605;
    const ratio = Math.max(0, Math.min(1, pct / 100));
    const thumbX = trackLeft + ratio * (trackRight - trackLeft);

    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.26)";
    ctx.lineWidth = w * 0.0055;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(trackLeft, trackY);
    ctx.lineTo(trackRight, trackY);
    ctx.stroke();

    const activeGrad = ctx.createLinearGradient(
      trackLeft,
      trackY,
      thumbX,
      trackY
    );
    activeGrad.addColorStop(0, "rgba(120, 212, 255, 0.55)");
    activeGrad.addColorStop(1, "rgba(235, 249, 255, 0.96)");
    ctx.strokeStyle = activeGrad;
    ctx.lineWidth = w * 0.0065;
    ctx.beginPath();
    ctx.moveTo(trackLeft, trackY);
    ctx.lineTo(thumbX, trackY);
    ctx.stroke();

    ctx.shadowColor = "rgba(255, 255, 255, 0.88)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(thumbX, trackY, w * 0.0175, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.74)";
    ctx.font = `400 ${Math.round(w * 0.029)}px ${FONT_FAMILY}`;
    ctx.textAlign = "left";
    ctx.fillText(card.leftLabel || "AI", trackLeft, trackY + h * 0.044);
    ctx.textAlign = "right";
    ctx.fillText(card.rightLabel || "Human", trackRight, trackY + h * 0.044);
    ctx.restore();
  } else if (card.type === "version") {
    const cx = w * 0.525;
    const cy = h * 0.5;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(255, 255, 255, 0.52)";
    ctx.shadowBlur = 26;
    ctx.fillStyle = "#ffffff";
    const mainFontSize = Math.round(w * 0.218);
    ctx.font = `300 ${mainFontSize}px ${FONT_FAMILY}`;
    const mainStr = String(card.value);
    const mainW = ctx.measureText(mainStr).width;
    ctx.fillText(mainStr, cx, cy);

    ctx.textAlign = "right";
    ctx.font = `400 ${Math.round(w * 0.068)}px ${FONT_FAMILY}`;
    ctx.fillText(
      card.prefix || "v",
      cx - mainW * 0.5 - w * 0.008,
      cy - h * 0.042
    );
    ctx.restore();

    ctx.save();
    const badgeX = w * 0.175;
    const badgeY = h * 0.47;
    const badgeR = w * 0.045;
    ctx.fillStyle = "rgba(28, 10, 52, 0.46)";
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `500 ${Math.round(w * 0.025)}px ${FONT_FAMILY}`;
    ctx.fillText("h", badgeX, badgeY + 1);

    const pillX = w * 0.825;
    const pillY = h * 0.53;
    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    ctx.beginPath();
    ctx.arc(pillX, pillY, w * 0.012, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/*  Custom GLSL Shaders: Silky Optical Lens Warp & Soft Atmospheric Portals   */

const CARD_VERTEX_SHADER = /* glsl */ `
  uniform float uWarpStart;
  uniform float uWarpEnd;

  varying vec2 vUv;
  varying float vWarp;
  varying float vWorldX;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    float edgeDist = max(0.0, abs(worldPos.x) - uWarpStart);
    float warpT = clamp(edgeDist / max(0.001, uWarpEnd - uWarpStart), 0.0, 1.0);
    vWarp = warpT;
    vWorldX = worldPos.x;

    // Smooth concave bell flare toward left & right viewport portals
    float bellFlare = -0.055 * sin(warpT * 3.14159265 * 0.85) + 0.74 * pow(warpT, 2.2);
    worldPos.y *= (1.0 + bellFlare);
    worldPos.z += 0.36 * pow(warpT, 1.9);

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const CARD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uAspect;
  uniform float uPadUvX;
  uniform float uPadUvY;
  uniform float uOpacity;
  uniform float uTime;
  uniform vec3 uHaloColorA;
  uniform vec3 uHaloColorB;

  varying vec2 vUv;
  varying float vWarp;
  varying float vWorldX;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec2 cardUv = vec2(
      (vUv.x - uPadUvX) / (1.0 - 2.0 * uPadUvX),
      (vUv.y - uPadUvY) / (1.0 - 2.0 * uPadUvY)
    );

    vec2 p = (cardUv - 0.5) * vec2(uAspect, 1.0);
    float d = sdRoundedBox(p, vec2(0.5 * uAspect, 0.5), 0.044);

    float aa = 0.0045;
    float cardMask = 1.0 - smoothstep(-aa, aa, d);

    float warpStrength = smoothstep(0.04, 0.96, vWarp);
    float dy = cardUv.y - 0.5;

    // Smooth cylindrical optical lens band across vertical midline
    float glassBand = exp(-pow(dy * 5.6, 2.0));
    float sideSign = sign(vWorldX);
    float faceSign = gl_FrontFacing ? 1.0 : -1.0;
    float outwardUvDir = sideSign * faceSign;

    vec2 sampleUv = cardUv;
    sampleUv.x -= outwardUvDir * warpStrength * glassBand * 0.085;
    sampleUv.y += dy * warpStrength * glassBand * 0.22;

    vec3 color = vec3(0.0);
    if (warpStrength > 0.01) {
      // Tight, silky 13-tap continuous Gaussian smear (zero stepped ghosting)
      float maxSpread = warpStrength * (0.014 + 0.032 * glassBand);
      float caShift = warpStrength * (0.003 + 0.006 * glassBand);

      vec3 accum = vec3(0.0);
      float totalW = 0.0;
      for (int i = -6; i <= 6; i++) {
        float fi = float(i) / 6.0; // [-1..1]
        float wgt = exp(-2.4 * fi * fi);
        vec2 offset = vec2(fi * maxSpread * outwardUvDir, fi * maxSpread * 0.05 * dy);

        vec2 uvR = clamp(sampleUv + offset + vec2(caShift * outwardUvDir, 0.0), 0.002, 0.998);
        vec2 uvG = clamp(sampleUv + offset, 0.002, 0.998);
        vec2 uvB = clamp(sampleUv + offset - vec2(caShift * outwardUvDir, 0.0), 0.002, 0.998);

        accum.r += texture2D(uMap, uvR).r * wgt;
        accum.g += texture2D(uMap, uvG).g * wgt;
        accum.b += texture2D(uMap, uvB).b * wgt;
        totalW += wgt;
      }
      color = accum / totalW;

      // Soft luminous glassy refraction ribbon along horizontal pinch
      float ribCore = exp(-pow((dy + 0.01 * sin(uTime * 1.2)) * 10.5, 2.0));
      vec3 streakColor = mix(color * 1.28 + 0.16, vec3(0.96, 0.98, 1.0), 0.48);
      color = mix(color, streakColor, ribCore * warpStrength * 0.42);

      // Subtle prismatic cyan/violet rim tint along curved flared shoulders
      float shoulder = smoothstep(0.28, 0.5, abs(dy));
      vec3 innerPrism = mix(uHaloColorA, uHaloColorB, smoothstep(0.2, 0.85, vWarp));
      color = mix(color, innerPrism, shoulder * pow(warpStrength, 1.3) * 0.32);
    } else {
      color = texture2D(uMap, clamp(sampleUv, 0.001, 0.999)).rgb;
    }

    // Gentle glossy surface sheen on centered front card
    if (gl_FrontFacing && warpStrength < 0.05) {
      float sheen = smoothstep(0.85, 0.0, length(cardUv - vec2(0.25, 0.85))) * 0.04;
      color += vec3(sheen);
    }

    // Rich electric cyan/violet/pink optical caustic bloom hugging curved flared edges
    float outerEdgeMask = smoothstep(0.12, 0.78, vWarp);
    float topBottomBias = smoothstep(0.18, 0.5, abs(dy));
    float haloFalloff = exp(-max(d, 0.0) * 16.5) * outerEdgeMask * (0.25 + 0.75 * topBottomBias);
    float haloRim = exp(-abs(d) * 34.0) * outerEdgeMask * topBottomBias;

    vec3 haloColor = mix(
      uHaloColorA,
      uHaloColorB,
      clamp(smoothstep(0.0, 0.08, max(d, 0.0)) * 0.65 + 0.35 * vWarp, 0.0, 1.0)
    );
    float haloAlpha = clamp(haloFalloff * 0.86 + haloRim * 0.6, 0.0, 0.95);

    vec3 finalColor = mix(haloColor, color, cardMask);
    finalColor += haloColor * haloRim * 0.42 * cardMask;

    float finalAlpha = max(cardMask, haloAlpha) * uOpacity;
    if (finalAlpha < 0.004) discard;

    gl_FragColor = vec4(finalColor, finalAlpha);
  }
`;

const RING_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Soft, airbrushed atmospheric portal gradient (matches reference 00:00 & 00:03)
const RING_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uCoreColor;
  uniform vec3 uOuterColor;
  uniform float uIntensity;
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r >= 1.0) discard;

    // Ultra-soft diffused atmospheric Gaussian core + gentle hazy outer halo (no sharp bullseye stripes)
    float softCore = exp(-r * r * 6.5);
    float broadMist = exp(-r * r * 2.4) * 0.55;
    float subtleRipple = exp(-pow((r - 0.52) * 3.8, 2.0)) * 0.28;
    float breathe = 0.94 + 0.06 * sin(uTime * 1.5 - r * 3.0);

    float density = (softCore * 0.92 + broadMist + subtleRipple) * breathe;
    float feather = smoothstep(1.0, 0.18, r);

    vec3 col = mix(uCoreColor, uOuterColor, smoothstep(0.08, 0.72, r));
    // Softly brighten the very center core toward luminous white-tint
    col = mix(col, vec3(1.0), softCore * 0.22);

    float alpha = clamp(density * feather * uIntensity, 0.0, 0.92);
    if (alpha < 0.002) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

/*  Reusable React Component: <LensCarousel3D />                    */

function LensCarousel3D({
  cards = DEFAULT_CARDS,
  initialIndex = 0,
  autoPlay = true,
  autoPlayResumeDelay = 5500,
  className = "",
  onActiveChange
}) {
  const containerRef = useRef(null);
  const [cursorStyle, setCursorStyle] = useState("grab");

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !cards.length) return;

    const count = cards.length;
    const CARD_W = 1.88;
    const CARD_H = 2.26;
    const CARD_ASPECT = CARD_W / CARD_H;
    const PAD_X = 0.19;
    const PAD_Y = 0.21;
    const PAD_UV_X = PAD_X / (1 + 2 * PAD_X);
    const PAD_UV_Y = PAD_Y / (1 + 2 * PAD_Y);

    /* -------------------------- Three.js Scene Setup ------------------------- */

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 4 / 3, 0.1, 50);
    camera.position.set(0, 0, 5.88);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0xf4f4f6, 1);
    renderer.domElement.className = "lens-carousel-canvas";
    container.appendChild(renderer.domElement);

    /* ---------------------- Top & Bottom Atmospheric Portals ----------------- */

    const initialCard = cards[initialIndex % count];
    const ringGeo = new THREE.PlaneGeometry(3.2, 0.46);
    const createRingMaterial = () =>
      new THREE.ShaderMaterial({
        vertexShader: RING_VERTEX_SHADER,
        fragmentShader: RING_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uCoreColor: { value: new THREE.Color(initialCard.ringCoreColor) },
          uOuterColor: { value: new THREE.Color(initialCard.ringOuterColor) },
          uIntensity: { value: initialCard.ringOpacity ?? 0.55 },
          uTime: { value: 0 }
        }
      });

    const topRingMat = createRingMaterial();
    const bottomRingMat = createRingMaterial();
    const topRing = new THREE.Mesh(ringGeo, topRingMat);
    const bottomRing = new THREE.Mesh(ringGeo, bottomRingMat);
    topRing.position.set(0, 2.02, -0.5);
    bottomRing.position.set(0, -2.02, -0.5);
    topRing.renderOrder = 1;
    bottomRing.renderOrder = 1;
    scene.add(topRing, bottomRing);

    /* --------------------- Dynamic Card Canvases & Meshes -------------------- */

    const dynamicState = {
      tone: cards.find((c) => c.type === "slider")?.value ?? 25,
      credits: cards.find((c) => c.type === "waveform")?.value ?? 720,
      wavePhase: 0
    };

    const cardGeo = new THREE.PlaneGeometry(
      CARD_W * (1 + PAD_X * 2),
      CARD_H * (1 + PAD_Y * 2),
      64,
      64
    );

    const cardEntries = cards.map((card, index) => {
      const canvas = document.createElement("canvas");
      canvas.width = TEX_W;
      canvas.height = TEX_H;
      renderCardToCanvas(canvas, card, dynamicState);

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(
        8,
        renderer.capabilities.getMaxAnisotropy()
      );
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;

      const material = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uMap: { value: texture },
          uAspect: { value: CARD_ASPECT },
          uPadUvX: { value: PAD_UV_X },
          uPadUvY: { value: PAD_UV_Y },
          uWarpStart: { value: 1.46 },
          uWarpEnd: { value: 3.12 },
          uOpacity: { value: 1.0 },
          uTime: { value: 0 },
          uHaloColorA: { value: new THREE.Color(card.haloColorA || "#2563eb") },
          uHaloColorB: { value: new THREE.Color(card.haloColorB || "#00d4ff") }
        }
      });

      const mesh = new THREE.Mesh(cardGeo, material);
      mesh.userData = { index, card };
      scene.add(mesh);

      return { card, canvas, texture, material, mesh };
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        cardEntries.forEach((entry) => {
          renderCardToCanvas(entry.canvas, entry.card, dynamicState);
          entry.texture.needsUpdate = true;
        });
      });
    }

    /* ---------------------- Layout & Responsive Framing ---------------------- */

    let spacingX = 2.38;
    let warpStart = 1.46;
    let warpEnd = 3.08;

    const handleResize = () => {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const aspect = width / Math.max(1, height);

      renderer.setSize(width, height, false);
      camera.aspect = aspect;

      // Adapt camera depth cleanly for both landscape (4:3 / 16:9) & portrait screens
      const camZ = aspect < 1.15 ? 5.88 / Math.max(0.58, aspect / 1.15) : 5.88;
      camera.position.z = camZ;
      camera.updateProjectionMatrix();

      const visibleH =
        2 * camZ * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const visibleW = visibleH * aspect;
      const halfW = visibleW * 0.5;

      // Frame side cards so ~45-55% of each mirrored card is visible & flares right into edges
      spacingX = THREE.MathUtils.clamp(halfW * 0.84, 2.02, 2.86);
      warpStart = Math.max(1.22, spacingX - 0.88);
      warpEnd = Math.max(warpStart + 1.25, halfW + 0.42);

      cardEntries.forEach(({ material }) => {
        material.uniforms.uWarpStart.value = warpStart;
        material.uniforms.uWarpEnd.value = warpEnd;
      });

      // Calculate visible frustum at the ring's actual Z depth (z = -0.5) so glows hug the window edges
      const ringDist = camZ - topRing.position.z;
      const ringVisibleH =
        2 * ringDist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const ringVisibleW = ringVisibleH * aspect;

      // 0.50 = centered on the window border; increase slightly (e.g. 0.515) to tuck tighter into the edge
      const ringY = ringVisibleH * 0.505;
      const ringScaleX = THREE.MathUtils.clamp(ringVisibleW * 0.28, 0.9, 1.85);
      const ringScaleY = THREE.MathUtils.clamp(ringVisibleH * 0.16, 0.7, 1.25);

      topRing.position.y = ringY;
      bottomRing.position.y = -ringY;
      topRing.scale.set(ringScaleX, ringScaleY, 1);
      bottomRing.scale.set(ringScaleX, ringScaleY, 1);
    };
    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    /* --------------- Weighted Friction Physics + Choreography ---------------- */

    const FRICTION = 4.8; // Viscous surface/air drag when released
    const SPRING_K = 28.0; // Critically damped magnetic detent spring
    const SPRING_DAMP = 2 * Math.sqrt(SPRING_K);

    const state = {
      scroll: initialIndex,
      dragTarget: initialIndex,
      prevScroll: initialIndex,
      velocity: 0,
      smoothVel: 0,
      physicsActive: false,
      snapTarget: initialIndex,
      lastReportedIndex: ((initialIndex % count) + count) % count,

      isDraggingCarousel: false,
      isDraggingSlider: false,
      pointerStartX: 0,
      dragStartScroll: 0,
      lastPointerX: 0,
      lastPointerTime: 0,
      dragVelocity: 0,
      dragMoved: false,

      hoverNdcX: 0,
      hoverNdcY: 0,
      smoothHoverX: 0,
      smoothHoverY: 0,
      autoPlayPaused: !autoPlay
    };

    let activeMotion = null;
    let resumeTimer = null;
    let choreoTimer = null;
    let choreoStepIndex = 0;

    // Choreographed 14-second showcase matching the reference demo video rhythm
    const CHOREO_STEPS = [
      { hold: 3200, delta: 1, duration: 0.95, ease: [0.24, 0.92, 0.26, 1] },
      { hold: 380, delta: 1, duration: 1.0, ease: [0.24, 0.92, 0.26, 1] },
      { hold: 2150, delta: 2, duration: 1.62, ease: [0.38, 0.0, 0.14, 1] },
      { hold: 1850, delta: 2, duration: 1.64, ease: [0.38, 0.0, 0.14, 1] },
      { hold: 1650, delta: 2, duration: 1.88, ease: [0.34, 0.02, 0.16, 1] }
    ];

    const stopMotion = () => {
      if (activeMotion) {
        activeMotion.stop();
        activeMotion = null;
      }
      if (choreoTimer) {
        clearTimeout(choreoTimer);
        choreoTimer = null;
      }
    };

    const animateScrollTo = (
      target,
      duration = 0.9,
      ease = [0.22, 0.95, 0.24, 1],
      onComplete
    ) => {
      stopMotion();
      state.physicsActive = false;
      activeMotion = animate(state.scroll, target, {
        duration,
        ease,
        onUpdate: (latest) => {
          state.scroll = latest;
        },
        onComplete: () => {
          activeMotion = null;
          if (onComplete) onComplete();
        }
      });
    };

    const runChoreography = () => {
      if (state.autoPlayPaused || !autoPlay) return;
      const step = CHOREO_STEPS[choreoStepIndex % CHOREO_STEPS.length];
      choreoStepIndex += 1;

      choreoTimer = setTimeout(() => {
        if (state.autoPlayPaused || !autoPlay) return;
        const target = Math.round(state.scroll) + step.delta;
        animateScrollTo(target, step.duration, step.ease, () => {
          runChoreography();
        });
      }, step.hold);
    };

    const pauseAutoPlayTemporarily = () => {
      state.autoPlayPaused = true;
      stopMotion();
      if (resumeTimer) clearTimeout(resumeTimer);
      if (autoPlay && autoPlayResumeDelay > 0) {
        resumeTimer = setTimeout(() => {
          state.autoPlayPaused = false;
          state.physicsActive = false;
          runChoreography();
        }, autoPlayResumeDelay);
      }
    };

    if (autoPlay) {
      runChoreography();
    }

    /* ------------------- Raycaster & Interactive Controls -------------------- */

    const raycaster = new THREE.Raycaster();
    const pointerVec = new THREE.Vector2();

    const getPointerNdc = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * 2 - 1,
        y: -((clientY - rect.top) / rect.height) * 2 + 1
      };
    };

    const hitTestCards = (clientX, clientY) => {
      const ndc = getPointerNdc(clientX, clientY);
      pointerVec.set(ndc.x, ndc.y);
      raycaster.setFromCamera(pointerVec, camera);
      const hits = raycaster.intersectObjects(
        cardEntries.map((e) => e.mesh),
        false
      );
      if (!hits.length) return null;

      hits.sort((a, b) => b.object.renderOrder - a.object.renderOrder);
      const hit = hits[0];
      const uv = hit.uv;
      const cardUvX = (uv.x - PAD_UV_X) / (1 - 2 * PAD_UV_X);
      const cardUvY = (uv.y - PAD_UV_Y) / (1 - 2 * PAD_UV_Y);
      if (cardUvX < 0 || cardUvX > 1 || cardUvY < 0 || cardUvY > 1) return null;

      return {
        index: hit.object.userData.index,
        card: hit.object.userData.card,
        cardUvX,
        cardUvY
      };
    };

    const updateSliderFromUv = (cardUvX) => {
      const ratio = THREE.MathUtils.clamp(
        (cardUvX - 0.105) / (0.895 - 0.105),
        0,
        1
      );
      dynamicState.tone = Math.round(ratio * 100);
      const entry = cardEntries.find((e) => e.card.type === "slider");
      if (entry) {
        renderCardToCanvas(entry.canvas, entry.card, dynamicState);
        entry.texture.needsUpdate = true;
      }
    };

    const stepCredits = (delta) => {
      dynamicState.credits = THREE.MathUtils.clamp(
        dynamicState.credits + delta,
        100,
        980
      );
      dynamicState.wavePhase += 0.9;
      const entry = cardEntries.find((e) => e.card.type === "waveform");
      if (entry) {
        renderCardToCanvas(entry.canvas, entry.card, dynamicState);
        entry.texture.needsUpdate = true;
      }
    };

    const getWrappedPhase = (cardIndex, scrollVal) => {
      let p = (cardIndex - scrollVal) % count;
      if (p > count * 0.5) p -= count;
      if (p < -count * 0.5) p += count;
      return p;
    };

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      pauseAutoPlayTemporarily();

      const hit = hitTestCards(e.clientX, e.clientY);
      if (hit) {
        const phase = getWrappedPhase(hit.index, state.scroll);
        if (Math.abs(phase) < 0.22) {
          if (
            hit.card.type === "slider" &&
            hit.cardUvY > 0.32 &&
            hit.cardUvY < 0.47
          ) {
            state.isDraggingSlider = true;
            setCursorStyle("ew-resize");
            updateSliderFromUv(hit.cardUvX);
            return;
          }
          if (
            hit.card.type === "waveform" &&
            hit.cardUvY > 0.44 &&
            hit.cardUvY < 0.6
          ) {
            if (hit.cardUvX > 0.08 && hit.cardUvX < 0.25) {
              stepCredits(-20);
              return;
            }
            if (hit.cardUvX > 0.76 && hit.cardUvX < 0.93) {
              stepCredits(20);
              return;
            }
          }
        }
      }

      state.isDraggingCarousel = true;
      state.physicsActive = false;
      state.dragMoved = false;
      state.pointerStartX = e.clientX;
      state.lastPointerX = e.clientX;
      state.lastPointerTime = performance.now();
      state.dragStartScroll = state.scroll;
      state.dragTarget = state.scroll;
      state.dragVelocity = 0;
      setCursorStyle("grabbing");
    };

    const onPointerMove = (e) => {
      const ndc = getPointerNdc(e.clientX, e.clientY);
      state.hoverNdcX = ndc.x;
      state.hoverNdcY = ndc.y;

      if (state.isDraggingSlider) {
        const hit = hitTestCards(e.clientX, e.clientY);
        if (hit && hit.card.type === "slider") {
          updateSliderFromUv(hit.cardUvX);
        }
        return;
      }

      if (state.isDraggingCarousel) {
        const now = performance.now();
        const dtMs = Math.max(4, now - state.lastPointerTime);
        const stepDx = e.clientX - state.lastPointerX;
        const totalDx = e.clientX - state.pointerStartX;
        if (Math.abs(totalDx) > 5) state.dragMoved = true;

        const width = container.clientWidth || 800;
        // Weighted drag resistance so movement feels tactile and grounded
        const sensitivity = 1.95 / Math.max(340, width);
        state.dragTarget = state.dragStartScroll - totalDx * sensitivity;

        // Track smoothed release velocity in cards/sec
        const instVel = (-stepDx * sensitivity) / (dtMs * 0.001);
        state.dragVelocity = state.dragVelocity * 0.45 + instVel * 0.55;

        state.lastPointerX = e.clientX;
        state.lastPointerTime = now;
        return;
      }

      const hit = hitTestCards(e.clientX, e.clientY);
      if (hit) {
        const phase = getWrappedPhase(hit.index, state.scroll);
        if (
          Math.abs(phase) < 0.22 &&
          hit.card.type === "slider" &&
          hit.cardUvY > 0.32 &&
          hit.cardUvY < 0.47
        ) {
          setCursorStyle("ew-resize");
        } else if (Math.abs(phase) > 0.45) {
          setCursorStyle("pointer");
        } else {
          setCursorStyle("grab");
        }
      } else {
        setCursorStyle("grab");
      }
    };

    const onPointerUp = (e) => {
      if (state.isDraggingSlider) {
        state.isDraggingSlider = false;
        setCursorStyle("grab");
        return;
      }

      if (!state.isDraggingCarousel) return;
      state.isDraggingCarousel = false;
      setCursorStyle("grab");

      // Click on a warped side card -> glide smoothly into center
      if (!state.dragMoved) {
        const hit = hitTestCards(e.clientX, e.clientY);
        if (hit) {
          const phase = getWrappedPhase(hit.index, state.scroll);
          if (Math.abs(phase) > 0.35) {
            animateScrollTo(
              Math.round(state.scroll + phase),
              0.92,
              [0.22, 0.94, 0.24, 1]
            );
            return;
          }
        }
      }

      // If pointer paused before releasing, decay stale velocity so it settles cleanly
      const idleSinceMove = performance.now() - state.lastPointerTime;
      const releaseVel = idleSinceMove > 90 ? 0 : state.dragVelocity;

      // Engage viscous friction + magnetic detent physics engine
      state.velocity = THREE.MathUtils.clamp(releaseVel, -11, 11);
      state.physicsActive = true;
    };

    const onWheel = (e) => {
      const rawDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(rawDelta) < 2) return;
      e.preventDefault();
      pauseAutoPlayTemporarily();

      // Feed smooth physical impulse into the friction engine
      const impulse = THREE.MathUtils.clamp(rawDelta * 0.018, -3.6, 3.6);
      state.velocity = THREE.MathUtils.clamp(
        state.velocity + impulse,
        -9.5,
        9.5
      );
      state.physicsActive = true;
    };

    const onKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        pauseAutoPlayTemporarily();
        animateScrollTo(
          Math.round(state.scroll) + 1,
          0.88,
          [0.22, 0.94, 0.24, 1]
        );
      } else if (e.key === "ArrowLeft") {
        pauseAutoPlayTemporarily();
        animateScrollTo(
          Math.round(state.scroll) - 1,
          0.88,
          [0.22, 0.94, 0.24, 1]
        );
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    /* --------------------------- Main Render Loop ---------------------------- */

    const ringTargetCore = new THREE.Color();
    const ringTargetOuter = new THREE.Color();
    const currentRingCore = new THREE.Color(initialCard.ringCoreColor);
    const currentRingOuter = new THREE.Color(initialCard.ringOuterColor);
    let currentRingOpacity = initialCard.ringOpacity ?? 0.55;

    let rafId = 0;
    const startTime = performance.now();
    let prevFrameTime = startTime;

    const renderFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevFrameTime) * 0.001));
      prevFrameTime = now;
      const elapsed = (now - startTime) * 0.001;

      /* ---------- 1. Tactile Drag Follow & Friction-Spring Physics ---------- */

      if (state.isDraggingCarousel) {
        // Weighted exponential follow gives real tactile drag friction
        const follow = 1 - Math.exp(-18 * dt);
        state.scroll += (state.dragTarget - state.scroll) * follow;
      } else if (state.physicsActive) {
        // Apply viscous friction deceleration
        state.velocity *= Math.exp(-FRICTION * dt);

        // Predict natural stopping position and smoothly blend in magnetic detent spring
        const projectedStop = state.scroll + state.velocity / FRICTION;
        const snapTarget = Math.round(projectedStop);
        const speed = Math.abs(state.velocity);

        if (speed < 2.2) {
          const magBlend = 1.0 - THREE.MathUtils.smoothstep(speed, 0.25, 2.2);
          const displacement = snapTarget - state.scroll;
          const springAccel =
            displacement * SPRING_K - state.velocity * SPRING_DAMP;
          state.velocity += springAccel * magBlend * dt;
        }

        state.scroll += state.velocity * dt;

        // Clean settle once inside detent
        if (
          Math.abs(snapTarget - state.scroll) < 0.0007 &&
          Math.abs(state.velocity) < 0.005
        ) {
          state.scroll = snapTarget;
          state.velocity = 0;
          state.physicsActive = false;
        }
      }

      // Unified smoothed angular speed (works for both physics & choreography)
      const measuredVel = (state.scroll - state.prevScroll) / dt;
      state.smoothVel +=
        (measuredVel - state.smoothVel) * (1 - Math.exp(-12 * dt));
      state.prevScroll = state.scroll;

      // Smooth pointer tilt
      const hoverFollow = 1 - Math.exp(-6 * dt);
      state.smoothHoverX +=
        (state.hoverNdcX - state.smoothHoverX) * hoverFollow;
      state.smoothHoverY +=
        (state.hoverNdcY - state.smoothHoverY) * hoverFollow;

      /* ------------- 2. Top & Bottom Atmospheric Portal Colors -------------- */

      const activeIdx = ((Math.round(state.scroll) % count) + count) % count;
      if (activeIdx !== state.lastReportedIndex) {
        state.lastReportedIndex = activeIdx;
        if (onActiveChange) onActiveChange(activeIdx, cards[activeIdx]);
      }

      const floorIdx = Math.floor(state.scroll);
      const frac = state.scroll - floorIdx;
      const cardA = cards[((floorIdx % count) + count) % count];
      const cardB = cards[(((floorIdx + 1) % count) + count) % count];

      ringTargetCore
        .set(cardA.ringCoreColor || "#00c8ff")
        .lerp(new THREE.Color(cardB.ringCoreColor || "#00c8ff"), frac);
      ringTargetOuter
        .set(cardA.ringOuterColor || "#38bdf8")
        .lerp(new THREE.Color(cardB.ringOuterColor || "#38bdf8"), frac);
      const targetOpacity = THREE.MathUtils.lerp(
        cardA.ringOpacity ?? 0.6,
        cardB.ringOpacity ?? 0.6,
        frac
      );

      const colorLerp = 1 - Math.exp(-8.0 * dt);
      currentRingCore.lerp(ringTargetCore, colorLerp);
      currentRingOuter.lerp(ringTargetOuter, colorLerp);
      currentRingOpacity += (targetOpacity - currentRingOpacity) * colorLerp;
      // Dim portals smoothly while cards sweep rapidly across center
      const speedFade = THREE.MathUtils.clamp(
        1.0 - Math.abs(state.smoothVel) * 0.42,
        0.04,
        1.0
      );
      const ringIntensity = currentRingOpacity * speedFade;

      [topRingMat, bottomRingMat].forEach((mat) => {
        mat.uniforms.uCoreColor.value.copy(currentRingCore);
        mat.uniforms.uOuterColor.value.copy(currentRingOuter);
        mat.uniforms.uIntensity.value = ringIntensity;
        mat.uniforms.uTime.value = elapsed;
      });

      /* ------------ 3. 3D Card Transforms with Physical Momentum ------------ */

      const clampedVel = THREE.MathUtils.clamp(state.smoothVel, -4.5, 4.5);

      cardEntries.forEach(({ mesh, material }, idx) => {
        const p = getWrappedPhase(idx, state.scroll);
        const absP = Math.abs(p);

        mesh.position.x = p * spacingX;

        const centerFactor = Math.max(0, 1 - absP * 2.2);
        mesh.position.y = Math.sin(elapsed * 1.45 + idx) * 0.02 * centerFactor;

        // Slight extra depth recess when whipping fast for physical weight
        const velDip = Math.min(0.18, Math.abs(clampedVel) * 0.032);
        mesh.position.z = -0.34 * Math.min(1, absP * absP) - velDip;

        // 180-deg flip + subtle velocity-reactive physical tilt & idle sway
        const idleSwayY =
          (Math.sin(elapsed * 1.1) * 0.04 + state.smoothHoverX * 0.075) *
          centerFactor;
        const idleSwayX =
          (Math.cos(elapsed * 0.85) * 0.016 - state.smoothHoverY * 0.04) *
          centerFactor;
        const momentumLagY = -clampedVel * 0.045;
        const momentumBankZ = -clampedVel * 0.014 * centerFactor;

        mesh.rotation.y = p * Math.PI + idleSwayY + momentumLagY;
        mesh.rotation.x = idleSwayX;
        mesh.rotation.z = momentumBankZ;

        const sideMix = THREE.MathUtils.smoothstep(absP, 0.15, 0.95);
        const scale = THREE.MathUtils.lerp(1.0, 0.79, sideMix);
        mesh.scale.set(scale, scale, 1);

        const opacity = 1.0 - THREE.MathUtils.smoothstep(absP, 1.24, 1.56);
        material.uniforms.uOpacity.value = opacity;
        material.uniforms.uTime.value = elapsed;
        mesh.visible = opacity > 0.005;

        mesh.renderOrder = Math.round((2.5 - absP) * 100);
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    renderFrame(startTime);

    /* ------------------------------- Cleanup --------------------------------- */

    return () => {
      cancelAnimationFrame(rafId);
      stopMotion();
      if (resumeTimer) clearTimeout(resumeTimer);
      resizeObserver.disconnect();

      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);

      cardEntries.forEach(({ texture, material }) => {
        texture.dispose();
        material.dispose();
      });
      cardGeo.dispose();
      ringGeo.dispose();
      topRingMat.dispose();
      bottomRingMat.dispose();
      renderer.dispose();

      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [cards, initialIndex, autoPlay, autoPlayResumeDelay, onActiveChange]);

  return (
    <div
      ref={containerRef}
      style={{ cursor: cursorStyle }}
      className={`relative w-full h-full overflow-hidden bg-[#f4f4f6] select-none ${className}`}
      role="region"
      aria-label="Interactive 3D Feature Card Carousel"
    />
  );
}

/*  Root Mount                     */

function App() {
  return (
    <main className="w-screen h-screen bg-[#f4f4f6] overflow-hidden">
      <LensCarousel3D cards={DEFAULT_CARDS} initialIndex={0} autoPlay={true} />
    </main>
  );
}

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(<App />);
}
