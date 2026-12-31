"use client";

import { Blinds } from "feral-blinds";
import "feral-blinds/blinds.css";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { projects } from "@/lib/content";
import { Arrow } from "./icons";

const items = projects.map((p) => ({
  title: p.name,
  subtitle: p.tags,
  image: p.cover ?? p.image,
}));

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

/** Blinds on larger screens, plain tappable cards on phones. */
export function FeaturedProjects() {
  const phone = usePhone();
  return (
    <section aria-label="Featured projects">
      {phone !== false && <Cards />}
      {phone !== true && <Strip />}
    </section>
  );
}

function Cards() {
  return (
    <ul className="project-cards">
      {projects.map((p) => (
        <li key={p.name}>
          <a href={p.href}>
            <span className="project-card-image">
              <Image
                src={p.cover ?? p.image}
                alt=""
                fill
                sizes="(max-width: 700px) 100vw, 1px"
              />
            </span>
            <span className="project-card-text">
              <b>{p.name}</b>
              <span>{p.tags}</span>
            </span>
            <Arrow />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Strip() {
  return (
    <div className="blinds">
      <Blinds
        items={items}
        autoPlay={4200}
        expandRatio={6}
        labelStyle="steady"
        labelPosition="bottom"
        radius={18}
        gap={8}
        textSize={1.4}
        showIndex={false}
        tuning={{ k: 90, c: 17, lean: 0.55, squeeze: 1 }}
        onActivate={(i) => window.location.assign(projects[i].href)}
      />
    </div>
  );
}
