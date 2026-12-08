import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { DeviceCapabilityService } from '../../core/services/device-capability.service';

/**
 * Subtle 3D tilt + a glow that follows the cursor. It writes CSS variables
 * (--rx, --ry, --mx, --my, --hover) that the host's styles consume:
 *   transform: perspective(1000px) rotateX(var(--rx)) rotateY(var(--ry));
 *   background: radial-gradient(at var(--mx) var(--my), …);
 * Mouse/trackpad only; off with reduced motion and in Lite mode.
 */
@Directive({
  selector: '[appTilt]',
  host: { class: 'tilt' },
})
export class TiltDirective {
  /** Maximum tilt in degrees. */
  readonly appTilt = input<number | ''>('');

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const device = inject(DeviceCapabilityService);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let frame = 0;
      let px = 0.5;
      let py = 0.5;

      const enabled = () => device.finePointer() && !device.reducedMotion() && !device.liteMode();
      const max = () => {
        const value = this.appTilt();
        return typeof value === 'number' ? value : 6;
      };
      const write = () => {
        frame = 0;
        el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        if (enabled()) {
          el.style.setProperty('--rx', `${((0.5 - py) * max()).toFixed(2)}deg`);
          el.style.setProperty('--ry', `${((px - 0.5) * max()).toFixed(2)}deg`);
        }
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const rect = el.getBoundingClientRect();
        px = (e.clientX - rect.left) / rect.width;
        py = (e.clientY - rect.top) / rect.height;
        el.style.setProperty('--hover', '1');
        if (!frame) frame = requestAnimationFrame(write);
      };
      const onLeave = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--hover', '0');
      };

      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave, { passive: true });
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      });
    });
  }
}
