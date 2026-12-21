import React, { useEffect, useRef } from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import gsap from "https://esm.sh/gsap@3.12.5";
import { ScrollTrigger } from "https://esm.sh/gsap@3.12.5/ScrollTrigger";
import Lenis from "https://esm.sh/lenis@1.1.18";

gsap.registerPlugin(ScrollTrigger);

const MASK_CORNERS = [
[-1, -1],
[1, -1],
[1, 1],
[-1, 1]];


function PerspectiveFlipReveal({
  eyebrow = "STUDY 01 — PORTAL SEQUENCE",
  heading = "Shapes That Hold The Light Differently",
  frontImage = "https://images.unsplash.com/photo-1794382768144-2b9a559956ce?q=80&w=1290&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
  frontAlt = "Minimalist concrete architectural interior",
  backImage = "https://images.pexels.com/photos/4547636/pexels-photo-4547636.jpeg?auto=compress&cs=tinysrgb&w=1800",
  backAlt = "Architectural shadow patterns cast across raw concrete",
  pinLength = 5,
  riseEnd = 0.35,
  maskStartScale = 0.45,
  maskFlipGrowth = 1.08,
  perspectiveRatio = 1.5,
  frontImageStartScale = 1.25,
  backImageStartScale = 1.25
}) {
  const sectionRef = useRef(null);
  const frontLayerRef = useRef(null);
  const backLayerRef = useRef(null);
  const frontImageRef = useRef(null);
  const backImageRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const frontLayer = frontLayerRef.current;
    const backLayer = backLayerRef.current;
    const frontImg = frontImageRef.current;
    const backImg = backImageRef.current;

    if (!section || !frontLayer || !backLayer || !frontImg || !backImg) return;

    const riseEase = gsap.parseEase("power2.out");
    const flipEase = gsap.parseEase("power1.inOut");
    const clamp = gsap.utils.clamp(0, 1);
    const interpolate = gsap.utils.interpolate;

    const metrics = {
      vw: window.innerWidth,
      vh: window.innerHeight,
      cardW: 0,
      cardH: 0,
      frontLayerW: 0,
      frontLayerH: 0
    };

    const measure = () => {
      metrics.vw = window.innerWidth;
      metrics.vh = window.innerHeight;
      metrics.cardW = Math.max(metrics.vw * 0.195, 180);
      metrics.cardH = metrics.cardW * 1.5;
      metrics.frontLayerW = metrics.cardW * maskFlipGrowth;
      metrics.frontLayerH = metrics.cardH * maskFlipGrowth;

      gsap.set(frontLayer, {
        width: metrics.frontLayerW,
        height: metrics.frontLayerH,
        xPercent: -50,
        yPercent: -50
      });
    };

    const applyProgress = (progress) => {
      const { vw, vh, cardW, cardH, frontLayerW, frontLayerH } = metrics;

      const riseProgress = riseEase(clamp(progress / riseEnd));
      const flipProgress = flipEase(
        clamp((progress - riseEnd) / (1 - riseEnd))
      );
      const flipFirstHalfProgress = clamp(flipProgress * 2);
      const flipSecondHalfProgress = clamp(flipProgress * 2 - 1);

      const maskScale =
      interpolate(maskStartScale, 1, riseProgress) *
      interpolate(1, maskFlipGrowth, flipFirstHalfProgress);

      const halfMaskWidth =
      interpolate(cardW * maskScale, vw, flipSecondHalfProgress) / 2;
      const halfMaskHeight =
      interpolate(cardH * maskScale, vh, flipSecondHalfProgress) / 2;

      const rotation = flipProgress * Math.PI;
      const cosine = Math.cos(rotation);
      const sine = Math.sin(rotation);
      const perspective = halfMaskWidth * 2 * perspectiveRatio;

      const projectedCorners = MASK_CORNERS.map(([dirX, dirY]) => {
        const cornerX = dirX * halfMaskWidth;
        const depthScale = perspective / (perspective + cornerX * sine);
        return [
        cornerX * cosine * depthScale,
        dirY * halfMaskHeight * depthScale];

      });

      const nearEdgeScale = perspective / (perspective - halfMaskWidth * sine);
      const showFront = flipProgress < 0.5;

      // Front layer
      gsap.set(frontLayer, {
        visibility: showFront ? "visible" : "hidden",
        y: (1 - riseProgress) * (vh / 2 + frontLayerH / 2),
        clipPath: `polygon(${projectedCorners.
        map(([x, y]) => `${x + frontLayerW / 2}px ${y + frontLayerH / 2}px`).
        join(", ")})`
      });

      // Back layer
      gsap.set(backLayer, {
        visibility: showFront ? "hidden" : "visible",
        clipPath: `polygon(${projectedCorners.
        map(([x, y]) => `${x + vw / 2}px ${y + vh / 2}px`).
        join(", ")})`
      });

      // Interior flat images (scales both X and Y cleanly to cover near edge)
      gsap.set(frontImg, {
        scale:
        interpolate(frontImageStartScale, 1, riseProgress) *
        nearEdgeScale *
        1.005
      });

      gsap.set(backImg, {
        scale: interpolate(backImageStartScale, 1, flipSecondHalfProgress)
      });
    };

    const ctx = gsap.context(() => {
      measure();
      applyProgress(0);

      ScrollTrigger.addEventListener("refreshInit", measure);

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * pinLength}`,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: ({ progress }) => applyProgress(progress)
      });
    }, sectionRef);

    return () => {
      ScrollTrigger.removeEventListener("refreshInit", measure);
      ctx.revert();
    };
  }, [
  pinLength,
  riseEnd,
  maskStartScale,
  maskFlipGrowth,
  perspectiveRatio,
  frontImageStartScale,
  backImageStartScale]
  );

  return (/*#__PURE__*/
    React.createElement("section", {
      ref: sectionRef,
      className: "relative flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#0b0b0b] p-8" }, /*#__PURE__*/

    React.createElement("div", { className: "flex max-w-full flex-col items-center gap-5 px-4 text-center" },
    eyebrow && /*#__PURE__*/
    React.createElement("span", { className: "text-[11px] font-medium uppercase tracking-[0.26em] text-neutral-500" },
    eyebrow
    ), /*#__PURE__*/

    React.createElement("h2", { className: "max-w-[min(75vw,900px)] text-center text-[clamp(2rem,5vw,4.5rem)] font-semibold uppercase leading-[1.02] tracking-[-0.04em] text-[#f3f1ec]" },
    heading
    )
    ), /*#__PURE__*/


    React.createElement("div", {
      ref: frontLayerRef,
      className: "flip-layer invisible absolute left-1/2 top-1/2 z-[2] overflow-visible" }, /*#__PURE__*/

    React.createElement("img", {
      ref: frontImageRef,
      src: frontImage,
      alt: frontAlt,
      decoding: "async",
      className: "h-full w-full object-cover" }
    )
    ), /*#__PURE__*/


    React.createElement("div", {
      ref: backLayerRef,
      className: "flip-layer invisible absolute inset-0 z-[2] overflow-visible" }, /*#__PURE__*/

    React.createElement("img", {
      ref: backImageRef,
      src: backImage,
      alt: backAlt,
      decoding: "async",
      className: "h-full w-full object-cover" }
    )
    )
    ));

}

function App() {
  useEffect(() => {
    const lenis = new Lenis({
      smoothWheel: true
    });

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);

  return (/*#__PURE__*/
    React.createElement("main", { className: "w-full bg-[#0b0b0b] text-[#f3f1ec]" }, /*#__PURE__*/



    React.createElement(PerspectiveFlipReveal, {
      eyebrow: "SEQUENCE 01 \u2014 PORTAL GEOMETRY",
      heading: "Shapes That Hold The Light Differently",
      frontImage: "https://images.unsplash.com/photo-1790238483287-40da3c3706c6?q=80&w=1332&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
      frontAlt: "Sculptural minimalist concrete interior",
      backImage: "https://images.unsplash.com/photo-1793008103822-6f627604a653?q=80&w=1429&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
      backAlt: "Geometric daylight shadows across textured concrete wall" }
    ), /*#__PURE__*/


    React.createElement("section", { className: "relative flex h-[100svh] w-full flex-col items-center justify-center overflow-hidden border-t border-white/10 bg-[#0b0b0b] p-8 text-center" }, /*#__PURE__*/
    React.createElement("span", { className: "mb-4 text-[11px] uppercase tracking-[0.26em] text-neutral-500" }, "K\u014CH\u014C / MONOGRAPH 04"

    ), /*#__PURE__*/
    React.createElement("h2", { className: "max-w-[min(75vw,900px)] text-[clamp(2.2rem,5vw,4.5rem)] font-semibold uppercase leading-[1.02] tracking-[-0.04em] text-[#f3f1ec]" }, "End of Series"

    ), /*#__PURE__*/
    React.createElement("p", { className: "mt-6 text-xs uppercase tracking-[0.22em] text-neutral-500" }, "Scroll back up to reverse the sequence"

    )
    )
    ));

}

createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(App, null));