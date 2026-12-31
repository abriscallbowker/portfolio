# Alex Briscall Bowker’s portfolio

The source for [alexbowker.com](https://alexbowker.com). The site uses Next.js and stores its content, images, videos and fonts in this repository. No CMS account or environment variables are needed.

## Development

Use Node.js 22.21 or later.

```sh
npm ci
npm run dev
```

Open the URL printed by Next.js. The launcher uses the first free port from 3000, or one of the ten ports starting at `CONDUCTOR_PORT` in a managed workspace. Use `npm run dev -- --port 4000` to choose another starting port.

Run `npm run build` to generate the production pages and `npm start` to serve them.

Use npm and commit `package-lock.json` with dependency changes. Run `npm audit` to check the locked packages. Dependabot checks npm and the optional Python font tools weekly. After a Next.js update, test rapid tab switches and back navigation because `components/frozen-router.tsx` uses a private router context to preserve exiting content.

To regenerate Portfolio Sans, install the font tools in a Python virtual environment with `python3 -m pip install -r scripts/requirements.txt`, then run `python3 scripts/prepare-inter.py`. The site build uses the committed font.

## Editing content

- **Writing** — Each article has its own folder under `content/writing/`. Edit the article’s `index.ts` and keep its images alongside it. For a new post, copy a folder, set a unique slug and an ISO publication date, then import the article in `content/writing/index.ts` and add it to the array. Posts are sorted by publication date.
- **Formatting** — Use strings for paragraphs and arrays for inline links or emphasis. See `content/writing/ds/index.ts` for examples of headings and videos, and `content/writing/jelly/index.ts` for images and numbered lists. Keep existing heading IDs stable so shared links still work.
- **Work** — Edit `content/work/index.ts` in display order. Import each image from the same folder and set `gallery` to the corresponding article media.

Content changes go live when the site is rebuilt and deployed.

## Media

Keep original images alongside the article or work that uses them. Next.js generates responsive AVIF and WebP versions for article images, thumbnails and carousel cards.

For article videos, keep the source in `content/originals/videos/<slug>/`. Export a muted H.264 MP4 with fast start enabled for playback. Aim for at least twice the article width (608 CSS pixels) when the source allows. Check fine text and the loop timing against the original.

1. Name the web copy `public/videos/<slug>/<name>.<hash>.mp4`. Use the first 12 lowercase characters of the web copy’s SHA-256 digest. On macOS, run `shasum -a 256 clip.mp4 | cut -c 1-12`.
2. Set the video block’s `src` to `/videos/<slug>/<name>.<hash>.mp4` and set `width` and `height` to the web copy’s pixel dimensions. The page reserves that space before playback starts.
3. When replacing a video, update the hash and the article reference together. Browsers can cache each hashed URL for one year.

## Import archive

`content/archive/media.csv` records the paths, original filenames, byte counts and SHA-1 checksums of all 114 images and 32 videos at import. All 146 originals matched their uploads. This inventory is a snapshot. The site reads the article and work files directly.

`content/archive/` holds media unused by published pages. Git and Vercel ignore the archive, `content/originals/` and `content/private/`. Fresh clones contain the files needed to run the site.

The migration worktree also contains a private backup of unpublished entries and their media references in `content/private/drafts.json`. Back up all three ignored folders privately before removing the worktree.
