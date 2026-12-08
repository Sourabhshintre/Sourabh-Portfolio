import { Service, signal } from '@angular/core';

/**
 * Tracks which page section is crossing the middle of the viewport, so the
 * navbar can highlight the matching link.
 */
@Service()
export class ScrollSpyService {
  private readonly _active = signal<string | null>(null);
  readonly active = this._active.asReadonly();

  /** Start observing; returns a cleanup function. */
  observe(elements: readonly Element[]): () => void {
    if (typeof IntersectionObserver === 'undefined' || elements.length === 0) return () => undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) this._active.set(entry.target.id || null);
        }
      },
      // A thin band around the vertical centre of the screen.
      { rootMargin: '-45% 0px -50% 0px' },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }
}
