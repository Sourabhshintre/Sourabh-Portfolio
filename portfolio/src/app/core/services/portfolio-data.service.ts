import { Service, computed, signal } from '@angular/core';
import { PORTFOLIO } from '../data/portfolio.data';
import { Portfolio } from '../models/portfolio.model';
import { collectPlaceholders } from '../utils/placeholders';

/**
 * Read-only access to the portfolio content. Components inject this instead of
 * importing the data file, so the source could later move to a CMS or JSON
 * file without touching any component.
 */
@Service()
export class PortfolioDataService {
  private readonly data = signal<Portfolio>(PORTFOLIO);

  readonly profile = computed(() => this.data().profile);
  readonly experience = computed(() => this.data().experience);
  readonly projects = computed(() => this.data().projects);
  readonly skills = computed(() => this.data().skills);
  readonly achievements = computed(() => this.data().achievements);
  readonly certifications = computed(() => this.data().certifications);
  readonly education = computed(() => this.data().education);

  /** Everything still marked placeholder(…), for the README checklist and tests. */
  readonly pendingContent = computed(() => collectPlaceholders(this.data()));
}
