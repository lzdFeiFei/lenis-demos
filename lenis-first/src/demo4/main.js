import "../style.css";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { attachScrollTo, createModeController } from "../shared/page.js";

gsap.registerPlugin(ScrollTrigger);

const scrollYEl = document.querySelector("#scrollY");
const velocityEl = document.querySelector("#velocity");
const activeStepEl = document.querySelector("#activeStep");
const steps = Array.from(document.querySelectorAll(".step"));
const panel = document.querySelector(".visual-panel");
let cleanupLenisSync = null;

function setActiveStep(index) {
  steps.forEach((el, i) => el.classList.toggle("is-active", i === index));
  if (panel) panel.dataset.state = String(index);
  if (activeStepEl) activeStepEl.textContent = String(index);
}

setActiveStep(0);

function updateHud(scroll, velocity) {
  if (scrollYEl) scrollYEl.textContent = Math.round(scroll).toString();
  if (velocityEl) velocityEl.textContent = velocity.toFixed(3);
}

const controller = createModeController({
  onLenis: (lenis) => {
    if (!cleanupLenisSync) {
      const onScroll = (e) => {
        updateHud(e.scroll, e.velocity);
        ScrollTrigger.update();
      };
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
    updateHud(window.scrollY || 0, 0);
    ScrollTrigger.refresh();
  }
});

attachScrollTo(controller);

window.addEventListener(
  "scroll",
  () => {
    if (controller.getMode() === "native") updateHud(window.scrollY || 0, 0);
  },
  { passive: true }
);

steps.forEach((stepEl, index) => {
  ScrollTrigger.create({
    trigger: stepEl,
    start: "top center",
    end: "bottom center",
    onEnter: () => setActiveStep(index),
    onEnterBack: () => setActiveStep(index)
  });
});
