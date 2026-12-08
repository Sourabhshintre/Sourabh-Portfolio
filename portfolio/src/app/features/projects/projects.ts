import { Component, computed, inject, input } from '@angular/core';
import { LucideArrowUpRight, LucideCheck, LucideZap } from '@lucide/angular';
import { isPlaceholder, known } from '../../core/models/portfolio.model';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { BrandIcon } from '../../shared/components/brand-icon/brand-icon';
import { SectionFrame, SectionVariant } from '../../shared/components/section-frame/section-frame';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TiltDirective } from '../../shared/directives/tilt.directive';
import { ProjectPreview } from './project-preview';

@Component({
  selector: 'app-projects',
  imports: [SectionFrame, RevealDirective, TiltDirective, ProjectPreview, BrandIcon, LucideArrowUpRight, LucideCheck, LucideZap],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  readonly variant = input<SectionVariant>('page');
  protected readonly isPanel = computed(() => this.variant() === 'panel');
  protected readonly projects = inject(PortfolioDataService).projects;
  protected readonly known = known;
  protected readonly isPlaceholder = isPlaceholder;
}
