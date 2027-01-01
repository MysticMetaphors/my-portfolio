export const site = {
  name: "Von Bryan",
  title: "Von Bryan | Full-Stack Developer & UI/UX Designer",
  description:
    "Developer and designer based in the Philippines. I design and build systems that automate businesses.",
  email: "vonbanalbryan18v@gmail.com",
  phone: { label: "+63 960 687 4147", href: "tel:+639606874147" },
  booking: "https://cal.com/von-bryan-banal-icmjdv",
  resume: "/von-bryan-resume.pdf",
  socials: [
    { label: "WhatsApp", href: "https://wa.me/639606874147" },
    { label: "Behance", href: "https://www.behance.net/vonbryanbaal" },
    { label: "Facebook", href: "https://www.facebook.com/vonbryan.banal.1/" },
    { label: "Discord", href: "https://discord.com/users/myst1cmetaph0rs" },
    { label: "GitHub", href: "https://github.com/MysticMetaphors" },
  ],
};

export const nav = [
  { label: "Home", href: "/#top" },
  { label: "Services", href: "/#services" },
  { label: "Projects", href: "/#projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
];

export const services = [
  {
    name: "Funnel",
    text: "Driving traffic to a site that doesn’t convert? I design custom funnels that guide visitors straight to booking a call with you.",
  },
  {
    name: "Website Development",
    text: "Need a website that performs and looks professional? I build modern, responsive websites tailored to your needs.",
  },
  {
    name: "Web Design",
    text: "Struggling with a confusing interface? I design intuitive website and mobile experiences focused on usability.",
  },
  {
    name: "Custom System",
    text: "Need a custom system that fits your operations? I can implement features that fit your needs.",
  },
  {
    name: "AI Integration",
    text: "Looking to make tasks smarter and faster? I integrate AI into your existing systems and workflows.",
  },
  {
    name: "SEO & GEO",
    text: "Not getting found online? I optimize your website to improve visibility and search rankings.",
  },
];

/** Every project `image` is this size. */
export const PROJECT_IMAGE = { width: 2400, height: 1600 };

export type Project = {
  name: string;
  shortName?: string;
  tags: string;
  summary: string;
  /** 3:2, `PROJECT_IMAGE` pixels. */
  image: string;
  /** 3:4, for the tall phone cards. */
  portrait: string;
  /** The page is /projects/<slug>, written in case-studies.ts. */
  slug: string;
};

export const projects: Project[] = [
  {
    name: "The Draft",
    tags: "Community, NextJS, Supabase",
    summary:
      "A writing platform for Filipino writer Levi, connecting his 150k+ followers through stories, ideas, and community interaction.",
    image: "/projects/the-draft-wide.webp",
    portrait: "/projects/the-draft-tall.webp",
    slug: "the-draft",
  },
  {
    name: "Polysphere",
    tags: "AI Agent, CRM, SaaS",
    summary:
      "An AI-powered platform for managing multiple brands’ communications and social media in one place.",
    image: "/projects/polysphere-wide.webp",
    portrait: "/projects/polysphere-tall.webp",
    slug: "polysphere",
  },
  {
    name: "Optiq",
    tags: "SEO, SaaS, NextJS",
    summary:
      "A tool that checks how well search engines and AI assistants can read a website, and shows what to fix first.",
    image: "/projects/optiq-wide.webp",
    portrait: "/projects/optiq-tall.webp",
    slug: "optiq",
  },
  {
    name: "TravaGo",
    tags: "Figma, Funnel, CRO",
    summary:
      "A fictional travel agency concept focused on generating leads through better website design and structure.",
    image: "/projects/travago-wide.webp",
    portrait: "/projects/travago-tall.webp",
    slug: "travago",
  },
  {
    name: "Quantumn",
    tags: "Figma, Funnel, Website Design",
    summary:
      "A fictional tech company focused on smart digital solutions and modern web experiences.",
    image: "/projects/quantumn-wide.webp",
    portrait: "/projects/quantumn-tall.webp",
    slug: "quantumn",
  },
  {
    name: "E-commerce Website Design",
    shortName: "E-commerce",
    tags: "Figma, CRO, UI/UX Design",
    summary:
      "A redesign of a client’s current website, built to convert and to put UI/UX first.",
    image: "/projects/e-commerce-wide.webp",
    portrait: "/projects/e-commerce-tall.webp",
    slug: "e-commerce-website-design",
  },
  {
    name: "Aurora (IEMS)",
    shortName: "Aurora",
    tags: "React Native, Expo, SQL",
    summary:
      "An offline-first mobile app that helps independent educators manage their daily tasks in one place.",
    image: "/projects/aurora-wide.webp",
    portrait: "/projects/aurora-tall.webp",
    slug: "aurora-iems",
  },
];

/** What the tag beside the mouse says over a link to the project. */
export const cursorFor = (project: Project) =>
  `View ${project.shortName ?? project.name}`;

export const projectPath = (project: Project) => `/projects/${project.slug}`;

export const testimonial = {
  quote:
    "I love the site. I’ve actually been planning to build something like that for a long time, ever since I got into Computer Science, but I never got around to doing it. I really admire how it works, and I was touched—not only by the messages posted there—but also by your effort as developers. You met expectations (even exceeded them, actually, since there are extra features). And lastly, I really appreciate how open you guys were to making adjustments.",
  name: "Mark Manalo",
  role: "Writer & Influencer",
  image: "/mark-manalo.webp",
};
