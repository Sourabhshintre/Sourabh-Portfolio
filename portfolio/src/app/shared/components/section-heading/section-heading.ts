import { Component, computed, input } from '@angular/core';
import { sectionMeta } from '../../../core/config/sections.config';
import { SectionId } from '../../../core/models/portfolio.model';
import { RevealDirective } from '../../directives/reveal.directive';

/** Eyebrow → uppercase title with accent full stop → accent bar → lead. */
@Component({
  selector: 'app-section-heading',
  imports: [RevealDirective],
  template: `
    <header class="heading" [class.heading--compact]="compact()" appReveal>
      <p class="eyebrow heading__eyebrow">
        <span class="heading__index">{{ meta().index }}</span>
        <span aria-hidden="true" class="heading__dash"></span>
        {{ meta().eyebrow }}
      </p>
      <h2 class="t-h2 heading__title" [id]="headingId()">
        {{ meta().title }}<span class="accent-stop">.</span>
      </h2>
      <span class="heading__bar" aria-hidden="true"></span>
      @if (showLead()) {
        <p class="t-lead heading__lead">{{ meta().lead }}</p>
      }
    </header>
  `,
  styles: `
    @use 'mixins' as *;

    .heading {
      display: grid;
      gap: var(--space-4);
      max-width: 46rem;
      margin-bottom: var(--space-8);
    }

    .heading__eyebrow {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }

    .heading__index {
      color: var(--text-400);
    }

    .heading__dash {
      width: 1.5rem;
      height: 1px;
      background: currentColor;
      opacity: 0.6;
    }

    .heading__bar {
      width: 3rem;
      height: 3px;
      border-radius: 2px;
      background: linear-gradient(90deg, var(--electric-500), var(--cyan-400));
    }

    .heading__lead {
      max-width: 38rem;
    }

    .heading--compact {
      margin-bottom: var(--space-6);

      .heading__title {
        font-size: clamp(1.75rem, 3vw, 2.5rem);
      }
    }
  `,
})
export class SectionHeading {
  readonly sectionId = input.required<SectionId>();
  readonly headingId = input.required<string>();
  readonly compact = input(false);
  readonly showLead = input(true);

  protected readonly meta = computed(() => sectionMeta(this.sectionId()));
}
