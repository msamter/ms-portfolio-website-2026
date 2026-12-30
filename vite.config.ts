import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SITE_ROUTES = [
  { path: '', changefreq: 'monthly', priority: '1.0' },
  { path: 'work', changefreq: 'monthly', priority: '0.9' },
] as const;

export default defineConfig(({ command }) => {
  // Ensure production builds never bundle react-dom.development.js when host CI/shells set NODE_ENV=development
  if (command === 'build' && process.env.NODE_ENV !== 'production') {
    process.env.NODE_ENV = 'production';
  }

  const disableHmr = process.env.DISABLE_HMR === 'true';
  const rawBase = (process.env.VITE_BASE_PATH || '/').trim();
  const base =
    rawBase === ''
      ? '/'
      : `${rawBase.startsWith('/') ? '' : '/'}${rawBase.replace(/\/+$/, '')}/`.replace(/^\/\/+/, '/');

  const normalizeSiteUrl = (value?: string): string => {
    const trimmed = (value || '').trim();
    if (!trimmed) return '';
    // Recover clean URL if an env var was accidentally pasted as a markdown link [url](url)
    const mdMatch = trimmed.match(/\((https?:\/\/[^)\s]+)\)/i);
    const candidate = mdMatch ? mdMatch[1] : trimmed;
    if (!/^https?:\/\/[^\s[\]()]+$/i.test(candidate)) return '';
    return candidate.replace(/\/+$/, '');
  };

  const rawSiteUrl =
    normalizeSiteUrl(process.env.VITE_SITE_URL) ||
    normalizeSiteUrl(process.env.APP_URL) ||
    normalizeSiteUrl(
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : ''
    ) ||
    normalizeSiteUrl(process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'https://micahsamter.com';
  const siteBaseUrl = rawSiteUrl ? `${rawSiteUrl}${base}` : base;

  return {
    base,
    define:
      command === 'build'
        ? {
            'process.env.NODE_ENV': JSON.stringify('production'),
          }
        : undefined,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'seo-meta-and-sitemap',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            return html.replace(/%SITE_URL%/g, siteBaseUrl);
          },
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) return;

          const hasAbsoluteOrigin = /^https?:\/\//i.test(siteBaseUrl);
          const robotsLines = ['User-agent: *', 'Allow: /'];
          if (hasAbsoluteOrigin) {
            robotsLines.push('', `Sitemap: ${siteBaseUrl}sitemap.xml`);
          }
          fs.writeFileSync(
            path.join(distDir, 'robots.txt'),
            `${robotsLines.join('\n')}\n`,
            'utf8'
          );

          if (hasAbsoluteOrigin) {
            const lastmod = new Date().toISOString().split('T')[0];
            const urlEntries = SITE_ROUTES.map(
              (entry) => `  <url>
    <loc>${siteBaseUrl}${entry.path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
            ).join('\n');

            const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;
            fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
          }

          // Emit a dedicated static HTML entrypoint for /work so non-JS social crawlers
          // (LinkedIn, Slack, X, iMessage) read WELLBE+-specific Open Graph & Twitter tags.
          const indexHtmlPath = path.join(distDir, 'index.html');
          if (fs.existsSync(indexHtmlPath)) {
            const workUrl = `${siteBaseUrl}work`;
            const workTitle = 'WELLBE+ — UX Case Study | Micah Samter';
            const workDescription =
              'WELLBE+ UX research &amp; product design case study by Micah Samter: 50 surveys, 7 interviews, and a 22-app audit behind a holistic mental health app.';
            const workJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'WebSite',
                    '@id': `${siteBaseUrl}#website`,
                    name: 'Micah Samter — UX Researcher & Designer',
                    url: siteBaseUrl,
                  },
                  {
                    '@type': 'Person',
                    '@id': `${siteBaseUrl}#person`,
                    name: 'Micah Samter',
                    jobTitle: 'UX Researcher & Designer',
                    url: siteBaseUrl,
                    sameAs: [
                      'https://www.linkedin.com/in/micahsamter/',
                      'https://github.com/msamter',
                    ],
                  },
                  {
                    '@type': 'Article',
                    '@id': `${workUrl}#case-study`,
                    headline: 'Holistic Mental Health (WELLBE+) — UX Case Study',
                    name: 'WELLBE+ — Holistic Mental Health UX Case Study',
                    description:
                      'WELLBE+ UX research & product design case study by Micah Samter: 50 surveys, 7 interviews, and a 22-app audit behind a holistic mental health app.',
                    url: workUrl,
                    image: `${siteBaseUrl}assets/wellbe-work-1604.webp`,
                    author: { '@id': `${siteBaseUrl}#person` },
                    isPartOf: { '@id': `${siteBaseUrl}#website` },
                  },
                  {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                      { '@type': 'ListItem', position: 1, name: 'Home', item: siteBaseUrl },
                      { '@type': 'ListItem', position: 2, name: 'WELLBE+', item: workUrl },
                    ],
                  },
                ],
              },
              null,
              2
            );
            const workNoscript = `<noscript>
      <main style="max-width:760px;margin:0 auto;padding:48px 24px;font-family:sans-serif;line-height:1.6;">
        <h1>WELLBE+ — Holistic Mental Health UX Case Study</h1>
        <p>Solo UX research and cross-device product design case study by Micah Samter: 50 survey respondents, 7 user interviews, and a 22-platform audit behind a low-friction mental health ecosystem across Wear OS, mobile, tablet, and desktop.</p>
        <p><a href="${base}">Back to Home</a> · <a href="${base}assets/Micah-Samter-Resume-2026.pdf">Resume (PDF)</a></p>
        <p>Contact: <a href="mailto:micah.samter@proton.me">micah.samter@proton.me</a> · <a href="https://www.linkedin.com/in/micahsamter/">LinkedIn</a> · <a href="https://github.com/msamter">GitHub</a></p>
      </main>
    </noscript>`;

            const workHtml = fs
              .readFileSync(indexHtmlPath, 'utf8')
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${workTitle}</title>`)
              .replace(
                /<meta\s+name="description"[\s\S]*?\/>/,
                `<meta name="description" content="${workDescription}" />`
              )
              .replace(
                /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${workUrl}" />`
              )
              .replace(
                /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:type" content="article" />`
              )
              .replace(
                /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${workUrl}" />`
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:title" content="${workTitle}" />`
              )
              .replace(
                /<meta\s+property="og:description"[\s\S]*?\/>/,
                `<meta property="og:description" content="${workDescription}" />`
              )
              .replace(
                /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/>/,
                `<meta name="twitter:url" content="${workUrl}" />`
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
                `<meta name="twitter:title" content="${workTitle}" />`
              )
              .replace(
                /<meta\s+name="twitter:description"[\s\S]*?\/>/,
                `<meta name="twitter:description" content="${workDescription}" />`
              )
              .replace(
                /<script(?:\s+id="structured-data")?\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script id="structured-data" type="application/ld+json">\n${workJsonLd}\n    </script>`
              )
              .replace(
                /<!--\s*<noscript>[\s\S]*?<\/noscript>\s*-->|<noscript>\s*<main[\s\S]*?<\/noscript>/,
                workNoscript
              );

            fs.writeFileSync(path.join(distDir, 'work.html'), workHtml, 'utf8');
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds, while excluding temporary aistudio/ chat attachment folders.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
              filter: (srcPath) =>
                !srcPath.split(path.sep).includes('aistudio'),
            });
          }
          // Strip any aistudio/ chat attachment directories copied from public/ into dist/
          for (const relDir of ['assets/aistudio', 'aistudio', 'src/assets/aistudio']) {
            const targetDir = path.join(distDir, relDir);
            if (fs.existsSync(targetDir)) {
              fs.rmSync(targetDir, { recursive: true, force: true });
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    build: {
      target: 'es2022',
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-react',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 20,
              },
              {
                name: 'vendor-motion',
                test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: !disableHmr,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: disableHmr ? null : undefined,
    },
  };
});