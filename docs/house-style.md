# Lita Bacus — House style

The design language of [lita.bacus.org](https://lita.bacus.org), written down so
a new page, README, or piece of writing can match the last one without
guesswork. This document describes what the site already is
([`assets/css/style.css`](../assets/css/style.css) is the source of truth for
exact values) — not an aspiration.

The system has a name in the repo: **the studio ledger**.

> **How to use this.** Foundations and Motifs are the law — follow them
> everywhere. Components describes the site as built. When a new surface isn't
> covered here, derive from Principles; don't invent a new register.

---

## 1. Principles

1. **Catalogue, don't curate loosely.** Every piece is an entry — numbered,
   dated, measured — the way an artist logs work in their own studio book, not
   the way a gallery wall label performs authority. Structure is information,
   not decoration.
2. **Two registers, never blurred.** Writing (titles, prose, the wordmark) sits
   in a serif. Record-keeping (catalog numbers, years, dimensions, medium) sits
   in monospace. A reader should be able to tell which register they're in
   without reading the words.
3. **One accent, spent on meaning.** Bottle green marks *this is a number, a
   link, a live signal* — catalog numerals, hovered titles, the domain. It
   never colors a background, a large surface, or plain body text. If
   something needs to stand out and it isn't a number or a link, it earns
   attention through size or position, not color.
4. **Plaster, not paper.** The ground is a cool, considered stone-grey — chosen
   to feel like a studio wall, not a warm cafe-latte default. Dark mode is a
   true neutral charcoal, not a tinted inversion of the accent.
5. **Flat and square.** No shadows, no rounded corners, no gradients. Structure
   is drawn with 1px hairlines and whitespace, the way ledger rules are drawn.
6. **Quiet by default.** No motion beyond what a hover or a theme toggle needs.
   Nothing slides, bounces, or reveals on scroll.

---

## 2. Foundations

### Typefaces

Three roles, three families — never mixed within a role.

```css
--serif: 'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif;
--mono:  ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
--sans:  -apple-system, 'Helvetica Neue', Arial, sans-serif;
```

- **Serif** (`.serif`) — the wordmark, every work title, page `<h1>`/`<h2>`.
  This is the "writing" register.
- **Mono** (`.mono`) — catalog numbers, years, dimensions, medium, the domain,
  the footer colophon. This is the "record-keeping" register. Every number on
  the site is monospace; no exceptions.
- **Sans** — nav links, buttons, body/description copy, UI chrome. The plain,
  unremarkable voice that gets out of the way.

These are system-font stacks for now, not licensed/self-hosted faces — see
[§6](#6-open-questions) before treating them as final.

### Type scale

| Role | Size | Weight | Family | Where |
|---|---|---|---|---|
| Hero title | `clamp(2.1rem, 5vw, 2.9rem)` | 500 | serif | homepage hero |
| Page title | `1.8rem` | 500 | serif | About, Contact `<h1>` |
| Detail title | `1.6rem` | 500 | serif | work detail `<h2>` |
| Wordmark | `1.05rem` | 500 | serif | header |
| Gallery heading | `1.1rem` | 500 | serif (title) + mono (roman numeral) | `I Photography`, etc. |
| Ledger row title | `1.02rem` | 400 | serif | each work's title |
| Body / intro | `1.02rem` | 400 | sans | hero intro, description prose |
| Nav link | `0.85rem` | 400 | sans | header nav |
| Ledger metadata | `0.75–0.85rem` | 400 | mono | catalog no., year, domain, gallery count |
| Footer | `0.75rem` | 400 | mono | colophon |

**Measure.** The page shell caps at `760px` (`.shell`), with `1.5rem` side
padding. Body copy inside the detail description caps at `58ch`; the hero
intro at `46ch`.

### Color

Four roles, defined as CSS custom properties on `:root` and swapped wholesale
for dark mode — never overridden piecemeal.

```css
:root {
  --ground: #E8E7DE;   /* plaster — page background */
  --surface: #DEDBCE;  /* one step down — used only for the placeholder-image texture */
  --ink: #26241F;      /* primary text */
  --ink-soft: #57544A; /* secondary text, metadata, nav */
  --line: #b9b4a6;     /* hairline borders */
  --accent: #2A4736;   /* bottle green — the only accent */
  --accent-ink: #F2F1EA; /* text on a solid accent fill, if ever needed */
}
```

| Role | Token | Light | Dark |
|---|---|---|---|
| Page background | `--ground` | `#E8E7DE` (plaster) | `#201F1B` (neutral charcoal) |
| Placeholder texture | `--surface` | `#DEDBCE` | `#2A2925` |
| Primary text | `--ink` | `#26241F` | `#EDEAE2` |
| Secondary text | `--ink-soft` | `#57544A` | `#A39F94` |
| Hairlines | `--line` | `#b9b4a6` | `#48453D` |
| Accent | `--accent` | `#2A4736` | `#6FA482` |

- Dark mode is triggered by `prefers-color-scheme: dark`, and can be forced
  either way with `data-theme="dark"` / `data-theme="light"` on `<html>` (see
  [`assets/js/main.js`](../assets/js/main.js)).
- **The ground is never green.** Dark mode is a neutral charcoal, deliberately
  *not* derived from the accent hue — green is reserved for things that are
  numbers or links, never for a surface. This was a specific correction made
  during design review; don't reintroduce a tinted dark background.
- Never hard-code a hex value in a component — reference the token.

### Space

- Shell width: `760px` max, `1.5rem` side padding.
- Hero: `3.2rem` top / `2.6rem` bottom.
- Gallery section: `2.4rem` vertical, each bordered by a hairline below.
- Ledger row: `0.8rem` vertical padding, hairline below every row.
- Detail page: `2.6rem` top / `3rem` bottom.

### Shape & motion

- Corners are square everywhere (`border-radius: 0`, implicit — never set).
- No box-shadows.
- No transitions currently defined beyond the browser's default; theme
  switches are instant. If motion is added later, keep it to color/opacity
  only, per [§1](#1-principles).

---

## 3. Signature motifs

- **The catalog number.** `I.1`, `II.3`, `III.2` — gallery roman numeral, dot,
  entry number. Always monospace, always in `--accent`. It's the single most
  identifying mark of the system; every list row and every detail page leads
  with one.
- **The ledger row.** A three-column grid — number, title, year — with a
  hairline below. This is the site's one layout idea, reused for every
  gallery. Don't invent a card grid or a masonry layout that abandons it.
- **The metadata line.** On a detail page, `Medium: … Dimensions: … Year: …
  Cat. no: …` — always in that order, always mono, always framed top and
  bottom by a hairline. The label is `--ink-soft`; the value is `--ink` and
  bold (`<strong>`).
- **Hover = green, not glow.** A ledger row's title turns `--accent` on hover.
  Nothing lifts, scales, or gains a shadow.
- **The back-arrow breadcrumb.** `← I. Photography` — plain text, mono,
  `--ink-soft`, turning `--accent` on hover. One per detail page, always
  pointing at the gallery it came from.

---

## 4. Components (web)

Anatomy of the building blocks [`tools/build.mjs`](../tools/build.mjs) emits.
Class names are the contract — reuse them rather than restyling.

- **Header** (`.site-header`) — wordmark left (serif, links home), nav right
  (`.site-nav`: Work / About / Contact + `.theme-toggle`). One hairline below,
  no sticky positioning.
- **Hero** (`.hero`) — serif `<h1>` (the tagline, not a name-as-headline),
  intro sentence, domain in mono. Bordered below by a hairline.
- **Gallery section** (`.gallery`) — `.gallery-head` (roman numeral + title +
  entry count) above a `.ledger` of `.ledger-row` links.
- **Ledger row** (`.ledger-row`) — the three-column grid described in
  [§3](#3-signature-motifs). Whole row is a link to the work's detail page.
- **Work detail** (`.detail`) — `.detail-back` breadcrumb, serif `<h2>` title
  with catalog number inline, `.detail-meta` metadata line, `.detail-image`
  placeholder block, description prose (`.desc`).
- **Plain page** (`.page`) — About and Contact: serif `<h1>`, sans body copy.
  No ledger, no metadata — these pages aren't catalog entries.
- **Footer** (`.site-footer`) — one line, mono: `© {name} · {domain} · the
  studio ledger`.

---

## 5. Content conventions

- **Front matter is the ledger.** Every work lives at
  `content/projects/<slug>/body.md` with `title`, `gallery`, `catalog_no`,
  `year`, `medium`, `dimensions` in front matter, and a markdown body for the
  description. The front matter *is* the metadata line — don't duplicate it
  in prose.
- **`site-content.json` is the sitemap.** Gallery order, each gallery's roman
  numeral, and which project slugs appear in which order all live there. The
  build reads it; nothing is inferred from the filesystem alone.
- **Untitled is a real placeholder, not a bug.** Until a piece has a real
  title, `Untitled` is the honest value — it's a standard art-cataloguing
  convention, not a broken build. Same for `—` standing in for an unset year
  or dimension.
- **Voice.** Plain and factual in the ledger (titles, metadata) — that's
  record-keeping, not prose. About/Contact copy can be first person and
  conversational; it's the one place on the site that isn't a catalog entry.

---

## 6. Open questions

Things this document deliberately leaves unresolved, so a future pass doesn't
mistake a placeholder for a decision:

- **Typefaces are system-font stacks**, not licensed/self-hosted webfonts. If
  the serif (currently Iowan Old Style / Palatino) should become a specific
  licensed face, that's a real design decision, not a technical afterthought —
  it's the single most characterful choice left on the table.
- **No image treatment yet.** `.detail-image` is a diagonal-stripe CSS
  placeholder. Once real photography/painting/sculpture images exist, decide
  crop ratio, whether images get a border or bleed full-width, and whether
  dark mode needs a `brightness()` filter (the source repo this project is
  modeled on does this for its photos).
- **No style-guide page.** Unlike the site this one is modeled on
  ([john.bacus.org/style/](https://john.bacus.org/style/)), there's no living
  `/style/` page rendering these tokens in the browser yet — this document is
  currently the only reference. Worth building once the token set feels
  stable.

---

## 7. Quick reference

**Do**
- Serif for titles and writing; mono for every number; sans for UI chrome and
  prose. Never mix a role's family.
- Plaster ground in light mode, neutral charcoal in dark — never a tinted
  green background.
- Green only on numbers, links, and hover states.
- Square corners, flat surfaces, 1px hairlines.
- Reference tokens (`--ink`, `--accent`, `--line`, …), never raw hex.
- Catalog number → title → year, in that column order, everywhere a ledger
  row appears.

**Don't**
- Add a second accent color or let the accent fill a background.
- Add a shadow, a rounded corner, or a gradient.
- Put a number in serif or a title in mono.
- Invent a new list layout when the ledger row already fits.
- Animate anything beyond color on hover.

---

**Where the system lives**
- Tokens & components — [`assets/css/style.css`](../assets/css/style.css)
- Behaviour — [`assets/js/main.js`](../assets/js/main.js)
- Content model — [`site-content.json`](../site-content.json),
  [`content/`](../content)
- This document — `docs/house-style.md`

*Describes the site as of July 2026. When the site changes, change this — or
better, change this first.*
