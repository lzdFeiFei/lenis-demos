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

const wrap = document.querySelector("#hwrap");
const track = document.querySelector("#htrack");

if (wrap && track) {
  function build() {
    ScrollTrigger.getAll()
      .filter((t) => t.vars?.id === "hgallery")
      .forEach((t) => t.kill());

    const distance = Math.max(0, track.scrollWidth - wrap.clientWidth);
    gsap.to(track, {
      x: -distance,
      ease: "none",
      scrollTrigger: {
        id: "hgallery",
        trigger: wrap,
        start: "top top+=80",
        end: () => `+=${distance}`,
        pin: true,
        scrub: true,
        anticipatePin: 1
      }
    });
    ScrollTrigger.refresh();
  }

  build();
  window.addEventListener("resize", () => build(), { passive: true });
}
