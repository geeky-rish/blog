#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
let section = '';
let category = 'Engineering';
let useMdx = false;
const titleParts = [];

for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg === '--section' && rawArgs[i + 1]) {
    section = rawArgs[++i].trim().toLowerCase();
  } else if (arg === '--category' && rawArgs[i + 1]) {
    category = rawArgs[++i].trim();
  } else if (arg === '--mdx') {
    useMdx = true;
  } else if (arg.startsWith('--')) {
    console.error(`Unknown flag: ${arg}`);
    process.exit(1);
  } else {
    titleParts.push(arg);
  }
}

const title = titleParts.join(' ').trim();
if (!title) {
  console.error(
    'Usage: npm run new:post -- "Article Title" [--section tech] [--category "Engineering"] [--mdx]',
  );
  process.exit(1);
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

const resolvedSection = section || categoryToSection[category] || 'perspectives';
const slug = title
  .toLowerCase()
  .trim()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

if (!slug) {
  console.error('Could not derive a URL-safe slug from the provided title.');
  process.exit(1);
}

const ext = useMdx ? 'mdx' : 'md';
const dir = path.join(process.cwd(), 'src', 'content', 'writing', resolvedSection);
const filePath = path.join(dir, `${slug}.${ext}`);

if (fs.existsSync(filePath)) {
  console.error(`Refusing to overwrite existing file: ${path.relative(process.cwd(), filePath)}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const escapedTitle = title.replace(/'/g, "''");

const content = `---
title: '${escapedTitle}'
description: 'Write a concise one-sentence summary for readers and social previews.'
publishedAt: ${today}
slug: '${slug}'
section: '${resolvedSection}'
category: '${category}'
tags: []
draft: true
featured: false
---

Start writing here.

## Section heading

Share what you built, discovered, experienced, or questioned.
`;

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(filePath, content, 'utf8');

console.log(`Created draft article: ${path.relative(process.cwd(), filePath)}`);
console.log(`Future canonical URL: https://rishii.is-a.dev/${resolvedSection}/${slug}/`);
console.log('Set `draft: false` in frontmatter when ready to publish.');
