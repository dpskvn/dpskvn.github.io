// Reads posts/*.md, renders each to blog/<slug>/index.html, rebuilds blog/index.html,
// and refreshes the "latest writing" section on the homepage (between the BLOG_POSTS markers).

const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");

const ROOT = path.join(__dirname, "..");
const POSTS_DIR = path.join(ROOT, "posts");
const BLOG_DIR = path.join(ROOT, "blog");
const HOME_FILE = path.join(ROOT, "index.html");
const SITE_URL = "https://paskvan.eu";

const STATIC_PAGES = [
  "/",
  "/blog/",
  "/projects/walletcast/",
  "/projects/walletcast/support/",
  "/projects/walletcast/privacy/",
  "/projects/svgynths/",
  "/projects/lcxl3-bridge/",
  "/projects/pathogen/",
  "/projects/polybius-iii/",
  "/projects/polybius-iii/support/",
  "/projects/polybius-iii/privacy/",
  "/projects/changes/",
  "/projects/changes/support/",
  "/projects/changes/privacy/",
];

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

function loadPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const slug = file.replace(/\.md$/, "");
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
      const { data, content } = matter(raw);
      if (!data.title || !data.date) {
        throw new Error(`posts/${file} is missing required front matter: title and date`);
      }
      return {
        slug,
        title: data.title,
        date: data.date,
        description: data.description || "",
        tags: data.tags || [],
        html: marked.parse(content),
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function headerNav() {
  return `    <header class="site-header">
        <div class="wrap">
            <a class="brand" href="/">
                <img class="brand__mark" src="/assets/logo.svg" alt="" width="44" height="44" />
                <span>
                    <span class="brand__name">Dino Paškvan</span>
                    <span class="brand__role">Systems engineer · Developer</span>
                </span>
            </a>
            <nav class="keys" aria-label="Primary">
                <a class="key" href="/#work">Work</a>
                <a class="key" href="/blog/" aria-current="page">Writing</a>
                <a class="key" href="https://github.com/dpskvn" rel="me noopener">GitHub</a>
                <a class="key" href="https://www.linkedin.com/in/dpaskvan/" rel="me noopener">LinkedIn</a>
                <button id="theme-toggle" class="key" type="button" aria-label="Toggle dark mode">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                        stroke-linejoin="round" aria-hidden="true">
                        <path d="M12 2v8" />
                        <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                    </svg>
                </button>
            </nav>
        </div>
    </header>`;
}

function footer() {
  return `    <footer class="site-footer">
        <div class="wrap">
            <span>&copy; 2026 Dino Paškvan</span>
            <a href="/feed.xml">RSS</a>
        </div>
    </footer>`;
}

function page({ title, description, url, body }) {
  const desc = description || "Notes on systems and software.";
  return `<!doctype html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} | Dino Paškvan</title>
    <meta name="description" content="${desc}" />
    <link rel="icon" type="image/svg+xml" href="/assets/logo.svg" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${title} | Dino Paškvan" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:url" content="${url}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${title} | Dino Paškvan" />
    <meta name="twitter:description" content="${desc}" />
    <link rel="alternate" type="application/rss+xml" title="Dino Paškvan's Blog" href="/feed.xml" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
        href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Semi+Condensed:wght@500;600&display=swap"
        rel="stylesheet" />
    <script>
        (function () {
            var t = localStorage.getItem("theme");
            if (!t) t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
            if (t === "dark") document.documentElement.classList.add("dark");
        })();
    </script>
    <link rel="stylesheet" href="/css/style.css" />
</head>

<body>
${headerNav()}

${body}

${footer()}
    <script src="/assets/site.js" defer></script>
</body>

</html>
`;
}

// Posts are side B of the tape: newest first, B1 at the top.
const trackNumber = (index) => `B${index + 1}`;

function postPage(post, index) {
  const tagList = post.tags.length ? `\n                    <p class="tags">${post.tags.join(" &middot; ")}</p>` : "";
  const body = `    <main class="wrap page">
        <header class="liner-head liner-head--compact">
            <span class="stripes" aria-hidden="true"></span>
            <div class="liner-head__body">
                <div class="liner-head__text">
                    <p class="eyebrow">Side B &middot; Track ${trackNumber(index)} &middot; ${formatDate(post.date)}</p>
                    <h1 class="liner-title">${post.title}</h1>${post.description ? `\n                    <p class="liner-sub">${post.description}</p>` : ""}
                </div>
            </div>
        </header>

        <article class="doc rich">
${post.html}${tagList}
        </article>

        <nav class="trackbar" aria-label="Writing">
            <a class="key" href="/blog/">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 6v12l-8-6zM21 6v12l-8-6z" /></svg>Side B
            </a>
        </nav>
    </main>`;
  return page({
    title: post.title,
    description: post.description,
    url: `https://paskvan.eu/blog/${post.slug}/`,
    body,
  });
}

function postRow(post, index) {
  return `                    <li>
                        <a class="track" href="/blog/${post.slug}/">
                            <span class="track__num">${trackNumber(index)}</span>
                            <span class="track__text">
                                <span class="track__name">${post.title}</span>${post.description ? `\n                                <span class="track__desc">${post.description}</span>` : ""}
                            </span>
                            <span class="track__count">${formatDate(post.date)}</span>
                        </a>
                    </li>`;
}

const BLANK_ROW = `                    <li class="track track--blank">Blank tape. Nothing recorded yet.</li>`;

function blogIndexPage(posts) {
  const rows = posts.length ? posts.map((p, i) => postRow(p, i)).join("\n") : BLANK_ROW;
  const body = `    <main class="wrap page">
        <header class="liner-head liner-head--compact">
            <span class="stripes" aria-hidden="true"></span>
            <div class="liner-head__body">
                <div class="liner-head__text">
                    <p class="eyebrow">Side B</p>
                    <h1 class="liner-title">Writing</h1>
                    <p class="liner-sub">Notes on systems and software.</p>
                </div>
            </div>
        </header>

        <section class="jcard" aria-label="Posts">
            <div class="jcard__body">
                <div class="jcard__head">
                    <h2>Track list</h2>
                    <a class="caps" href="/feed.xml">RSS</a>
                </div>
                <ol class="tracks">
${rows}
                </ol>
            </div>
        </section>

        <nav class="trackbar" aria-label="Tracks">
            <a class="key" href="/#work">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 6v12l-8-6zM21 6v12l-8-6z" /></svg>Side A
            </a>
        </nav>
    </main>`;
  return page({ title: "Blog", description: "Notes on systems and software.", url: "https://paskvan.eu/blog/", body });
}

function updateHomepage(posts) {
  const html = fs.readFileSync(HOME_FILE, "utf8");
  const latest = posts.slice(0, 5);
  const rows = latest.length ? latest.map((p, i) => postRow(p, i)).join("\n") : BLANK_ROW;
  const marker = /<!-- BLOG_POSTS_START -->[\s\S]*<!-- BLOG_POSTS_END -->/;
  if (!marker.test(html)) {
    console.warn("index.html has no BLOG_POSTS markers; skipping homepage update.");
    return;
  }
  const updated = html.replace(marker, `<!-- BLOG_POSTS_START -->\n${rows}\n                    <!-- BLOG_POSTS_END -->`);
  fs.writeFileSync(HOME_FILE, updated);
}

function xmlEscape(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sitemapXml(posts) {
  const today = new Date().toISOString().slice(0, 10);
  const staticUrls = STATIC_PAGES.map(
    (p) => `  <url>
    <loc>${SITE_URL}${p}</loc>
    <lastmod>${today}</lastmod>
  </url>`
  );
  const postUrls = posts.map(
    (post) => `  <url>
    <loc>${SITE_URL}/blog/${post.slug}/</loc>
    <lastmod>${new Date(post.date).toISOString().slice(0, 10)}</lastmod>
  </url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticUrls, ...postUrls].join("\n")}
</urlset>
`;
}

function feedXml(posts) {
  const items = posts
    .map(
      (post) => `    <item>
      <title>${xmlEscape(post.title)}</title>
      <link>${SITE_URL}/blog/${post.slug}/</link>
      <guid>${SITE_URL}/blog/${post.slug}/</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${xmlEscape(post.description)}</description>
    </item>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Dino Paškvan's Blog</title>
    <link>${SITE_URL}/blog/</link>
    <description>Notes on systems and software.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
}

function main() {
  const posts = loadPosts();

  fs.rmSync(BLOG_DIR, { recursive: true, force: true });
  fs.mkdirSync(BLOG_DIR, { recursive: true });

  posts.forEach((post, index) => {
    const dir = path.join(BLOG_DIR, post.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), postPage(post, index));
  });

  fs.writeFileSync(path.join(BLOG_DIR, "index.html"), blogIndexPage(posts));
  updateHomepage(posts);
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemapXml(posts));
  fs.writeFileSync(path.join(ROOT, "feed.xml"), feedXml(posts));

  console.log(`Built ${posts.length} post(s).`);
}

main();
