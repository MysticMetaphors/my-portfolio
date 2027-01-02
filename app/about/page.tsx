import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Arrow } from "@/components/icons";
import { Invite } from "@/components/invite";
import { Main } from "@/components/main";
import { Video } from "@/components/video";
import { about } from "@/lib/about";
import { cursorFor, projectPath, projects, site } from "@/lib/content";
import { stack } from "@/lib/stack";

const title = `About | ${site.name}`;

export const metadata: Metadata = {
  title,
  description: about.intro,
  openGraph: {
    title,
    description: about.intro,
    siteName: site.name,
    type: "profile",
    images: {
      // Raise the number when the image changes, so other sites fetch it again.
      url: "/opengraph-image.jpg?v=2",
      width: 2400,
      height: 1260,
      alt: "Von Bryan, developer and designer based in the Philippines",
    },
  },
};

export default function AboutPage() {
  const proud = about.proud.flatMap(
    (slug) => projects.find((p) => p.slug === slug) ?? [],
  );

  return (
    <>
      <Header />
      <Main>
        <section className="wrap about-hero pt-20 sm:pt-28">
          <div>
            <p className="label">About</p>
            <h1 className="display mt-3 text-[clamp(40px,6.4vw,62px)] leading-[1.09] tracking-[-0.034em]">
              Hello, I’m Von Bryan.
            </h1>
            <p className="mt-6 max-w-[600px] text-lg leading-[1.45] text-muted sm:text-[21px]">
              {about.intro}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-9 gap-y-3 text-[21px]">
              <a href={site.booking} className="cta">
                Book a meeting <Arrow className="size-[19px]" />
              </a>
              <a href={site.resume} download className="cta">
                Download résumé
                <Arrow className="size-[19px] rotate-90" />
              </a>
            </div>
          </div>
          <Image
            src="/about/von-bryan.webp"
            alt="Von Bryan in a red beanie"
            width={608}
            height={560}
            sizes="(max-width: 900px) 100vw, 480px"
            preload
            className="case-shot"
          />
        </section>

        <section aria-label="My story" className="wrap case-lead section">
          <div className="display grid gap-6 text-[23px] leading-[1.4] sm:text-[28px]">
            {about.story.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <dl className="self-start border-t border-line">
            {about.facts.map((fact) => (
              <div key={fact.label} className="border-b border-line py-4">
                <dt className="text-muted">{fact.label}</dt>
                <dd className="font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap section">
          <p className="label">Projects</p>
          <h2>Work I’m most proud of.</h2>
          <ul className="mt-12 grid gap-x-7 gap-y-12 sm:grid-cols-2">
            {proud.map((project) => (
              <li key={project.slug}>
                <Link
                  href={projectPath(project)}
                  data-cursor={cursorFor(project)}
                  className="about-project"
                >
                  <span className="case-shot">
                    <Image
                      src={project.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 590px"
                    />
                  </span>
                  <span className="mt-5 flex items-baseline justify-between gap-4">
                    <h3 className="text-[23px] font-medium tracking-[-0.022em]">
                      {project.name}
                    </h3>
                    {about.shipped.includes(project.slug) && (
                      <span className="text-muted">Shipped</span>
                    )}
                  </span>
                  <p className="mt-1 max-w-[520px] text-muted">
                    {project.summary}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap section">
          <p className="label">Approach</p>
          <h2>How I work.</h2>
          <ol className="mt-12 border-t border-line">
            {about.approach.map((step, i) => (
              <li key={step.name} className="about-step border-b border-line">
                <span className="text-muted tabular-nums">{i + 1}</span>
                <h3 className="display text-[23px] leading-[1.2] sm:text-[26px]">
                  {step.name}
                </h3>
                <p className="text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap section">
          <p className="label">Personal vlogs</p>
          <h2>Things I’ve learned, on video.</h2>
          <ul className="mt-12 grid gap-x-7 gap-y-10 sm:grid-cols-2">
            {about.vlogs.map((vlog) => (
              <li key={vlog.src}>
                <Video
                  className="case-shot"
                  src={vlog.src}
                  poster={vlog.poster}
                  width={1280}
                  height={720}
                  aria-label={vlog.title}
                  controls
                  playsInline
                  preload="none"
                />
                <h3 className="mt-4 text-lg font-medium">{vlog.title}</h3>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap section">
          <p className="label">Technologies</p>
          <h2>What I build with.</h2>
          <ul className="about-stack mt-12">
            {stack.map((tech) => (
              <li key={tech.name}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d={tech.path} />
                </svg>
                <span>
                  <b className="font-medium">{tech.name}</b>
                  <br />
                  <span className="text-muted">{tech.kind}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <Invite />
      </Main>
      <Footer />
    </>
  );
}
