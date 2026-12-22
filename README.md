# ExamPhotoKit

Instant client-side Indian Exam Photo & Signature Resizer built with React, Tailwind CSS, and HTML5 Canvas. All image processing happens 100% locally in the browser for instant speed and user privacy.

## Pre-Deployment SEO Checklist

Before deploying to your final custom domain, replace `examphotokit.vercel.app` with your production domain in the following files:

1. `public/robots.txt` — update the `Sitemap:` URL.
2. `public/sitemap.xml` — update all `<loc>` URLs (root and `?exam=<slug>` entries).
3. `index.html` — update `<link rel="canonical">`, `<meta property="og:url">`, and the `url` field inside the `WebSite` JSON-LD structured data block.

## Scripts

- `npm run dev` — start the development server.
- `npm run build` — build the production bundle (`public/` files are copied to `dist/`).
- `npm run lint` — run TypeScript type checking.
