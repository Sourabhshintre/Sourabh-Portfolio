import { Component, computed, inject, input } from '@angular/core';
import { LucideArrowUpRight, LucideAward, LucideScrollText, LucideStar, LucideTrophy } from '@lucide/angular';
import { known } from '../../core/models/portfolio.model';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { SectionFrame, SectionVariant } from '../../shared/components/section-frame/section-frame';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TiltDirective } from '../../shared/directives/tilt.directive';

@Component({
  selector: 'app-achievements',
  imports: [SectionFrame, RevealDirective, TiltDirective, LucideTrophy, LucideAward, LucideStar, LucideScrollText, LucideArrowUpRight],
  templateUrl: './achievements.html',
  styleUrl: './achievements.scss',
})
export class Achievements {
  readonly variant = input<SectionVariant>('page');
  protected readonly isPanel = computed(() => this.variant() === 'panel');

  private readonly all = inject(PortfolioDataService).achievements;
  protected readonly featured = computed(() => this.all().find((a) => a.featured) ?? null);
  protected readonly others = computed(() => this.all().filter((a) => !a.featured));
  protected readonly known = known;
}
