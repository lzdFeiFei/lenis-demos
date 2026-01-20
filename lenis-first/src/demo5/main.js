import "../style.css";
import { attachScrollTo, createModeController } from "../shared/page.js";

const sections = Array.from(document.querySelectorAll(".snap"));

function nearestSection(scrollY) {
  let best = null;
  let bestDist = Infinity;
  for (const el of sections) {
    const top = el.offsetTop;
    const dist = Math.abs(top - scrollY);
    if (dist < bestDist) {
      best = el;
      bestDist = dist;
    }
  }
  return best;
}

let snapTimer = null;
let snapping = false;

function requestSnap() {
  if (snapping) return;
  if (snapTimer) window.clearTimeout(snapTimer);
  snapTimer = window.setTimeout(() => {
    const lenis = controller.getLenis();
    const scrollY = lenis ? lenis.scroll : window.scrollY || 0;
    const target = nearestSection(scrollY);
    if (!target) return;

    snapping = true;
    if (lenis) {
      lenis.scrollTo(target, { offset: -16, duration: 0.9 });
    } else {
      const header = document.querySelector(".topbar");
      const offset = (header?.offsetHeight ?? 0) + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
    window.setTimeout(() => {
      snapping = false;
    }, 420);
  }, 140);
}

window.addEventListener("scroll", requestSnap, { passive: true });
let cleanupLenisSnap = null;

const controller = createModeController({
  onLenis: (lenis) => {
    if (!cleanupLenisSnap) {
      lenis.on("scroll", requestSnap);
      cleanupLenisSnap = () => {
        try {
          lenis.off("scroll", requestSnap);
        } finally {
          cleanupLenisSnap = null;
        }
      };
    }
  },
  onNative: () => {
    cleanupLenisSnap?.();
  }
});

attachScrollTo(controller);
