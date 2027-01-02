"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cursorFor, projectPath, projects } from "@/lib/content";
import { play } from "@/lib/sound";
import { measure, projectAt, WallEngine, type Origin } from "@/lib/wall-engine";
import { FolderFront } from "./folder-front";
import { Arrow } from "./icons";

const DOT = 8;

/** Shared with the folder, so the wall reuses images that are already loaded. */
export const PRINT_SIZES = "(max-width: 700px) 50vw, 600px";
/** The same goes for the phone cards. */
const TALL_SIZES = "360px";
/** An open tile covers four, so it swaps to a larger file. */
const OPEN_SIZES = "55vw";

/** A tiny copy of the image, one pixel per dot. CSS scales and masks it. */
async function pixelate(src: string, cols: number, rows: number) {
  const img = new window.Image();
  img.src = src;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.imageSmoothingQuality = "high";
  const scale = Math.max(cols / img.width, rows / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h);
  return `url(${canvas.toDataURL()})`;
}

const Cross = () => (
  <svg viewBox="0 0 20 20" className="size-5" fill="none" aria-hidden>
    <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

type Props = {
  /** The project to open on, or null to stay closed. */
  start: number | null;
  /** Where the folder is on screen. */
  box: () => DOMRect;
  origin: (project: number) => Origin | null;
  onClosing: () => void;
  onClosed: () => void;
};

/** The dots only need a tiny copy of the image. */
const thumbnail = (src: string) =>
  getImageProps({ src, alt: "", width: 256, height: 160 }).props.src;

type TileProps = {
  index: number;
  cols: number;
  tall: boolean;
  open: boolean;
  /** Whether Tab can reach it. */
  tabbable: boolean;
  onZoom: (index: number) => void;
  onReveal: (index: number) => void;
};

/** Memoised, so opening one tile doesn't redraw the whole wall. */
const WallTile = memo(function WallTile({
  index,
  cols,
  tall,
  open,
  tabbable,
  onZoom,
  onReveal,
}: TileProps) {
  const col = index % cols;
  const row = Math.floor(index / cols);
  const number = projectAt(col, row);
  const project = projects[number];
  return (
    <div
      data-tile
      data-col={col}
      data-row={row}
      data-project={number}
      data-open={open}
      className="wall-tile"
    >
      <button
        type="button"
        aria-label={project.name}
        aria-expanded={open}
        data-cursor={open ? "Close" : "Drag"}
        aria-hidden={isPrimary(index) || open ? undefined : true}
        tabIndex={tabbable ? 0 : -1}
        onClick={() => onZoom(open ? -1 : index)}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) onReveal(index);
        }}
      >
        <Image
          src={tall ? project.portrait : project.image}
          alt=""
          fill
          loading="eager"
          decoding="sync"
          draggable={false}
          sizes={tall ? TALL_SIZES : open ? OPEN_SIZES : PRINT_SIZES}
        />
        <span
          className="wall-dots"
          style={{ backgroundImage: `var(--dots-${number})` }}
        />
      </button>
      {open && (
        <div className="wall-caption">
          <h3>{project.name}</h3>
          <p>{project.tags}</p>
          <p>{project.summary}</p>
          <Link
            href={projectPath(project)}
            data-no-drag
            data-cursor={cursorFor(project)}
            onClick={() => play("go")}
            className="cta"
          >
            View project <Arrow />
          </Link>
        </div>
      )}
      {open && (
        <button
          type="button"
          data-no-drag
          data-cursor="Close"
          aria-label={`Close ${project.name}`}
          onClick={() => onZoom(-1)}
          className="wall-close wall-close-tile"
        >
          <Cross />
        </button>
      )}
    </div>
  );
});

/** One tile per project is enough for keyboards and screen readers. */
const isPrimary = (index: number) => index < projects.length;

