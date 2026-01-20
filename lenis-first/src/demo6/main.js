import "../style.css";
import { attachScrollTo, createModeController } from "../shared/page.js";

const progressBar = document.querySelector("#progressBar");
const tocLinks = Array.from(document.querySelectorAll("[data-toc]"));
const sections = tocLinks
  .map((a) => document.querySelector(a.getAttribute("data-toc")))
  .filter(Boolean);

function setActive(hash) {
  tocLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("data-toc") === hash));
}

function updateProgress(scrollY) {
  if (!progressBar) return;
  const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.max(0, Math.min(1, scrollY / limit));
  progressBar.style.transform = `scaleX(${pct.toFixed(4)})`;
}

let cleanupLenisProgress = null;
const controller = createModeController({
  onLenis: (lenis) => {
    if (!cleanupLenisProgress) {
      const onScroll = (e) => updateProgress(e.scroll);
      lenis.on("scroll", onScroll);
      cleanupLenisProgress = () => {
        try {
          lenis.off("scroll", onScroll);
        } finally {
          cleanupLenisProgress = null;
        }
      };
    }
    updateProgress(lenis.scroll);
  },
  onNative: () => {
    cleanupLenisProgress?.();
    updateProgress(window.scrollY || 0);
  }
});

attachScrollTo(controller);

window.addEventListener(
  "scroll",
  () => {
    if (controller.getMode() === "native") updateProgress(window.scrollY || 0);
  },
  { passive: true }
);

const observer = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible?.target?.id) setActive(`#${visible.target.id}`);
  },
  { root: null, rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.25, 0.5] }
);

sections.forEach((s) => observer.observe(s));

tocLinks.forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const hash = a.getAttribute("data-toc");
    if (!hash) return;
    window.history.replaceState(null, "", hash);
    const lenis = controller.getLenis();
    if (lenis) lenis.scrollTo(hash, { offset: -16 });
    else {
      const el = document.querySelector(hash);
      if (!el) return;
      const header = document.querySelector(".topbar");
      const offset = (header?.offsetHeight ?? 0) + 16;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  });
});
