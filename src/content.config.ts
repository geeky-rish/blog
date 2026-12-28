import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_NAMES, SECTION_SLUGS } from './config/site';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const externalLinkSchema = z.object({
  platform: z.string().min(1),
  url: z.url(),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string().min(1, 'Article title is required.'),
    description: z.string().min(1, 'Article description is required.'),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    /** Optional URL-safe slug override; defaults to the filename. */
    slug: z
      .string()
      .regex(slugPattern, 'Slug must be lowercase kebab-case (a-z, 0-9, hyphens).')
      .optional(),
    /** Optional URL section prefix (e.g. "tech", "travel"). Defaults from category. */
    section: z.enum(SECTION_SLUGS).optional(),
    category: z.enum(CATEGORY_NAMES),
    tags: z.array(z.string().min(1)).default([]),
    author: z.string().min(1).optional(),
    draft: z.boolean().default(true),
    featured: z.boolean().default(false),
    coverImage: z.string().min(1).optional(),
    coverAlt: z.string().min(1).optional(),
    canonicalUrl: z.url().optional(),
    externalLinks: z.array(externalLinkSchema).default([]),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string().min(1, 'Note title is required.'),
    description: z.string().min(1).optional(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    slug: z
      .string()
      .regex(slugPattern, 'Slug must be lowercase kebab-case (a-z, 0-9, hyphens).')
      .optional(),
    stage: z.enum(['seedling', 'growing', 'evergreen']).default('seedling'),
    tags: z.array(z.string().min(1)).default([]),
    draft: z.boolean().default(true),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    name: z.string().min(1, 'Project name is required.'),
    description: z.string().min(1, 'Project description is required.'),
    status: z.enum(['exploring', 'building', 'completed', 'archived']).default('exploring'),
    technologies: z.array(z.string().min(1)).default([]),
    repository: z.url().optional(),
    demo: z.url().optional(),
    relatedArticles: z.array(z.string().min(1)).default([]),
    startedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    order: z.number().int().default(100),
    draft: z.boolean().default(true),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    updatedAt: z.coerce.date().optional(),
  }),
});

export const collections = { writing, notes, projects, pages };
