import { readFile, writeFile, mkdir, rm, cp, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, "dist");

const site = JSON.parse(await readFile(path.join(root, "site-content.json"), "utf8"));

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

async function readContent(dir, slug) {
  const raw = await readFile(path.join(root, "content", dir, slug, "body.md"), "utf8").catch(
    () => readFile(path.join(root, "content", dir, `${slug}.md`), "utf8")
  );
  const { data, content } = matter(raw);
  return { ...data, slug, html: marked.parse(content.trim()) };
}

function layout({ title, active, bodyHtml }) {
  const navHtml = site.site.nav
    .map((item) => {
      const isActive = active && item.label.toLowerCase() === active.toLowerCase();
      return `<a href="${item.url}"${isActive ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`;
    })
    .join("\n        ");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/assets/css/style.css" />
</head>
<body>
  <header class="site-header">
    <div class="shell">
      <p class="wordmark serif"><a href="/" style="text-decoration:none">${escapeHtml(site.site.title)}</a></p>
      <nav class="site-nav">
        ${navHtml}
        <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Toggle light and dark theme">Dark</button>
      </nav>
    </div>
  </header>

  <main class="shell">
${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="shell">
      <p class="mono">&copy; ${escapeHtml(site.site.title)} &middot; ${escapeHtml(site.site.domain)} &middot; <a href="/style/">the studio ledger</a></p>
    </div>
  </footer>

  <script src="/assets/js/main.js"></script>
</body>
</html>
`;
}

function ledgerRow(project) {
  return `        <a class="ledger-row" href="/work/${project.slug}/">
          <span class="no mono">${escapeHtml(project.catalog_no)}</span>
          <span class="ledger-row-title serif">${escapeHtml(project.title)}</span>
          <span class="yr mono">${escapeHtml(project.year || "—")}</span>
        </a>`;
}

function gallerySection(gallery, projects) {
  const rows = projects.map(ledgerRow).join("\n");
  return `    <section class="gallery" id="${gallery.id === site.galleries[0].id ? "work" : gallery.id}">
      <div class="gallery-head">
        <h2><span class="roman mono">${escapeHtml(gallery.roman)}</span><span class="serif">${escapeHtml(gallery.title)}</span></h2>
        <span class="count mono">${projects.length} ${projects.length === 1 ? "entry" : "entries"}</span>
      </div>
      <div class="ledger">
${rows}
      </div>
    </section>`;
}

function homepageHtml(galleriesWithProjects) {
  const sections = galleriesWithProjects.map(({ gallery, projects }) => gallerySection(gallery, projects)).join("\n\n");
  return `    <section class="hero">
      <h1 class="serif">${escapeHtml(site.site.tagline)}</h1>
      <p>${escapeHtml(site.site.intro)}</p>
      <p class="domain mono">${escapeHtml(site.site.domain)}</p>
    </section>

${sections}`;
}

function detailHtml(gallery, project) {
  return `    <section class="detail">
      <a class="detail-back mono" href="/#${gallery.id === site.galleries[0].id ? "work" : gallery.id}">&larr; ${escapeHtml(gallery.roman)}. ${escapeHtml(gallery.title)}</a>
      <h2 class="serif">${escapeHtml(project.title)} (${escapeHtml(project.catalog_no)})</h2>
      <div class="detail-meta mono">
        <span>Medium: <strong>${escapeHtml(project.medium || "—")}</strong></span>
        <span>Dimensions: <strong>${escapeHtml(project.dimensions || "—")}</strong></span>
        <span>Year: <strong>${escapeHtml(project.year || "—")}</strong></span>
        <span>Cat. no: <strong>${escapeHtml(project.catalog_no)}</strong></span>
      </div>
      <div class="detail-image"><span class="mono">image</span></div>
      <div class="desc">${project.html}</div>
    </section>`;
}

function pageHtml(page) {
  return `    <section class="page">
      <h1 class="serif">${escapeHtml(page.title)}</h1>
      <div>${page.html}</div>
    </section>`;
}

const COLOR_TOKENS = [
  { name: "--ground", light: "#E8E7DE", dark: "#201F1B", desc: "Page background" },
  { name: "--surface", light: "#DEDBCE", dark: "#2A2925", desc: "Placeholder-image texture" },
  { name: "--ink", light: "#26241F", dark: "#EDEAE2", desc: "Primary text" },
  { name: "--ink-soft", light: "#57544A", dark: "#A39F94", desc: "Secondary text, metadata" },
  { name: "--line", light: "#b9b4a6", dark: "#48453D", desc: "Hairline borders" },
  { name: "--accent", light: "#2A4736", dark: "#6FA482", desc: "The only accent — numbers, links, hover" },
];

const TYPE_SCALE = [
  ["Hero title", "clamp(2.1rem, 5vw, 2.9rem)", "500", "serif"],
  ["Page title", "1.8rem", "500", "serif"],
  ["Detail title", "1.6rem", "500", "serif"],
  ["Wordmark", "1.05rem", "500", "serif"],
  ["Gallery heading", "1.1rem", "500", "serif + mono"],
  ["Ledger row title", "1.02rem", "400", "serif"],
  ["Body / intro", "1.02rem", "400", "sans"],
  ["Nav link", "0.85rem", "400", "sans"],
  ["Ledger metadata", "0.75–0.85rem", "400", "mono"],
  ["Footer", "0.75rem", "400", "mono"],
];

function styleGuideHtml(exampleGallery, exampleProject) {
  const swatches = COLOR_TOKENS.map(
    (c) => `        <div class="swatch">
          <div class="swatch-fill" style="background:var(${c.name})"></div>
          <p class="swatch-name mono">${c.name}</p>
          <p class="swatch-desc">${escapeHtml(c.desc)}</p>
          <p class="swatch-hex mono">${c.light} &middot; ${c.dark}</p>
        </div>`
  ).join("\n");

  const typeRows = TYPE_SCALE.map(
    ([role, size, weight, family]) =>
      `        <tr><td>${escapeHtml(role)}</td><td class="mono">${escapeHtml(size)}</td><td class="mono">${escapeHtml(weight)}</td><td>${escapeHtml(family)}</td></tr>`
  ).join("\n");

  return `    <section class="page">
      <h1 class="serif">Style</h1>
      <p>The tokens and components behind this site, rendered with the site's own stylesheet. Toggle light/dark above to see the palette invert. Written reference: <a href="https://github.com/litabacus/lita-portfolio/blob/main/docs/house-style.md">docs/house-style.md</a>.</p>
    </section>

    <section class="styleguide-section">
      <h2 class="serif">Color</h2>
      <div class="swatch-grid">
${swatches}
      </div>
    </section>

    <section class="styleguide-section">
      <h2 class="serif">Type</h2>
      <div class="type-specimen">
        <p class="label mono">serif — hero title</p>
        <p class="serif" style="font-size:clamp(2.1rem, 5vw, 2.9rem); font-weight:500; margin:0;">Photography, painting.</p>
      </div>
      <div class="type-specimen">
        <p class="label mono">mono — catalog number, dimensions, year</p>
        <p class="mono" style="font-size:1.1rem; margin:0;">I.1 &middot; 16 &times; 20 in &middot; 2024</p>
      </div>
      <div class="type-specimen">
        <p class="label mono">sans — body / UI</p>
        <p style="font-size:1.02rem; margin:0; max-width:46ch;">Selected work is catalogued below by medium, in the order it entered the studio.</p>
      </div>
      <table class="type-table">
        <thead>
          <tr><th>Role</th><th>Size</th><th>Weight</th><th>Family</th></tr>
        </thead>
        <tbody>
${typeRows}
        </tbody>
      </table>
    </section>

    <section class="styleguide-section">
      <h2 class="serif">Components</h2>
      <p class="label mono">ledger row</p>
      <div class="ledger" style="margin-bottom:1.6rem;">
${ledgerRow(exampleProject)}
      </div>
      <p class="label mono">metadata line</p>
      <div class="detail-meta mono" style="margin-bottom:1.6rem;">
        <span>Medium: <strong>${escapeHtml(exampleProject.medium || "—")}</strong></span>
        <span>Dimensions: <strong>${escapeHtml(exampleProject.dimensions || "—")}</strong></span>
        <span>Year: <strong>${escapeHtml(exampleProject.year || "—")}</strong></span>
        <span>Cat. no: <strong>${escapeHtml(exampleProject.catalog_no)}</strong></span>
      </div>
      <p class="label mono">back-link breadcrumb</p>
      <a class="detail-back mono" href="/#work" style="margin-bottom:0;">&larr; ${escapeHtml(exampleGallery.roman)}. ${escapeHtml(exampleGallery.title)}</a>
    </section>`;
}

async function build() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const galleriesWithProjects = [];
  for (const gallery of site.galleries) {
    const projects = [];
    for (const slug of gallery.projects) {
      projects.push(await readContent("projects", slug));
    }
    galleriesWithProjects.push({ gallery, projects });
  }

  // homepage
  await writeFile(
    path.join(dist, "index.html"),
    layout({ title: `${site.site.title} — ${site.site.tagline}`, active: "Work", bodyHtml: homepageHtml(galleriesWithProjects) })
  );

  // work detail pages
  for (const { gallery, projects } of galleriesWithProjects) {
    for (const project of projects) {
      const dir = path.join(dist, "work", project.slug);
      await mkdir(dir, { recursive: true });
      await writeFile(
        path.join(dir, "index.html"),
        layout({ title: `${project.title} — ${site.site.title}`, active: "Work", bodyHtml: detailHtml(gallery, project) })
      );
    }
  }

  // about / contact pages
  for (const slug of site.aboutPages) {
    const page = await readContent("about", slug);
    const dir = path.join(dist, slug);
    await mkdir(dir, { recursive: true });
    await writeFile(
      path.join(dir, "index.html"),
      layout({ title: `${page.title} — ${site.site.title}`, active: page.title, bodyHtml: pageHtml(page) })
    );
  }

  // style guide
  const { gallery: exampleGallery, projects: exampleProjects } = galleriesWithProjects[0];
  await mkdir(path.join(dist, "style"), { recursive: true });
  await writeFile(
    path.join(dist, "style", "index.html"),
    layout({ title: `Style — ${site.site.title}`, bodyHtml: styleGuideHtml(exampleGallery, exampleProjects[0]) })
  );

  // assets
  await cp(path.join(root, "assets"), path.join(dist, "assets"), { recursive: true });

  // CNAME
  const cnamePath = path.join(root, "CNAME");
  if (await stat(cnamePath).catch(() => null)) {
    await cp(cnamePath, path.join(dist, "CNAME"));
  }

  console.log(`Built ${galleriesWithProjects.flatMap((g) => g.projects).length} work pages, ${site.aboutPages.length} about pages -> dist/`);
}

await build();