export function ProjectWall({
  start,
  box,
  origin,
  onClosing,
  onClosed,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pocket = useRef<HTMLDivElement>(null);
  const engine = useRef<WallEngine | null>(null);
  const [selected, setSelected] = useState(-1);
  const [dots, setDots] = useState<string[]>([]);
  // Only ever rendered in the browser, so the window is there to measure.
  const [size, setSize] = useState(() => measure(innerWidth, innerHeight));
  const isOpen = start !== null;
  const closing = useRef(false);

  /** Lays the copy of the pocket exactly over the real one. */
  const placePocket = useCallback(() => {
    const { left, top, width } = box();
    Object.assign(pocket.current!.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
    });
  }, [box]);

  const zoom = useCallback((index: number) => {
    play(index < 0 ? "zoomOut" : "zoomIn");
    // Closing removes the focused link, so hand focus back to its tile.
    if (index < 0) {
      dialog.current
        ?.querySelector<HTMLElement>('[data-open="true"] > button')
        ?.focus({ preventScroll: true });
    }
    setSelected(index);
    engine.current?.select(index);
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    play("folderClose");
    setSelected(-1);
    placePocket();
    onClosing();
    engine.current?.close();
  }, [onClosing, placePocket]);

  const callbacks = useRef({ origin, onClosed });
  useEffect(() => {
    callbacks.current = { origin, onClosed };
  });

  const reveal = useCallback((index: number) => {
    if (!dialog.current?.querySelector('[data-open="true"]'))
      engine.current?.reveal(index);
  }, []);

  const { cols, rows, width, height, tall } = size;

  useEffect(() => {
    const onResize = () => {
      const next = measure(innerWidth, innerHeight);
      setSize((now) =>
        Object.entries(next).every(([k, v]) => now[k as keyof typeof now] === v)
          ? now
          : next,
      );
      setSelected(-1);
      engine.current?.select(-1);
      engine.current?.resize();
    };
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, []);

  useLayoutEffect(() => {
    if (start === null) return;
    const el = dialog.current!;
    closing.current = false;
    placePocket();
    if (!el.open) el.showModal();
    const wall = new WallEngine(el, stage.current!, start, {
      origin: (p) => callbacks.current.origin(p),
      pocket: (p) => {
        const from = callbacks.current.origin(p);
        const front = pocket.current!.querySelector(".folder-front")!;
        const { top } = front.getBoundingClientRect();
        // Small enough to fit behind the front, whatever the tile's shape.
        const width = from ? from.width * 0.6 : 0;
        return from && { ...from, width, y: top + width };
      },
      onDragWhileZoomed: () => zoom(-1),
      onClosed: () => el.close(),
    });
    engine.current = wall;
    return () => {
      wall.destroy();
      engine.current = null;
    };
    // A new pool size means new tiles, so the engine starts again with them.
  }, [start, zoom, placePocket, cols, rows]);

  // Opening a project leaves this page in the background. Shut the dialog, or
  // it would block the next page and still be open on the way back.
  useLayoutEffect(() => {
    const el = dialog.current;
    return () => el?.close();
  }, []);

  // Hide the page scrollbar without letting the page behind shift.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const page = document.documentElement;
    const bar = innerWidth - page.clientWidth;
    page.style.overflow = "hidden";
    document.body.style.paddingRight = `${bar}px`;
    return () => {
      page.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (selected < 0) return;
    dialog.current
      ?.querySelector<HTMLElement>(".wall-caption a")
      ?.focus({ preventScroll: true });
  }, [selected]);

  useEffect(() => {
    let live = true;
    Promise.all(
      projects.map((p) =>
        pixelate(
          thumbnail(tall ? p.portrait : p.image),
          width / DOT,
          height / DOT,
        ).catch(() => ""),
      ),
    ).then((all) => live && setDots(all));
    return () => {
      live = false;
    };
  }, [width, height, tall]);

  const zoomed = selected >= 0;
  const back = () => (zoomed ? zoom(-1) : close());

  return (
    <dialog
      ref={dialog}
      aria-label="All projects"
      data-cursor="Drag"
      className="wall"
      data-zoomed={zoomed}
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
      onClose={() => {
        setSelected(-1);
        callbacks.current.onClosed();
      }}
      onKeyDown={(e) => {
        // A second Escape in a row would skip onCancel and shut the dialog.
        if (e.key === "Escape") {
          e.preventDefault();
          back();
          return;
        }
        const step = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        }[e.key];
        if (!step || zoomed) return;
        e.preventDefault();
        engine.current?.pan(step[0], step[1]);
      }}
    >
      <div
        ref={stage}
        className="wall-stage"
        style={
          Object.fromEntries(
            dots.map((dot, i) => [`--dots-${i}`, dot]),
          ) as CSSProperties
        }
      >
        {Array.from({ length: cols * rows }, (_, i) => (
          <WallTile
            key={i}
            index={i}
            cols={cols}
            tall={tall}
            open={selected === i}
            tabbable={isPrimary(i) && !zoomed}
            onZoom={zoom}
            onReveal={reveal}
          />
        ))}
      </div>
      <div ref={pocket} className="folder-box wall-pocket" aria-hidden inert>
        <div className="folder">
          <FolderFront />
        </div>
      </div>
      <button
        type="button"
        data-no-drag
        data-cursor="Close"
        aria-label="Close all projects"
        onClick={close}
        className="wall-close"
      >
        <Cross />
      </button>
    </dialog>
  );
}
