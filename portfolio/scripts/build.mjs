#!/usr/bin/env node
/**
 * Production build for GitHub Pages (`npm run build`).
 *
 *   1. `ng build`: client bundles + the home page pre-rendered to static HTML,
 *      served under BASE_PATH (e.g. "/Sourabh-Portfolio/").
 *   2. Post-processing of dist/sourabh-portfolio/browser:
 *      - rewrites absolute URLs (canonical, Open Graph, JSON-LD) to the real site URL
 *      - writes 404.html (client-rendered shell; the router sends unknown paths home)
 *      - writes sitemap.xml and robots.txt
 *
 * Environment (set by the deploy workflow from actions/configure-pages):
 *   BASE_PATH    "/Sourabh-Portfolio" or "" (custom domain). Default "/".
 *   SITE_ORIGIN  "https://sourabhshintre.github.io". Optional locally.
 *
 * Preview exactly what GitHub Pages will serve:
 *   BASE_PATH=/Sourabh-Portfolio npm run build
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'dist', 'sourabh-portfolio', 'browser');
const DEFAULT_SITE_URL = 'https://sourabhshintre.github.io/Sourabh-Portfolio/';

/** "/Sourabh-Portfolio" → "/Sourabh-Portfolio/", "" → "/". */
const normaliseBase = (value) => `/${(value ?? '').replace(/^\/+|\/+$/g, '')}/`.replace(/\/{2,}/g, '/');

const basePath = normaliseBase(process.env.BASE_PATH);
const origin = (process.env.SITE_ORIGIN ?? '').replace(/\/+$/, '');
const siteUrl = origin ? `${origin}${basePath}` : DEFAULT_SITE_URL;

console.log(`\n▶ Building with base href "${basePath}" for ${siteUrl}\n`);

const ng = join(root, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
const result = spawnSync(process.execPath, [ng, 'build', '--base-href', basePath], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, NG_CLI_ANALYTICS: 'false' },
});
if (result.status !== 0) process.exit(result.status ?? 1);

// ── Post-processing ────────────────────────────────────────

const htmlFiles = readdirSync(outDir).filter((f) => f.endsWith('.html'));
for (const file of htmlFiles) {
  const path = join(outDir, file);
  writeFileSync(path, readFileSync(path, 'utf8').replaceAll(DEFAULT_SITE_URL, siteUrl));
}

// GitHub Pages serves 404.html for any unknown path. Use the client-rendered
// shell so Angular boots and the router redirects to the home page.
const shell = existsSync(join(outDir, 'index.csr.html')) ? 'index.csr.html' : 'index.html';
copyFileSync(join(outDir, shell), join(outDir, '404.html'));

const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(outDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`,
);

writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`);

console.log(`\n✔ Static site ready in ${outDir}`);
console.log(`  pre-rendered: ${htmlFiles.join(', ')} · plus 404.html, sitemap.xml, robots.txt\n`);
