// Inspiration https://de.pinterest.com/pin/1070590142670726790/

const stage = document.querySelector(".stage");
const lens = document.querySelector("[data-lens]");
const numerals = document.querySelector("[data-numerals]");
const types = [...document.querySelectorAll("[data-type]")];
const template = document.getElementById("block");

const LOOP = 11; // one full cycle: type moves one block, lens turns 180°, numerals flip twice
const BLOCKS = 4;
const ROWS = [-2, -1, 0, 1, 2]; // numeral rows, stacked one block apart

/* ---------- build ---------- */
types.forEach((el) => {
  for (let i = 0; i < BLOCKS; i++) el.append(template.content.cloneNode(true));
});

const rows = ROWS.map((i) => {
  const row = document.createElement("div");
  row.className = "numerals__row";
  row.textContent = "115";
  numerals.append(row);
  return row;
});

/* ---------- type: endless drift, original and blurred copy in lockstep ---------- */
gsap.to(types, {
  yPercent: -100 / BLOCKS,
  duration: LOOP,
  ease: "none",
  repeat: -1,
});

/* ---------- lens: two opposite 90° wedges from the centre ---------- */
const lensState = { angle: 225 };
let size = { w: 0, h: 0 };

function drawLens() {
  const { w, h } = size;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.hypot(w, h);
  const at = (deg) => {
    const rad = (deg * Math.PI) / 180;
    return `${cx + Math.cos(rad) * r}px ${cy + Math.sin(rad) * r}px`;
  };
  const a = lensState.angle;

  lens.style.clipPath = `polygon(${cx}px ${cy}px, ${at(a - 45)}, ${at(a + 45)}, ${cx}px ${cy}px, ${at(a + 135)}, ${at(a + 225)})`;
}

new ResizeObserver(([entry]) => {
  size = { w: entry.contentRect.width, h: entry.contentRect.height };
  drawLens();
}).observe(lens);

// 45° steps with a soft settle between each; 225 → 45 looks identical, so it loops cleanly
gsap.to(lensState, {
  keyframes: { angle: [225, 180, 135, 90, 45], easeEach: "sine.inOut" },
  duration: LOOP,
  ease: "none",
  repeat: -1,
  onUpdate: drawLens,
});

/* ---------- numerals: own sequence, each row flips on its own clock ---------- */
function placeRows() {
  const pitch = types[0].firstElementChild.offsetHeight;
  rows.forEach((row, n) => {
    gsap.set(row, {
      xPercent: -50,
      yPercent: -50,
      y: ROWS[n] * pitch,
      rotation: ROWS[n] % 2 ? 180 : 0, // card-like: neighbours sit upside down
    });
  });
}
placeRows();
window.addEventListener("resize", () => {
  const pitch = types[0].firstElementChild.offsetHeight;
  rows.forEach((row, n) => gsap.set(row, { y: ROWS[n] * pitch }));
});

const numeralsTl = gsap.timeline({ repeat: -1 });

rows.forEach((row, n) => {
  const start = 3.8 + ROWS[n] * 0.45; // top rows lead, bottom rows follow
  numeralsTl
    .to(row, { rotation: "+=180", duration: 2, ease: "power3.inOut" }, start)
    .to(row, { rotation: "+=180", duration: 2, ease: "power3.inOut" }, start + 4);
});

numeralsTl.set({}, {}, LOOP); // pad timeline to exactly one loop

/* ---------- motion preference ---------- */
gsap.matchMedia().add("(prefers-reduced-motion: reduce)", () => {
  gsap.globalTimeline.timeScale(0.3);
  return () => gsap.globalTimeline.timeScale(1);
});
