# Deployment Guide — GitHub Pages

This website is configured to deploy exclusively as a static site at:

`https://rishii.is-a.dev/`

No server, database, or paid service is required.

## What is already configured

- `astro.config.mjs`: `site: 'https://rishii.is-a.dev'`, `base: '/'`, `trailingSlash: 'always'`, `output: 'static'`
- `public/CNAME`: `rishii.is-a.dev` (copied verbatim to `dist/CNAME` on every build)
- `public/robots.txt`: references `https://rishii.is-a.dev/sitemap-index.xml`
- `.github/workflows/deploy.yml`: runs `npm ci`, `npm run validate`, `npm run build` (including Pagefind), `npm run validate:build`, uploads `./dist`, and deploys to GitHub Pages

## Initial setup checklist

1. **Push this repository to GitHub** on the `main` branch.
2. **Enable GitHub Pages via Actions:**
   - Open **Settings → Pages** in your GitHub repository.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
3. **Custom domain (`rishii.is-a.dev`):**
   - Preserve your existing `is-a.dev` domain configuration/records pointing to your GitHub Pages account (`<username>.github.io`).
   - This repository will not modify DNS records automatically.
   - After the first successful workflow run, confirm `rishii.is-a.dev` appears under **Custom domain** in **Settings → Pages** and enable **Enforce HTTPS** once the TLS certificate is issued.
4. **Verify deployment:**
   - Open **Actions** and confirm the `Deploy to GitHub Pages` workflow passed.
   - Visit `https://rishii.is-a.dev/`, `/writing/`, `/search/`, `/rss.xml`, and `/sitemap-index.xml`.
   - Confirm no draft content URLs resolve on the live site.

## Optional: Enable Giscus comments

1. Install the Giscus GitHub App on your public repository and enable **Discussions**.
2. Visit [giscus.app](https://giscus.app) to get `repo`, `repoId`, `category`, and `categoryId`.
3. Add those values to `SITE.comments` in `src/config/site.ts` and set `enabled: true`.

Until configured, zero Giscus scripts are loaded.
