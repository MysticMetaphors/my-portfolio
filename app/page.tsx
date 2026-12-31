import Image from "next/image";
import { ContactForm } from "@/components/contact-form";
import { FeaturedProjects } from "@/components/featured-projects";
import { Header } from "@/components/header";
import { Arrow } from "@/components/icons";
import { ProjectFolder } from "@/components/project-folder";
import { nav, services, site, testimonial } from "@/lib/content";
import { stack } from "@/lib/stack";

export default function Home() {
  return (
    <div id="top">
      <Header />
      <main>
        <section className="wrap pt-20 sm:pt-28">
          <h1 className="display text-[clamp(40px,6.4vw,62px)] leading-[1.09] tracking-[-0.034em]">
            I <span className="text-accent">design &amp; build systems</span>
            <br className="max-sm:hidden" /> that automate businesses.
          </h1>
          <p className="mt-6 max-w-[650px] text-lg leading-[1.45] text-muted sm:text-[21px]">
            Hi, I’m Bryan, a developer and designer based in the Philippines who
            loves turning ideas into clean, functional digital experiences.
          </p>
          <a href={site.booking} className="cta mt-6 text-[21px]">
            Book a meeting <Arrow className="size-[19px]" />
          </a>
        </section>

        <FeaturedProjects />

        <ul aria-label="Technologies I use" className="wrap stack">
          {stack.map((tech) => (
            <li key={tech.name} title={tech.name}>
              <svg viewBox="0 0 24 24" role="img" aria-label={tech.name}>
                <path d={tech.path} />
              </svg>
            </li>
          ))}
        </ul>

        <section id="services" className="wrap section">
          <p className="label">Services</p>
          <h2>
            From first click
            <br />
            to finished system.
          </h2>
          <ul className="mt-13 border-t border-line">
            {services.map((service) => (
              <li key={service.name} className="border-b border-line">
                <a href="#contact" className="service">
                  <h3 className="display text-[26px] leading-[1.2] sm:text-[30px]">
                    {service.name}
                  </h3>
                  <p className="max-w-[530px] text-muted">{service.text}</p>
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="projects" className="wrap section">
          <p className="label">Projects</p>
          <h2>Things I’ve made.</h2>
          <ProjectFolder />
        </section>

        <section className="wrap section split">
          <div>
            <p className="label">Testimonial</p>
            <h2>
              See what
              <br />
              they say.
            </h2>
          </div>
          <figure>
            <blockquote className="display text-[21px] leading-[1.46] sm:text-[25px]">
              {testimonial.quote}
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-3.5 leading-[1.35]">
              <Image src={testimonial.image} alt="" width={52} height={52} className="rounded-full" />
              <span>
                <b className="font-semibold">{testimonial.name}</b>
                <br />
                <span className="text-muted">{testimonial.role}</span>
              </span>
            </figcaption>
          </figure>
        </section>

        <section id="contact" className="wrap section split">
          <div>
            <p className="label">Contact</p>
            <h2>
              Have a project
              <br />
              in mind?
            </h2>
            <p className="mt-5 mb-7 max-w-[430px] text-lg text-muted">
              I’d love to hear about it and explore how we can turn your ideas
              into a functional and engaging digital experience.
            </p>
            <a href={site.booking} className="inline-block rounded-full bg-ink px-6.5 py-3.5 font-medium text-white transition-colors hover:bg-[#33353a]">
              Book a meeting
            </a>
          </div>
          <ContactForm />
        </section>
      </main>

      <footer className="mt-24 border-t border-line sm:mt-37">
        <div className="wrap flex flex-wrap justify-between gap-10 py-12 text-muted">
          <div>
            <a href="#top" className="flex items-center gap-3 text-lg font-semibold text-ink">
              <Image src="/von-bryan.webp" alt="" width={46} height={46} className="rounded-full" />
              {site.name}
            </a>
            <ul className="mt-3.5 flex flex-wrap gap-x-6.5 gap-y-2">
              {nav.map((item) => (
                <li key={item.label}>
                  <a className="link" href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="sm:text-right">
            <a className="link text-ink" href={`mailto:${site.email}`}>{site.email}</a>
            <br />
            <a className="link" href={site.phone.href}>{site.phone.label}</a>
            <ul className="mt-3.5 flex flex-wrap gap-x-6.5 gap-y-2 sm:justify-end">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a className="link" href={s.href}>{s.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
