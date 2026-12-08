import { Service, computed, signal } from '@angular/core';
import { INTERACTIVE_OBJECTS } from '../config/interactive-objects.config';
import { SECTIONS } from '../config/sections.config';
import { SectionId } from '../models/portfolio.model';
import { InteractiveObjectId, PanelObject, ScenePhase, WebglStatus } from '../models/scene.model';

/**
 * Shared state between the 3D scene and the Angular UI.
 *
 * The 3D engine *writes* (hover, load progress, phase) through the methods
 * below; UI components only *read* the signals. Opening a panel from anywhere
 * (navbar, hero button, 3D click, deep link) goes through `openPanel`, and the
 * camera follows `focusedObject` automatically.
 */
@Service()
export class SceneStateService {
  private readonly _phase = signal<ScenePhase>('idle');
  private readonly _webglStatus = signal<WebglStatus>('unknown');
  private readonly _loadProgress = signal(0);
  private readonly _hoveredObject = signal<InteractiveObjectId | null>(null);
  private readonly _activePanel = signal<SectionId | null>(null);

  readonly phase = this._phase.asReadonly();
  readonly webglStatus = this._webglStatus.asReadonly();
  /** 0 → 1, driven by real asset loading. */
  readonly loadProgress = this._loadProgress.asReadonly();
  readonly hoveredObject = this._hoveredObject.asReadonly();
  readonly activePanel = this._activePanel.asReadonly();

  readonly isPanelOpen = computed(() => this._activePanel() !== null);
  /** The 3D object that represents the open panel; the camera flies to it. */
  readonly focusedObject = computed<PanelObject | null>(() => {
    const section = this._activePanel();
    return section ? (objectForSection(section) ?? null) : null;
  });
  readonly isLoading = computed(() => this._phase() === 'loading');
  readonly isSceneInteractive = computed(() => this._phase() === 'ready' || this._phase() === 'focused');

  openPanel(section: SectionId): void {
    this._activePanel.set(section);
    if (this.isSceneInteractive()) this._phase.set('focused');
  }

  closePanel(): void {
    this._activePanel.set(null);
    if (this._phase() === 'focused') this._phase.set('ready');
  }

  /** Move to the next (+1) or previous (−1) section while the panel is open. */
  stepPanel(direction: 1 | -1): void {
    const current = this._activePanel();
    if (!current) return;
    const order = SECTIONS.map((s) => s.id);
    const i = order.indexOf(current);
    this._activePanel.set(order[(i + direction + order.length) % order.length]);
  }

  setPhase(phase: ScenePhase): void {
    this._phase.set(phase);
  }

  setWebglStatus(status: WebglStatus): void {
    this._webglStatus.set(status);
  }

  setLoadProgress(progress: number): void {
    this._loadProgress.set(Math.min(1, Math.max(0, progress)));
  }

  setHoveredObject(id: InteractiveObjectId | null): void {
    this._hoveredObject.set(id);
  }
}

export function objectForSection(section: SectionId): PanelObject | undefined {
  return INTERACTIVE_OBJECTS.find((o): o is PanelObject => o.action === 'panel' && o.sectionId === section);
}
