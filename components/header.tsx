"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { nav, site } from "@/lib/content";
import { isSoundOn, play, setSound, subscribeSound } from "@/lib/sound";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function Header() {
  const [open, setOpen] = useState(false);
  const sound = useSyncExternalStore(subscribeSound, isSoundOn, () => true);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <header className="wrap relative z-20 flex items-center justify-between pt-7">
      <Link href="/#top" className="flex items-center gap-3 text-lg font-semibold">
        <Image
          src="/von-bryan.webp"
          alt=""
          width={46}
          height={46}
          priority
          className="rounded-full"
        />
        {site.name}
      </Link>
      <div ref={menu} className="flex items-center gap-3 font-medium">
        <Link href="/#contact" className="link px-2 py-2">
          Contact
        </Link>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
          className="menu-button -mr-2.5 grid size-11 cursor-pointer place-items-center"
        >
          <span />
          <span />
        </button>
        <nav
          id="menu"
          aria-label="Main"
          data-open={open}
          className="menu"
        >
          {nav.map((item, i) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              style={order(i)}
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            role="switch"
            aria-checked={sound}
            onClick={() => {
              setSound(!sound);
              play("tick", 4);
            }}
            style={order(nav.length)}
          >
            Sound
            <i aria-hidden />
          </button>
        </nav>
      </div>
    </header>
  );
}
