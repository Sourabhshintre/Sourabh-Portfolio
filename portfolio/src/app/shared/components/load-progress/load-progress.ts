import { Component, computed, inject } from '@angular/core';
import { SceneStateService } from '../../../core/services/scene-state.service';

/**
 * A thin line at the top of the screen that tracks real 3D asset loading.
 * Deliberately not a full-screen loader: the page is usable while it fills.
 */
@Component({
  selector: 'app-load-progress',
  template: `
    @if (scene.isLoading()) {
      <div
        class="track"
        role="progressbar"
        aria-label="Loading the 3D workspace"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="percent()"
      >
        <div class="fill" [style.transform]="'scaleX(' + scene.loadProgress() + ')'"></div>
      </div>
    }
  `,
  styles: `
    .track {
      position: fixed;
      inset: 0 0 auto;
      z-index: calc(var(--z-nav) + 1);
      height: 2px;
      background: rgba(148, 170, 210, 0.08);
    }
    .fill {
      height: 100%;
      transform-origin: left center;
      background: linear-gradient(90deg, var(--electric-500), var(--cyan-400));
      box-shadow: 0 0 12px rgba(63, 216, 242, 0.6);
      transition: transform var(--dur-2) var(--ease-out);
    }
  `,
})
export class LoadProgress {
  protected readonly scene = inject(SceneStateService);
  protected readonly percent = computed(() => Math.round(this.scene.loadProgress() * 100));
}
