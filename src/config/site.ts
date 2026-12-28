export type SectionGroup = 'tech' | 'life' | 'ideas';

export interface SectionDefinition {
  /** URL prefix slug (e.g. "tech" -> /tech/<article-slug>/). */
  slug: string;
  /** Human-readable section name. */
  label: string;
  /** Broad grouping for top-level archive filtering (tech / life / ideas). */
  group: SectionGroup;
  /** Editorial description shown on the section hub page. */
  description: string;
}

export interface CategoryDefinition {
  /** Display name used in frontmatter `category` and UI labels. */
  name: string;
  /** URL-safe slug for query filtering and metadata. */
  slug: string;
  /** Default URL section prefix when an article omits `section`. */
  defaultSection: string;
  /** Broad domain group. */
  group: SectionGroup;
  /** Short category description. */
  description: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLink {
  key: 'github' | 'linkedin' | 'x' | 'mastodon' | 'email';
  label: string;
  href: string;
  external: boolean;
}

/**
 * Top-level route segments reserved by the application.
 * Content sections are validated against this list so URLs never collide.
 */
export const RESERVED_SLUGS = [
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
] as const;

/**
 * URL sections power clean topic-based article permalinks such as:
 *   /tech/adaptive-on-device-llm-inference/
 *   /travel/sample-field-dispatch/
 *   /experiences/sample-learning-in-public/
 *
 * Add any new topic here (e.g. books, photography, design) to automatically
 * create its hub page (/<slug>/) and enable articles under /<slug>/<post-slug>/.
 */
export const SECTIONS: readonly SectionDefinition[] = [
  {
    slug: 'tech',
    label: 'Tech',
    group: 'tech',
    description:
      'Software engineering, systems, artificial intelligence, cloud infrastructure, and tools built along the way.',
  },
  {
    slug: 'research',
    label: 'Research',
    group: 'tech',
    description:
      'Technical investigations, paper readings, benchmarks, and experiments documented carefully.',
  },
  {
    slug: 'travel',
    label: 'Travel',
    group: 'life',
    description: 'Places, routes, field dispatches, and quieter observations from the road.',
  },
  {
    slug: 'experiences',
    label: 'Experiences',
    group: 'life',
    description: 'Stories, turning points, and lessons gathered outside a neat category.',
  },
  {
    slug: 'perspectives',
    label: 'Perspectives',
    group: 'ideas',
    description:
      'Essays, questions, and viewpoints on technology, craftsmanship, and how we live and work.',
  },
  {
    slug: 'personal',
    label: 'Personal',
    group: 'life',
    description: 'Journal essays, reflections, and thoughts written for the long term.',
  },
] as const;

/**
 * Configurable writing categories. Each maps to a default URL section so
 * writers can keep URLs clean (/tech/..., /travel/..., etc.) without repeating
 * boilerplate in frontmatter.
 */
export const CATEGORIES: readonly CategoryDefinition[] = [
  {
    name: 'Engineering',
    slug: 'engineering',
    defaultSection: 'tech',
    group: 'tech',
    description: 'Software design, reliability, developer tools, and building systems.',
  },
  {
    name: 'Artificial Intelligence',
    slug: 'artificial-intelligence',
    defaultSection: 'tech',
    group: 'tech',
    description: 'Models, inference, evaluation, and practical machine learning.',
  },
  {
    name: 'Cloud & Infrastructure',
    slug: 'cloud-infrastructure',
    defaultSection: 'tech',
    group: 'tech',
    description: 'Distributed systems, deployment, observability, and operations.',
  },
  {
    name: 'Research',
    slug: 'research',
    defaultSection: 'research',
    group: 'tech',
    description: 'Deep dives, papers, reading notes, and structured exploration.',
  },
  {
    name: 'Travel',
    slug: 'travel',
    defaultSection: 'travel',
    group: 'life',
    description: 'Field notes, journeys, landscapes, and slow travel essays.',
  },
  {
    name: 'Experiences',
    slug: 'experiences',
    defaultSection: 'experiences',
    group: 'life',
    description: 'Personal stories, experiments in living, and lessons learned.',
  },
  {
    name: 'Perspectives',
    slug: 'perspectives',
    defaultSection: 'perspectives',
    group: 'ideas',
    description: 'Essays, opinions, and thoughtful takes on technology and culture.',
  },
  {
    name: 'Personal',
    slug: 'personal',
    defaultSection: 'personal',
    group: 'life',
    description: 'Quiet reflections, learning journals, and life notes.',
  },
] as const;

export const SECTION_SLUGS = SECTIONS.map((s) => s.slug) as [string, ...string[]];
export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name) as [string, ...string[]];

