import React, {
  useState,
  useEffect,
  useRef,
  useCallback
} from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import * as THREE from "https://esm.sh/three@0.170.0";

/* ============================================================================
 * 8 EXPRESSIVE EMOTION PRESETS (Refined, balanced & graceful transitions)
 * ========================================================================== */
const EMOTIONS = [
  {
    id: "calm",
    label: "Calm",
    colors: ["#6cf045", "#d49a33", "#9b82c7", "#cc958e"],
    bloom: 0.08,
    headScaleX: 1.0,
    headScaleY: 1.0,
    headDrop: 0.0,
    shoulderLift: 0.0,
    headTilt: 0.0,
    headPitch: 0.0,
    crownSpikes: 0.0,
    jawSpikes: 0.0,
    deflatedSag: 0.0,
    bounceAmp: 0.012,
    bounceFreq: 1.35,
    spikeGain: 0.56,
    spikeSpeed: 0.55,
    spikeDroop: 0.0,
    blinkDuration: 0.18,
    blinkInterval: 3.6,
    leftEye: {
      rx: 0.108,
      ry: 0.132,
      tilt: -0.05,
      browCut: 0.0,
      smileCurve: 0.0,
      yOff: 0.0
    },
    rightEye: {
      rx: 0.108,
      ry: 0.132,
      tilt: 0.05,
      browCut: 0.0,
      smileCurve: 0.0,
      yOff: 0.0
    },
    eyeAnim: "calm"
  },
  {
    id: "warm",
    label: "Warm",
    colors: ["#ff9d3b", "#c886ed", "#7ad9a8", "#ff745c"],
    bloom: 0.1,
    headScaleX: 1.03,
    headScaleY: 0.98,
    headDrop: -0.01,
    shoulderLift: 0.02,
    headTilt: 0.05,
    headPitch: 0.03,
    crownSpikes: 0.0,
    jawSpikes: 0.0,
    deflatedSag: 0.0,
    bounceAmp: 0.018,
    bounceFreq: 1.65,
    spikeGain: 0.62,
    spikeSpeed: 0.65,
    spikeDroop: 0.0,
    blinkDuration: 0.22,
    blinkInterval: 3.8,
    leftEye: {
      rx: 0.135,
      ry: 0.095,
      tilt: 0.04,
      browCut: 0.0,
      smileCurve: 0.62,
      yOff: 0.005
    },
    rightEye: {
      rx: 0.135,
      ry: 0.095,
      tilt: -0.04,
      browCut: 0.0,
      smileCurve: 0.62,
      yOff: 0.005
    },
    eyeAnim: "warm"
  },
  {
    id: "listening",
    label: "Listening",
    colors: ["#87ccf7", "#6eb8eb", "#c7f29e", "#a8e5ff"],
    bloom: 0.12,
    headScaleX: 0.98,
    headScaleY: 1.04,
    headDrop: 0.02,
    shoulderLift: 0.01,
    headTilt: -0.06,
    headPitch: 0.04,
    crownSpikes: 0.0,
    jawSpikes: 0.0,
    deflatedSag: 0.0,
    bounceAmp: 0.01,
    bounceFreq: 1.25,
    spikeGain: 0.72,
    spikeSpeed: 0.72,
    spikeDroop: 0.0,
    blinkDuration: 0.16,
    blinkInterval: 4.5,
    leftEye: {
      rx: 0.118,
      ry: 0.162,
      tilt: 0.0,
      browCut: 0.0,
      smileCurve: 0.0,
      yOff: 0.012
    },
    rightEye: {
      rx: 0.118,
      ry: 0.162,
      tilt: 0.0,
      browCut: 0.0,
      smileCurve: 0.0,
      yOff: 0.012
    },
    eyeAnim: "listening"
  },
  {
    id: "curious",
    label: "Curious",
    colors: ["#52c8ff", "#9f80ff", "#b8ff54", "#7b9eff"],
    bloom: 0.11,
    headScaleX: 0.99,
    headScaleY: 1.02,
    headDrop: 0.01,
    shoulderLift: 0.03,
    headTilt: -0.22,
    headPitch: 0.04,
    crownSpikes: 0.0,
    jawSpikes: 0.0,
    deflatedSag: 0.0,
    bounceAmp: 0.015,
    bounceFreq: 1.8,
    spikeGain: 0.88,
    spikeSpeed: 0.85,
    spikeDroop: 0.0,
    blinkDuration: 0.17,
    blinkInterval: 3.2,
    leftEye: {
      rx: 0.132,
      ry: 0.162,
      tilt: -0.04,
      browCut: 0.0,
      smileCurve: 0.0,
      yOff: -0.012
    },
    rightEye: {
      rx: 0.095,
      ry: 0.105,
      tilt: 0.08,
      browCut: 0.12,
      smileCurve: 0.0,
      yOff: 0.028
    },
    eyeAnim: "curious"
  },
  {
    id: "startled",
    label: "Startled",
    colors: ["#c8e6ff", "#eef7ff", "#fff599", "#d8e6ff"],
    bloom: 0.32,
    headScaleX: 0.94,
    headScaleY: 1.07,
    headDrop: 0.06,
    shoulderLift: 0.09,
    headTilt: 0.02,
    headPitch: -0.07,
    crownSpikes: 1.0,
    jawSpikes: 0.2,
    deflatedSag: 0.0,
    bounceAmp: 0.02,
    bounceFreq: 4.5,
    spikeGain: 0.92,
    spikeSpeed: 1.45,
    spikeDroop: 0.0,
    blinkDuration: 0.12,
    blinkInterval: 6.0,
    leftEye: {
      rx: 0.115,
      ry: 0.18,
      tilt: 0.0,
      browCut: 0.0,
      smileCurve: 0.0,
      yOff: 0.022
    },
    rightEye: {
      rx: 0.115,
      ry: 0.18,
      tilt: 0.0,
      browCut: 0.0,
      smileCurve: 0.0,
      yOff: 0.022
    },
    eyeAnim: "startled"
  },
  {
    id: "angry",
    label: "Angry",
    colors: ["#f53822", "#ff9524", "#e82078", "#ffe438"],
    bloom: 0.07,
    headScaleX: 1.05,
    headScaleY: 0.96,
    headDrop: -0.03,
    shoulderLift: 0.08,
    headTilt: 0.0,
    headPitch: 0.13,
    crownSpikes: 0.9,
    jawSpikes: 0.85,
    deflatedSag: 0.0,
    bounceAmp: 0.015,
    bounceFreq: 4.4,
    spikeGain: 0.96,
    spikeSpeed: 1.7,
    spikeDroop: 0.0,
    blinkDuration: 0.14,
    blinkInterval: 4.8,
    leftEye: {
      rx: 0.132,
      ry: 0.12,
      tilt: 0.36,
      browCut: 0.56,
      smileCurve: 0.0,
      yOff: -0.015
    },
    rightEye: {
      rx: 0.132,
      ry: 0.12,
      tilt: -0.36,
      browCut: 0.56,
      smileCurve: 0.0,
      yOff: -0.015
    },
    eyeAnim: "angry"
  },
  {
    id: "deflated",
    label: "Deflated",
    colors: ["#969bad", "#7c8698", "#aba6bd", "#bdc4d1"],
    bloom: 0.06,
    headScaleX: 1.04,
    headScaleY: 0.9,
    headDrop: -0.14,
    shoulderLift: -0.12,
    headTilt: 0.09,
    headPitch: 0.22,
    crownSpikes: 0.0,
    jawSpikes: 0.0,
    deflatedSag: 1.0,
    bounceAmp: 0.008,
    bounceFreq: 0.85,
    spikeGain: 0.48,
    spikeSpeed: 0.32,
    spikeDroop: 1.0,
    blinkDuration: 0.42,
    blinkInterval: 2.9,
    leftEye: {
      rx: 0.126,
      ry: 0.108,
      tilt: -0.24,
      browCut: 0.62,
      smileCurve: 0.0,
      yOff: -0.038
    },
    rightEye: {
      rx: 0.126,
      ry: 0.108,
      tilt: 0.24,
      browCut: 0.62,
      smileCurve: 0.0,
      yOff: -0.038
    },
    eyeAnim: "deflated"
  },
  {
    id: "delighted",
    label: "Delighted",
    colors: ["#ff70c8", "#ffea4d", "#ff9e7d", "#ff91df"],
    bloom: 0.15,
    headScaleX: 1.02,
    headScaleY: 1.01,
    headDrop: 0.03,
    shoulderLift: 0.05,
    headTilt: 0.05,
    headPitch: -0.05,
    crownSpikes: 0.0,
    jawSpikes: 0.0,
    deflatedSag: 0.0,
    bounceAmp: 0.04,
    bounceFreq: 3.2,
    spikeGain: 0.84,
    spikeSpeed: 1.15,
    spikeDroop: 0.0,
    blinkDuration: 0.15,
    blinkInterval: 3.4,
    leftEye: {
      rx: 0.138,
      ry: 0.125,
      tilt: -0.1,
      browCut: 0.0,
      smileCurve: 0.82,
      yOff: 0.015
    },
    rightEye: {
      rx: 0.138,
      ry: 0.125,
      tilt: 0.1,
      browCut: 0.0,
      smileCurve: 0.82,
      yOff: 0.015
    },
    eyeAnim: "delighted"
  }
];

