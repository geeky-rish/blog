import type { APIRoute } from 'astro';
import { formatDate, getWritingEntries, type EnrichedArticle } from '../../../utils/content';
import { renderOgImagePng } from '../../../utils/og';

export async function getStaticPaths() {
  const articles = await getWritingEntries();
  return articles.map((article) => ({
    params: {
      section: article.section,
      slug: article.slug,
    },
    props: { article },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const article = props.article as EnrichedArticle;
  const png = renderOgImagePng({
    eyebrow: `${article.sectionLabel} · ${article.entry.data.category}`,
    title: article.entry.data.title,
    description: article.entry.data.description,
    footerMeta: `${formatDate(article.entry.data.publishedAt, 'short')} · ${article.readingTimeText}`,
  });

  return new Response(Buffer.from(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
