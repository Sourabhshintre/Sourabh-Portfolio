import { Component, input } from '@angular/core';
import { LucideLock, LucideSparkles } from '@lucide/angular';
import { ProjectPreview as PreviewKind } from '../../core/models/portfolio.model';

/**
 * Illustrated, code-drawn previews: abstract UI sketches with skeleton bars
 * instead of fake screenshots or invented text. They show what each project
 * *is*, not made-up results.
 */
@Component({
  selector: 'app-project-preview',
  imports: [LucideSparkles, LucideLock],
  host: { 'aria-hidden': 'true' },
  templateUrl: './project-preview.html',
  styleUrl: './project-preview.scss',
})
export class ProjectPreview {
  readonly kind = input.required<PreviewKind>();
  protected readonly lines = [72, 54, 88, 40, 66, 80, 48];
}
