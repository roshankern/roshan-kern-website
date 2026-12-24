# roshankern.com

Roshan Kern's personal website, built with Next.js 15 (App Router), React 19, Tailwind CSS 4, MDX and three.js.

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm start       # serves the build
```

Dev writes to `.next-dev` and build writes to `.next`, so both can run at once (see `next.config.ts`).

## Where things live

- `app/cv.ts`: the home page text
- `app/components/Hero.tsx`, `Sections.tsx`: the home page layout; the profile links are in `Hero.tsx`
- `app/components/field.ts`, `MarginField.tsx`: the dots drifting in the margins
- `app/components/closing/`: the closing scene at the foot of the home page
- `app/writing/`: posts, reachable by URL only (`/writing`, `/writing/<slug>`), not linked from the home page
- `mdx-components.tsx`: styling for every Markdown element, and the figures posts can use without importing
- `app/anyderm/`: the `/anyderm` page
- `public/Roshan_Kern_CV.pdf`: the CV PDF

## Adding a post

1. Add an entry (`slug`, `title`, `date`, `description`) to `POSTS` in `app/writing/posts.ts`.
2. Create `app/writing/<slug>/` and copy in `layout.tsx` from an existing post.
3. Add `page.mdx`, starting with the lines below, then write the post in Markdown, including its title and date.

```mdx
import { postBySlug } from "../posts";

export const metadata = postBySlug("<slug>");
```

## Scripts

`scripts/closing-png.ts` renders closing-scene figures to a PNG, for checking them without a browser:

```bash
node --no-warnings --import ./scripts/ts-resolve.mjs scripts/closing-png.ts out.png helix laptop brain
```
