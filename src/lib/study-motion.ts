import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pressingPose } from "./pressing-pose.mjs";

gsap.registerPlugin(ScrollTrigger);

export function bindStudyMotion(figure: Element) {
  const finished = new Set<Element>();
  let sync = () => {};
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const sequences = new Map<HTMLElement, gsap.core.Timeline>();
    const pressing = figure.querySelector<HTMLElement>('[data-plate="hand"]')!;

    if (!finished.has(pressing)) {
      const upper = pressing.querySelector("[data-upper]")!;
      const lower = pressing.querySelector("[data-lower]")!;
      const grip = pressing.querySelector("[data-grip]")!;
      const stroke = {progress: 0};
      function renderArm() {
        const pose = pressingPose(stroke.progress);
        upper.setAttribute("transform", pose.upper);
        lower.setAttribute("transform", pose.lower);
        grip.setAttribute("transform", pose.grip);
      }
      renderArm();
      const timeline = gsap.timeline({paused: true, onComplete: () => { finished.add(pressing); }});
      timeline.to(stroke, {progress: 1, duration: 2.7, ease: "power1.inOut", onUpdate: renderArm}, .2);
      sequences.set(pressing, timeline);
    }
    const trigger = ScrollTrigger.create({
      trigger: figure.querySelector(".drawing"),
      start: "top 85%", end: "bottom 15%", onToggle: () => sync(),
    });
    sync = () => {
      for (const [plate, sequence] of sequences) {
        if (trigger.isActive && !plate.hidden && !finished.has(plate)) sequence.play();
        else sequence.pause();
      }
    };
    sync();
    return () => {
      const pose = pressingPose(1);
      for (const part of ["upper", "lower", "grip"] as const) {
        pressing.querySelector("[data-" + part + "]")!.setAttribute("transform", pose[part]);
      }
      sync = () => {};
    };
  });
  return () => sync();
}