import { Component, computed, inject, input } from '@angular/core';
import { LucideCloud, LucideShieldCheck, LucideSparkles, LucideTarget } from '@lucide/angular';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TiltDirective } from '../../shared/directives/tilt.directive';
import { SectionFrame, SectionVariant } from '../../shared/components/section-frame/section-frame';
import { DeveloperPass } from './developer-pass';

@Component({
  selector: 'app-about',
  imports: [SectionFrame, DeveloperPass, RevealDirective, TiltDirective, LucideShieldCheck, LucideCloud, LucideSparkles, LucideTarget],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  readonly variant = input<SectionVariant>('page');
  protected readonly profile = inject(PortfolioDataService).profile;
  protected readonly isPanel = computed(() => this.variant() === 'panel');
  /** One icon per engineering pillar, in data order. */
  protected readonly pillarIcons = ['shield', 'cloud', 'sparkles'] as const;
}
