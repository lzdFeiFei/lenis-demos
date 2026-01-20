import Lenis from "lenis";
import "../style.css";

const scrollYEl = document.querySelector("#scrollY");
const velocityEl = document.querySelector("#velocity");
const modeEl = document.querySelector("#mode");
const fpsEl = document.querySelector("#fps");
const modeLenisEl = document.querySelector("#modeLenis");
const modeNativeEl = document.querySelector("#modeNative");

const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

let lenis = null;
let mode = "lenis"; // "lenis" | "native"

const parallaxItems = Array.from(document.querySelectorAll("[data-parallax]")).map((el) => ({
  el,
  speed: Number(el.getAttribute("data-parallax")) || 0
}));

function getNativeSnapshot() {
  const scroll = window.scrollY || 0;
  const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return { scroll, limit, velocity: 0 };
}

function updateHud(scroll, velocity) {
  if (scrollYEl) scrollYEl.textContent = Math.round(scroll).toString();
  if (velocityEl) velocityEl.textContent = velocity.toFixed(3);
  if (modeEl) modeEl.textContent = mode === "lenis" ? "Lenis" : "Native";
}

function setMode(nextMode) {
  mode = nextMode;
  const isLenis = mode === "lenis";

  modeLenisEl?.classList.toggle("btn-active", isLenis);
  modeLenisEl?.classList.toggle("btn-ghost", !isLenis);
  modeNativeEl?.classList.toggle("btn-active", !isLenis);
  modeNativeEl?.classList.toggle("btn-ghost", isLenis);

  if (isLenis) {
    if (!lenis) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
        smoothTouch: false
      });
      lenis.on("scroll", (e) => updateHud(e.scroll, e.velocity));
    }
  } else {
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
    const snap = getNativeSnapshot();
    updateHud(snap.scroll, 0);
  }
}

function scrollToTarget(target) {
  if (!target) return;
  if (lenis) {
    lenis.scrollTo(target, { offset: -16 });
    return;
  }

  const el = document.querySelector(target);
  if (!el) return;
  const header = document.querySelector(".topbar");
  const offset = (header?.offsetHeight ?? 0) + 16;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: "smooth" });
}

document.querySelectorAll("[data-scroll-to]").forEach((el) => {
  el.addEventListener("click", () => {
    const target = el.getAttribute("data-scroll-to");
    scrollToTarget(target);
  });
});

modeLenisEl?.addEventListener("click", () => setMode("lenis"));
modeNativeEl?.addEventListener("click", () => setMode("native"));

function applyParallax(scrollY) {
  if (prefersReducedMotion) return;
  for (const item of parallaxItems) {
    const y = scrollY * item.speed;
    item.el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
  }
}

let lastT = performance.now();
let frames = 0;
let lastFpsUpdateT = performance.now();

function raf(time) {
  lenis?.raf(time);

  const scrollY = lenis ? lenis.scroll : window.scrollY || 0;
  applyParallax(scrollY);

  frames += 1;
  if (time - lastFpsUpdateT >= 500) {
    const dt = time - lastFpsUpdateT;
    const fps = (frames / dt) * 1000;
    if (fpsEl) fpsEl.textContent = Math.round(fps).toString();
    frames = 0;
    lastFpsUpdateT = time;
  }

  lastT = time;
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

window.addEventListener(
  "scroll",
  () => {
    if (mode === "native") {
      const snap = getNativeSnapshot();
      updateHud(snap.scroll, 0);
      applyParallax(snap.scroll);
    }
  },
  { passive: true }
);

setMode(prefersReducedMotion ? "native" : "lenis");

