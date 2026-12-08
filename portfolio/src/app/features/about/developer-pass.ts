import { NgOptimizedImage } from '@angular/common';
import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { SITE_CONFIG } from '../../core/config/site.config';
import { DeviceCapabilityService } from '../../core/services/device-capability.service';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';

const GRAVITY = 26; // tuned for a lively but heavy-feeling card
const DAMPING = 1.35;
const MAX_ANGLE = 1.15; // radians

/**
 * A developer pass hanging on a lanyard. Damped-pendulum physics: drag or
 * fling it with mouse/touch, nudge it with ←/→, and it swings back to rest.
 * The animation loop only runs while it's on screen, and the pass hangs still
 * with reduced motion or Lite mode. It carries the site's own "SS." mark;
 * deliberately no employer branding.
 */
@Component({
  selector: 'app-developer-pass',
  imports: [NgOptimizedImage],
  templateUrl: './developer-pass.html',
  styleUrl: './developer-pass.scss',
  host: { '[class.is-compact]': 'compact()' },
})
export class DeveloperPass {
  readonly compact = input(false);

  private readonly device = inject(DeviceCapabilityService);
  protected readonly profile = inject(PortfolioDataService).profile;
  protected readonly portrait = SITE_CONFIG.portrait;
  protected readonly stack = '.NET · Angular · AWS';

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly swing = viewChild.required<ElementRef<HTMLElement>>('swing');
  protected readonly dragging = signal(false);
  protected readonly interactive = computed(() => !this.device.reducedMotion() && !this.device.liteMode());

  private angle = 0.18; // starts slightly off-centre so it settles in on first view
  private velocity = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => destroyRef.onDestroy(this.run()));
  }

  /** Keyboard nudge for people who can't drag. */
  protected nudge(event: KeyboardEvent): void {
    if (!this.interactive()) return;
    if (event.key === 'ArrowLeft') this.velocity -= 2.2;
    else if (event.key === 'ArrowRight') this.velocity += 2.2;
    else return;
    event.preventDefault();
  }

  private run(): () => void {
    const stage = this.stage().nativeElement;
    const swing = this.swing().nativeElement;
    let frame = 0;
    let last = 0;
    let visible = false;
    let grab: { pointerId: number; offset: number; lastAngle: number; lastTime: number } | null = null;

    const pivot = () => {
      const rect = stage.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + 12 };
    };
    const pointerAngle = (e: PointerEvent) => {
      const p = pivot();
      return -Math.atan2(e.clientX - p.x, e.clientY - p.y);
    };
    const render = () => {
      swing.style.setProperty('--angle', `${this.angle.toFixed(4)}rad`);
      swing.style.setProperty('--twist', `${(this.velocity * -4).toFixed(2)}deg`);
      swing.style.setProperty('--sheen', `${(50 + this.angle * 60).toFixed(1)}%`);
    };

    const step = (time: number) => {
      frame = 0;
      const dt = last ? Math.min(0.033, (time - last) / 1000) : 1 / 60;
      last = time;
      if (!this.interactive()) {
        this.angle = 0;
        this.velocity = 0;
      } else if (!grab) {
        const accel = -GRAVITY * Math.sin(this.angle) - DAMPING * this.velocity;
        this.velocity += accel * dt;
        this.angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, this.angle + this.velocity * dt));
      }
      render();
      const resting = !grab && Math.abs(this.angle) < 0.0008 && Math.abs(this.velocity) < 0.001;
      if (visible && !resting) frame = requestAnimationFrame(step);
      else last = 0;
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(step);
    };

    const onDown = (e: PointerEvent) => {
      if (!this.interactive() || e.button !== 0) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      grab = { pointerId: e.pointerId, offset: this.angle - pointerAngle(e), lastAngle: this.angle, lastTime: performance.now() };
      this.dragging.set(true);
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (!grab || grab.pointerId !== e.pointerId) return;
      const now = performance.now();
      const next = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, pointerAngle(e) + grab.offset));
      const dt = Math.max(0.008, (now - grab.lastTime) / 1000);
      // Smoothed release velocity so a flick keeps swinging.
      this.velocity = this.velocity * 0.6 + ((next - grab.lastAngle) / dt) * 0.4;
      grab.lastAngle = next;
      grab.lastTime = now;
      this.angle = next;
      wake();
    };
    const onUp = (e: PointerEvent) => {
      if (!grab || grab.pointerId !== e.pointerId) return;
      grab = null;
      this.velocity = Math.max(-8, Math.min(8, this.velocity));
      this.dragging.set(false);
      wake();
    };
    const card = swing.querySelector<HTMLElement>('.pass__card')!;
    card.addEventListener('pointerdown', onDown);
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerup', onUp);
    card.addEventListener('pointercancel', onUp);

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    observer.observe(stage);

    // Keyboard nudges change velocity outside the loop, so poll lightly for them.
    const keyWake = () => wake();
    stage.addEventListener('keydown', keyWake);

    render();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage.removeEventListener('keydown', keyWake);
      card.removeEventListener('pointerdown', onDown);
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerup', onUp);
      card.removeEventListener('pointercancel', onUp);
    };
  }
}
