"use client";

import { useEffect, useRef } from "react";

/** How long the plain "You" tag stays once the mouse stops, in ms. */
const IDLE = 900;

/** The words for whatever is under the mouse, or null for no tag. */
function wordsFor(target: EventTarget | null) {
  if (!(target instanceof Element)) return null;
  const el = target.closest<HTMLElement>(
    "[data-cursor], a, button, input, textarea, select, video",
  );
  if (!el) return "You";
  if (el.dataset.cursor) return el.dataset.cursor;
  return el.matches("a, button:enabled") ? "Click" : null;
}

/**
 * The name tag beside the mouse, as in Figma. The arrow itself is a CSS cursor
 * in globals.css, so it never lags behind the hand. Set the words for a part of
 * the page with `data-cursor`.
 */
export function CursorTag() {
  const tag = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = tag.current!;
    if (!el.showPopover) return;
    let words: string | null = null;
    let width = 0;
    let height = 0;
    let idle = 0;
    let host: Element | null | undefined;

    const show = (on: boolean) => el.toggleAttribute("data-on", on);

    const follow = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;

      // Popovers and dialogs stack in the order they open, so a dialog that
      // opened later would cover the tag.
      const dialog = document.querySelector("dialog[open]");
      if (dialog !== host) {
        host = dialog;
        if (el.matches(":popover-open")) el.hidePopover();
        el.showPopover();
      }

      const next = wordsFor(e.target);
      if (next && next !== words) {
        el.textContent = next;
        width = el.offsetWidth;
        height = el.offsetHeight;
      }
      words = next;

      const right = e.clientX + 20;
      const below = e.clientY + 24;
      const x = right + width > innerWidth - 4 ? e.clientX - width - 6 : right;
      const y = below + height > innerHeight - 4 ? e.clientY - height - 6 : below;
      el.style.transform = `translate(${x}px, ${y}px)`;

      show(words !== null);
      clearTimeout(idle);
      if (words === "You") idle = window.setTimeout(() => show(false), IDLE);
    };
    const leave = () => {
      clearTimeout(idle);
      show(false);
    };

    const stop = new AbortController();
    const on = { signal: stop.signal, passive: true };
    addEventListener("pointermove", follow, on);
    // Also when the page moves under a still mouse.
    addEventListener("pointerover", follow, on);
    document.documentElement.addEventListener("pointerleave", leave, on);
    return () => {
      stop.abort();
      clearTimeout(idle);
    };
  }, []);

  return <div ref={tag} popover="manual" aria-hidden className="cursor-tag" />;
}