/* ============================================================================
 * SHARED GLSL: SILKY CONTINUOUS WAVE (Uses integrated uWaveTime — zero flash!)
 * ========================================================================== */
const GLSL_SPIKE_WAVE = /* glsl */ `
float evalSpikeWave(vec3 pos, float waveTime, float morph, float spikeGain) {
  // Slow, graceful sweeping wave band (continuous phase — never jumps on emotion change!)
  vec3 waveDir = normalize(vec3(
    cos(waveTime * 0.22) * 0.72,
    0.68 + 0.22 * sin(waveTime * 0.17),
    sin(waveTime * 0.19) * 0.42
  ));
  float phase = dot(pos, waveDir) * 1.55 - waveTime * 1.15;
  // Soft, broad sweeping band with natural smooth-to-textured falloff (matching blue reference)
  float band = smoothstep(-0.55, 0.78, sin(phase));
  float bustWave = pow(band, 1.25) * spikeGain;

  // Lush sweeping fur wave in Orb ("Think it over") mode
  float orbBand = 0.5 + 0.5 * sin(dot(pos, vec3(0.35, 0.92, 0.22)) * 3.8 - waveTime * 2.4);
  float orbWave = mix(0.24, 2.05, pow(orbBand, 1.65));

  return mix(bustWave, orbWave, morph);
}
`;

/* ============================================================================
 * SHARED GLSL: NOISE & COLOR FLOW
 * ========================================================================== */
const GLSL_NOISE_AND_COLOR = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g  = step(x0.yzx, x0.xyz);
  vec3 l  = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 computeAuraColor(
  vec3 pos,
  float flowTime,
  vec3 c1,
  vec3 c2,
  vec3 c3,
  vec3 c4,
  float crownHighlight
) {
  vec3 p = pos * 0.56;
  float n1 = snoise(p + vec3(flowTime * 0.30, -flowTime * 0.22, flowTime * 0.18));
  float n2 = snoise(p * 1.1 + vec3(-flowTime * 0.20, flowTime * 0.25, 2.8));
  float n3 = snoise(p * 0.82 + vec3(4.1, flowTime * 0.16, -flowTime * 0.24));

  float wCrown = smoothstep(0.46, 1.24, pos.y + n1 * 0.36 - pos.x * 0.18);
  float wShoulders = smoothstep(-0.38, -1.18, pos.y + n2 * 0.34 - abs(pos.x) * 0.18);
  float wAccent = smoothstep(0.08, 0.78, n3 * 0.56 + abs(pos.x) * 0.34 + smoothstep(0.62, 1.28, pos.y) * 0.26);

  vec3 col = c1;
  col = mix(col, c2, wCrown * 0.86);
  col = mix(col, c4, wAccent * 0.58);
  col = mix(col, c3, wShoulders * 0.85);

  float outerShoulder = smoothstep(0.45, 1.22, abs(pos.x)) * smoothstep(-0.32, -1.05, pos.y);
  col = mix(col, c4, outerShoulder * 0.52);

  col = mix(col, c4, clamp(crownHighlight * 1.25, 0.0, 0.92));
  return col;
}
`;

/* ============================================================================
 * SHARED GLSL: SOFT SCULPTED HEAD/ORB + NECK/SHOULDERS GEOMETRY
 * ========================================================================== */
const GLSL_SCULPT_FUNCS = /* glsl */ `
const float PI = 3.14159265359;

mat2 rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

vec4 evalHeadSurface(
  vec2 uv,
  float morph,
  float crownSpikes,
  float deflatedSag,
  vec2 headScale,
  float headDrop,
  vec3 headRot,
  vec3 orbRot,
  float bounceY,
  float time
) {
  float theta = (uv.x - 0.5) * 2.0 * PI;
  float phi = clamp(1.0 - uv.y, 0.002, 0.998) * PI;

  float c = cos(phi);
  float s = sin(phi);

  float ry = mix(0.71, 0.66, smoothstep(-0.45, 0.45, c)) * headScale.y;
  float jawTaper = mix(0.76, 1.03, smoothstep(-0.92, 0.32, c));
  float cheekSoft = 1.0 + 0.04 * smoothstep(-0.6, 0.2, c) * smoothstep(0.75, 0.0, c);

  float rx = 0.56 * jawTaper * cheekSoft * headScale.x;
  float rz = 0.58 * mix(0.80, 1.02, smoothstep(-0.92, 0.32, c)) * mix(1.0, headScale.x, 0.5);

  float chinPush = 0.068 * smoothstep(0.25, -0.78, c) * smoothstep(-1.0, -0.52, c);
  float napeTuck = -0.055 * smoothstep(0.15, -0.82, c) * smoothstep(0.2, -0.75, cos(theta));

  vec3 headLocal = vec3(
    rx * s * sin(theta),
    ry * c,
    rz * s * cos(theta) + chinPush + napeTuck
  );

  float crownAmt = 0.0;
  if (crownSpikes > 0.001) {
    vec3 dir = normalize(headLocal + vec3(0.0, 0.0001, 0.0));
    float ridgeMask = smoothstep(0.66, 0.93, dir.y) * smoothstep(0.50, 0.05, abs(dir.z));
    float tufts = pow(max(0.0, 0.5 + 0.5 * cos(dir.x * 17.5)), 2.8);
    float subTufts = pow(max(0.0, 0.5 + 0.5 * sin(dir.x * 26.0 + dir.z * 9.0)), 3.5);
    float spk = ridgeMask * (tufts * 0.21 + subTufts * 0.08) * crownSpikes * (1.0 - morph);
    float flicker = 1.0 + 0.05 * sin(time * 7.0 + dir.x * 10.0);
    headLocal += vec3(dir.x * 0.42, 1.0, dir.z * 0.22) * spk * flicker;
    crownAmt = clamp(spk * 4.5, 0.0, 1.0);
  }

  if (deflatedSag > 0.001) {
    float chinZone = smoothstep(-0.55, -0.92, c) * smoothstep(-0.05, 0.5, cos(theta));
    float lobes = 0.5 + 0.5 * sin(theta * 5.0 + sin(time * 1.2) * 0.25);
    float sag = chinZone * (0.024 + 0.04 * lobes) * deflatedSag * (1.0 - morph);
    headLocal.y -= sag;
    headLocal.z += sag * 0.35;
  }

  vec3 headBust = headLocal + vec3(0.0, 0.64 + headDrop, 0.06);
  vec3 pivot = vec3(0.0, 0.08 + headDrop * 0.4, -0.02);
  vec3 hp = headBust - pivot;
  hp.xy = rot2(headRot.z) * hp.xy;
  hp.yz = rot2(-headRot.x) * hp.yz;
  hp.xz = rot2(headRot.y) * hp.xz;
  headBust = hp + pivot;
  headBust.y += bounceY;

  float rOrb = 0.64;
  float orbBreath = 1.0 + 0.026 * sin(time * 2.8 + phi * 2.0);
  vec3 orbPos = vec3(
    rOrb * s * sin(theta) * orbBreath,
    rOrb * c / orbBreath,
    rOrb * s * cos(theta)
  );
  orbPos.xy = rot2(orbRot.z) * orbPos.xy;
  orbPos.yz = rot2(-orbRot.x) * orbPos.yz;
  orbPos.xz = rot2(orbRot.y) * orbPos.xz;
  orbPos.y += 0.22 + bounceY * 1.55 + sin(time * 2.6) * 0.055;

  vec3 finalPos = mix(headBust, orbPos, morph);
  return vec4(finalPos, crownAmt);
}

