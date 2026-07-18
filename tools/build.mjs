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
      <p class="mono">&copy; ${escapeHtml(site.site.title)} &middot; ${escapeHtml(site.site.domain)} &middot; the studio ledger</p>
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
