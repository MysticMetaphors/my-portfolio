"use client";

import Image from "next/image";
import {
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { projects } from "@/lib/content";
import { play } from "@/lib/sound";
import { PRINT_SIZES, ProjectWall } from "./project-wall";
import { FolderFront } from "./folder-front";

/**
 * Where each print sits in the pocket: x and width in %, y in folder units.
 * `lift` slides the image up by that %, so the device shows above the zip. The
 * gap it leaves is inside the pocket.
 */
const prints = [
  { x: 3, y: 178, w: 28, r: -5, lift: 14 },
  { x: 43.5, y: 146, w: 28, r: 4, lift: 19 },
  { x: 14.5, y: 118, w: 28, r: 3, lift: 18 },
  { x: 56, y: 104, w: 28, r: -2.5, lift: 10 },
  { x: 71, y: 166, w: 25, r: 5, lift: 21 },
  { x: 29.5, y: 158, w: 27, r: -3, lift: 17 },
  { x: 68, y: 96, w: 24, r: 3, lift: 3 },
];
const layer = [2, 5, 1, 4, 7, 3, 6];

export function ProjectFolder() {
  // The project the wall opens on, or null while the folder is closed.
  const [start, setStart] = useState<number | null>(null);
  // Stays empty while the wall is open. The prints rise again as it closes.
  const [empty, setEmpty] = useState(false);
  // The wall is built as the folder comes near, so opening it doesn't wait.
  const [near, setNear] = useState(false);
  const folder = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        startTransition(() => setNear(true));
      },
      { rootMargin: "600px" },
    );
    seen.observe(folder.current!);
    return () => seen.disconnect();
  }, []);

  const open = (project: number) => {
    play("folderOpen");
    setNear(true);
    setEmpty(true);
    setStart(project);
  };

  const box = useCallback(() => folder.current!.getBoundingClientRect(), []);

  const origin = useCallback((project: number) => {
    const el = refs.current[project];
    if (!el) return null;
    const box = el.getBoundingClientRect();
    return {
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      width: el.offsetWidth,
      rotate: prints[project].r,
    };
  }, []);

  return (
    <div className="folder-box">
      <div ref={folder} className="folder" data-empty={empty}>
        <div className="folder-back" aria-hidden>
          <svg viewBox="0 0 454 66" preserveAspectRatio="none">
            <path d="M0 66V50Q0 0 50 0H330C392 0 392 66 454 66Z" />
          </svg>
        </div>

        {projects.map((p, i) => {
          const s = prints[i];
          return (
            <button
              key={p.name}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              aria-label={`Open the folder at ${p.name}`}
              onPointerEnter={(e) =>
                e.pointerType === "mouse" && play("tick", i)
              }
              onClick={() => open(i)}
              data-cursor="Open folder"
              className="folder-print"
              style={
                {
                  left: `${s.x}%`,
                  width: `${s.w}%`,
                  zIndex: layer[i],
                  "--y": s.y,
                  "--r": `${s.r}deg`,
                } as CSSProperties
              }
            >
              <Image
                src={p.image}
                alt=""
                fill
                sizes={PRINT_SIZES}
                style={{ objectFit: "cover", top: `-${s.lift}%` }}
              />
            </button>
          );
        })}

        <FolderFront onOpen={() => open(1)} />
      </div>

      {near && (
        <ProjectWall
          start={start}
          box={box}
          origin={origin}
          onClosing={() => setEmpty(false)}
          onClosed={() => {
            setEmpty(false);
            setStart(null);
          }}
        />
      )}
    </div>
  );
}