vec3 evalHeadNormal(
  vec2 uv,
  float morph,
  float crownSpikes,
  float deflatedSag,
  vec2 headScale,
  float headDrop,
  vec3 headRot,
  vec3 orbRot,
  float bounceY,
  float time
) {
  float eps = 0.005;
  vec3 p0 = evalHeadSurface(uv, morph, crownSpikes, deflatedSag, headScale, headDrop, headRot, orbRot, bounceY, time).xyz;
  vec3 pu = evalHeadSurface(vec2(uv.x + eps, uv.y), morph, crownSpikes, deflatedSag, headScale, headDrop, headRot, orbRot, bounceY, time).xyz;
  float dv = uv.y > 0.985 ? -eps : eps;
  vec3 pv = evalHeadSurface(vec2(uv.x, uv.y + dv), morph, crownSpikes, deflatedSag, headScale, headDrop, headRot, orbRot, bounceY, time).xyz;
  vec3 duVec = pu - p0;
  vec3 dvVec = (dv > 0.0) ? (pv - p0) : (p0 - pv);
  vec3 n = cross(duVec, dvVec);
  float len = length(n);
  return len > 0.00001 ? n / len : vec3(0.0, 1.0, 0.0);
}

vec3 evalTorsoSurface(
  vec2 uv,
  float morph,
  float shoulderLift,
  float headDrop,
  vec3 headRot,
  float bounceY
) {
  float theta = (uv.x - 0.5) * 2.0 * PI;
  float v = clamp(uv.y, 0.0, 1.0);

  float y = mix(-1.72, 0.28 + headDrop * 0.5, v);
  float neckWaist = 0.265 + 0.032 * smoothstep(-0.18, 0.26, y);

  float shCurve = smoothstep(-0.22, -1.16, y);
  float shProfile = pow(max(0.0001, shCurve), 0.72);

  float rx = neckWaist + 1.04 * shProfile + 0.025 * smoothstep(-1.15, -1.72, y);
  float rz = (0.25 + 0.025 * smoothstep(-0.18, 0.26, y))
           + 0.20 * pow(max(0.0001, smoothstep(-0.28, -1.25, y)), 0.78);

  float sx = sin(theta);
  float cz = cos(theta);
  float shoulderRound = 1.0 + 0.04 * shProfile * (1.0 - abs(sx));
  float zNeckShift = mix(0.02, -0.04, smoothstep(-0.75, 0.15, y));

  float shLiftOffset = shoulderLift * smoothstep(0.15, 0.85, shProfile) * (1.0 - smoothstep(-1.35, -1.72, y));

  vec3 torsoPos = vec3(
    rx * sx,
    y + shLiftOffset,
    rz * cz * shoulderRound + zNeckShift
  );

  float neckFlex = smoothstep(-0.92, 0.22, y);
  float rotFactor = mix(0.08, 0.34, neckFlex);
  vec3 pivot = vec3(0.0, -0.82, -0.02);
  vec3 tp = torsoPos - pivot;
  tp.xy = rot2(headRot.z * rotFactor) * tp.xy;
  tp.yz = rot2(-headRot.x * rotFactor * 0.7) * tp.yz;
  tp.xz = rot2(headRot.y * rotFactor) * tp.xz;
  torsoPos = tp + pivot;
  torsoPos.y += bounceY * mix(0.15, 0.5, neckFlex);

  vec3 orbTuck = vec3(0.0, 0.22, 0.0) + (torsoPos - vec3(0.0, 0.22, 0.0)) * 0.16;
  return mix(torsoPos, orbTuck, smoothstep(0.0, 0.85, morph));
}

vec3 evalTorsoNormal(
  vec2 uv,
  float morph,
  float shoulderLift,
  float headDrop,
  vec3 headRot,
  float bounceY
) {
  float eps = 0.006;
  vec3 p0 = evalTorsoSurface(uv, morph, shoulderLift, headDrop, headRot, bounceY);
  vec3 pu = evalTorsoSurface(vec2(uv.x + eps, uv.y), morph, shoulderLift, headDrop, headRot, bounceY);
  float dv = uv.y > 0.985 ? -eps : eps;
  vec3 pv = evalTorsoSurface(vec2(uv.x, uv.y + dv), morph, shoulderLift, headDrop, headRot, bounceY);
  vec3 duVec = pu - p0;
  vec3 dvVec = (dv > 0.0) ? (pv - p0) : (p0 - pv);
  vec3 n = cross(duVec, dvVec);
  float len = length(n);
  return len > 0.00001 ? n / len : vec3(0.0, 0.0, 1.0);
}
`;

/* ============================================================================
 * HEAD & TORSO SHADERS (SUBTLE MICRO-DOT LATTICE + GLOWING SDF EYES)
 * ========================================================================== */
const HEAD_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uCrownSpikes;
uniform float uDeflatedSag;
uniform vec2 uHeadScale;
uniform float uHeadDrop;
uniform vec3 uHeadRot;
uniform vec3 uOrbRot;
uniform float uBounceY;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec2 vHeadAngles;
varying vec2 vSurfUv;
varying float vCrown;

${GLSL_SCULPT_FUNCS}

void main() {
  float theta = (uv.x - 0.5) * 2.0 * PI;
  float phi = clamp(1.0 - uv.y, 0.002, 0.998) * PI;
  vHeadAngles = vec2(theta, phi);
  vSurfUv = uv;

  vec4 res = evalHeadSurface(uv, uMorph, uCrownSpikes, uDeflatedSag, uHeadScale, uHeadDrop, uHeadRot, uOrbRot, uBounceY, uTime);
  vec3 norm = evalHeadNormal(uv, uMorph, uCrownSpikes, uDeflatedSag, uHeadScale, uHeadDrop, uHeadRot, uOrbRot, uBounceY, uTime);

  vLocalPos = res.xyz;
  vCrown = res.w;
  vNormal = normalize(normalMatrix * norm);
  vec4 wp = modelMatrix * vec4(res.xyz, 1.0);
  vWorldPos = wp.xyz;

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const TORSO_VERTEX_SHADER = /* glsl */ `
uniform float uMorph;
uniform float uShoulderLift;
uniform float uHeadDrop;
uniform vec3 uHeadRot;
uniform float uBounceY;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec2 vHeadAngles;
varying vec2 vSurfUv;
varying float vCrown;

${GLSL_SCULPT_FUNCS}

