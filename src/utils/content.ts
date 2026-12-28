import { getCollection, type CollectionEntry } from 'astro:content';
import readingTime from 'reading-time';
import {
  CATEGORIES,
  SECTIONS,
  SITE,
  getCategory,
  getDefaultSectionForCategory,
  getSection,
  type SectionGroup,
} from '../config/site';

export type WritingEntry = CollectionEntry<'writing'>;
export type NoteEntry = CollectionEntry<'notes'>;
export type ProjectEntry = CollectionEntry<'projects'>;

export interface EnrichedArticle {
  entry: WritingEntry;
  slug: string;
  section: string;
  sectionLabel: string;
  group: SectionGroup;
  categorySlug: string;
  url: string;
  ogImageUrl: string;
  canonicalUrl: string;
  readingMinutes: number;
  readingTimeText: string;
  wordCount: number;
}

export interface EnrichedNote {
  entry: NoteEntry;
  slug: string;
  url: string;
  readingMinutes: number;
  readingTimeText: string;
}

const isDev = import.meta.env.DEV;

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function extractLeafSlug(id: string): string {
  const parts = id.split('/');
  const leaf = parts[parts.length - 1] ?? id;
  return leaf.replace(/\.(md|mdx)$/i, '');
}

export function getArticleSlug(entry: WritingEntry): string {
  return entry.data.slug ?? slugify(extractLeafSlug(entry.id));
}

export function getArticleSection(entry: WritingEntry): string {
  return entry.data.section ?? getDefaultSectionForCategory(entry.data.category);
}

export function getArticleUrl(entry: WritingEntry): string {
  const section = getArticleSection(entry);
  const slug = getArticleSlug(entry);
  return `/${section}/${slug}/`;
}

export function getNoteSlug(entry: NoteEntry): string {
  return entry.data.slug ?? slugify(extractLeafSlug(entry.id));
}

export function getNoteUrl(entry: NoteEntry): string {
  return `/notes/${getNoteSlug(entry)}/`;
}

export function computeReadingTime(rawBody: string | undefined): {
  minutes: number;
  text: string;
  words: number;
} {
  const body = (rawBody ?? '').trim();
  if (!body) {
    return { minutes: 1, text: '1 min read', words: 0 };
  }
  // Strip MDX imports/exports and fenced mermaid blocks so estimates stay realistic.
  const cleaned = body
    .replace(/^import\s+.*$/gm, '')
    .replace(/^export\s+.*$/gm, '')
    .replace(/```mermaid[\s\S]*?```/g, ' diagram ');
  const stats = readingTime(cleaned);
  const minutes = Math.max(1, Math.ceil(stats.minutes));
  return {
    minutes,
    text: `${minutes} min read`,
    words: stats.words,
  };
}

export function enrichArticle(entry: WritingEntry): EnrichedArticle {
  const slug = getArticleSlug(entry);
  const section = getArticleSection(entry);
  const sectionMeta = getSection(section);
  const categoryMeta = getCategory(entry.data.category);
  const url = `/${section}/${slug}/`;
  const rt = computeReadingTime(entry.body);

  return {
    entry,
    slug,
    section,
    sectionLabel: sectionMeta?.label ?? section,
    group: sectionMeta?.group ?? categoryMeta?.group ?? 'ideas',
    categorySlug: categoryMeta?.slug ?? slugify(entry.data.category),
    url,
    ogImageUrl: `/og/${section}/${slug}.png`,
    canonicalUrl: entry.data.canonicalUrl ?? new URL(url, SITE.url).toString(),
    readingMinutes: rt.minutes,
    readingTimeText: rt.text,
    wordCount: rt.words,
  };
}

export function enrichNote(entry: NoteEntry): EnrichedNote {
  const slug = getNoteSlug(entry);
  const rt = computeReadingTime(entry.body);
  return {
    entry,
    slug,
    url: `/notes/${slug}/`,
    readingMinutes: rt.minutes,
    readingTimeText: rt.text,
  };
}

/**
 * Loads all visible writing entries.
 * Drafts are strictly excluded in production builds (and RSS/sitemap/search).
 * In local `astro dev`, drafts are visible so the author can preview them.
 */
export async function getWritingEntries(options?: {
  includeDrafts?: boolean;
}): Promise<EnrichedArticle[]> {
  const allowDrafts = options?.includeDrafts ?? isDev;
  const raw = await getCollection('writing', (entry) => (allowDrafts ? true : !entry.data.draft));

  const enriched = raw.map(enrichArticle);

  // Guard against duplicate canonical URLs across subfolders or overrides.
  const seen = new Map<string, string>();
  for (const item of enriched) {
    const existing = seen.get(item.url);
    if (existing) {
      throw new Error(
        `Duplicate article URL "${item.url}" detected between "${existing}" and "${item.entry.id}". Update the slug or section in frontmatter.`,
      );
    }
    seen.set(item.url, item.entry.id);
  }

  return enriched.sort(
    (a, b) => b.entry.data.publishedAt.getTime() - a.entry.data.publishedAt.getTime(),
  );
}

