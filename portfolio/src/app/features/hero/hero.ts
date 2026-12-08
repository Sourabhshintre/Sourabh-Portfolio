import { Component, DOCUMENT, computed, inject } from '@angular/core';
import { LucideArrowRight, LucideDownload, LucideMail } from '@lucide/angular';
import { SITE_CONFIG } from '../../core/config/site.config';
import { DeviceCapabilityService } from '../../core/services/device-capability.service';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { SceneStateService } from '../../core/services/scene-state.service';
import { BrandIcon } from '../../shared/components/brand-icon/brand-icon';

/**
 * The HTML layer of the hero: name, designation, intro, CTAs, socials.
 * It renders instantly (good LCP / SEO); the visual behind it, either the 3D
 * workstation or the 2D portrait, is projected in via [heroVisual].
 */
@Component({
  selector: 'app-hero',
  imports: [LucideArrowRight, LucideDownload, LucideMail, BrandIcon],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
})
export class Hero {
  private readonly data = inject(PortfolioDataService);
  private readonly scene = inject(SceneStateService);
  private readonly device = inject(DeviceCapabilityService);
  private readonly document = inject(DOCUMENT);

  protected readonly profile = this.data.profile;
  protected readonly lastName = computed(() =>
    this.profile().name.slice(this.profile().firstName.length).trim(),
  );
  protected readonly resume = SITE_CONFIG.resume;
  protected readonly social = SITE_CONFIG.social;
  /** While a panel is open over the 3D scene, the copy steps aside so the focused object is clear. */
  protected readonly focusMode = computed(() => this.scene.isPanelOpen() && this.scene.isSceneInteractive());

  /** With the 3D scene ready: fly to the project folders. Otherwise: scroll to Featured Work. */
  protected explore(): void {
    if (this.scene.isSceneInteractive()) {
      this.scene.openPanel('projects');
      return;
    }
    this.document
      .getElementById('projects')
      ?.scrollIntoView({ behavior: this.device.reducedMotion() ? 'auto' : 'smooth' });
  }
}
