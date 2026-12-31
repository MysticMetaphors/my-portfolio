import Link from "next/link";
import { site } from "@/lib/content";

/** Closing call to action on the pages without the contact form. */
export function Invite() {
  return (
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
  );
}
