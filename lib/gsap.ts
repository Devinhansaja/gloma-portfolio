"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

let registered = false;
if (typeof window !== "undefined" && !registered) {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  // House easings (tuned to the observed reference feel: fast out, long settle)
  CustomEase.create("gloma.out", "0.16, 1, 0.3, 1");
  CustomEase.create("gloma.inOut", "0.76, 0, 0.24, 1");
  gsap.defaults({ ease: "gloma.out", duration: 1 });
  registered = true;
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isTouch = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

export { gsap, ScrollTrigger, SplitText };
