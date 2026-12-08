import { isPlaceholder } from '../models/portfolio.model';
import { collectPlaceholders } from '../utils/placeholders';
import { PORTFOLIO } from './portfolio.data';

describe('Portfolio data (resume source of truth)', () => {
  it('has the core identity filled in, with no placeholders', () => {
    expect(collectPlaceholders(PORTFOLIO.profile)).toEqual([]);
    expect(PORTFOLIO.profile.name).toBe('Sourabh Shintre');
    expect(PORTFOLIO.profile.designations).toEqual([
      'Software Engineer',
      'Full Stack Developer',
      'Cloud & AI Enthusiast',
    ]);
  });

  it('keeps experience in reverse-chronological order with only one current role', () => {
    const starts = PORTFOLIO.experience.map((e) => e.start);
    expect([...starts].sort().reverse()).toEqual(starts);
    expect(PORTFOLIO.experience.filter((e) => e.end === null).length).toBe(1);
  });

  it('uses unique ids within every list', () => {
    for (const list of [
      PORTFOLIO.experience,
      PORTFOLIO.projects,
      PORTFOLIO.skills,
      PORTFOLIO.achievements,
      PORTFOLIO.certifications,
      PORTFOLIO.education,
    ]) {
      const ids = list.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('only links to absolute https URLs', () => {
    for (const project of PORTFOLIO.projects) {
      for (const link of [project.github, project.demo]) {
        if (typeof link === 'string') expect(link).toMatch(/^https:\/\//);
      }
    }
  });

  it('flags the facts the resume does not provide yet', () => {
    const pending = collectPlaceholders(PORTFOLIO).map((p) => p.path);
    expect(pending).toContain('achievements.3.title'); // IEEE paper title
    expect(pending).toContain('projects.0.github'); // Smart Notes link
    expect(isPlaceholder(PORTFOLIO.projects[2].github)).toBe(false); // NoSQL repo is real
  });
});
