# lita.bacus.org

Source for Lita Bacus' portfolio. Static HTML/CSS/JS, built from Markdown by a
small Node script (`tools/build.mjs`), deployed to GitHub Pages. No framework,
no CMS, no external image host — content and images live in this repo.

Design direction: "the studio ledger" — plaster/charcoal ground, a dark green
accent, a serif for titles and monospace for every number (catalog numbers,
dimensions, years), so writing and record-keeping read as distinct registers.
Full reference: [`docs/house-style.md`](docs/house-style.md).

## One-time setup

```sh
npm install
```

## Preview locally

```sh
npm run dev      # builds dist/ and serves it on http://localhost:8000
```

## Repo layout

```
.
├── site-content.json          # site title/nav + gallery order (which projects, in which order)
├── content/
│   ├── projects/<slug>/body.md   # one piece: front matter (title, gallery, catalog_no,
│   │                              # year, medium, dimensions) + a markdown description
│   └── about/<slug>.md           # About and Contact page bodies
├── assets/
│   ├── css/style.css           # the ledger design system (light/dark via CSS variables)
│   ├── js/main.js              # theme toggle
│   └── images/                 # add your image files here
├── tools/build.mjs             # static-site generator — reads content/, writes dist/
├── dist/                       # build output (gitignored, regenerated each build)
└── .github/workflows/deploy.yml # GitHub Pages deploy on push to main
```

## Adding a piece of work

1. Add an entry to the relevant gallery's `projects` array in `site-content.json`
   (the array order is the display order).
2. Create `content/projects/<slug>/body.md`:

   ```md
   ---
   title: Piece title
   gallery: photography       # must match a gallery id in site-content.json
   catalog_no: I.4
   year: 2024
   medium: Gelatin silver print
   dimensions: 16 × 20 in
   ---

   Description of the piece.
   ```

3. Drop the image in `assets/images/` and reference it from the body markdown,
   or swap it in for the placeholder block in `tools/build.mjs`'s `detailHtml`
   once you're ready to wire up real images.
4. `npm run build` to regenerate `dist/`.

## Editing About / Contact

Edit `content/about/about.md` or `content/about/contact.md` directly — each is
just a title (front matter) and a Markdown body.

## Adding a new gallery

Add an entry to `galleries` in `site-content.json` with `id`, `roman` (its
catalog numeral), `title`, and a `projects` array. The build picks it up
automatically; give at least one project a `catalog_no` starting with the same
numeral for consistency.

## Deploying

Push to `main`. `.github/workflows/deploy.yml` builds and deploys `dist/` to
GitHub Pages automatically. In the repo's Settings → Pages, set the source to
"GitHub Actions", and set the custom domain to `lita.bacus.org` (the `CNAME`
file here is a mirror of that setting — GitHub regenerates it from the Pages
UI on each deploy, so keep them in sync).
