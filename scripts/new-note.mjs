#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
let stage = 'seedling';
const validStages = ['seedling', 'growing', 'evergreen'];
const titleParts = [];

for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg === '--stage' && rawArgs[i + 1]) {
    stage = rawArgs[++i].trim().toLowerCase();
  } else if (arg.startsWith('--')) {
    console.error(`Unknown flag: ${arg}`);
    process.exit(1);
  } else {
    titleParts.push(arg);
  }
}

if (!validStages.includes(stage)) {
  console.error(`Invalid stage "${stage}". Choose one of: ${validStages.join(', ')}.`);
  process.exit(1);
}

const title = titleParts.join(' ').trim();
if (!title) {
  console.error('Usage: npm run new:note -- "Note Title" [--stage seedling|growing|evergreen]');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .trim()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

const dir = path.join(process.cwd(), 'src', 'content', 'notes');
const filePath = path.join(dir, `${slug}.md`);

if (fs.existsSync(filePath)) {
  console.error(`Refusing to overwrite existing file: ${path.relative(process.cwd(), filePath)}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const escapedTitle = title.replace(/'/g, "''");

const content = `---
title: '${escapedTitle}'
description: 'Optional short summary of this note.'
createdAt: ${today}
updatedAt: ${today}
slug: '${slug}'
stage: '${stage}'
tags: []
draft: true
---

Capture the observation, question, or rough idea here.
`;

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(filePath, content, 'utf8');

console.log(`Created draft note: ${path.relative(process.cwd(), filePath)}`);
console.log(`Future URL: https://rishii.is-a.dev/notes/${slug}/`);
console.log('Set `draft: false` in frontmatter when ready to publish.');
