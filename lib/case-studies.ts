export type Shot = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  /** Keeps a wide strip readable on phones by letting it scroll sideways. */
  wide?: boolean;
};

export type Section = {
  heading: string;
  text?: string[];
  list?: { title?: string; text: string }[];
  /** Shown under the section. Two sit side by side, unless stacked. */
  shots?: Shot[];
  stacked?: boolean;
  /** Silent screen recording, with the still shown before it plays. */
  video?: Shot & { poster: string };
};

export type CaseStudy = {
  /** Opening paragraph beside the facts. */
  lead: string;
  facts: { label: string; value: string }[];
  link?: { label: string; href: string };
  sections: Section[];
  note?: string;
};

/** The project pages, keyed by the project's `slug` in content.ts. */
export const caseStudies: Record<string, CaseStudy> = {
  "the-draft": {
    lead: "The Draft gives Filipino writer Levi one home for his work, and gives the 150k+ people who follow him a place to take part. Readers come for his stories and ideas, then stay to join the community around them.",
    facts: [
      { label: "Type", value: "Writing and community platform" },
      { label: "My role", value: "UI/UX design, full-stack development" },
      { label: "Built with", value: "Next.js, Supabase" },
    ],
    link: { label: "Visit thedraft.work", href: "https://thedraft.work/" },
    sections: [
      {
        heading: "The writing comes first",
        text: [
          "Levi’s words are the reason people visit, so the interface stays out of their way. Clean layouts keep attention on the page being read, while the ways to respond and join in stay close at hand.",
        ],
        stacked: true,
        shots: [
          {
            src: "/projects/pages/the-draft-home.webp",
            width: 2400,
            height: 1600,
            alt: "The stories section of The Draft’s home page on a laptop",
            caption: "Home, with Levi’s novels and stories",
          },
          {
            src: "/projects/pages/the-draft-sari-sari.webp",
            width: 2400,
            height: 1600,
            alt: "The Sari-Sari page of The Draft on a laptop, showing three story covers",
            caption: "Sari-Sari, a collection of novels, poetry and ongoing stories",
          },
        ],
      },
      {
        heading: "My role",
        text: [
          "I handled the project from end to end: all of the UI/UX design and all of the full-stack development.",
          "I built it with Next.js and Supabase, with one aim for both sides of the platform. Publishing should feel effortless for the writer, and reading should feel effortless for everyone else.",
        ],
        stacked: true,
        shots: [
          {
            src: "/projects/pages/the-draft-letters.webp",
            width: 2400,
            height: 1600,
            alt: "The Letters page of The Draft on a laptop, with a search bar and cards of readers’ letters",
            caption: "Letters, where readers leave messages for others",
          },
          {
            src: "/projects/pages/the-draft-gallery.webp",
            width: 2400,
            height: 1600,
            alt: "The Gallery page of The Draft on a laptop, showing Levi’s photos",
            caption: "Gallery, a page for Levi’s photos",
          },
        ],
      },
    ],
  },
  polysphere: {
    lead: "Polysphere is a single workspace for businesses that run more than one brand. It brings every brand’s conversations and social media together, with AI to help with the replies.",
    facts: [
      { label: "Type", value: "SaaS platform" },
      { label: "Focus", value: "AI agent, CRM, social media" },
      { label: "Status", value: "Live" },
    ],
    link: {
      label: "Visit polysphere.autos",
      href: "https://www.polysphere.autos/",
    },
    sections: [
      {
        heading: "Many brands, one place",
        text: [
          "Looking after several companies usually means several inboxes, several social accounts and a lot of switching between them. Polysphere puts them behind one interface, so a team can move from one brand to the next without leaving the page.",
        ],
      },
      {
        heading: "What it brings together",
        list: [
          {
            title: "Conversations",
            text: "Messages from every brand arrive in one shared workspace.",
          },
          {
            title: "AI replies",
            text: "Personalized responses are automated, so customers aren’t left waiting.",
          },
          {
            title: "Social publishing",
            text: "Posts for each brand are managed from the same place as its messages.",
          },
        ],
        video: {
          src: "/projects/pages/polysphere-tour.mp4",
          poster: "/projects/pages/polysphere-tour.webp",
          width: 1280,
          height: 720,
          alt: "Screen recording scrolling through the Polysphere website",
          caption: "A tour of the Polysphere website",
        },
      },
    ],
  },
  optiq: {
    lead: "Optiq reads a website the way search engines and AI assistants do. It scores what it finds, puts the problems in order, and explains how to fix each one, so the people looking after a site know where to start.",
    facts: [
      { label: "Type", value: "SaaS platform" },
      { label: "Focus", value: "SEO, AI search, web analytics" },
      { label: "Built with", value: "Next.js, Supabase, Tailwind CSS" },
      { label: "Status", value: "Live, in beta" },
    ],
    link: { label: "Visit optiqseo.com", href: "https://optiqseo.com/" },
    sections: [
      {
        heading: "What to fix first",
        text: [
          "An SEO report can easily turn into a long list with no clear starting point. Optiq gives each website a score out of 100, then lists the issues with the worst at the top.",
          "Every issue names the pages it affects, says why it matters and explains how to fix it.",
        ],
        shots: [
          {
            src: "/projects/pages/optiq-seo-audit.webp",
            wide: true,
            width: 1574,
            height: 802,
            alt: "An Optiq SEO audit with four scores above a list of issues marked high, medium and low",
            caption: "An SEO audit, with the most serious issues first",
          },
        ],
      },
      {
        heading: "Beyond the search results",
        text: [
          "People now ask AI assistants the questions they used to type into Google. Optiq gives that its own score, based on whether AI search can reach a site, read it and tell who is behind it.",
          "Visits and page speed are tracked beside the audits. The analytics use no cookies.",
        ],
        shots: [
          {
            src: "/projects/pages/optiq-geo-intelligence.webp",
            width: 900,
            height: 896,
            alt: "A table of AI crawlers, such as OAI-SearchBot and PerplexityBot, and what each is used for",
            caption: "The AI crawlers Optiq checks for",
          },
          {
            src: "/projects/pages/optiq-traffic-analytics.webp",
            width: 724,
            height: 844,
            alt: "Panels listing a website’s top pages, traffic sources and visitor countries",
            caption: "Where visitors come from",
          },
        ],
      },
      {
        heading: "Made for client work",
        list: [
          {
            title: "Client reports",
            text: "Results can be sent as a PDF, Word or Excel file, or opened on a private page without an account.",
          },
          {
            title: "Automatic audits",
            text: "Active websites are checked again every 7 days.",
          },
          {
            title: "Alerts",
            text: "A notice appears when a website goes down or a score falls.",
          },
        ],
      },
    ],
  },
  travago: {
    lead: "A travel website can look beautiful and still lose the booking. TravaGo is a fictional agency I created to explore how better structure turns visitors into leads.",
    facts: [
      { label: "Type", value: "Concept project" },
      { label: "Focus", value: "Lead generation, conversion" },
      { label: "Designed in", value: "Figma" },
    ],
    sections: [
      {
        heading: "The problem",
        text: [
          "On a poorly structured website, visitors can’t tell what is on offer or what to do next. They look around and leave, and the business never learns they were interested.",
        ],
      },
      {
        heading: "The approach",
        text: ["I designed the landing page as a funnel, where each part has a job."],
        list: [
          {
            title: "Strategic structure",
            text: "The page opens with the promise, gives reasons to trust the agency, then shows the destinations.",
          },
          {
            title: "Clear messaging",
            text: "Short headlines say what TravaGo takes care of, so the traveler can picture the trip.",
          },
          {
            title: "Well-placed calls to action",
            text: "“Book now” sits in the header and again right under the main headline.",
          },
        ],
        shots: [
          {
            src: "/projects/pages/travago-landing.webp",
            width: 1773,
            height: 2686,
            alt: "TravaGo landing page with a waterfall photo, reasons to choose the agency and its destinations",
          },
        ],
      },
      {
        heading: "Type and color",
        text: [
          "White and charcoal keep the page clean and high in contrast, so the destination photography takes center stage.",
          "Oswald gives headlines a confident structure, Cal Sans adds a modern, geometric feel, and Poppins keeps longer text friendly and easy to read.",
        ],
        shots: [
          {
            src: "/projects/pages/travago-style.webp",
            width: 1800,
            height: 1754,
            alt: "TravaGo typeface, white and charcoal palette, and logo",
          },
        ],
      },
    ],
  },
  quantumn: {
    lead: "Quantumn is a fictional technology company that helps businesses work smarter and grow. I designed its identity and website to feel innovative and forward-thinking, and still be easy to trust.",
    facts: [
      { label: "Type", value: "Concept project" },
      { label: "Focus", value: "Funnel, website design" },
      { label: "Designed in", value: "Figma" },
    ],
    sections: [
      {
        heading: "The idea",
        text: [
          "Technology companies often explain what they build and forget to say why it matters. Quantumn starts with what a business gains, and lets the design carry the feeling of a modern tech brand.",
        ],
      },
      {
        heading: "The approach",
        list: [
          {
            title: "Strategic messaging",
            text: "The copy talks about the visitor’s business first, from building a website to streamlining operations.",
          },
          {
            title: "A clear path",
            text: "Each service is introduced through the problem it solves, and a way to get started is never far away.",
          },
          {
            title: "One visual identity",
            text: "The logo, type and glowing gradients repeat across the page, so every section belongs to the same brand.",
          },
        ],
        shots: [
          {
            src: "/projects/pages/quantumn-landing.webp",
            width: 1773,
            height: 2686,
            alt: "Quantumn landing page with a dark orange gradient, an introduction and a row of services",
          },
        ],
      },
      {
        heading: "Type and color",
        text: [
          "A persimmon red brings energy and points to what matters. Charcoal grounds it and keeps the brand professional.",
          "IBM Plex Sans Hebrew sets the large headlines, with Cal Sans and Poppins supporting it.",
        ],
        shots: [
          {
            src: "/projects/pages/quantumn-style.webp",
            width: 1800,
            height: 1773,
            alt: "Quantumn typeface, charcoal and persimmon red palette, and logo",
          },
        ],
      },
    ],
  },
  "e-commerce-website-design": {
    lead: "A growing aquarium and aquascaping shop wanted to reach customers beyond its local area. I redesigned its website to look more professional, work better on every screen and turn more visitors into customers.",
    facts: [
      { label: "Type", value: "Client work" },
      { label: "My role", value: "UI/UX redesign, prototype" },
      { label: "Designed in", value: "Figma" },
    ],
    sections: [
      {
        heading: "The goal",
        text: [
          "The shop already had a website, but wanted it to bring in more business. The redesign had to give potential customers a clearer, more engaging experience, with conversion in mind throughout.",
        ],
      },
      {
        heading: "What wasn’t working",
        list: [
          { text: "The layout didn’t adapt well to different screen sizes." },
          { text: "The style felt outdated, and layouts changed from section to section." },
          { text: "The messaging didn’t make the offer clear." },
          { text: "Too many colors were competing for attention." },
        ],
      },
      {
        heading: "What I changed",
        list: [
          {
            title: "Kept what customers knew",
            text: "I redesigned the landing page around its existing core structure.",
          },
          {
            title: "Made it easier to follow",
            text: "A stronger visual hierarchy and more structured layouts guide people through the content.",
          },
          {
            title: "Designed for every screen",
            text: "Responsive layouts replaced the ones that broke on smaller devices.",
          },
          {
            title: "Showed the finished idea",
            text: "A high-fidelity static prototype let the client see the redesign before it was built.",
          },
        ],
      },
      {
        heading: "Brand and UI style guide",
        text: [
          "One consistent set of styles replaced the mix of colors and layouts, so new pages can match the rest of the site.",
        ],
        shots: [
          {
            src: "/projects/pages/e-commerce-style.webp",
            width: 1272,
            height: 851,
            alt: "Style guide with green, blue and black colors, rounded corners, type samples and buttons",
          },
        ],
      },
      {
        heading: "The result",
        text: [
          "The shop now has a design that presents its brand clearly, is easier to use and gives it a more professional base for reaching customers further away.",
        ],
        shots: [
          {
            src: "/projects/pages/e-commerce-before.webp",
            width: 1300,
            height: 3555,
            alt: "The shop’s landing page before the redesign",
            caption: "Before",
          },
          {
            src: "/projects/pages/e-commerce-after.webp",
            width: 1300,
            height: 4330,
            alt: "The shop’s landing page after the redesign",
            caption: "After",
          },
        ],
      },
    ],
  },
  "aurora-iems": {
    lead: "Independent tutors, ESL teachers and coaches do much more than teach. Aurora is a mobile app that brings their schedule, lessons, student records and notes into one place, and is designed to work offline first.",
    facts: [
      { label: "Type", value: "Mobile application" },
      { label: "My role", value: "UI/UX design, full development" },
      { label: "Built with", value: "React Native, Expo, SQL" },
    ],
    link: {
      label: "View on GitHub",
      href: "https://github.com/MysticMetaphors/IEMS",
    },
    note: "Aurora is still in development. Offline features and data sync are being built and may not fully work yet.",
    sections: [
      {
        heading: "The problem",
        list: [
          {
            title: "Scattered tools",
            text: "Daily work is split between separate apps and spreadsheets.",
          },
          {
            title: "Records that are hard to manage",
            text: "Student information ends up spread over many files.",
          },
          {
            title: "Scheduling that gets expensive",
            text: "Many tools need a paid plan once the number of students grows.",
          },
          {
            title: "No connection, no access",
            text: "Few options are useful without the internet.",
          },
        ],
      },
      {
        heading: "The solution",
        text: [
          "Aurora replaces that patchwork with one app. Educators can plan their week, prepare lessons, look up a student, take notes and handle class issues without switching tools.",
          "It’s being built offline first, with a database designed so that online sync can be added later.",
        ],
        shots: [
          {
            src: "/projects/pages/aurora-dashboard.webp",
            width: 2400,
            height: 1600,
            alt: "Aurora’s dashboard on a phone, with completed classes, students and today’s classes",
            caption: "Dashboard, with the day’s classes and totals",
          },
        ],
      },
      {
        heading: "My contribution",
        list: [
          {
            title: "Development",
            text: "I’m building the whole app from the ground up with React Native and Expo.",
          },
          {
            title: "Design",
            text: "I designed the interface in Figma, with a minimal layout and soft, light colors that feel comfortable for educators of any age.",
          },
          {
            title: "Database",
            text: "I designed the schema with future sync in mind, so student and teaching records stay organized and separate.",
          },
          {
            title: "Workflow",
            text: "I brought scheduling, lessons, records and notes together in one interface.",
          },
        ],
        shots: [
          {
            src: "/projects/pages/aurora-assistant.webp",
            width: 1600,
            height: 2000,
            alt: "Aurora’s AI assistant on a phone, greeting the educator above a box to ask something",
            caption: "AI assistant, for scheduling, moving classes and writing",
          },
          {
            src: "/projects/pages/aurora-scheduling.webp",
            width: 1600,
            height: 2000,
            alt: "Aurora’s schedule on a phone, with classes as coloured blocks across three days",
            caption: "Scheduling, with the week’s classes at a glance",
          },
          {
            src: "/projects/pages/aurora-bookings.webp",
            width: 1600,
            height: 2000,
            alt: "Aurora’s bookings on a phone, with one request open and buttons to reject or accept it",
            caption: "Bookings, where requests are accepted or rejected",
          },
          {
            src: "/projects/pages/aurora-classes.webp",
            width: 1600,
            height: 2000,
            alt: "Aurora’s class list on a phone, with a status icon beside each class",
            caption: "Classes, each with its status",
          },
          {
            src: "/projects/pages/aurora-attendance.webp",
            width: 1600,
            height: 2000,
            alt: "Aurora’s attendance list on a phone, with a status icon for each student",
            caption: "Attendance, recorded for every class",
          },
          {
            src: "/projects/pages/aurora-students.webp",
            width: 1600,
            height: 2000,
            alt: "Aurora’s student list on a phone, with a search bar and a button to add a student",
            caption: "Students, searchable by name",
          },
          {
            src: "/projects/pages/aurora-sign-in.webp",
            width: 1600,
            height: 2000,
            alt: "Aurora’s sign-in screen on a phone, under a painting of northern lights",
            caption: "Sign in",
          },
          {
            src: "/projects/pages/aurora-billing.webp",
            width: 1600,
            height: 2000,
            alt: "Aurora’s billing screen on a phone, with the current plan, usage and four plans",
            caption: "Billing, with plans and usage",
          },
        ],
      },
    ],
  },
};
