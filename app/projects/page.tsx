import type { Metadata } from "next";
import Image from "next/image";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Invite } from "@/components/invite";
import { cursorFor, projectPath, projects, site } from "@/lib/content";

const title = `Projects | ${site.name}`;
const description =
  "Websites, SaaS products and a mobile app that Von Bryan has designed or built.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, siteName: site.name, type: "website" },
};

export default function ProjectsPage() {
  return (
    <div id="top">
      <Header />
      <main>
        <section className="wrap pt-20 sm:pt-28">
          <h1 className="display text-[clamp(40px,6.4vw,62px)] leading-[1.09] tracking-[-0.034em]">
            Projects
          </h1>
          <p className="mt-6 max-w-[650px] text-lg leading-[1.45] text-muted sm:text-[21px]">
            Websites, SaaS products and a mobile app I’ve designed or built.
          </p>
        </section>

        <div className="mx-5 mt-14 sm:mx-3 sm:mt-[clamp(56px,6vw,88px)]">
          <ul className="projects-grid mx-auto max-w-[1600px]">
            {projects.map((project, i) => {
              // These two are wide in the grid, so they use the wide image.
              const ends = i === 0 || i === projects.length - 1;
              return (
                <li key={project.slug}>
                  <a href={projectPath(project)} data-cursor={cursorFor(project)}>
                    <span className="case-shot">
                      <Image
                        src={ends ? project.image : project.portrait}
                        alt=""
                        fill
                        sizes={
                          ends
                            ? "(max-width: 1000px) 150vw, 1064px"
                            : "(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 530px"
                        }
                        preload={i === 0}
                      />
                    </span>
                    <span className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 px-1">
                      <h2 className="mt-0! text-[21px]! leading-[1.3]! font-medium tracking-[-0.022em]!">
                        {project.shortName ?? project.name}
                      </h2>
                      <span className="text-muted">{project.tags}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <Invite />
      </main>
      <Footer />
    </div>
  );
}
