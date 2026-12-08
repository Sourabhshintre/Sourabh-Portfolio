import { Component, computed, input } from '@angular/core';
import { SectionId } from '../../../core/models/portfolio.model';
import { SectionHeading } from '../section-heading/section-heading';

export type SectionVariant = 'page' | 'panel';

/**
 * Wraps every portfolio section so it can render in two places from one
 * template: on the scrolling page (`page`) or inside the 3D information
 * panel (`panel`, no anchor id, so ids are never duplicated).
 */
@Component({
  selector: 'app-section-frame',
  imports: [SectionHeading],
  host: { style: 'display: block' },
  template: `
    <section
      [attr.id]="isPage() ? sectionId() : null"
      [attr.aria-labelledby]="headingId()"
      [class.section]="isPage()"
    >
      <div [class.container]="isPage()">
        <app-section-heading [sectionId]="sectionId()" [headingId]="headingId()" [compact]="!isPage()" />
        <ng-content />
      </div>
    </section>
  `,
})
export class SectionFrame {
  readonly sectionId = input.required<SectionId>();
  readonly variant = input<SectionVariant>('page');

  protected readonly isPage = computed(() => this.variant() === 'page');
  protected readonly headingId = computed(() =>
    this.isPage() ? `${this.sectionId()}-title` : `panel-${this.sectionId()}-title`,
  );
}
