import type { APIRoute } from 'astro';
import { SITE } from '../../config/site';
import { renderOgImagePng } from '../../utils/og';

export const GET: APIRoute = () => {
  const png = renderOgImagePng({
    eyebrow: SITE.heroLabel,
    title: SITE.tagline,
    description: SITE.description,
    footerMeta: SITE.domain,
  });

  return new Response(Buffer.from(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
