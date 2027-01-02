import Image from "next/image";
import Link from "next/link";
import { nav, site } from "@/lib/content";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line sm:mt-37">
      <div className="wrap flex flex-wrap justify-between gap-10 py-12 text-muted">
        <div>
          <Link href="/#top" className="flex items-center gap-3 text-lg font-semibold text-ink">
            <Image src="/von-bryan.webp" alt="" width={46} height={46} className="rounded-full" />
            {site.name}
          </Link>
          <ul className="mt-3.5 flex flex-wrap gap-x-6.5 gap-y-2">
            {nav.map((item) => (
              <li key={item.label}>
                <Link className="link" href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:text-right">
          <a className="link text-ink" href={`mailto:${site.email}`}>{site.email}</a>
          <br />
          <a className="link" href={site.phone.href}>{site.phone.label}</a>
          <ul className="-mx-3 mt-1.5 flex flex-wrap md:justify-end">
            {site.socials.map((s) => (
              <li key={s.label}>
                <a
                  className="link grid size-11 place-items-center"
                  href={s.href}
                  aria-label={s.label}
                  data-cursor={s.label}
                >
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
                    <path d={s.path} />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
