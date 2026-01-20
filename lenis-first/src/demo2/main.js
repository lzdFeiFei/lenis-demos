import Lenis from "lenis";
import "../style.css";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

const scrollYEl = document.querySelector("#scrollY");
const progressEl = document.querySelector("#progress");
const velocityEl = document.querySelector("#velocity");
const modeEl = document.querySelector("#mode");
const modeLenisEl = document.querySelector("#modeLenis");
const modeNativeEl = document.querySelector("#modeNative");

let lenis = null;
let mode = "lenis"; // "lenis" | "native"
let cleanupLenisSync = null;

function updateHud({ scroll, limit, velocity }) {
  if (scrollYEl) scrollYEl.textContent = Math.round(scroll).toString();
  if (velocityEl) velocityEl.textContent = velocity.toFixed(3);
  if (progressEl) {
    const pct = limit > 0 ? Math.round((scroll / limit) * 100) : 0;
    progressEl.textContent = `${Math.max(0, Math.min(100, pct))}%`;
  }
}

function getNativeScrollSnapshot() {
  const scroll = window.scrollY || 0;
  const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return { scroll, limit, velocity: 0 };
}

gsap.registerPlugin(ScrollTrigger);

function setMode(nextMode) {
  mode = nextMode;

  const isLenis = mode === "lenis";
  if (modeEl) modeEl.textContent = isLenis ? "Lenis" : "Native";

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
      lenis.on("scroll", (e) => updateHud(e));
    }
    if (!cleanupLenisSync) {
      const onLenisScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onLenisScroll);
      ScrollTrigger.refresh();
      cleanupLenisSync = () => {
        try {
          lenis?.off("scroll", onLenisScroll);
        } finally {
          cleanupLenisSync = null;
        }
      };
    }
  } else {
    cleanupLenisSync?.();
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
    updateHud(getNativeScrollSnapshot());
    ScrollTrigger.refresh();
  }
}

function raf(time) {
  lenis?.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

window.addEventListener(
  "scroll",
  () => {
    if (mode === "native") updateHud(getNativeScrollSnapshot());
  },
  { passive: true }
);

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

setMode("lenis");

// ScrollTrigger demo
const stDemo = document.querySelector("#stDemo");
if (stDemo) {
  const barFill = stDemo.querySelector(".st-barFill");
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: stDemo,
      start: "top top+=80",
      end: "+=1400",
      scrub: true,
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        if (barFill) barFill.style.width = `${Math.round(self.progress * 100)}%`;
      }
    }
  });

  tl.to(".st-boxA", { x: 60, rotate: 12, scale: 1.05, ease: "none" }, 0)
    .to(".st-boxB", { y: -40, rotate: -10, scale: 1.06, ease: "none" }, 0)
    .to(".st-boxC", { x: -60, rotate: 14, scale: 1.05, ease: "none" }, 0)
    .to(".st-boxA", { x: -30, rotate: -6, ease: "none" }, 0.5)
    .to(".st-boxB", { y: 30, rotate: 8, ease: "none" }, 0.5)
    .to(".st-boxC", { x: 30, rotate: -10, ease: "none" }, 0.5);
}

