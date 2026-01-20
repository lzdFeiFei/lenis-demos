import Lenis from "lenis";

export function createModeController({
  modeLenisSelector = "#modeLenis",
  modeNativeSelector = "#modeNative",
  modeTextSelector = "#mode",
  initialMode = "lenis",
  onLenis,
  onNative
} = {}) {
  const modeLenisEl = document.querySelector(modeLenisSelector);
  const modeNativeEl = document.querySelector(modeNativeSelector);
  const modeEl = document.querySelector(modeTextSelector);

  let lenis = null;
  let mode = "lenis";

  function setButtons(isLenis) {
    modeLenisEl?.classList.toggle("btn-active", isLenis);
    modeLenisEl?.classList.toggle("btn-ghost", !isLenis);
    modeNativeEl?.classList.toggle("btn-active", !isLenis);
    modeNativeEl?.classList.toggle("btn-ghost", isLenis);
    if (modeEl) modeEl.textContent = isLenis ? "Lenis" : "Native";
  }

  function setMode(nextMode) {
    mode = nextMode;
    const isLenis = mode === "lenis";
    setButtons(isLenis);

    if (isLenis) {
      if (!lenis) {
        lenis = new Lenis({
          duration: 1.15,
          easing: (t) => 1 - Math.pow(1 - t, 3),
          smoothWheel: true,
          smoothTouch: false
        });
      }
      onLenis?.(lenis);
    } else {
      const prevLenis = lenis;
      onNative?.(prevLenis);
      if (prevLenis) prevLenis.destroy();
      lenis = null;
    }
  }

  function raf(time) {
    lenis?.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  modeLenisEl?.addEventListener("click", () => setMode("lenis"));
  modeNativeEl?.addEventListener("click", () => setMode("native"));

  setMode(initialMode);

  return {
    setMode,
    getMode: () => mode,
    getLenis: () => lenis
  };
}

export function attachScrollTo(controller, { offset = -16 } = {}) {
  function scrollToTarget(target) {
    if (!target) return;
    const lenis = controller?.getLenis?.();
    if (lenis) {
      lenis.scrollTo(target, { offset });
      return;
    }

    const el = document.querySelector(target);
    if (!el) return;
    const header = document.querySelector(".topbar");
    const headerHeight = header?.offsetHeight ?? 0;
    const top = el.getBoundingClientRect().top + window.scrollY + offset - headerHeight;
    window.scrollTo({ top, behavior: "smooth" });
  }

  document.querySelectorAll("[data-scroll-to]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = el.getAttribute("data-scroll-to");
      scrollToTarget(target);
    });
  });
}
