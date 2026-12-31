"use client";

import { Blinds } from "feral-blinds";
import "feral-blinds/blinds.css";
import { projects } from "@/lib/content";

const items = projects.map((p) => ({
  title: p.name,
  subtitle: p.tags,
  image: p.cover ?? p.image,
}));

export function ProjectBlinds() {
  return (
    <section aria-label="Featured projects" className="blinds">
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
    </section>
  );
}
