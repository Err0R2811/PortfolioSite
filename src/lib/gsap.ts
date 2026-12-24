import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const EASE_OUT_EXPO = "power4.out";
export const EASE_OUT_QUART = "power3.out";

export { gsap, ScrollTrigger, useGSAP };