void main() {
  vHeadAngles = vec2(99.0, 99.0);
  vSurfUv = uv;

  vec3 pos = evalTorsoSurface(uv, uMorph, uShoulderLift, uHeadDrop, uHeadRot, uBounceY);
  vec3 norm = evalTorsoNormal(uv, uMorph, uShoulderLift, uHeadDrop, uHeadRot, uBounceY);

  vLocalPos = pos;
  vCrown = 0.0;
  vNormal = normalize(normalMatrix * norm);
  vec4 wp = modelMatrix * vec4(pos, 1.0);
  vWorldPos = wp.xyz;

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SHARED_BODY_FRAGMENT_SHADER = /* glsl */ `
uniform float uWaveTime;
uniform float uFlowTime;
uniform float uMorph;
uniform float uBloom;
uniform float uIsTorso;
uniform float uBodySpikes;
uniform float uSpikeGain;
uniform float uJawSpikes;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec3 uColor4;

uniform float uEyeSize;
uniform float uBlink;
uniform vec2 uEyeLook;
uniform vec4 uLeftEyeA;
uniform vec2 uLeftEyeB;
uniform vec4 uRightEyeA;
uniform vec2 uRightEyeB;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec2 vHeadAngles;
varying vec2 vSurfUv;
varying float vCrown;

${GLSL_SPIKE_WAVE}
${GLSL_NOISE_AND_COLOR}

float f_smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float f_smax(float a, float b, float k) {
  return -f_smin(-a, -b, k);
}
mat2 f_rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

float evalEyeSDF(vec2 p, vec4 eyeA, vec2 eyeB, float eyeScale, float blink) {
  p = f_rot2(eyeA.z) * p;
  float openY = mix(1.0, 0.10, blink);
  vec2 sz = vec2(
    eyeA.x * eyeScale * mix(1.0, 1.12, blink),
    max(0.011, eyeA.y * eyeScale * openY)
  );
  float d = (length(p / sz) - 1.0) * min(sz.x, sz.y);

  float browCut = eyeA.w;
  if (browCut > 0.001) {
    float topY = sz.y * (1.0 - browCut * 0.94 * openY);
    d = f_smax(d, p.y - topY, 0.014 * eyeScale);
  }

  float smile = eyeB.x;
  if (smile > 0.001) {
    float nx = p.x / max(0.001, sz.x);
    float baseY = -sz.y * (1.0 - smile * 1.12);
    float curveDrop = sz.y * (0.76 * smile) * nx * nx;
    float cheekLine = (baseY - curveDrop) - p.y;
    d = f_smax(d, cheekLine * smoothstep(0.35, 0.0, blink), 0.016 * eyeScale);
  }
  return d;
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(vec3(0.24, 0.56, 0.86));

  vec3 baseCol = computeAuraColor(vLocalPos, uFlowTime, uColor1, uColor2, uColor3, uColor4, vCrown);

  float diff = dot(N, L) * 0.5 + 0.5;
  float shade = mix(0.89, 1.05, diff);

  if (uIsTorso > 0.5) {
    float chinShadow = smoothstep(-0.32, 0.14, vLocalPos.y) * smoothstep(-0.22, 0.24, vLocalPos.z);
    shade *= mix(1.0, 0.88, chinShadow * (1.0 - uMorph));
  }

  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);
  vec3 col = baseCol * shade;
  col = mix(col, vec3(1.0), fresnel * (0.24 + uBloom * 0.45) + uBloom * 0.16);

  // --- REFINED MICRO-DOT HALFTONE LATTICE (Matches blue reference subtlety!) ---
  float wave = evalSpikeWave(vLocalPos, uWaveTime, uMorph, uSpikeGain);
  float jawBand = smoothstep(-0.48, -0.04, vLocalPos.y) * smoothstep(0.26, -0.06, vLocalPos.y);
  float waveStrength = clamp(wave * uBodySpikes * (1.0 + uJawSpikes * jawBand * 0.45), 0.0, 1.15);

  if (waveStrength > 0.025) {
    vec2 gridUv;
    float aspectFix = 1.0;
    float poleFade = 1.0;
    float dotOpacity = 0.44;
    float maxDotR = 0.27;

    if (uIsTorso < 0.5) {
      // Head: tight, fine, evenly-spaced pearlescent circular dots
      float sinPhi = max(0.22, sin(vHeadAngles.y));
      gridUv = vec2(vSurfUv.x * 96.0, vSurfUv.y * 62.0);
      aspectFix = sinPhi;
      poleFade = smoothstep(0.06, 0.24, sin(vHeadAngles.y));
      dotOpacity = 0.46;
      maxDotR = 0.28;
    } else {
      // Neck & Shoulders: 2x finer delicate micro-mesh stipple (NO chunky polka dots!)
      gridUv = vec2(vSurfUv.x * 116.0, vSurfUv.y * 124.0);
      float shW = smoothstep(-0.22, -1.16, vLocalPos.y);
      aspectFix = mix(0.88, 2.15, shW);
      // Softly feather dots down the lower chest
      poleFade = smoothstep(-1.52, -0.65, vLocalPos.y);
      dotOpacity = 0.34;
      maxDotR = 0.25;
    }

    // Staggered hexagonal halftone rows
    float rowIdx = floor(gridUv.y);
    gridUv.x += mod(rowIdx, 2.0) * 0.5;

    vec2 cell = fract(gridUv) - 0.5;
    cell.x *= aspectFix;
    float dist = length(cell);

    // Soft velvety radial pearl dots
    float dotR = clamp(waveStrength * maxDotR, 0.0, maxDotR);
    float dotMask = smoothstep(dotR + 0.11, dotR - 0.05, dist);
    dotMask *= smoothstep(0.04, 0.28, waveStrength) * poleFade;

    // Dreamy wide fade-out around both glowing eyes (exact look of blue reference!)
    if (uIsTorso < 0.5 && cos(vHeadAngles.x) > 0.0) {
      float eyeSep = mix(0.31, 0.35, uMorph);
      float eyePhi = mix(1.48, 1.50, uMorph);
      float aspect = sin(eyePhi);
      float dEyeL = length(vec2((vHeadAngles.x - (eyeSep + uEyeLook.x)) * aspect, vHeadAngles.y - (eyePhi - uEyeLook.y)));
      float dEyeR = length(vec2((vHeadAngles.x - (-eyeSep + uEyeLook.x)) * aspect, vHeadAngles.y - (eyePhi - uEyeLook.y)));
      dotMask *= smoothstep(0.18 * uEyeSize, 0.44 * uEyeSize, min(dEyeL, dEyeR));
    }

    // Subtle pastel-luminous pearl highlight (never harsh chalk white)
    vec3 dotCol = mix(col * 1.12 + vec3(0.05), vec3(1.0), 0.48);
    col = mix(col, dotCol, dotMask * dotOpacity);
  }

  // --- EXPRESSIVE GLOWING WHITE EYES ---
  if (uIsTorso < 0.5 && cos(vHeadAngles.x) > 0.05) {
    float eyeSep = mix(0.31, 0.35, uMorph);
    float eyePhi = mix(1.48, 1.50, uMorph);
    float aspect = sin(eyePhi);

    vec2 pL = vec2(
      (vHeadAngles.x - (eyeSep + uEyeLook.x)) * aspect,
      -(vHeadAngles.y - (eyePhi - uEyeLook.y - uLeftEyeB.y))
    );
    vec2 pR = vec2(
      (vHeadAngles.x - (-eyeSep + uEyeLook.x)) * aspect,
      -(vHeadAngles.y - (eyePhi - uEyeLook.y - uRightEyeB.y))
    );

    float dL = evalEyeSDF(pL, uLeftEyeA, uLeftEyeB, uEyeSize, uBlink);
    float dR = evalEyeSDF(pR, uRightEyeA, uRightEyeB, uEyeSize, uBlink);
    float dEye = min(dL, dR);

    float core = smoothstep(0.008, -0.008, dEye);
    float halo = smoothstep(0.105 * uEyeSize, -0.005, dEye) * 0.36;
    float eyeGlow = clamp(core + halo, 0.0, 1.0);

    col = mix(col, vec3(1.0), eyeGlow);
  }

  float alpha = 1.0;
  if (uIsTorso > 0.5) {
    float bottomEdge = smoothstep(-1.72, -1.28, vLocalPos.y);
    float morphFade = 1.0 - smoothstep(0.15, 0.62, uMorph);
    alpha = bottomEdge * morphFade;
    if (alpha < 0.01) discard;
  }

  col = mix(vec3(1.0), col, alpha);
  gl_FragColor = vec4(col, alpha);

  #include <colorspace_fragment>
}
`;

/* ============================================================================
 * RAZOR-SLENDER ORDERED NEEDLE SPIKES (Matches blue reference contour halo!)
 * ========================================================================== */
const SPIKE_VERTEX_SHADER = /* glsl */ `
attribute vec2 aSurfUv;
attribute float aPart; // 0.0 = Head/Orb, 1.0 = Torso
attribute float aSeed;

uniform float uTime;
uniform float uWaveTime;
uniform float uMorph;
uniform float uBodySpikes;
uniform float uSpikeGain;
uniform float uSpikeDroop;
uniform float uCrownSpikes;
uniform float uJawSpikes;
uniform float uDeflatedSag;
uniform vec2 uHeadScale;
uniform float uHeadDrop;
uniform float uShoulderLift;
uniform vec3 uHeadRot;
uniform vec3 uOrbRot;
uniform float uBounceY;
uniform float uEyeSize;
uniform vec2 uEyeLook;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying float vCrown;
varying float vVisible;
varying float vTip;

${GLSL_SPIKE_WAVE}
${GLSL_SCULPT_FUNCS}

void main() {
  vec3 basePos;
  vec3 N;
  float crownVal = 0.0;
  float partAlpha = 1.0;
  float eyeClear = 1.0;
  float partScale = 1.0;
  float partRadius = 0.0058;

  if (aPart < 0.5) {
    vec4 res = evalHeadSurface(aSurfUv, uMorph, uCrownSpikes, uDeflatedSag, uHeadScale, uHeadDrop, uHeadRot, uOrbRot, uBounceY, uTime);
    basePos = res.xyz;
    crownVal = res.w;
    N = evalHeadNormal(aSurfUv, uMorph, uCrownSpikes, uDeflatedSag, uHeadScale, uHeadDrop, uHeadRot, uOrbRot, uBounceY, uTime);

    float theta = (aSurfUv.x - 0.5) * 2.0 * PI;
    float phi = clamp(1.0 - aSurfUv.y, 0.002, 0.998) * PI;
    if (cos(theta) > 0.0) {
      float eyeSep = mix(0.31, 0.35, uMorph);
      float eyePhi = mix(1.48, 1.50, uMorph);
      float aspect = sin(eyePhi);
      float dL = length(vec2((theta - (eyeSep + uEyeLook.x)) * aspect, phi - (eyePhi - uEyeLook.y)));
      float dR = length(vec2((theta - (-eyeSep + uEyeLook.x)) * aspect, phi - (eyePhi - uEyeLook.y)));
      eyeClear = smoothstep(0.18 * uEyeSize, 0.40 * uEyeSize, min(dL, dR));
    }
    partScale = 1.0;
    partRadius = mix(0.0058, 0.0085, uMorph);
  } else {
    basePos = evalTorsoSurface(aSurfUv, uMorph, uShoulderLift, uHeadDrop, uHeadRot, uBounceY);
    N = evalTorsoNormal(aSurfUv, uMorph, uShoulderLift, uHeadDrop, uHeadRot, uBounceY);
    // Keep upper neck tucked behind chin crisp so the chin silhouette stays razor-clean!
    float chinClear = smoothstep(0.20, -0.14, basePos.y);
    partAlpha = (1.0 - smoothstep(0.10, 0.50, uMorph)) * smoothstep(-1.66, -1.24, basePos.y) * chinClear;
    // Neck & shoulder edge spikes are much shorter & more delicate (matching blue reference!)
    partScale = 0.42;
    partRadius = 0.0045;
  }

  // Exact same continuous wave as the surface micro-dot lattice (ZERO flash on emotion switch!)
  float waveFactor = evalSpikeWave(basePos, uWaveTime, uMorph, uSpikeGain);

  // Smoothly emerge toward the curved contour in Bust mode so front stays clean circular dots
  // while edges form the crisp radiating needle halo! (Full 3D fur everywhere in Orb mode)
  vec3 viewN = normalize(normalMatrix * N);
  vec3 viewPos = (modelViewMatrix * vec4(basePos, 1.0)).xyz;
  vec3 viewDir = normalize(-viewPos);
  float grazing = 1.0 - abs(dot(viewN, viewDir));
  float contourMask = mix(smoothstep(0.28, 0.72, grazing), 1.0, max(uMorph, uJawSpikes * 0.35));

  // Subtle fierce flare around jaw & neck only on Angry
  float jawBand = smoothstep(-0.48, -0.05, basePos.y) * smoothstep(0.22, -0.08, basePos.y);
  float jawBoost = 1.0 + uJawSpikes * jawBand * 1.15 * (1.0 - uMorph);

  float spikeHeight = uBodySpikes * 0.108 * partScale * waveFactor * contourMask * jawBoost * eyeClear * partAlpha * (0.88 + 0.24 * aSeed);
  float spikeRadius = partRadius * (0.82 + 0.24 * min(uBodySpikes, 1.3)) * partAlpha;

  vVisible = smoothstep(0.003, 0.012, spikeHeight) * partAlpha;
  vTip = position.y;

  // Deflated gravity droop bends spikes gently downward
  vec3 spikeDir = normalize(N + vec3(0.0, -0.52 * uSpikeDroop * (1.0 - uMorph), 0.0));
  vec3 upRef = abs(spikeDir.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 T = normalize(cross(upRef, spikeDir));
  vec3 B = cross(spikeDir, T);

  vec3 displaced = basePos
    - spikeDir * 0.005
    + T * (position.x * spikeRadius)
    + B * (position.z * spikeRadius)
    + spikeDir * (position.y * spikeHeight);

  vLocalPos = basePos;
  vCrown = crownVal;
  vNormal = viewN;
  vec4 wp = modelMatrix * vec4(displaced, 1.0);
  vWorldPos = wp.xyz;

  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SPIKE_FRAGMENT_SHADER = /* glsl */ `
uniform float uFlowTime;
uniform float uBloom;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec3 uColor4;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying float vCrown;
varying float vVisible;
varying float vTip;

${GLSL_NOISE_AND_COLOR}

void main() {
  if (vVisible < 0.02) discard;

  vec3 N = normalize(vNormal);
  vec3 L = normalize(vec3(0.24, 0.56, 0.86));
  float diff = dot(N, L) * 0.5 + 0.5;

  vec3 baseCol = computeAuraColor(vLocalPos, uFlowTime, uColor1, uColor2, uColor3, uColor4, vCrown);
  vec3 col = baseCol * mix(0.90, 1.06, diff);
  // Airy pastel-white taper toward needle tips (matches blue Curious crown halo!)
  col = mix(col, vec3(1.0), 0.14 + vTip * 0.42 + uBloom * 0.22);

  // Soft translucent tip fade so spikes feel delicate & silk-like
  float tipAlpha = mix(0.96, 0.34, pow(vTip, 1.35)) * vVisible;
  col = mix(vec3(1.0), col, tipAlpha);
  gl_FragColor = vec4(col, tipAlpha);

  #include <colorspace_fragment>
}
`;

/* ============================================================================
 * REUSABLE REACT COMPONENT: ExpressiveAvatar
 * ========================================================================== */
function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}
function smoothstepJS(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function ExpressiveAvatar({ initialEmotion = "calm" }) {
  const initialIdx = Math.max(
    0,
    EMOTIONS.findIndex((e) => e.id === initialEmotion)
  );

  const [emotionIndex, setEmotionIndex] = useState(initialIdx);
  const [thinkItOver, setThinkItOver] = useState(false);
  const [eyeSize, setEyeSize] = useState(1.0);
  const [bodySpikes, setBodySpikes] = useState(0.75);
  const [colourFlow, setColourFlow] = useState(0.2);
  const [followPointer, setFollowPointer] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 768
  );

  const mountRef = useRef(null);
  const stateRef = useRef({
    emotionIndex: initialIdx,
    thinkItOver: false,
    eyeSize: 1.0,
    bodySpikes: 0.75,
    colourFlow: 0.2,
    followPointer: true,
    jolt: 0
  });

  useEffect(() => {
    const prevIdx = stateRef.current.emotionIndex;
    stateRef.current.emotionIndex = emotionIndex;
    if (EMOTIONS[emotionIndex].id === "startled" && prevIdx !== emotionIndex) {
      stateRef.current.jolt = 1.0;
    }
  }, [emotionIndex]);

  useEffect(() => {
    stateRef.current.thinkItOver = thinkItOver;
  }, [thinkItOver]);

  useEffect(() => {
    stateRef.current.eyeSize = eyeSize;
  }, [eyeSize]);

  useEffect(() => {
    stateRef.current.bodySpikes = bodySpikes;
  }, [bodySpikes]);

  useEffect(() => {
    stateRef.current.colourFlow = colourFlow;
  }, [colourFlow]);

  useEffect(() => {
    stateRef.current.followPointer = followPointer;
  }, [followPointer]);

  const cycleEmotion = useCallback((dir) => {
    setEmotionIndex((prev) => (prev + dir + EMOTIONS.length) % EMOTIONS.length);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        cycleEmotion(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        cycleEmotion(-1);
      } else if (e.code === "Space") {
        e.preventDefault();
        if (tag === "SELECT") e.target.blur();
        setThinkItOver((prev) => !prev);
      } else if (e.key >= "1" && e.key <= String(EMOTIONS.length)) {
        setEmotionIndex(Number(e.key) - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cycleEmotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#ffffff");

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
    camera.position.set(0, 0.05, 5.25);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const avatarGroup = new THREE.Group();
    const updateAvatarFraming = (w, h) => {
      const isPortrait = h > w;
      const isMobile = w < 640;
      avatarGroup.position.x = 0;
      avatarGroup.position.y = isPortrait ? 0.02 : -0.02;
      const scale = isMobile ? 0.84 : isPortrait ? 0.92 : 1.02;
      avatarGroup.scale.setScalar(scale);
    };
    updateAvatarFraming(width, height);
    scene.add(avatarGroup);

    const startPreset = EMOTIONS[stateRef.current.emotionIndex];

    const headUniforms = {
      uTime: { value: 0 },
      uWaveTime: { value: 1.2 }, // Integrated smoothly — zero phase jump when changing emotions!
      uFlowTime: { value: 1.4 },
      uMorph: { value: 0 },
      uBodySpikes: { value: stateRef.current.bodySpikes },
      uSpikeGain: { value: startPreset.spikeGain },
      uSpikeDroop: { value: startPreset.spikeDroop },
      uCrownSpikes: { value: startPreset.crownSpikes },
      uJawSpikes: { value: startPreset.jawSpikes },
      uDeflatedSag: { value: startPreset.deflatedSag },
      uHeadScale: {
        value: new THREE.Vector2(startPreset.headScaleX, startPreset.headScaleY)
      },
      uHeadDrop: { value: startPreset.headDrop },
      uShoulderLift: { value: startPreset.shoulderLift },
      uHeadRot: { value: new THREE.Vector3(0.02, 0.24, -0.02) },
      uOrbRot: { value: new THREE.Vector3(0, 0, 0) },
      uBounceY: { value: 0 },
      uBloom: { value: startPreset.bloom },
      uIsTorso: { value: 0.0 },
      uColor1: { value: new THREE.Color(startPreset.colors[0]) },
      uColor2: { value: new THREE.Color(startPreset.colors[1]) },
      uColor3: { value: new THREE.Color(startPreset.colors[2]) },
      uColor4: { value: new THREE.Color(startPreset.colors[3]) },
      uEyeSize: { value: stateRef.current.eyeSize },
      uBlink: { value: 0 },
      uEyeLook: { value: new THREE.Vector2(0.03, 0.01) },
      uLeftEyeA: {
        value: new THREE.Vector4(
          startPreset.leftEye.rx,
          startPreset.leftEye.ry,
          startPreset.leftEye.tilt,
          startPreset.leftEye.browCut
        )
      },
      uLeftEyeB: {
        value: new THREE.Vector2(
          startPreset.leftEye.smileCurve,
          startPreset.leftEye.yOff
        )
      },
      uRightEyeA: {
        value: new THREE.Vector4(
          startPreset.rightEye.rx,
          startPreset.rightEye.ry,
          startPreset.rightEye.tilt,
          startPreset.rightEye.browCut
        )
      },
      uRightEyeB: {
        value: new THREE.Vector2(
          startPreset.rightEye.smileCurve,
          startPreset.rightEye.yOff
        )
      }
    };

    const torsoUniforms = {
      ...headUniforms,
      uIsTorso: { value: 1.0 }
    };

    // 1. Sculpted Head Mesh
    const headGeo = new THREE.PlaneGeometry(1, 1, 80, 80);
    const headMat = new THREE.ShaderMaterial({
      uniforms: headUniforms,
      vertexShader: HEAD_VERTEX_SHADER,
      fragmentShader: SHARED_BODY_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true
    });
    const headMesh = new THREE.Mesh(headGeo, headMat);
    headMesh.frustumCulled = false;
    headMesh.renderOrder = 2;
    avatarGroup.add(headMesh);

    // 2. Sculpted Neck + Shoulders Torso Mesh
    const torsoGeo = new THREE.PlaneGeometry(1, 1, 72, 64);
    const torsoMat = new THREE.ShaderMaterial({
      uniforms: torsoUniforms,
      vertexShader: TORSO_VERTEX_SHADER,
      fragmentShader: SHARED_BODY_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true
    });
    const torsoMesh = new THREE.Mesh(torsoGeo, torsoMat);
    torsoMesh.frustumCulled = false;
    torsoMesh.renderOrder = 1;
    avatarGroup.add(torsoMesh);

    // 3. Dense Ordered Lattice Needles (Matches blue Curious crown & contour halo!)
    const surfUvsArr = [];
    const partsArr = [];
    const seedsArr = [];

    const HEAD_RINGS = 56;
    for (let r = 1; r < HEAD_RINGS; r++) {
      const v = r / HEAD_RINGS;
      const phi = (1 - v) * Math.PI;
      const sinPhi = Math.sin(phi);
      const cols = Math.max(12, Math.round(94 * sinPhi));
      const rowOffset = (r % 2) * 0.5;
      for (let c = 0; c < cols; c++) {
        const u = ((c + rowOffset) / cols) % 1;
        surfUvsArr.push(u, v);
        partsArr.push(0.0);
        seedsArr.push(((((r * 31 + c * 17) * 0.6180339) % 1) + 1) % 1);
      }
    }

    const TORSO_RINGS = 50;
    for (let r = 0; r < TORSO_RINGS; r++) {
      const v = 0.05 + (r / (TORSO_RINGS - 1)) * 0.85;
      const y = -1.72 + (0.28 - -1.72) * v;
      const shW = smoothstepJS(-0.22, -1.16, y);
      const cols = Math.round(52 + shW * 76);
      const rowOffset = (r % 2) * 0.5;
      for (let c = 0; c < cols; c++) {
        const u = ((c + rowOffset) / cols) % 1;
        surfUvsArr.push(u, v);
        partsArr.push(1.0);
        seedsArr.push(((((r * 23 + c * 41) * 0.6180339) % 1) + 1) % 1);
      }
    }

    const TOTAL_SPIKES = partsArr.length;
    const baseCone = new THREE.ConeGeometry(1, 1, 4, 1);
    baseCone.translate(0, 0.5, 0);

    const spikeGeo = new THREE.InstancedBufferGeometry();
    spikeGeo.index = baseCone.index;
    spikeGeo.attributes.position = baseCone.attributes.position;
    spikeGeo.instanceCount = TOTAL_SPIKES;

    spikeGeo.setAttribute(
      "aSurfUv",
      new THREE.InstancedBufferAttribute(new Float32Array(surfUvsArr), 2)
    );
    spikeGeo.setAttribute(
      "aPart",
      new THREE.InstancedBufferAttribute(new Float32Array(partsArr), 1)
    );
    spikeGeo.setAttribute(
      "aSeed",
      new THREE.InstancedBufferAttribute(new Float32Array(seedsArr), 1)
    );

    const spikeMat = new THREE.ShaderMaterial({
      uniforms: headUniforms,
      vertexShader: SPIKE_VERTEX_SHADER,
      fragmentShader: SPIKE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false // Soft airy alpha tips without harsh dark depth-sorting edges
    });
    const spikeMesh = new THREE.Mesh(spikeGeo, spikeMat);
    spikeMesh.frustumCulled = false;
    spikeMesh.renderOrder = 3;
    avatarGroup.add(spikeMesh);

    const pointer = { x: 0.36, y: 0.08 };
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateAvatarFraming(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    const damp = THREE.MathUtils.damp;
    const targetC1 = new THREE.Color();
    const targetC2 = new THREE.Color();
    const targetC3 = new THREE.Color();
    const targetC4 = new THREE.Color();

    let currentWaveSpeed = startPreset.spikeSpeed;
    let nextBlinkTime = 3.0;
    let blinkProgress = -1;
    let orbSpinAngle = 0;

    let rafId = 0;
    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;
      const preset = EMOTIONS[st.emotionIndex];

      headUniforms.uTime.value = elapsed;
      headUniforms.uFlowTime.value += dt * (0.18 + st.colourFlow * 1.4);

      // Smoothly damp wave speed & integrate into uWaveTime — ZERO strobing/flashing!
      currentWaveSpeed = damp(currentWaveSpeed, preset.spikeSpeed, 3.2, dt);
      headUniforms.uWaveTime.value += dt * currentWaveSpeed;

      const morphTarget = st.thinkItOver ? 1.0 : 0.0;
      const morph = damp(headUniforms.uMorph.value, morphTarget, 5.2, dt);
      headUniforms.uMorph.value = morph;

      headUniforms.uBodySpikes.value = damp(
        headUniforms.uBodySpikes.value,
        st.bodySpikes,
        7.5,
        dt
      );
      headUniforms.uEyeSize.value = damp(
        headUniforms.uEyeSize.value,
        st.eyeSize,
        8.5,
        dt
      );

      headUniforms.uSpikeGain.value = damp(
        headUniforms.uSpikeGain.value,
        preset.spikeGain,
        3.8,
        dt
      );
      headUniforms.uSpikeDroop.value = damp(
        headUniforms.uSpikeDroop.value,
        preset.spikeDroop,
        4.5,
        dt
      );
      headUniforms.uCrownSpikes.value = damp(
        headUniforms.uCrownSpikes.value,
        preset.crownSpikes,
        6.5,
        dt
      );
      headUniforms.uJawSpikes.value = damp(
        headUniforms.uJawSpikes.value,
        preset.jawSpikes,
        5.5,
        dt
      );
      headUniforms.uDeflatedSag.value = damp(
        headUniforms.uDeflatedSag.value,
        preset.deflatedSag,
        4.5,
        dt
      );
      headUniforms.uBloom.value = damp(
        headUniforms.uBloom.value,
        preset.bloom,
        4.5,
        dt
      );

      const bounceWave = Math.sin(elapsed * preset.bounceFreq);
      const delightSquash = preset.id === "delighted" ? bounceWave * 0.03 : 0;
      const targetScaleX = preset.headScaleX - delightSquash;
      const targetScaleY = preset.headScaleY + delightSquash + st.jolt * 0.06;

      headUniforms.uHeadScale.value.x = damp(
        headUniforms.uHeadScale.value.x,
        targetScaleX,
        6.0,
        dt
      );
      headUniforms.uHeadScale.value.y = damp(
        headUniforms.uHeadScale.value.y,
        targetScaleY,
        6.0,
        dt
      );
      headUniforms.uHeadDrop.value = damp(
        headUniforms.uHeadDrop.value,
        preset.headDrop,
        5.0,
        dt
      );
      headUniforms.uShoulderLift.value = damp(
        headUniforms.uShoulderLift.value,
        preset.shoulderLift,
        5.0,
        dt
      );

      targetC1.set(preset.colors[0]);
      targetC2.set(preset.colors[1]);
      targetC3.set(preset.colors[2]);
      targetC4.set(preset.colors[3]);
      const cRate = 1 - Math.exp(-4.5 * dt);
      headUniforms.uColor1.value.lerp(targetC1, cRate);
      headUniforms.uColor2.value.lerp(targetC2, cRate);
      headUniforms.uColor3.value.lerp(targetC3, cRate);
      headUniforms.uColor4.value.lerp(targetC4, cRate);

      st.jolt = damp(st.jolt, 0, 7.0, dt);

      const px = st.followPointer ? clamp(pointer.x, -1, 1) : 0;
      const py = st.followPointer ? clamp(pointer.y, -1, 1) : 0;

      const angryShake =
        preset.id === "angry" ? Math.sin(elapsed * 24.0) * 0.006 : 0;
      const targetHeadX = -py * 0.25 + preset.headPitch - st.jolt * 0.14;
      const targetHeadY =
        px * 0.44 + Math.sin(elapsed * 0.65) * 0.025 + angryShake;
      const targetHeadZ = preset.headTilt - px * 0.05;

      const hRot = headUniforms.uHeadRot.value;
      hRot.x = damp(hRot.x, targetHeadX, 6.0, dt);
      hRot.y = damp(hRot.y, targetHeadY, 6.0, dt);
      hRot.z = damp(hRot.z, targetHeadZ, 5.5, dt);

      orbSpinAngle += dt * (st.thinkItOver ? 1.35 : 0.2);
      const oRot = headUniforms.uOrbRot.value;
      oRot.x = damp(
        oRot.x,
        -py * 0.3 + Math.sin(orbSpinAngle * 1.1) * 0.12,
        5.0,
        dt
      );
      oRot.y = damp(
        oRot.y,
        px * 0.46 + Math.sin(orbSpinAngle * 0.85) * 0.22,
        5.0,
        dt
      );
      oRot.z = damp(
        oRot.z,
        Math.cos(orbSpinAngle * 0.9) * 0.14 - px * 0.08,
        5.0,
        dt
      );

      const targetBounce = bounceWave * preset.bounceAmp + st.jolt * 0.12;
      headUniforms.uBounceY.value = damp(
        headUniforms.uBounceY.value,
        targetBounce,
        8.5,
        dt
      );

      if (elapsed >= nextBlinkTime && blinkProgress < 0) {
        blinkProgress = 0;
        nextBlinkTime =
          elapsed + preset.blinkInterval * (0.72 + Math.random() * 0.56);
      }
      let blinkVal = 0;
      if (blinkProgress >= 0) {
        blinkProgress += dt / preset.blinkDuration;
        if (blinkProgress >= 1) {
          blinkProgress = -1;
          blinkVal = 0;
        } else {
          blinkVal = Math.sin(blinkProgress * Math.PI);
        }
      }
      headUniforms.uBlink.value = blinkVal;

      let lRx = preset.leftEye.rx;
      let lRy = preset.leftEye.ry;
      let lTilt = preset.leftEye.tilt;
      let lBrow = preset.leftEye.browCut;
      let lSmile = preset.leftEye.smileCurve;
      let lYOff = preset.leftEye.yOff;

      let rRx = preset.rightEye.rx;
      let rRy = preset.rightEye.ry;
      let rTilt = preset.rightEye.tilt;
      let rBrow = preset.rightEye.browCut;
      let rSmile = preset.rightEye.smileCurve;
      let rYOff = preset.rightEye.yOff;

      let lookX = px * 0.085;
      let lookY = py * 0.065;

      switch (preset.eyeAnim) {
        case "calm": {
          const breath = Math.sin(elapsed * 1.4) * 0.004;
          lRy += breath;
          rRy += breath;
          break;
        }
        case "warm": {
          const cozy = 0.5 + 0.5 * Math.sin(elapsed * 1.8);
          lSmile += cozy * 0.1;
          rSmile += cozy * 0.1;
          lRy -= cozy * 0.006;
          rRy -= cozy * 0.006;
          break;
        }
        case "listening": {
          const attentive = Math.sin(elapsed * 2.2) * 0.008;
          lRy += attentive;
          rRy += attentive;
          lookX += Math.sin(elapsed * 0.9) * 0.025;
          break;
        }
        case "curious": {
          const quiz = Math.sin(elapsed * 2.0);
          lRy += quiz * 0.012;
          rRy -= quiz * 0.008;
          rYOff += Math.sin(elapsed * 1.6) * 0.01;
          lookX += Math.sin(elapsed * 1.3) * 0.04;
          break;
        }
        case "startled": {
          const tremor = Math.sin(elapsed * 24.0) * 0.006;
          lRx += tremor + st.jolt * 0.02;
          rRx += tremor + st.jolt * 0.02;
          lRy += -tremor + st.jolt * 0.026;
          rRy += -tremor + st.jolt * 0.026;
          break;
        }
        case "angry": {
          const glare = 0.5 + 0.5 * Math.sin(elapsed * 4.5);
          lBrow += glare * 0.12;
          rBrow += glare * 0.12;
          lTilt += glare * 0.06;
          rTilt -= glare * 0.06;
          lookY += Math.sin(elapsed * 20.0) * 0.004;
          break;
        }
        case "deflated": {
          const heavy = 0.5 + 0.5 * Math.sin(elapsed * 0.9);
          lBrow += heavy * 0.12;
          rBrow += heavy * 0.12;
          lYOff -= heavy * 0.012;
          rYOff -= heavy * 0.012;
          lookY -= 0.035;
          break;
        }
        case "delighted": {
          const joy = 0.5 + 0.5 * Math.sin(elapsed * 3.4);
          lSmile += joy * 0.12;
          rSmile += joy * 0.12;
          lYOff += joy * 0.014;
          rYOff += joy * 0.014;
          break;
        }
      }

      headUniforms.uEyeLook.value.x = damp(
        headUniforms.uEyeLook.value.x,
        lookX,
        8.0,
        dt
      );
      headUniforms.uEyeLook.value.y = damp(
        headUniforms.uEyeLook.value.y,
        lookY,
        8.0,
        dt
      );

      const dampEye = (vecA, vecB, rx, ry, tilt, brow, smile, yOff) => {
        vecA.x = damp(vecA.x, rx, 9.0, dt);
        vecA.y = damp(vecA.y, ry, 9.0, dt);
        vecA.z = damp(vecA.z, tilt, 9.0, dt);
        vecA.w = damp(vecA.w, brow, 9.0, dt);
        vecB.x = damp(vecB.x, smile, 9.0, dt);
        vecB.y = damp(vecB.y, yOff, 9.0, dt);
      };
      dampEye(
        headUniforms.uLeftEyeA.value,
        headUniforms.uLeftEyeB.value,
        lRx,
        lRy,
        lTilt,
        lBrow,
        lSmile,
        lYOff
      );
      dampEye(
        headUniforms.uRightEyeA.value,
        headUniforms.uRightEyeB.value,
        rRx,
        rRy,
        rTilt,
        rBrow,
        rSmile,
        rYOff
      );

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      headGeo.dispose();
      headMat.dispose();
      torsoGeo.dispose();
      torsoMat.dispose();
      baseCone.dispose();
      spikeGeo.dispose();
      spikeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentEmotion = EMOTIONS[emotionIndex];
  const eyePct = ((eyeSize - 0.6) / 1.0) * 100;
  const spikesPct = (bodySpikes / 1.5) * 100;
  const flowPct = (colourFlow / 3.0) * 100;

  return (
    <div className="relative w-full h-screen bg-white overflow-hidden select-none">
      {/* Fullscreen 3D Canvas */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Subtle Bottom White Vignette for Crisp Typography Contrast */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white via-white/85 to-transparent z-10" />

      {/* Bottom-Centered Emotion HUD — Fixed Geometry, Zero Layout Shift */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 sm:bottom-8 z-20 flex justify-center px-4">
        <div className="pointer-events-auto w-72 flex flex-col items-center">
          <div className="h-12 sm:h-14 w-full flex items-center justify-center">
            <h1 className="font-display text-4xl sm:text-5xl leading-none font-bold tracking-tight text-neutral-950 text-center">
              {currentEmotion.label}
            </h1>
          </div>

          <div className="mt-3 w-full flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => cycleEmotion(-1)}
              aria-label="Previous feeling"
              className="w-9 h-9 shrink-0 rounded-full bg-neutral-100/90 hover:bg-neutral-200/80 border border-neutral-200/70 flex items-center justify-center text-neutral-700 hover:text-neutral-950 active:scale-95 transition"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </button>

            <div className="flex items-center justify-center gap-1.5 w-32">
              {EMOTIONS.map((em, idx) => (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => setEmotionIndex(idx)}
                  aria-label={em.label}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    idx === emotionIndex
                      ? "w-4 bg-neutral-900"
                      : "w-1.5 bg-neutral-300 hover:bg-neutral-400"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => cycleEmotion(1)}
              aria-label="Next feeling"
              className="w-9 h-9 shrink-0 rounded-full bg-neutral-100/90 hover:bg-neutral-200/80 border border-neutral-200/70 flex items-center justify-center text-neutral-700 hover:text-neutral-950 active:scale-95 transition"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Minimal Floating Collapsible Controls Sidebar (Top-Right) */}
      <aside className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30 w-60 sm:w-64 bg-white/95 backdrop-blur-md border border-neutral-200/85 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.07)] text-neutral-800">
        <button
          type="button"
          onClick={() => setSidebarOpen((o) => !o)}
          className="w-full px-4 py-2.5 sm:py-3 flex items-center justify-between text-xs font-semibold text-neutral-900"
        >
          <span>Controls</span>
          <span
            className={`w-6 h-6 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-500 transition-transform duration-200 ${
              sidebarOpen ? "rotate-0" : "-rotate-90"
            }`}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>

        {sidebarOpen && (
          <div className="px-4 pb-4 pt-1 border-t border-neutral-100 space-y-3.5 text-xs">
            {/* 1. Feeling */}
            <div className="flex items-center justify-between gap-2 pt-2">
              <label
                htmlFor="feeling-select"
                className="text-neutral-700 font-medium"
              >
                Feeling
              </label>
              <select
                id="feeling-select"
                value={emotionIndex}
                onChange={(e) => {
                  setEmotionIndex(Number(e.target.value));
                  e.target.blur();
                }}
                className="bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 cursor-pointer"
              >
                {EMOTIONS.map((em, idx) => (
                  <option key={em.id} value={idx}>
                    {em.label}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Think it over (space) */}
            <div className="flex items-center justify-between">
              <span className="text-neutral-700 font-medium">
                Think it over (space)
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={thinkItOver}
                onClick={() => setThinkItOver((v) => !v)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  thinkItOver ? "bg-neutral-900" : "bg-neutral-200"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                    thinkItOver ? "translate-x-[18px]" : "translate-x-[3px]"
                  }`}
                />
              </button>
            </div>

            {/* 3. Eye size */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="eye-size-slider"
                  className="text-neutral-700 font-medium"
                >
                  Eye size
                </label>
                <span className="tabular-nums text-[11px] text-neutral-400">
                  {eyeSize.toFixed(2)}×
                </span>
              </div>
              <input
                id="eye-size-slider"
                type="range"
                min="0.6"
                max="1.6"
                step="0.05"
                value={eyeSize}
                onChange={(e) => setEyeSize(parseFloat(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #171717 ${eyePct}%, #e5e7eb ${eyePct}%)`
                }}
                className="ref-slider w-full"
              />
            </div>

            {/* 4. Body spikes */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="spikes-slider"
                  className="text-neutral-700 font-medium"
                >
                  Body spikes
                </label>
                <span className="tabular-nums text-[11px] text-neutral-400">
                  {bodySpikes.toFixed(2)}×
                </span>
              </div>
              <input
                id="spikes-slider"
                type="range"
                min="0"
                max="1.5"
                step="0.05"
                value={bodySpikes}
                onChange={(e) => setBodySpikes(parseFloat(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #171717 ${spikesPct}%, #e5e7eb ${spikesPct}%)`
                }}
                className="ref-slider w-full"
              />
            </div>

            {/* 5. Colour flow */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="flow-slider"
                  className="text-neutral-700 font-medium"
                >
                  Colour flow
                </label>
                <span className="tabular-nums text-[11px] text-neutral-400">
                  {colourFlow.toFixed(1)}×
                </span>
              </div>
              <input
                id="flow-slider"
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={colourFlow}
                onChange={(e) => setColourFlow(parseFloat(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #171717 ${flowPct}%, #e5e7eb ${flowPct}%)`
                }}
                className="ref-slider w-full"
              />
            </div>

            {/* 6. Follow pointer */}
            <div className="flex items-center justify-between pt-0.5">
              <span className="text-neutral-700 font-medium">
                Follow pointer
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={followPointer}
                onClick={() => setFollowPointer((v) => !v)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  followPointer ? "bg-neutral-900" : "bg-neutral-200"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                    followPointer ? "translate-x-[18px]" : "translate-x-[3px]"
                  }`}
                />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

/* Mount in CodePen */
const root = createRoot(document.getElementById("root"));
root.render(<ExpressiveAvatar initialEmotion="calm" />);
