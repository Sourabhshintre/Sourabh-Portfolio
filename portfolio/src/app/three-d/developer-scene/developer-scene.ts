import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { AVATAR_CONFIG } from '../../core/config/avatar.config';
import { HERO_CAMERA, INTERACTIVE_OBJECTS, INTRO_CAMERA } from '../../core/config/interactive-objects.config';
import { SITE_CONFIG } from '../../core/config/site.config';
import { InteractiveObjectConfig, InteractiveObjectId } from '../../core/models/scene.model';
import { DeviceCapabilityService } from '../../core/services/device-capability.service';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { SceneStateService } from '../../core/services/scene-state.service';
import { SceneEngine } from '../engine/scene-engine';
import { SceneContent, ScreenAnchor } from '../engine/types';

const INTRO_SEEN_KEY = 'ss-portfolio:intro-seen';

/**
 * Angular host for the 3D workstation. It owns the <canvas>, mirrors engine
 * events into SceneStateService, feeds UI state (tier, reduced motion, focused
 * object, panel) back into the engine, and renders an accessible layer of real
 * <button> hotspots that follow the 3D objects on screen.
 *
 * This component is only ever loaded through @defer, so three.js and GSAP live
 * in a lazy chunk and never delay the first paint.
 */
@Component({
  selector: 'app-developer-scene',
  templateUrl: './developer-scene.html',
  styleUrl: './developer-scene.scss',
  host: {
    class: 'dev-scene',
    '[class.is-live]': "phase() !== 'loading'",
    '[class.is-ready]': "phase() === 'ready'",
    '[class.is-panel-open]': 'state.isPanelOpen()',
    '[class.is-touch]': '!device.finePointer()',
  },
})
export class DeveloperScene {
  protected readonly state = inject(SceneStateService);
  protected readonly device = inject(DeviceCapabilityService);
  private readonly data = inject(PortfolioDataService);
  private readonly document = inject(DOCUMENT);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly hotspots = viewChildren<ElementRef<HTMLButtonElement>>('hotspot');

  protected readonly objects = INTERACTIVE_OBJECTS;
  protected readonly phase = signal<'loading' | 'intro' | 'ready'>('loading');
  protected readonly hovered = this.state.hoveredObject;
  protected readonly showHint = signal(false);
  protected readonly placeholderAvatar = signal(AVATAR_CONFIG.modelUrl === null);
  protected readonly hintText = computed(() =>
    this.device.finePointer() ? 'Drag to look around · Click anything that glows' : 'Tap a glowing point to explore',
  );

