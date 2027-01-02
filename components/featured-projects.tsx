"use client";

import { Blinds } from "feral-blinds";
import "feral-blinds/blinds.css";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type DragEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cursorFor, projectPath, projects } from "@/lib/content";
import { play } from "@/lib/sound";

// Blinds draws its own <img>, so hand it the resized files, not the originals.
const items = projects.map((p) => {
  const { props } = getImageProps({
    src: p.image,
    alt: "",
    fill: true,
    sizes: "(width < 700px) 1px, max(910px, 53vw)",
  });
  return {
    title: p.name,
    subtitle: p.tags,
    image: props.src,
    srcSet: props.srcSet,
    sizes: props.sizes,
  };
});

// Matches the 700px breakpoint in globals.css.
const PHONE = "(width < 700px)";

function subscribe(onChange: () => void) {
  const query = matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** null until the page is running, when CSS alone decides which one shows. */
const usePhone = () =>
  useSyncExternalStore<boolean | null>(
    subscribe,
    () => matchMedia(PHONE).matches,
    () => null,
  );

/** Blinds on larger screens, a swipeable row of cards on phones. */
export function FeaturedProjects() {
  const phone = usePhone();
  return (
    <section aria-label="Featured projects">
      {phone !== false && <Cards />}
      {phone !== true && <Strip />}
    </section>
  );
}

/**
 * Lets a mouse grab the row and throw it. Touch already scrolls natively, so
 * it is left alone.
 */
function useGrab() {
  const drag = useRef({
    on: false,
    moved: false,
    x: 0,
    from: 0,
    lastX: 0,
    lastT: 0,
    speed: 0,
  });
  const settling = useRef<AbortController>(null);

  function release(row: HTMLUListElement) {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    if (!d.moved) return;
    // Snapping stays off until the row has glided home, or it would jump.
    row.setAttribute("data-settling", "");
    row.removeAttribute("data-grabbing");

    // A quick throw goes on to the next card, a slow drag to the nearest one.
    const cards = Array.from(row.children) as HTMLElement[];
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    const thrown = performance.now() - d.lastT < 80 && Math.abs(d.speed) > 0.3;
    const at = row.scrollLeft / step;
    const index = !thrown
      ? Math.round(at)
      : d.speed < 0
        ? Math.ceil(at)
        : Math.floor(at);

    const done = new AbortController();
    settling.current = done;
    const finish = () => {
      if (done.signal.aborted) return;
      done.abort();
      row.removeAttribute("data-settling");
    };
    // The drag itself can report a late scrollend, so check it has arrived.
    const left = Math.min(index * step, row.scrollWidth - row.clientWidth);
    row.addEventListener(
      "scrollend",
      () => Math.abs(row.scrollLeft - left) < 2 && finish(),
      { signal: done.signal },
    );
    setTimeout(finish, 1000);
    row.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return {
    onPointerDown(e: PointerEvent<HTMLUListElement>) {
      drag.current.moved = false;
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag.current = {
        on: true,
        moved: false,
        x: e.clientX,
        from: e.currentTarget.scrollLeft,
        lastX: e.clientX,
        lastT: performance.now(),
        speed: 0,
      };
    },
    onPointerMove(e: PointerEvent<HTMLUListElement>) {
      const d = drag.current;
      if (!d.on) return;
      const row = e.currentTarget;
      if (!d.moved) {
        if (Math.abs(e.clientX - d.x) < 5) return;
        d.moved = true;
        settling.current?.abort();
        row.removeAttribute("data-settling");
        row.setAttribute("data-grabbing", "");
        row.setPointerCapture(e.pointerId);
      }
      if (e.clientX === d.lastX) return;
      const now = performance.now();
      if (now > d.lastT) d.speed = (e.clientX - d.lastX) / (now - d.lastT);
      d.lastX = e.clientX;
      d.lastT = now;
      row.scrollTo({ left: d.from - (e.clientX - d.x), behavior: "instant" });
    },
    onPointerUp: (e: PointerEvent<HTMLUListElement>) => release(e.currentTarget),
    onPointerCancel: (e: PointerEvent<HTMLUListElement>) =>
      release(e.currentTarget),
    // Letting go after a drag must not open the project under the pointer.
    onClickCapture(e: MouseEvent) {
      if (drag.current.moved && e.detail > 0) e.preventDefault();
    },
    onDragStart: (e: DragEvent) => e.preventDefault(),
  };
}

function Cards() {
  const [current, setCurrent] = useState(0);
  const last = useRef(0);
  const grab = useGrab();
  return (
    <div className="project-cards">
      <ul
        {...grab}
        data-cursor="Drag"
        onScroll={(e) => {
          const row = e.currentTarget;
          const end = row.scrollWidth - row.clientWidth;
          if (end <= 0) return;
          const next = Math.round(
            (row.scrollLeft / end) * (projects.length - 1),
          );
          if (next === last.current) return;
          last.current = next;
          setCurrent(next);
          play("tick", next);
        }}
      >
        {projects.map((p) => (
          <li key={p.name}>
            <Link
              href={projectPath(p)}
              data-cursor={cursorFor(p)}
              onClick={(e) => e.defaultPrevented || play("go")}
            >
              <Image
                src={p.portrait}
                alt=""
                fill
                sizes="360px"
              />
              <span className="project-card-text">
                <b>{p.shortName ?? p.name}</b>
                <span>{p.tags}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="project-dots" aria-hidden>
        {projects.map((p, i) => (
          <i key={p.name} data-current={i === current} />
        ))}
      </div>
    </div>
  );
}

const slatsIn = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>(".bld-slat"));

const openSlat = (root: HTMLElement) =>
  slatsIn(root).findIndex(
    (slat) => slat.getAttribute("aria-expanded") === "true",
  );

function Strip() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const last = useRef(0);

  // Blinds closes every slat once the pointer leaves, unless one has focus.
  // Telling it the last slat has focus keeps that one open, and nothing else
  // moves by itself. The page's real focus isn't touched.
  const keepOpen = () => {
    if (root.current)
      slatsIn(root.current)[last.current]?.dispatchEvent(
        new FocusEvent("focusin", { bubbles: true }),
      );
  };
  useEffect(() => {
    keepOpen();
    slatsIn(root.current!).forEach((slat, i) => {
      slat.dataset.cursor = cursorFor(projects[i]);
    });

    // Load the open project's page early, as a Link would.
    const prefetch = (i: number) => router.prefetch(projectPath(projects[i]));
    prefetch(last.current);

    // Blinds doesn't say which slat opened, by mouse or keyboard, so watch.
    let heard = last.current;
    const opened = new MutationObserver(() => {
      const open = openSlat(root.current!);
      if (open < 0 || open === heard) return;
      heard = open;
      play("tick", open);
      prefetch(open);
    });
    opened.observe(root.current!, {
      subtree: true,
      attributeFilter: ["aria-expanded"],
    });
    return () => opened.disconnect();
  }, [router]);

  return (
    <div
      ref={root}
      className="blinds"
      onPointerLeave={(e) => {
        const open = openSlat(e.currentTarget);
        if (open >= 0) last.current = open;
        keepOpen();
      }}
      onBlur={keepOpen}
    >
      <Blinds
        items={items}
        expandRatio={6}
        labelStyle="steady"
        labelPosition="bottom"
        radius={18}
        gap={8}
        textSize={1.4}
        showIndex={false}
        tuning={{ k: 90, c: 17, lean: 0.55, squeeze: 1 }}
        onActivate={(i) => {
          play("go");
          router.push(projectPath(projects[i]));
        }}
      />
    </div>
  );
}
