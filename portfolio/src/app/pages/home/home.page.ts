import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { SECTIONS, isSectionId } from '../../core/config/sections.config';
import { DeviceCapabilityService } from '../../core/services/device-capability.service';
import { SceneStateService } from '../../core/services/scene-state.service';
import { ScrollSpyService } from '../../core/services/scroll-spy.service';
import { About } from '../../features/about/about';
import { Achievements } from '../../features/achievements/achievements';
import { Contact } from '../../features/contact/contact';
import { Education } from '../../features/education/education';
import { Experience } from '../../features/experience/experience';
import { Hero } from '../../features/hero/hero';
import { HeroPortrait } from '../../features/hero/hero-portrait';
import { Projects } from '../../features/projects/projects';
import { Skills } from '../../features/skills/skills';
import { SiteFooter } from '../../shared/components/site-footer/site-footer';
import { DeveloperScene } from '../../three-d/developer-scene/developer-scene';

/** The one-page experience: hero/workspace followed by every section, in SECTIONS order. */
@Component({
  selector: 'app-home-page',
  imports: [
    Hero,
    HeroPortrait,
    DeveloperScene,
    About,
    Skills,
    Experience,
    Projects,
    Achievements,
    Education,
    Contact,
    SiteFooter,
  ],
  template: `
    <main id="main" tabindex="-1">
      <app-hero>
        <div heroVisual class="hero-visual">
          <!-- Pre-rendered HTML and the hydration pass both show the dark placeholder;
               only the browser knows whether this device gets 3D or the portrait. -->
          @if (!hydrated()) {
            <div class="hero-visual__dark"></div>
          } @else if (show3d()) {
            <!-- three.js + the scene live in a lazy chunk, fetched once the page is idle. -->
            @defer (on idle) {
              <app-developer-scene />
            } @placeholder {
              <div class="hero-visual__dark"></div>
            } @error {
              <app-hero-portrait />
            }
          } @else {
            <app-hero-portrait [offer3d]="canOffer3d()" />
          }
        </div>
      </app-hero>
      <app-about />
      <app-skills />
      <app-experience />
      <app-projects />
      <app-achievements />
      <app-education />
      <app-contact />
    </main>
    <app-site-footer />
  `,
  styles: `
    main:focus {
      outline: none;
    }
    .hero-visual,
    .hero-visual__dark {
      position: absolute;
      inset: 0;
    }
  `,
})
export class HomePage {
  /** `?panel=projects` deep link (bound by withComponentInputBinding). */
  readonly panel = input<string>();

  private readonly device = inject(DeviceCapabilityService);
  /** False on the server and during hydration; true once running in the browser. */
  protected readonly hydrated = signal(false);
  protected readonly show3d = computed(() => this.device.tier() !== 'static');
  /** Phones get a 2D hero by default, with an opt-in to the 3D workspace when it can run. */
  protected readonly canOffer3d = computed(
    () => this.device.isPhone() && !this.device.liteMode() && !this.device.phoneOptIn() && this.device.supportsWebgl(),
  );

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const spy = inject(ScrollSpyService);
    const scene = inject(SceneStateService);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.hydrated.set(true);
      const ids = ['top', ...SECTIONS.map((s) => s.id)];
      const elements = ids
        .map((id) => host.querySelector(`#${id}`))
        .filter((el): el is Element => el !== null);
      destroyRef.onDestroy(spy.observe(elements));

      const requested = this.panel();
      if (isSectionId(requested)) scene.openPanel(requested);
    });
  }
}