export async function getPublishedWriting(): Promise<EnrichedArticle[]> {
  return getWritingEntries({ includeDrafts: false });
}

export async function getNoteEntries(options?: {
  includeDrafts?: boolean;
}): Promise<EnrichedNote[]> {
  const allowDrafts = options?.includeDrafts ?? isDev;
  const raw = await getCollection('notes', (entry) => (allowDrafts ? true : !entry.data.draft));

  const enriched = raw.map(enrichNote);
  const seen = new Map<string, string>();
  for (const item of enriched) {
    const existing = seen.get(item.url);
    if (existing) {
      throw new Error(
        `Duplicate note URL "${item.url}" detected between "${existing}" and "${item.entry.id}".`,
      );
    }
    seen.set(item.url, item.entry.id);
  }

  return enriched.sort((a, b) => {
    const aDate = a.entry.data.updatedAt ?? a.entry.data.createdAt;
    const bDate = b.entry.data.updatedAt ?? b.entry.data.createdAt;
    return bDate.getTime() - aDate.getTime();
  });
}

export async function getProjectEntries(options?: {
  includeDrafts?: boolean;
}): Promise<ProjectEntry[]> {
  const allowDrafts = options?.includeDrafts ?? isDev;
  const raw = await getCollection('projects', (entry) => (allowDrafts ? true : !entry.data.draft));
  return raw.sort((a, b) => {
    if (a.data.order !== b.data.order) return a.data.order - b.data.order;
    const aDate = a.data.updatedAt ?? a.data.startedAt ?? new Date(0);
    const bDate = b.data.updatedAt ?? b.data.startedAt ?? new Date(0);
    return bDate.getTime() - aDate.getTime();
  });
}

export function groupArticlesByYear(articles: EnrichedArticle[]): Array<{
  year: number;
  articles: EnrichedArticle[];
}> {
  const map = new Map<number, EnrichedArticle[]>();
  for (const article of articles) {
    const year = article.entry.data.publishedAt.getUTCFullYear();
    const list = map.get(year) ?? [];
    list.push(article);
    map.set(year, list);
  }

  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, items]) => ({ year, articles: items }));
}

export function getRelatedArticles(
  current: EnrichedArticle,
  all: EnrichedArticle[],
  limit = 3,
): EnrichedArticle[] {
  const currentTags = new Set(current.entry.data.tags.map((t) => t.toLowerCase()));

  return all
    .filter((candidate) => candidate.url !== current.url)
    .map((candidate) => {
      const tagMatches = candidate.entry.data.tags.reduce(
        (acc, tag) => acc + (currentTags.has(tag.toLowerCase()) ? 1 : 0),
        0,
      );
      const sameCategory = candidate.entry.data.category === current.entry.data.category ? 1 : 0;
      const sameSection = candidate.section === current.section ? 0.5 : 0;
      const score = tagMatches * 3 + sameCategory + sameSection;
      return { candidate, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        b.candidate.entry.data.publishedAt.getTime() - a.candidate.entry.data.publishedAt.getTime()
      );
    })
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export function getAllTags(articles: EnrichedArticle[]): Array<{
  tag: string;
  slug: string;
  count: number;
}> {
  const map = new Map<string, { tag: string; slug: string; count: number }>();
  for (const article of articles) {
    for (const rawTag of article.entry.data.tags) {
      const slug = slugify(rawTag);
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(slug, { tag: rawTag, slug, count: 1 });
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.tag.localeCompare(b.tag);
  });
}

export function formatDate(date: Date, style: 'full' | 'short' | 'monthYear' = 'full'): string {
  const options: Intl.DateTimeFormatOptions =
    style === 'monthYear'
      ? { year: 'numeric', month: 'long', timeZone: 'UTC' }
      : style === 'short'
        ? { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }
        : { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(SITE.locale, options).format(date);
}

export function formatISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getSectionSummaries(articles: EnrichedArticle[]) {
  return SECTIONS.map((section) => {
    const items = articles.filter((a) => a.section === section.slug);
    return {
      ...section,
      count: items.length,
    };
  });
}

export function getCategorySummaries(articles: EnrichedArticle[]) {
  return CATEGORIES.map((category) => {
    const count = articles.filter((a) => a.entry.data.category === category.name).length;
    return {
      ...category,
      count,
    };
  });
}
