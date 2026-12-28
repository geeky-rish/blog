# Publishing & Cross-Publishing Guide

`rishii.is-a.dev` is designed to be the **primary source of truth** for everything you write — technical or non-technical.

## Topic-based URL structure

Articles receive one clean, human-readable canonical URL based on their `section` and `slug`:

```text
https://rishii.is-a.dev/tech/adaptive-on-device-llm-inference/
https://rishii.is-a.dev/travel/sample-field-dispatch/
https://rishii.is-a.dev/experiences/sample-learning-in-public/
https://rishii.is-a.dev/research/<slug>/
https://rishii.is-a.dev/perspectives/<slug>/
https://rishii.is-a.dev/personal/<slug>/
```

Each section also automatically gets its own archive hub (e.g., `/tech/`, `/travel/`), and `/writing/` lists every published piece together with year grouping, category filtering, and tag filtering.

### Adding a new topic

Open `src/config/site.ts` and add a new entry to `SECTIONS` (avoiding reserved slugs like `writing`, `notes`, `lab`, `now`, `about`, `search`, `tags`, `og`, `images`, `pagefind`):

```ts
{
  slug: 'books',
  label: 'Books',
  group: 'ideas',
  description: 'Notes, highlights, and reflections on books worth remembering.',
}
```

Optionally add a matching entry in `CATEGORIES`. The validation script automatically checks for route collisions.

## Creating new content

### Articles

```bash
# Technical article (defaults to /tech/<slug>/)
npm run new:post -- "Understanding Write-Ahead Logs" --category "Engineering"

# Travel essay (/travel/<slug>/)
npm run new:post -- "Quiet Mornings on the Coast" --category "Travel"

# MDX article with interactive components or callouts
npm run new:post -- "My Research Deep Dive" --section research --category "Research" --mdx
```

New files are created with `draft: true`. Run `npm run dev` to preview them locally with the **Draft** badge.

### Notes (Digital Garden)

```bash
npm run new:note -- "Notes on readable APIs" --stage seedling
```

Valid stages: `seedling`, `growing`, `evergreen`.

### Lab experiments

```bash
npm run new:project -- "Local Search Bench" --status exploring
```

Valid statuses: `exploring`, `building`, `completed`, `archived`.

### Now & About pages

Edit `src/content/pages/now.md` and `src/content/pages/about.md` directly and update `updatedAt`.

## Rich Markdown features

- **Code blocks:** Standard fenced blocks with Shiki dual-theme highlighting and automatic copy buttons.
- **Diagrams:** Fenced ```` ```mermaid ```` blocks render safely client-side (`securityLevel: 'strict'`) and match light/dark theme automatically.
- **Math:** Inline `$E = mc^2$` and block `$$...$$` rendered via KaTeX.
- **Image captions:** `![Alt text](/images/photo.jpg "Caption text rendered underneath.")` wraps the image in `<figure>` + `<figcaption>`.
- **Footnotes & tables:** Full GitHub-flavored Markdown tables (with horizontal scroll wrapper) and footnotes.
- **MDX Callouts:** Import `Callout` from `../../../components/Callout.astro` inside `.mdx` files.

## Cross-publishing workflow (preserving ownership)

Publish on `rishii.is-a.dev` **first**, let it deploy, then republish elsewhere when useful:

1. **Set `draft: false`** and push to `main`. Confirm the live URL works and shows a self-referencing `<link rel="canonical" href="https://rishii.is-a.dev/<section>/<slug>/">`.
2. **Verify discoverability:** Check that the article appears in `/rss.xml` and `/sitemap-index.xml`.
3. **Wait for indexing (optional):** Giving search engines a short head start (e.g., 24–72 hours) helps establish the original URL clearly.
4. **Republish with canonical attribution where supported:**
   - **DEV Community:** Supports `canonical_url` in the post editor options (or frontmatter when importing).
   - **Hashnode:** Supports "Original Article URL" in post settings.
   - **Medium:** Use "Import a story" (or the story's Advanced Settings canonical link) so Medium sets a canonical tag back to your domain.
   - **LinkedIn / newsletters / platforms without canonical URL support:** Do **not** assume a platform preserves custom canonical tags. Publish a concise adaptation or summary instead, and link clearly back to the full original article at `https://rishii.is-a.dev/<section>/<slug>/`.
5. **Link back in frontmatter (optional):** Add `externalLinks` so readers can find discussions elsewhere:

```yaml
externalLinks:
  - platform: 'DEV Community'
    url: 'https://dev.to/...'
```

6. **Canonical override (rare):** If an article was genuinely published somewhere else *first* and you are archiving a copy here, set `canonicalUrl: 'https://...'` in frontmatter to point away to the original source.
