---
title: 'Sample: Designing Boring, Reliable Systems'
description: 'Draft Markdown template for engineering essays under the /tech/ section.'
publishedAt: 2026-12-12
slug: 'designing-boring-reliable-systems'
section: 'tech'
category: 'Engineering'
tags: ['engineering', 'reliability', 'architecture', 'sample']
draft: true
featured: false
---

*This is a sample draft article demonstrating standard Markdown formatting under `/tech/<slug>/`. It stays hidden from production builds while `draft: true`.*

## Favor predictable pieces

Complex systems rarely fail because a single algorithm was not clever enough. They usually fail at the seams — mismatched assumptions, silent retries, or unmonitored dependencies.

### Principles worth revisiting

- Choose data structures that make invalid states hard to represent.
- Keep deployment steps reversible and boring.
- Write down failure modes before writing workarounds.

```bash
# Example command block with syntax highlighting and copy button
npm run validate && npm run build
```

## Closing thought

Replace this draft with your own engineering notes, postmortems, or design write-ups whenever you're ready to publish.
