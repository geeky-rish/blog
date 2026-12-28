#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const contentOnly = process.argv.includes('--content-only');
const errors = [];
const warnings = [];

const RESERVED_SLUGS = new Set([
  'writing',
  'notes',
  'lab',
  'now',
  'about',
  'search',
  'tags',
  'og',
  'images',
  'pagefind',
  'rss.xml',
  '404',
  'robots.txt',
  'sitemap-index.xml',
  'favicon.svg',
  'cname',
]);

function walkFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (!exts || exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const fm = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
      val = val.slice(1, -1);
    }
    fm[key] = val;
  }
  return fm;
}

function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const categoryToSection = {
  Engineering: 'tech',
  'Artificial Intelligence': 'tech',
  'Cloud & Infrastructure': 'tech',
  Research: 'research',
  Travel: 'travel',
  Experiences: 'experiences',
  Perspectives: 'perspectives',
  Personal: 'personal',
};

// 1. Validate section slugs in site.ts do not collide with reserved routes.
const siteConfigPath = path.join(root, 'src', 'config', 'site.ts');
if (fs.existsSync(siteConfigPath)) {
  const siteConfig = fs.readFileSync(siteConfigPath, 'utf8');
  const sectionBlock = siteConfig.match(/export const SECTIONS[\s\S]*?\] as const;/);
  if (sectionBlock) {
    const slugMatches = [...sectionBlock[0].matchAll(/slug:\s*'([^']+)'/g)];
    const seenSections = new Set();
    for (const m of slugMatches) {
      const slug = m[1];
      if (RESERVED_SLUGS.has(slug)) {
        errors.push(`Section slug "${slug}" in src/config/site.ts collides with a reserved route.`);
      }
      if (seenSections.has(slug)) {
        errors.push(`Duplicate section slug "${slug}" in src/config/site.ts.`);
      }
      seenSections.add(slug);
    }
  }
}

// 2. Validate writing frontmatter, draft URLs, and duplicate permalinks.
const writingFiles = walkFiles(path.join(root, 'src', 'content', 'writing'), ['.md', '.mdx']);
const articleUrls = new Map();
const draftArticleUrls = [];

for (const file of writingFiles) {
  const rel = path.relative(root, file);
  const fm = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  if (!fm) {
    errors.push(`Missing YAML frontmatter in ${rel}.`);
    continue;
  }
  for (const field of ['title', 'description', 'publishedAt', 'category']) {
    if (!fm[field]) {
      errors.push(`Missing required frontmatter field "${field}" in ${rel}.`);
    }
  }
  const leaf = path.basename(file, path.extname(file));
  const slug = fm.slug || slugify(leaf);
  const section = fm.section || categoryToSection[fm.category] || 'perspectives';
  const url = `/${section}/${slug}/`;

  if (articleUrls.has(url)) {
    errors.push(`Duplicate article permalink "${url}" in ${rel} and ${articleUrls.get(url)}.`);
  }
  articleUrls.set(url, rel);

  if (fm.draft === 'true') {
    draftArticleUrls.push({ url, rel });
  }
}

// 3. Validate notes frontmatter and drafts.
const noteFiles = walkFiles(path.join(root, 'src', 'content', 'notes'), ['.md', '.mdx']);
const noteUrls = new Map();
const draftNoteUrls = [];

for (const file of noteFiles) {
  const rel = path.relative(root, file);
  const fm = parseFrontmatter(fs.readFileSync(file, 'utf8'));
  if (!fm) {
    errors.push(`Missing YAML frontmatter in ${rel}.`);
    continue;
  }
  for (const field of ['title', 'createdAt']) {
    if (!fm[field]) {
      errors.push(`Missing required frontmatter field "${field}" in ${rel}.`);
    }
  }
  const leaf = path.basename(file, path.extname(file));
  const slug = fm.slug || slugify(leaf);
  const url = `/notes/${slug}/`;

  if (noteUrls.has(url)) {
    errors.push(`Duplicate note permalink "${url}" in ${rel} and ${noteUrls.get(url)}.`);
  }
  noteUrls.set(url, rel);

  if (fm.draft === 'true') {
    draftNoteUrls.push({ url, rel });
  }
}

