"use client";

import Image, { getImageProps } from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { projectPath, projects } from "@/lib/content";
import { measure, projectAt, WallEngine, type Origin } from "@/lib/wall-engine";
import { Arrow } from "./icons";

const DOT = 8;

/** Shared with the folder, so the wall reuses images that are already loaded. */
export const PRINT_SIZES = "(max-width: 700px) 100vw, 55vw";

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
  start: number;
  origin: (project: number) => Origin | null;
  onClosing: () => void;
  onClosed: () => void;
};

/** The dots only need a tiny copy of the image. */
const thumbnail = (src: string) =>
  getImageProps({ src, alt: "", width: 256, height: 160 }).props.src;

export function ProjectWall({ start, origin, onClosing, onClosed }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const engine = useRef<WallEngine | null>(null);
  const [selected, setSelected] = useState(-1);
  const [dots, setDots] = useState<string[]>([]);
  // Only ever rendered after a click, so the window is there to measure.
  const [size, setSize] = useState(() => measure(innerWidth, innerHeight));

  const zoom = useCallback((index: number) => {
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
    setSelected(-1);
    onClosing();
    engine.current?.close();
  }, [onClosing]);

  const callbacks = useRef({ origin, onClosed });
  useEffect(() => {
    callbacks.current = { origin, onClosed };
  });

  const { cols, rows, width, height } = size;

  useLayoutEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
    const wall = new WallEngine(el, stage.current!, start, {
      origin: (p) => callbacks.current.origin(p),
      onDragWhileZoomed: () => zoom(-1),
      onClosed: () => el.close(),
    });
    engine.current = wall;
    const onResize = () => {
      setSize(measure(el.clientWidth, el.clientHeight));
      setSelected(-1);
      wall.select(-1);
      wall.resize();
    };
    addEventListener("resize", onResize);
    return () => {
      removeEventListener("resize", onResize);
      wall.destroy();
    };
    // A new pool size means new tiles, so the engine starts again with them.
  }, [start, zoom, cols, rows]);

  // Hide the page scrollbar without letting the page behind shift.
  useLayoutEffect(() => {
    const page = document.documentElement;
    const bar = innerWidth - page.clientWidth;
    page.style.overflow = "hidden";
    document.body.style.paddingRight = `${bar}px`;
    return () => {
      page.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, []);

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
        pixelate(thumbnail(p.cover ?? p.image), width / DOT, height / DOT).catch(() => ""),
      ),
    ).then((all) => live && setDots(all));
    return () => {
      live = false;
    };
  }, [width, height]);

  const zoomed = selected >= 0;
  const selectedCol = selected % cols;
  const selectedRow = Math.floor(selected / cols);

  return (
    <dialog
      ref={dialog}
      aria-label="All projects"
      className="wall"
      data-zoomed={zoomed}
      onCancel={(e) => {
        e.preventDefault();
        if (zoomed) zoom(-1);
        else close();
      }}
      onClose={() => callbacks.current.onClosed()}
      onKeyDown={(e) => {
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
      <div ref={stage} className="wall-stage">
        {Array.from({ length: cols * rows }, (_, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const index = projectAt(col, row);
          const project = projects[index];
          const open = selected === i;
          // One tile per project is enough for keyboards and screen readers.
          const primary = row === 0 && col < 6;
          const wrap = (d: number, n: number) => Math.min(d, n - d);
          const distance = zoomed
            ? Math.hypot(
                wrap(Math.abs(col - selectedCol), cols),
                wrap(Math.abs(row - selectedRow), rows),
              )
            : 0;
          return (
            <div
              key={i}
              data-tile
              data-col={col}
              data-row={row}
              data-project={index}
              data-open={open}
              className="wall-tile"
              style={
                {
                  "--dots": dots[index],
                  "--delay": `${Math.round(distance * 55)}ms`,
                } as CSSProperties
              }
            >
              <button
                type="button"
                aria-label={project.name}
                aria-expanded={open}
                aria-hidden={primary || open ? undefined : true}
                tabIndex={primary && !zoomed ? 0 : -1}
                onClick={() => zoom(open ? -1 : i)}
                onFocus={(e) => {
                  if (e.target.matches(":focus-visible") && !zoomed)
                    engine.current?.reveal(i);
                }}
              >
                <Image
                  src={project.cover ?? project.image}
                  alt=""
                  fill
                  loading="eager"
                  decoding="sync"
                  draggable={false}
                  sizes={PRINT_SIZES}
                />
                <span className="wall-dots" />
              </button>
              {open && (
                <div className="wall-caption">
                  <h3>{project.name}</h3>
                  <p>{project.tags}</p>
                  <p>{project.summary}</p>
                  <a href={projectPath(project)} data-no-drag className="cta">
                    View project <Arrow />
                  </a>
                </div>
              )}
              {open && (
                <button
                  type="button"
                  data-no-drag
                  aria-label={`Close ${project.name}`}
                  onClick={() => zoom(-1)}
                  className="wall-close wall-close-tile"
                >
                  <Cross />
                </button>
              )}
            </div>
          );
        })}
      </div>
      <button
        type="button"
        data-no-drag
        aria-label="Close all projects"
        onClick={close}
        className="wall-close"
      >
        <Cross />
      </button>
    </dialog>
  );
}
