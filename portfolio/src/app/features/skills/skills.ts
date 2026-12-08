import { Component, computed, inject, input, signal } from '@angular/core';
import {
  LucideBrainCircuit,
  LucideCloud,
  LucideCodeXml,
  LucideDatabase,
  LucidePanelsTopLeft,
  LucideServer,
  LucideWrench,
} from '@lucide/angular';
import { EvidenceKind, Skill } from '../../core/models/portfolio.model';
import { PortfolioDataService } from '../../core/services/portfolio-data.service';
import { SectionFrame, SectionVariant } from '../../shared/components/section-frame/section-frame';
import { RevealDirective } from '../../shared/directives/reveal.directive';
import { TiltDirective } from '../../shared/directives/tilt.directive';

type Filter = 'all' | 'work' | 'project';

const EVIDENCE_LABEL: Record<EvidenceKind, string> = {
  work: 'used at',
  project: 'used in',
  certified: 'certified via',
};

@Component({
  selector: 'app-skills',
  imports: [
    SectionFrame,
    RevealDirective,
    TiltDirective,
    LucideCodeXml,
    LucidePanelsTopLeft,
    LucideServer,
    LucideCloud,
    LucideDatabase,
    LucideBrainCircuit,
    LucideWrench,
  ],
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
})
export class Skills {
  readonly variant = input<SectionVariant>('page');
  protected readonly isPanel = computed(() => this.variant() === 'panel');
  protected readonly categories = inject(PortfolioDataService).skills;

  protected readonly filter = signal<Filter>('all');
  protected readonly filters: readonly { id: Filter; label: string }[] = [
    { id: 'all', label: 'All skills' },
    { id: 'work', label: 'Used at work' },
    { id: 'project', label: 'Used in projects' },
  ];

  protected readonly counts = computed(() => {
    const skills = this.categories().flatMap((c) => c.skills);
    return {
      all: skills.length,
      work: skills.filter((s) => s.evidence.some((e) => e.kind === 'work')).length,
      project: skills.filter((s) => s.evidence.some((e) => e.kind === 'project')).length,
    };
  });

  /** Wider bento cells for the two biggest groups. */
  protected readonly wide = new Set(['cloud-devops', 'ai-ml']);

  protected matches(skill: Skill): boolean {
    const f = this.filter();
    return f === 'all' || skill.evidence.some((e) => e.kind === f);
  }

  /** Tooltip / screen-reader text, e.g. "used at Verisk · used in Smart Notes". */
  protected describe(skill: Skill): string {
    return skill.evidence.length
      ? skill.evidence.map((e) => `${EVIDENCE_LABEL[e.kind]} ${e.label}`).join(' · ')
      : 'listed on résumé';
  }

  protected kinds(skill: Skill): EvidenceKind[] {
    return [...new Set(skill.evidence.map((e) => e.kind))];
  }
}