// 4. Check built output when running full build validation.
if (!contentOnly) {
  const distDir = path.join(root, 'dist');
  if (!fs.existsSync(distDir)) {
    errors.push('dist/ directory does not exist. Run "npm run build" first.');
  } else {
    // Check required static artifacts
    const required = [
      'index.html',
      '404.html',
      'CNAME',
      'robots.txt',
      'rss.xml',
      'sitemap-index.xml',
      'favicon.svg',
      'og/default.png',
      'pagefind/pagefind.js',
    ];
    for (const rel of required) {
      if (!fs.existsSync(path.join(distDir, rel))) {
        errors.push(`Missing required build output: dist/${rel}`);
      }
    }

    // Verify CNAME contents
    const cnamePath = path.join(distDir, 'CNAME');
    if (fs.existsSync(cnamePath)) {
      const cname = fs.readFileSync(cnamePath, 'utf8').trim();
      if (cname !== 'rishii.is-a.dev') {
        errors.push(`dist/CNAME expected "rishii.is-a.dev" but found "${cname}".`);
      }
    }

    // Verify drafts are strictly excluded from dist/, rss.xml, and sitemap
    const rssContent = fs.existsSync(path.join(distDir, 'rss.xml'))
      ? fs.readFileSync(path.join(distDir, 'rss.xml'), 'utf8')
      : '';
    const sitemapFiles = walkFiles(distDir, ['.xml']).filter((f) =>
      path.basename(f).startsWith('sitemap'),
    );
    const sitemapContent = sitemapFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

    for (const draft of [...draftArticleUrls, ...draftNoteUrls]) {
      const routeHtml = path.join(distDir, draft.url.replace(/^\/+/, ''), 'index.html');
      if (fs.existsSync(routeHtml)) {
        errors.push(`Draft leaked into production build: ${draft.url} (${draft.rel})`);
      }
      if (rssContent.includes(draft.url)) {
        errors.push(`Draft leaked into rss.xml: ${draft.url} (${draft.rel})`);
      }
      if (sitemapContent.includes(draft.url)) {
        errors.push(`Draft leaked into sitemap: ${draft.url} (${draft.rel})`);
      }
    }

    // Verify internal href links in all built HTML files
    const htmlFiles = walkFiles(distDir, ['.html']);
    const hrefRegex = /\bhref="([^"]+)"/g;
    const brokenLinks = new Set();

    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      let match;
      while ((match = hrefRegex.exec(html)) !== null) {
        const rawHref = match[1];
        if (
          !rawHref ||
          rawHref.startsWith('#') ||
          rawHref.startsWith('http://') ||
          rawHref.startsWith('https://') ||
          rawHref.startsWith('mailto:') ||
          rawHref.startsWith('tel:') ||
          rawHref.startsWith('data:') ||
          rawHref.startsWith('javascript:')
        ) {
          continue;
        }

        const cleanPath = rawHref.split('#')[0].split('?')[0];
        if (!cleanPath || !cleanPath.startsWith('/')) continue;

        const targetBase = path.join(distDir, cleanPath.slice(1));
        const exists =
          fs.existsSync(targetBase) && fs.statSync(targetBase).isFile()
            ? true
            : fs.existsSync(path.join(targetBase, 'index.html'));

        if (!exists) {
          brokenLinks.add(`${path.relative(distDir, file)} -> ${rawHref}`);
        }
      }
    }

    for (const broken of brokenLinks) {
      errors.push(`Broken internal link: ${broken}`);
    }
  }
}

if (warnings.length > 0) {
  for (const w of warnings) {
    console.warn(`WARN: ${w}`);
  }
}

if (errors.length > 0) {
  console.error('\nValidation failed:');
  for (const e of errors) {
    console.error(`  - ${e}`);
  }
  process.exit(1);
}

console.log(
  contentOnly
    ? `Content validation passed (${writingFiles.length} writing entries, ${noteFiles.length} notes).`
    : 'Full site & build validation passed (routes, links, drafts, RSS, sitemap, CNAME, Pagefind).',
);