  private readonly engine = signal<SceneEngine | null>(null);
  private hotspotById = new Map<string, HTMLButtonElement>();

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => void this.start(host, destroyRef));

    // UI state → engine. Each effect re-runs once the engine exists.
    effect(() => {
      const tier = this.device.tier();
      if (tier !== 'static') this.engine()?.setTier(tier);
    });
    effect(() => this.engine()?.setReducedMotion(this.device.reducedMotion()));
    effect(() => this.engine()?.focus(this.state.focusedObject()?.id ?? null));
    effect(() => this.engine()?.setPanelOpen(this.state.isPanelOpen()));
    effect(() => {
      this.hotspotById = new Map(this.hotspots().map((ref) => [ref.nativeElement.dataset['id'] ?? '', ref.nativeElement]));
    });
  }

  protected activate(object: InteractiveObjectConfig): void {
    this.showHint.set(false);
    if (object.action === 'download') {
      const link = this.document.createElement('a');
      link.href = SITE_CONFIG.resume.href;
      link.download = SITE_CONFIG.resume.fileName;
      link.click();
      return;
    }
    this.state.openPanel(object.sectionId);
  }

  /** Hover/focus on a hotspot button previews the object in 3D. */
  protected preview(id: InteractiveObjectId | null): void {
    this.state.setHoveredObject(id);
    this.engine()?.setExternalHover(id);
  }

  private async start(host: HTMLElement, destroyRef: DestroyRef): Promise<void> {
    const tier = this.device.tier();
    if (tier === 'static') return;

    let destroyed = false;
    const engine = new SceneEngine({
      canvas: this.canvas().nativeElement,
      tier,
      reducedMotion: this.device.reducedMotion(),
      quickIntro: this.readIntroSeen(),
      avatar: AVATAR_CONFIG,
      objects: INTERACTIVE_OBJECTS,
      heroCamera: HERO_CAMERA,
      introCamera: INTRO_CAMERA,
      content: this.sceneContent(),
      callbacks: {
        onProgress: (p) => this.state.setLoadProgress(p),
        onPhase: (phase) => this.onPhase(phase),
        onHover: (id) => this.state.setHoveredObject(id),
        onSelect: (id) => {
          const object = INTERACTIVE_OBJECTS.find((o) => o.id === id);
          if (object) this.activate(object);
        },
        onPerformanceDrop: () => this.device.degradeQuality(),
        onAvatarFallback: (error) => {
          console.warn('[scene] Avatar model failed to load; using the placeholder figure.', error);
          this.placeholderAvatar.set(true);
        },
        onFatalError: (error) => {
          console.error('[scene] 3D unavailable, switching to the 2D hero.', error);
          this.device.reportWebglFailure();
        },
      },
    });
    engine.onFrame((anchors) => this.placeHotspots(anchors));

    // Only render while the hero is on screen and the tab is visible.
    let onScreen = true;
    const sync = () => engine.setRunning(onScreen && this.document.visibilityState === 'visible');
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    visibility.observe(host);
    this.document.addEventListener('visibilitychange', sync);

    const resize = new ResizeObserver(([entry]) => engine.resize(entry.contentRect.width, entry.contentRect.height));
    resize.observe(host);

    destroyRef.onDestroy(() => {
      destroyed = true;
      visibility.disconnect();
      resize.disconnect();
      this.document.removeEventListener('visibilitychange', sync);
      engine.dispose();
      this.engine.set(null);
      this.state.setHoveredObject(null);
      this.state.setPhase('idle');
    });

    try {
      await engine.init();
      if (!destroyed) this.engine.set(engine);
    } catch (error) {
      if (destroyed) return;
      console.error('[scene] Could not start WebGL, showing the 2D hero instead.', error);
      this.device.reportWebglFailure();
    }
  }

  private onPhase(phase: 'loading' | 'intro' | 'ready'): void {
    this.phase.set(phase);
    if (phase === 'ready') {
      this.state.setPhase(this.state.isPanelOpen() ? 'focused' : 'ready');
      this.writeIntroSeen();
      this.showHint.set(true);
      setTimeout(() => this.showHint.set(false), 7000);
    } else {
      this.state.setPhase(phase);
    }
  }

  /** Writes positions straight to the DOM every frame (no change detection involved). */
  private placeHotspots(anchors: readonly ScreenAnchor[]): void {
    for (const anchor of anchors) {
      const el = this.hotspotById.get(anchor.id);
      if (!el) continue;
      el.style.transform = `translate3d(${anchor.x.toFixed(1)}px, ${anchor.y.toFixed(1)}px, 0)`;
      el.classList.toggle('is-offscreen', !anchor.visible);
    }
  }

  private sceneContent(): SceneContent {
    const profile = this.data.profile();
    return {
      name: profile.name,
      initials: profile.initials,
      role: profile.currentRole.title,
      company: profile.currentRole.company,
      experience: this.data.experience().map((e) => ({ role: e.role, company: `${e.company} · ${e.location}`, period: e.periodLabel })),
      certifications: this.data.certifications().map((c) => ({ title: c.title, issuer: c.issuer })),
    };
  }

  private readIntroSeen(): boolean {
    try {
      return this.document.defaultView?.sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
    } catch {
      return false;
    }
  }

  private writeIntroSeen(): void {
    try {
      this.document.defaultView?.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      /* storage blocked: the full intro simply plays again next time */
    }
  }
}
