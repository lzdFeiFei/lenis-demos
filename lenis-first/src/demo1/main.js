import Lenis from "lenis";
import "../style.css";

const scrollYEl = document.querySelector("#scrollY");
const progressEl = document.querySelector("#progress");
const velocityEl = document.querySelector("#velocity");
const modeEl = document.querySelector("#mode");
const modeLenisEl = document.querySelector("#modeLenis");
const modeNativeEl = document.querySelector("#modeNative");

let lenis = null;
let mode = "lenis"; // "lenis" | "native"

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
  } else {
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
    updateHud(getNativeScrollSnapshot());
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

