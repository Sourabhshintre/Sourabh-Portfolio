import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CustomCursor } from './shared/components/custom-cursor/custom-cursor';
import { LoadProgress } from './shared/components/load-progress/load-progress';
import { Navbar } from './shared/components/navbar/navbar';
import { SectionPanel } from './shared/components/section-panel/section-panel';

/** App shell: skip link, navbar, routed page, plus the global overlays. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, SectionPanel, LoadProgress, CustomCursor],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <app-navbar />
    <router-outlet />
    <app-section-panel />
    <app-load-progress />
    <app-custom-cursor />
  `,
})
export class App {}
