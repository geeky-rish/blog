# rishii.is-a.dev

An independent personal website, publication, digital garden, and engineering notebook for **Rishi Kulkarni**.

> Forever curious. Always exploring.

Built exclusively with static site generation — no backend, no database, no paid services, and no tracking scripts enabled by default.

## Architecture

- **Framework:** Astro (static output, trailing slashes, custom domain root)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + custom Swiss-editorial design system (warm paper light mode, deep charcoal dark mode, muted forest-green accent)
- **Typography:** Self-hosted variable fonts (`Newsreader`, `Inter`, `JetBrains Mono`)
- **Content:** Astro Content Collections (`writing`, `notes`, `projects`, `pages`) with Zod validation
- **Rich Writing:** Markdown & MDX, Shiki dual-theme syntax highlighting with copy buttons, KaTeX math notation, safe Mermaid diagrams, footnotes, responsive tables, figure captions, auto-generated table of contents
- **Topic URLs:** Clean, extensible permalinks by topic (e.g. `/tech/<slug>/`, `/travel/<slug>/`, `/experiences/<slug>/`, `/research/<slug>/`, `/perspectives/<slug>/`, `/personal/<slug>/`) with one canonical URL per article
- **Discovery:** Pagefind static full-text search, RSS feed (`/rss.xml`), XML sitemap (`/sitemap-index.xml`), build-time PNG Open Graph images
- **Hosting:** GitHub Pages via GitHub Actions with `public/CNAME`

## Directory structure

```text
src/
  components/       # Reusable UI (Header, Footer, SEOHead, ArticleRow, TOC, Callout, Comments)
  config/
    site.ts         # Central brand, nav, sections, categories, social, comments & analytics config
  content/
    writing/        # Articles organized by optional section folders (tech/, travel/, etc.)
    notes/          # Digital garden notes (seedling, growing, evergreen)
    projects/       # Lab experiments and projects
    pages/          # Editable Markdown for /now and /about
  layouts/          # BaseLayout and ArticleLayout
  pages/            # File-based Astro routes, RSS feed, OG image generators
  styles/           # Global design tokens, prose styles, print styles
  utils/            # Content helpers, reading time, OG rendering, rehype caption plugin
  content.config.ts # Astro Content Collections schema
public/
  CNAME             # Custom domain: rishii.is-a.dev
  favicon.svg       # Minimal RK. monogram favicon
  images/           # Static images for articles
  robots.txt        # Crawler instructions + sitemap link
scripts/
  new-post.mjs      # Scaffold a new draft article
  new-note.mjs      # Scaffold a new draft note
  new-project.mjs   # Scaffold a new draft lab entry
  validate-site.mjs # Validate schemas, reserved slugs, draft exclusion, internal links, and artifacts
docs/
  PUBLISHING.md     # Writing, topic routing, and cross-publishing canonical guide
  DEPLOYMENT.md     # GitHub Pages & custom domain setup guide
.github/
  workflows/
    deploy.yml      # CI/CD build, validate, Pagefind index, and Pages deployment
```

## Quick start

```bash
npm install
npm run dev
```

In development mode (`npm run dev`), draft articles, notes, and lab entries are visible with a discreet **Draft** badge so you can preview the complete reading experience. In production builds (`npm run build`), drafts are strictly excluded from routes, RSS, sitemap, related reading, and Pagefind search.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start local Astro dev server (includes draft previews) |
| `npm run build` | Build static site into `dist/` and generate Pagefind search index |
| `npm run preview` | Preview the production build locally (including live Pagefind search) |
| `npm run check` | Run `astro check` strict type validation |
| `npm run lint` | Run ESLint across TypeScript and Astro files |
| `npm run format` | Format source files with Prettier |
| `npm run format:check` | Check formatting without modifying files |
| `npm run validate:content` | Validate frontmatter, unique permalinks, and reserved route collisions |
| `npm run validate:build` | Verify `dist/` artifacts, `CNAME`, RSS, sitemap, draft exclusion, and internal links |
| `npm run verify` | Run all checks, build, Pagefind indexing, and output validation |
| `npm run new:post -- "Title"` | Create a new draft article (supports `--section`, `--category`, `--mdx`) |
| `npm run new:note -- "Title"` | Create a new draft digital garden note (supports `--stage`) |
| `npm run new:project -- "Name"` | Create a new draft Lab entry (supports `--status`) |

## Configuration

Edit `src/config/site.ts` to update:

- Brand copy, tagline, and author info
- Topics (`SECTIONS`) and taxonomy (`CATEGORIES`)
- Social links (empty strings remain hidden automatically)
- Source repository URL (`repoUrl`)
- Optional Giscus comments (disabled until all repo/category IDs are provided)
- Optional privacy-friendly analytics (disabled by default)

See [docs/PUBLISHING.md](docs/PUBLISHING.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed workflows.
