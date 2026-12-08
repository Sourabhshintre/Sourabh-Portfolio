import { DOCUMENT, DestroyRef, Service, computed, effect, inject, signal } from '@angular/core';
import { QualityTier } from '../models/scene.model';
import { lowerTier, resolveQualityTier } from '../utils/quality';

const TIER_ORDER: readonly QualityTier[] = ['static', 'low', 'medium', 'high'];

const LITE_MODE_KEY = 'ss-portfolio:lite-mode';

interface NetworkInformationLike {
  readonly saveData?: boolean;
}

/**
 * What this device can and should do: WebGL support, input type, motion
 * preference and the resulting 3D quality tier. Everything is a signal, so the
 * UI and the 3D engine react when the window resizes or a preference changes.
 */
@Service()
export class DeviceCapabilityService {
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly nav = this.win?.navigator;

  readonly reducedMotion = signal(this.query('(prefers-reduced-motion: reduce)'));
  /** Mouse/trackpad as the primary input (enables hover effects + custom cursor). */
  readonly finePointer = signal(this.query('(hover: hover) and (pointer: fine)'));
  readonly viewportWidth = signal(this.win?.innerWidth ?? 1280);
  /** Visitor-controlled switch: turns off 3D, the custom cursor and parallax. */
  readonly liteMode = signal(this.readLiteMode());
  /** Phones show the 2D hero unless the visitor asks for the 3D workspace. */
  readonly phoneOptIn = signal(false);
  private readonly webglFailed = signal(false);
  /** Runtime ceiling set when the 3D scene reports sustained low frame rates. */
  private readonly tierCap = signal<QualityTier>('high');

  private webglCache: boolean | null = null;

  readonly tier = computed(() => {
    const resolved = this.resolvedTier();
    const cap = this.tierCap();
    return TIER_ORDER.indexOf(resolved) <= TIER_ORDER.indexOf(cap) ? resolved : cap;
  });

  private readonly resolvedTier = computed(() =>
    resolveQualityTier({
      webgl: !this.webglFailed() && this.supportsWebgl(),
      liteMode: this.liteMode(),
      saveData: Boolean((this.nav as { connection?: NetworkInformationLike } | undefined)?.connection?.saveData),
      coarsePointer: !this.finePointer(),
      viewportWidth: this.viewportWidth(),
      hardwareConcurrency: this.nav?.hardwareConcurrency ?? 4,
      deviceMemory: (this.nav as { deviceMemory?: number } | undefined)?.deviceMemory ?? null,
      phoneOptIn: this.phoneOptIn(),
    }),
  );

  readonly isPhone = computed(() => this.viewportWidth() < 768);
  readonly customCursorEnabled = computed(
    () => this.finePointer() && !this.reducedMotion() && !this.liteMode(),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.watchQuery('(prefers-reduced-motion: reduce)', this.reducedMotion, destroyRef);
    this.watchQuery('(hover: hover) and (pointer: fine)', this.finePointer, destroyRef);

    if (this.win) {
      let frame = 0;
      const onResize = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => this.viewportWidth.set(this.win!.innerWidth));
      };
      this.win.addEventListener('resize', onResize, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        this.win?.removeEventListener('resize', onResize);
      });
    }

    effect(() => this.writeLiteMode(this.liteMode()));
  }

  toggleLiteMode(): void {
    this.liteMode.update((on) => !on);
  }

  enablePhone3d(): void {
    this.phoneOptIn.set(true);
  }

  /** Called by the 3D layer when context creation or asset loading fails. */
  reportWebglFailure(): void {
    this.webglFailed.set(true);
  }

  /** Called by the 3D layer when the frame rate stays low: step down one tier. */
  degradeQuality(): void {
    this.tierCap.set(lowerTier(this.tier()));
  }

  /** Lazily probes WebGL once, then releases the test context. */
  supportsWebgl(): boolean {
    if (this.webglCache !== null) return this.webglCache;
    this.webglCache = this.probeWebgl();
    return this.webglCache;
  }

  private probeWebgl(): boolean {
    try {
      const canvas = this.win?.document.createElement('canvas');
      const gl = canvas?.getContext('webgl2') ?? canvas?.getContext('webgl');
      (gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
      return Boolean(gl);
    } catch {
      return false;
    }
  }

  private query(media: string): boolean {
    return this.win?.matchMedia?.(media).matches ?? false;
  }

  private watchQuery(media: string, target: { set(v: boolean): void }, destroyRef: DestroyRef): void {
    const list = this.win?.matchMedia?.(media);
    if (!list) return;
    const onChange = (e: MediaQueryListEvent) => target.set(e.matches);
    list.addEventListener('change', onChange);
    destroyRef.onDestroy(() => list.removeEventListener('change', onChange));
  }

  private readLiteMode(): boolean {
    try {
      return this.win?.localStorage.getItem(LITE_MODE_KEY) === '1';
    } catch {
      return false;
    }
  }

  private writeLiteMode(on: boolean): void {
    try {
      if (on) this.win?.localStorage.setItem(LITE_MODE_KEY, '1');
      else this.win?.localStorage.removeItem(LITE_MODE_KEY);
    } catch {
      /* storage blocked (private mode etc.): the toggle still works for this visit */
    }
  }
}
