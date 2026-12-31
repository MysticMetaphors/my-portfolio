import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Arrow } from "@/components/icons";
import { caseStudies, type Section } from "@/lib/case-studies";
import { projectPath, projects, site } from "@/lib/content";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  const title = `${project.name} | ${site.name}`;
  return {
    title,
    description: project.summary,
    openGraph: {
      title,
      description: project.summary,
      siteName: site.name,
      type: "article",
      images: project.image,
    },
  };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  const study = caseStudies[slug];
  if (!project || !study) notFound();
  const next = projects[(index + 1) % projects.length];

  return (
    <div id="top">
      <Header />
      <main>
        <section className="wrap pt-20 sm:pt-28">
          <Link href="/#projects" className="label link">
            Projects
          </Link>
          <h1 className="display mt-3 text-[clamp(40px,6.4vw,62px)] leading-[1.09] tracking-[-0.034em]">
            {project.name}
          </h1>
          <p className="mt-6 max-w-[650px] text-lg leading-[1.45] text-muted sm:text-[21px]">
            {project.summary}
          </p>
          {study.link && (
            <a
              href={study.link.href}
              target="_blank"
              rel="noopener"
              className="cta mt-6 text-[21px]"
            >
              {study.link.label} <Arrow className="size-[19px]" />
            </a>
          )}
        </section>

        <div className="mx-5 mt-14 sm:mx-3 sm:mt-[clamp(56px,6vw,88px)]">
          <div className="case-shot mx-auto max-w-[1600px]">
            <Image
              src={project.image}
              alt={`Preview of ${project.name}`}
              width={project.size[0]}
              height={project.size[1]}
              sizes="(max-width: 1600px) 100vw, 1600px"
              preload
            />
          </div>
        </div>

        <section aria-label="Overview" className="wrap case-lead pt-16 sm:pt-24">
          <p className="display text-[23px] leading-[1.4] sm:text-[28px]">
            {study.lead}
          </p>
          <dl className="border-t border-line">
            {study.facts.map((fact) => (
              <div key={fact.label} className="border-b border-line py-4">
                <dt className="text-muted">{fact.label}</dt>
                <dd className="font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {study.sections.map((section) => (
          <section key={section.heading} className="wrap pt-20 sm:pt-28">
            <div className="case-section">
              <h2>{section.heading}</h2>
              <div className="grid gap-5 text-lg leading-[1.55]">
                {section.text?.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                {section.list && (
                  <ul className="border-t border-line">
                    {section.list.map((item) => (
                      <li key={item.text} className="border-b border-line py-4.5">
                        {item.title && (
                          <h3 className="font-semibold">{item.title}</h3>
                        )}
                        <p className={item.title ? "text-muted" : undefined}>
                          {item.text}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <Media section={section} />
          </section>
        ))}

        {study.note && (
          <p className="wrap mt-16 text-muted">{study.note}</p>
        )}

        <section aria-label="Next project" className="wrap section">
          <a href={projectPath(next)} className="case-next">
            <span>
              <span className="label">Next project</span>
              <span className="display mt-3 flex items-center gap-4 text-[clamp(30px,4.4vw,44px)] leading-[1.15]">
                {next.name} <Arrow className="size-6 shrink-0" />
              </span>
            </span>
            <span className="case-shot">
              <Image
                src={next.cover ?? next.image}
                alt=""
                fill
                sizes="(max-width: 700px) 100vw, 600px"
              />
            </span>
          </a>
        </section>

        <section className="wrap section split">
          <h2 className="mt-0!">
            Have a project
            <br />
            in mind?
          </h2>
          <div>
            <p className="mb-7 max-w-[480px] text-lg text-muted">
              I’d love to hear about it and explore how we can turn your ideas
              into a functional and engaging digital experience.
            </p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <a
                href={site.booking}
                className="inline-block rounded-full bg-ink px-6.5 py-3.5 font-medium text-white transition-colors hover:bg-[#33353a]"
              >
                Book a meeting
              </a>
              <Link href="/#contact" className="link font-medium">
                Send a message
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Media({ section }: { section: Section }) {
  const { shots, video } = section;
  return (
    <>
      {video && (
        <figure className="case-figure">
          <video
            className="case-shot"
            src={video.src}
            poster={video.poster}
            width={video.width}
            height={video.height}
            aria-label={video.alt}
            controls
            muted
            loop
            playsInline
            preload="none"
          />
          <figcaption>{video.caption}</figcaption>
        </figure>
      )}
      {shots && (
        <div className="case-shots" data-count={shots.length}>
          {shots.map((shot) => (
            <figure
              key={shot.src}
              className="case-figure"
              data-wide={shot.wide}
              tabIndex={shot.wide ? 0 : undefined}
            >
              <Image
                className="case-shot"
                src={shot.src}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                sizes={
                  shots.length > 1
                    ? "(max-width: 1248px) 50vw, 590px"
                    : "(max-width: 1248px) 100vw, 1208px"
                }
              />
              {shot.caption && <figcaption>{shot.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
