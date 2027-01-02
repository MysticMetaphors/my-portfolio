# Von Bryan's portfolio

Landing page built with Next.js 16, React 19 and Tailwind CSS 4.

```bash
npm install
npm run dev
```

## Where things are

- `lib/content.ts`: all copy, links, services and projects
- `lib/case-studies.ts`: the text and images on each project page (`app/projects/[slug]`)
- `app/projects/page.tsx`: the grid of every project. Its order comes from `lib/content.ts`
- `app/opengraph-image.jpg` and `app/projects/opengraph-image.jpg`: the previews shown when a link is shared. Project pages use their own `-wide` image
- `lib/about.ts`: the text and videos on the About page. The résumé is `public/von-bryan-resume.pdf`
- `lib/stack.ts`: technology logos
- `app/globals.css`: colours (`--color-accent` is the accent) and the folder styles
- `components/featured-projects.tsx`: the opening strip, using [feral-blinds](https://feralui.dev/blinds), and the swipeable cards that replace it on phones
- `components/cursor-tag.tsx`: the name tag beside the mouse. Change its words with `data-cursor`; the arrow is in `app/globals.css`
- `components/project-folder.tsx` and `components/folder-front.tsx`: the zipper folder
- `components/project-wall.tsx` and `lib/wall-engine.ts`: the full-screen project wall
- `public/projects/`: two images for each project, `-wide` (2400×1600) and `-tall` (1080×1440, for phone cards and the Projects page), with the project pages' extra images in `pages/`. Replace a file with the same name to update it.

## Contact form

Messages are sent through Gmail. Set these in `.env.local` and in Vercel:

| Variable | Value |
| --- | --- |
| `EMAIL_USER` | The Gmail address that sends the message |
| `EMAIL_PASS` | A Gmail app password for that address |
| `CONTACT_TO` | Optional. Where messages go. Defaults to the email in `lib/content.ts` |

Until they are set, the form asks visitors to email directly.
