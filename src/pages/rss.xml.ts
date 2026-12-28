import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, absoluteUrl } from '../config/site';
import { getPublishedWriting } from '../utils/content';

export async function GET(context: APIContext) {
  const articles = await getPublishedWriting();

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site ?? SITE.url,
    trailingSlash: true,
    items: articles.map((article) => ({
      title: article.entry.data.title,
      description: article.entry.data.description,
      pubDate: article.entry.data.publishedAt,
      link: absoluteUrl(article.url),
      categories: [article.sectionLabel, article.entry.data.category, ...article.entry.data.tags],
      author: article.entry.data.author ?? SITE.author.name,
    })),
    customData: `<language>${SITE.lang.toLowerCase()}</language>`,
  });
}
