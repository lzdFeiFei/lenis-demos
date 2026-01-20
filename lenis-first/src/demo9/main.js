import Lenis from "lenis";
import "../style.css";

const modeEl = document.querySelector("#mode");
const scrollYEl = document.querySelector("#scrollY");
const velocityEl = document.querySelector("#velocity");
const limitEl = document.querySelector("#limit");
const modeLenisEl = document.querySelector("#modeLenis");
const modeNativeEl = document.querySelector("#modeNative");

const wrap = document.querySelector("#wrap");
const content = document.querySelector("#content");

let lenis = null;
let mode = "lenis";

function setButtons(isLenis) {
  modeLenisEl?.classList.toggle("btn-active", isLenis);
  modeLenisEl?.classList.toggle("btn-ghost", !isLenis);
  modeNativeEl?.classList.toggle("btn-active", !isLenis);
  modeNativeEl?.classList.toggle("btn-ghost", isLenis);
  if (modeEl) modeEl.textContent = isLenis ? "Lenis" : "Native";
}

function updateHud({ scroll, limit, velocity }) {
  if (scrollYEl) scrollYEl.textContent = Math.round(scroll).toString();
  if (velocityEl) velocityEl.textContent = velocity.toFixed(3);
  if (limitEl) limitEl.textContent = Math.round(limit).toString();
}

function nativeSnapshot() {
  const scroll = wrap?.scrollTop || 0;
  const limit = Math.max(0, (content?.scrollHeight || 0) - (wrap?.clientHeight || 0));
  return { scroll, limit, velocity: 0 };
}

function setMode(nextMode) {
  mode = nextMode;
  const isLenis = mode === "lenis";
  setButtons(isLenis);

  if (!wrap || !content) return;

  if (isLenis) {
    wrap.classList.remove("is-native");
    if (!lenis) {
      lenis = new Lenis({
        wrapper: wrap,
        content,
        duration: 1.15,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
        smoothTouch: false
      });
      lenis.on("scroll", (e) => updateHud(e));
    }
  } else {
    wrap.classList.add("is-native");
    if (lenis) {
      lenis.destroy();
      lenis = null;
    }
    updateHud(nativeSnapshot());
  }
}

function raf(time) {
  lenis?.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

wrap?.addEventListener(
  "scroll",
  () => {
    if (mode === "native") updateHud(nativeSnapshot());
  },
  { passive: true }
);

modeLenisEl?.addEventListener("click", () => setMode("lenis"));
modeNativeEl?.addEventListener("click", () => setMode("native"));

setMode("lenis");

