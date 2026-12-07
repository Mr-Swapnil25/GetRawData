import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  const targets = document.querySelectorAll(
    "main h1, main h2, main .index i, .register .intro img, .model-viewport, .industry-study svg",
  );
  for (const target of targets) {
    const bounds = target.getBoundingClientRect();
    if (!bounds.height || bounds.top < window.innerHeight) continue;

    const isRule = target.matches(".index i");
    gsap.from(target, {
      ...(isRule
        ? { scaleX: 0, transformOrigin: "left center" }
        : { opacity: 0.3, y: 7 }),
      duration: isRule ? 0.55 : 0.42,
      ease: "power2.out",
      clearProps: isRule ? "transform,transformOrigin" : "opacity,transform",
      scrollTrigger: { trigger: target, start: "top 96%", once: true },
    });
  }
});
