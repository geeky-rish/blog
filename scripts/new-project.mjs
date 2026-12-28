#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
let status = 'exploring';
const validStatuses = ['exploring', 'building', 'completed', 'archived'];
const nameParts = [];

for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg === '--status' && rawArgs[i + 1]) {
    status = rawArgs[++i].trim().toLowerCase();
  } else if (arg.startsWith('--')) {
    console.error(`Unknown flag: ${arg}`);
    process.exit(1);
  } else {
    nameParts.push(arg);
  }
}

if (!validStatuses.includes(status)) {
  console.error(`Invalid status "${status}". Choose one of: ${validStatuses.join(', ')}.`);
  process.exit(1);
}

const name = nameParts.join(' ').trim();
if (!name) {
  console.error(
    'Usage: npm run new:project -- "Project Name" [--status exploring|building|completed|archived]',
  );
  process.exit(1);
}

const slug = name
  .toLowerCase()
  .trim()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

const dir = path.join(process.cwd(), 'src', 'content', 'projects');
const filePath = path.join(dir, `${slug}.md`);

if (fs.existsSync(filePath)) {
  console.error(`Refusing to overwrite existing file: ${path.relative(process.cwd(), filePath)}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const escapedName = name.replace(/'/g, "''");

const content = `---
name: '${escapedName}'
description: 'Concise description of what this experiment or project explores.'
status: '${status}'
technologies: []
relatedArticles: []
startedAt: ${today}
updatedAt: ${today}
order: 50
draft: true
---

Optional longer notes on motivation, design choices, or lessons learned.
`;

fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(filePath, content, 'utf8');

console.log(`Created draft lab entry: ${path.relative(process.cwd(), filePath)}`);
console.log('Set `draft: false` in frontmatter when ready to list it on /lab/.');
