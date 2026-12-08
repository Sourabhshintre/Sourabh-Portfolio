import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, viewChild } from '@angular/core';
import { LucideAward, LucideBriefcaseBusiness, LucideMapPin } from '@lucide/angular';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { SectionFrame, SectionVariant } from '../../shared/components/section-frame/section-frame';
import { RevealDirective } from '../../shared/directives/reveal.directive';

/**
 * Vertical timeline. On the page, the glowing line fills as you scroll through
 * it (written to a CSS variable from a passive scroll listener; no change detection).
 */
@Component({
  selector: 'app-experience',
  imports: [SectionFrame, RevealDirective, LucideBriefcaseBusiness, LucideMapPin, LucideAward],
  templateUrl: './experience.html',
  styleUrl: './experience.scss',
})
export class Experience {
  readonly variant = input<SectionVariant>('page');
  protected readonly isPanel = computed(() => this.variant() === 'panel');
  protected readonly jobs = inject(PortfolioDataService).experience;

  private readonly timeline = viewChild.required<ElementRef<HTMLElement>>('timeline');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (this.isPanel()) return;
      const el = this.timeline().nativeElement;
      let frame = 0;
      const update = () => {
        frame = 0;
        const rect = el.getBoundingClientRect();
        const middle = window.innerHeight * 0.6;
        const progress = Math.min(1, Math.max(0, (middle - rect.top) / rect.height));
        el.style.setProperty('--progress', progress.toFixed(3));
      };
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      update();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      });
    });
  }
}
