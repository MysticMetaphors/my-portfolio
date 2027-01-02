import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Invite } from "@/components/invite";
import { Main } from "@/components/main";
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
    <>
      <Header />
      <Main>
        <section className="wrap pt-10 sm:pt-18">
          <h1 className="display text-[clamp(40px,6.4vw,42px)] leading-[1.09] tracking-[-0.034em]">
            Projects
          </h1>
          <p className="mt-3 max-w-[650px] text-md leading-[1.45] text-muted sm:text-[18px]">
            Websites, SaaS products and a mobile app I’ve designed or built.
          </p>
        </section>

        <div className="wrap mt-14 ">
          <ul className="projects-grid">
            {projects.map((project, i) => (
              <li key={project.slug}>
                <Link href={projectPath(project)} data-cursor={cursorFor(project)}>
                  <span className="case-shot">
                    <Image
                      src={project.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      preload={i === 0}
                    />
                  </span>
                  <span className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
                    <h2 className="mt-0! text-[21px]! leading-[1.3]! font-medium tracking-[-0.022em]!">
                      {project.shortName ?? project.name}
                    </h2>
                    <span className="text-muted">{project.tags}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Invite />
      </Main>
      <Footer />
    </>
  );
}
