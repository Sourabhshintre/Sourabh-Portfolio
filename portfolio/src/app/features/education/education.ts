import { Component, computed, inject, input } from '@angular/core';
import { LucideArrowUpRight, LucideBadgeCheck, LucideCalendarDays, LucideGraduationCap, LucideMapPin } from '@lucide/angular';
import { known } from '../../core/models/portfolio.model';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { SectionFrame, SectionVariant } from '../../shared/components/section-frame/section-frame';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TiltDirective } from '../../shared/directives/tilt.directive';

@Component({
  selector: 'app-education',
  imports: [
    SectionFrame,
    RevealDirective,
    TiltDirective,
    LucideGraduationCap,
    LucideBadgeCheck,
    LucideMapPin,
    LucideCalendarDays,
    LucideArrowUpRight,
  ],
  templateUrl: './education.html',
  styleUrl: './education.scss',
})
export class Education {
  readonly variant = input<SectionVariant>('page');
  protected readonly isPanel = computed(() => this.variant() === 'panel');
  private readonly data = inject(PortfolioDataService);
  protected readonly schools = this.data.education;
  protected readonly certifications = this.data.certifications;
  protected readonly known = known;
}
