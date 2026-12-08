import { Component, DOCUMENT, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { DeviceCapabilityService } from '../../../core/services/device-capability.service';

const INTERACTIVE = 'a, button, [role="button"], label, select, summary, [data-cursor]';

/**
 * Desktop-only cursor: a precise dot plus a trailing ring that grows over
 * interactive elements and can show a short label (`data-cursor="Open"`).
 * Disabled on touch devices, with reduced motion, and in Lite mode.
 * Movement is written straight to the DOM in rAF, never through change detection.
 */
@Component({
  selector: 'app-custom-cursor',
  host: { 'aria-hidden': 'true' },
  template: `
    @if (device.customCursorEnabled()) {
      <div #dot class="dot" [class.is-hidden]="hidden()"></div>
      <div #ring class="ring" [class.is-link]="overLink()" [class.is-down]="pressed()" [class.is-hidden]="hidden()">
        @if (label()) {
          <span class="label">{{ label() }}</span>
        }
      </div>
    }
  `,
  styles: `
    .dot,
    .ring {
      position: fixed;
      top: 0;
      left: 0;
      z-index: var(--z-cursor);
      pointer-events: none;
      border-radius: 50%;
      transition:
        opacity var(--dur-1) var(--ease-out),
        width var(--dur-2) var(--ease-out),
        height var(--dur-2) var(--ease-out),
        background-color var(--dur-2) var(--ease-out),
        border-color var(--dur-2) var(--ease-out);
      will-change: transform;
    }
    .dot {
      width: 6px;
      height: 6px;
      margin: -3px 0 0 -3px;
      background: var(--cyan-400);
    }
    .ring {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      margin: -17px 0 0 -17px;
      border: 1px solid rgba(233, 238, 247, 0.35);
    }
    .ring.is-link {
      width: 56px;
      height: 56px;
      margin: -28px 0 0 -28px;
      border-color: rgba(63, 216, 242, 0.6);
      background: rgba(63, 216, 242, 0.08);
    }
    .ring.is-down {
      width: 26px;
      height: 26px;
      margin: -13px 0 0 -13px;
    }
    .label {
      font-family: var(--font-mono);
      font-size: 0.625rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text-100);
    }
    .is-hidden {
      opacity: 0;
    }
  `,
})
export class CustomCursor {
  protected readonly device = inject(DeviceCapabilityService);
  private readonly document = inject(DOCUMENT);

  private readonly dot = viewChild<ElementRef<HTMLElement>>('dot');
  private readonly ring = viewChild<ElementRef<HTMLElement>>('ring');

  protected readonly overLink = signal(false);
  protected readonly pressed = signal(false);
  protected readonly hidden = signal(true);
  protected readonly label = signal<string | null>(null);

  constructor() {
    effect((onCleanup) => {
      const dot = this.dot()?.nativeElement;
      const ring = this.ring()?.nativeElement;
      const root = this.document.documentElement;
      if (!dot || !ring) {
        root.classList.remove('has-custom-cursor');
        return;
      }
      root.classList.add('has-custom-cursor');
      onCleanup(this.track(dot, ring));
      onCleanup(() => root.classList.remove('has-custom-cursor'));
    });
  }

  /** Attaches listeners + the follow loop; returns the teardown. */
  private track(dot: HTMLElement, ring: HTMLElement): () => void {
    const win = this.document.defaultView!;
    let x = -100;
    let y = -100;
    let rx = x;
    let ry = y;
    let frame = 0;
    let lastTarget: Element | null = null;
    let needsCheck = false;

    const loop = () => {
      // The ring eases toward the pointer; the dot is exact.
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (needsCheck) {
        needsCheck = false;
        inspect(lastTarget);
      }
      frame = win.requestAnimationFrame(loop);
    };

    // Re-checked on movement (once per frame), so attributes that change under a
    // still pointer, like the 3D canvas's data-cursor while hovering an object, are picked up.
    const inspect = (el: Element | null) => {
      const target = (el?.closest?.(INTERACTIVE) as HTMLElement | null) ?? null;
      const over = Boolean(target);
      const label = target?.dataset['cursor'] ?? null;
      if (over !== this.overLink()) this.overLink.set(over);
      if (label !== this.label()) this.label.set(label);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      lastTarget = e.target as Element | null;
      needsCheck = true;
      if (this.hidden()) {
        rx = x;
        ry = y;
        this.hidden.set(false);
      }
    };
    const onOver = (e: PointerEvent) => inspect(e.target as Element | null);
    const onDown = () => this.pressed.set(true);
    const onUp = () => this.pressed.set(false);
    const onLeave = () => this.hidden.set(true);

    win.addEventListener('pointermove', onMove, { passive: true });
    win.addEventListener('pointerover', onOver, { passive: true });
    win.addEventListener('pointerdown', onDown, { passive: true });
    win.addEventListener('pointerup', onUp, { passive: true });
    this.document.addEventListener('pointerleave', onLeave);
    frame = win.requestAnimationFrame(loop);

    return () => {
      win.cancelAnimationFrame(frame);
      win.removeEventListener('pointermove', onMove);
      win.removeEventListener('pointerover', onOver);
      win.removeEventListener('pointerdown', onDown);
      win.removeEventListener('pointerup', onUp);
      this.document.removeEventListener('pointerleave', onLeave);
    };
  }
}
