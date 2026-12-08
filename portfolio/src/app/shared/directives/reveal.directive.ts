import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Fades + lifts an element in the first time it scrolls into view.
 * Usage: <div appReveal> or <div [appReveal]="120"> (delay in ms).
 * The motion itself is CSS (`.reveal` in styles/_components.scss), so it
 * automatically respects prefers-reduced-motion.
 */
@Directive({
  selector: '[appReveal]',
  host: {
    class: 'reveal',
    '[style.--reveal-delay]': 'delayMs()',
  },
})
export class RevealDirective {
  readonly appReveal = input<number | ''>('');

  protected delayMs(): string {
    const delay = this.appReveal();
    return `${typeof delay === 'number' ? delay : 0}ms`;
  }

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        el.classList.add('is-revealed');
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            el.classList.add('is-revealed');
            observer.disconnect();
          }
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
      );
      observer.observe(el);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
