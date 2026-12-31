"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Eases wheel and trackpad scrolling on every page. Touch keeps its native
 * scrolling, and nothing runs when the visitor prefers reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;
    const sync = () => {
      lenis?.destroy();
      lenis = reduced.matches
        ? undefined
        : new Lenis({
            autoRaf: true,
            lerp: 0.12,
            anchors: true,
            stopInertiaOnNavigate: true,
            // The project wall handles its own wheel, and a long message
            // should scroll inside its box.
            prevent: (node) =>
              node instanceof HTMLDialogElement ||
              (node instanceof HTMLTextAreaElement &&
                node.scrollHeight > node.clientHeight),
          });
    };
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      lenis?.destroy();
    };
  }, []);

  return null;
}
