"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { projects } from "@/lib/content";
import { Arrow } from "./icons";

/** Where each print sits in the pocket: x and width in %, y in folder units. */
const prints = [
  { x: 5, y: 178, w: 29, r: -5, pos: "22% 0" },
  { x: 49.7, y: 140, w: 29.8, r: 4, pos: "50% 0" },
  { x: 19.2, y: 152, w: 29, r: 3, pos: "50% 0" },
  { x: 66.2, y: 108, w: 28.1, r: -2.5, pos: "0 0" },
  { x: 74.9, y: 166, w: 22.4, r: 5, pos: "50% 0" },
  { x: 34.8, y: 112, w: 28.1, r: -3, pos: "100% 0" },
];
const layer = [1, 4, 2, 5, 6, 3];

export function ProjectFolder() {
  const [open, setOpen] = useState(false);

  return (
    <div className="folder-box">
      <div className="folder" data-open={open}>
        <div className="folder-back" aria-hidden>
          <svg viewBox="0 0 454 66" preserveAspectRatio="none">
            <path d="M0 66V50Q0 0 50 0H330C392 0 392 66 454 66Z" />
          </svg>
        </div>

        {projects.map((p, i) => {
          const s = prints[i];
          return (
            <a
              key={p.name}
              href={p.href}
              aria-label={p.name}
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
                sizes="(max-width: 700px) 60vw, 640px"
                style={{ objectFit: "cover", objectPosition: s.pos }}
              />
            </a>
          );
        })}

        <div className="folder-front">
          <div className="zip" aria-hidden>
            <div className="zip-teeth" />
            <div className="zip-pull">
              <i />
            </div>
          </div>
          <div className="folder-stitch" aria-hidden />
          <span className="folder-tag" aria-hidden>
            WORK
          </span>
          <div className="folder-label">
            <div>
              <h3>{projects.length} projects</h3>
              <ul>
                {projects.map((p) => (
                  <li key={p.name}>
                    <a href={p.href}>{p.shortName ?? p.name}</a>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              aria-pressed={open}
              onClick={() => setOpen(!open)}
            >
              {open ? "Close folder" : "Open folder"}
              <Arrow className="size-[22px] transition-transform duration-500 in-data-[open=true]:-rotate-90" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
