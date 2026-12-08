import { Routes } from '@angular/router';
import { SITE_CONFIG } from './core/config/site.config';

/**
 * One-page experience, so one lazily-loaded route. Sections are addressed by
 * fragment (/#projects) and panels by query param (/?panel=projects).
 */
export const routes: Routes = [
  {
    path: '',
    title: SITE_CONFIG.title,
    loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
  },
  { path: '**', redirectTo: '' },
];
