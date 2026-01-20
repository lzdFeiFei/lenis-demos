import "../style.css";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { attachScrollTo, createModeController } from "../shared/page.js";

gsap.registerPlugin(ScrollTrigger);

let cleanupLenisSync = null;
const controller = createModeController({
  onLenis: (lenis) => {
    if (!cleanupLenisSync) {
      const onScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onScroll);
      cleanupLenisSync = () => {
        try {
          lenis.off("scroll", onScroll);
        } finally {
          cleanupLenisSync = null;
        }
      };
    }
    ScrollTrigger.refresh();
  },
  onNative: () => {
    cleanupLenisSync?.();
    ScrollTrigger.refresh();
  }
});

attachScrollTo(controller);

gsap.set(".reveal", { opacity: 0, y: 16, filter: "blur(8px)" });
document.querySelectorAll(".reveal").forEach((el) => {
  gsap.to(el, {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    duration: 0.7,
    ease: "power2.out",
    scrollTrigger: {
      trigger: el,
      start: "top 82%",
      toggleActions: "play none none reverse"
    }
  });
});
