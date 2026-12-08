import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * GitHub Pages is static hosting, so the home page is pre-rendered to real HTML
 * at build time (SEO, link previews, fast first paint). Any other path is
 * client-rendered; the router sends it back home.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