/**
 * Central site configuration.
 * Leave social links, repoUrl, comments, or analytics empty until configured —
 * unconfigured items are automatically hidden and load zero external scripts.
 */
export const SITE = {
  name: 'Rishi Kulkarni',
  wordmark: 'Rishi Kulkarni.',
  tagline: 'Forever curious. Always exploring.',
  secondaryIdentity: 'Engineer. Explorer. Writer.',
  description:
    'I explore technology, ideas, and life — building things, questioning assumptions, and documenting what I discover along the way.',
  heroLabel: 'MY CORNER OF THE INTERNET',
  heroHeadingLines: ['Forever curious.', 'Always exploring.'] as const,
  heroSupporting:
    "A collection of thoughts, experiments, experiences, and things I've learned along the way.",
  footerNote: 'An independent space on the internet.',
  url: 'https://rishii.is-a.dev',
  domain: 'rishii.is-a.dev',
  locale: 'en-US',
  lang: 'en',
  /** Optional public URL to the website source repository (hidden when empty). */
  repoUrl: '',
  author: {
    name: 'Rishi Kulkarni',
    shortName: 'Rishi',
    url: 'https://rishii.is-a.dev/about/',
  },
  navigation: [
    { label: 'Writing', href: '/writing/' },
    { label: 'Notes', href: '/notes/' },
    { label: 'Lab', href: '/lab/' },
    { label: 'Now', href: '/now/' },
    { label: 'About', href: '/about/' },
  ] satisfies readonly NavItem[],
  /**
   * Configure only verified personal links. Empty values stay hidden across
   * the footer, About page, and structured data.
   */
  social: {
    github: '',
    linkedin: '',
    x: '',
    mastodon: '',
    email: '',
  },
  theme: {
    defaultMode: 'system' as 'system' | 'light' | 'dark',
    storageKey: 'rishii-theme',
    lightBg: '#FAF8F4',
    darkBg: '#141413',
  },
  comments: {
    enabled: false,
    provider: 'giscus' as const,
    repo: '',
    repoId: '',
    category: '',
    categoryId: '',
    mapping: 'pathname' as const,
    reactionsEnabled: '0' as '0' | '1',
    emitMetadata: '0' as '0' | '1',
    inputPosition: 'top' as 'top' | 'bottom',
    lang: 'en',
  },
  analytics: {
    enabled: false,
    provider: '' as '' | 'plausible' | 'umami',
    src: '',
    domain: '',
    websiteId: '',
  },
  pagination: {
    homeLatestCount: 6,
    homeFeaturedCount: 3,
    homeNotesCount: 4,
  },
} as const;

export function getSection(slug: string): SectionDefinition | undefined {
  return SECTIONS.find((s) => s.slug === slug);
}

export function getCategory(name: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.name === name);
}

export function getDefaultSectionForCategory(categoryName: string): string {
  return getCategory(categoryName)?.defaultSection ?? 'perspectives';
}

export function getConfiguredSocialLinks(): SocialLink[] {
  const entries: SocialLink[] = [
    {
      key: 'github',
      label: 'GitHub',
      href: SITE.social.github,
      external: true,
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      href: SITE.social.linkedin,
      external: true,
    },
    {
      key: 'x',
      label: 'X',
      href: SITE.social.x,
      external: true,
    },
    {
      key: 'mastodon',
      label: 'Mastodon',
      href: SITE.social.mastodon,
      external: true,
    },
    {
      key: 'email',
      label: 'Email',
      href: SITE.social.email ? `mailto:${SITE.social.email}` : '',
      external: false,
    },
  ];

  return entries.filter((entry) => entry.href.trim().length > 0);
}

export function isCommentsConfigured(): boolean {
  const c = SITE.comments;
  return Boolean(c.enabled && c.repo && c.repoId && c.category && c.categoryId);
}

export function absoluteUrl(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return new URL(normalized, SITE.url).toString();
}
