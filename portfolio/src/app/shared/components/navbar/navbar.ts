import { Component, inject, signal } from '@angular/core';
import { LucideDownload, LucideMenu, LucideX } from '@lucide/angular';
import { SECTIONS } from '../../../core/config/sections.config';
import { SITE_CONFIG } from '../../../core/config/site.config';
import { ScrollSpyService } from '../../../core/services/scroll-spy.service';

/** Floating pill navbar: logo · section links · résumé + "Let's talk". Full-screen sheet on mobile. */
@Component({
  selector: 'app-navbar',
  imports: [LucideDownload, LucideMenu, LucideX],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class Navbar {
  protected readonly spy = inject(ScrollSpyService);

  protected readonly navSections = SECTIONS.filter((s) => s.inNav);
  protected readonly allSections = SECTIONS;
  protected readonly resume = SITE_CONFIG.resume;

  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);

  protected onScroll(): void {
    const scrolled = window.scrollY > 24;
    if (scrolled !== this.scrolled()) this.scrolled.set(scrolled);
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }
}
