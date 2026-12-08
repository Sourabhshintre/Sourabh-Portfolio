import { Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, computed, effect, inject, viewChild } from '@angular/core';
import { LucideArrowDown, LucideArrowLeft, LucideArrowRight, LucideX } from '@lucide/angular';
import { SECTIONS, sectionMeta } from '../../../core/config/sections.config';
import { DeviceCapabilityService } from '../../../core/services/device-capability.service';
import { SceneStateService } from '../../../core/services/scene-state.service';
import { About } from '../../../features/about/about';
import { Achievements } from '../../../features/achievements/achievements';
import { Contact } from '../../../features/contact/contact';
import { Education } from '../../../features/education/education';
import { Experience } from '../../../features/experience/experience';
import { Projects } from '../../../features/projects/projects';
import { Skills } from '../../../features/skills/skills';

/**
 * The premium information panel opened from 3D objects (or `?panel=…`).
 * Built on the native <dialog> element: focus trapping, Esc-to-close, an inert
 * background and focus restoration all come from the browser.
 * Desktop: right-hand sheet · phones and portrait tablets: bottom sheet.
 */
@Component({
  selector: 'app-section-panel',
  imports: [
    LucideX,
    LucideArrowLeft,
    LucideArrowRight,
    LucideArrowDown,
    About,
    Skills,
    Experience,
    Projects,
    Achievements,
    Education,
    Contact,
  ],
  templateUrl: './section-panel.html',
  styleUrl: './section-panel.scss',
})
export class SectionPanel {
  protected readonly scene = inject(SceneStateService);
  private readonly device = inject(DeviceCapabilityService);
  private readonly document = inject(DOCUMENT);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');

  protected readonly panel = this.scene.activePanel;
  protected readonly meta = computed(() => {
    const id = this.panel();
    return id ? sectionMeta(id) : null;
  });
  protected readonly total = String(SECTIONS.length).padStart(2, '0');

  constructor() {
    // Signal → native dialog state.
    effect(() => {
      const open = this.scene.isPanelOpen();
      const dialog = this.dialog().nativeElement;
      if (typeof dialog.showModal !== 'function') return; // very old browsers / test DOM
      if (open && !dialog.open) dialog.showModal();
      if (!open && dialog.open) dialog.close();
    });

    // Every section starts at the top of the panel.
    effect(() => {
      this.panel();
      this.body().nativeElement.scrollTop = 0;
    });

    // Pointer convenience: a click on the dimmed backdrop closes the panel.
    // (Keyboard users already have Esc and the close button via the native dialog.)
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      const onClick = (event: MouseEvent) => {
        if (event.target === dialog) this.close();
      };
      dialog.addEventListener('click', onClick);
      destroyRef.onDestroy(() => dialog.removeEventListener('click', onClick));
    });
  }

  protected close(): void {
    this.scene.closePanel();
  }

  protected step(direction: 1 | -1): void {
    this.scene.stepPanel(direction);
  }

  /** Esc or form[method=dialog] closed it natively: keep the signal in sync. */
  protected onNativeClose(): void {
    if (this.scene.isPanelOpen()) this.scene.closePanel();
  }

  protected openFullSection(): void {
    const id = this.panel();
    this.close();
    if (!id) return;
    const smooth = !this.device.reducedMotion();
    requestAnimationFrame(() =>
      this.document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' }),
    );
  }
}
