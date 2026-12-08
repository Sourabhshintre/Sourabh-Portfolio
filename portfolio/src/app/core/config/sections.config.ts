import { SectionId } from '../models/portfolio.model';

export interface SectionMeta {
  readonly id: SectionId;
  /** Two-digit index shown in the eyebrow, e.g. "01". */
  readonly index: string;
  readonly navLabel: string;
  readonly eyebrow: string;
  /** Rendered uppercase with an accent full stop. */
  readonly title: string;
  readonly lead: string;
  /** Whether the link appears in the top navbar (the rest are in the mobile menu + footer). */
  readonly inNav: boolean;
}

/** Page order = this array's order. */
export const SECTIONS: readonly SectionMeta[] = [
  {
    id: 'about',
    index: '01',
    navLabel: 'About',
    eyebrow: 'The engineer behind the code',
    title: 'About Sourabh',
    lead: 'Full-stack engineer, cloud-native by default, and focused on AI that does real work.',
    inNav: true,
  },
  {
    id: 'skills',
    index: '02',
    navLabel: 'Skills',
    eyebrow: 'The toolkit',
    title: 'Skills & Stack',
    lead: 'Grouped by discipline. Each skill shows where it was used, with no made-up percentages.',
    inNav: true,
  },
  {
    id: 'experience',
    index: '03',
    navLabel: 'Experience',
    eyebrow: "Where I've shipped",
    title: 'Experience',
    lead: 'From developer intern to Software Engineer I at Verisk.',
    inNav: true,
  },
  {
    id: 'projects',
    index: '04',
    navLabel: 'Work',
    eyebrow: "Things I've built",
    title: 'Featured Work',
    lead: 'Three projects across AI, cloud and systems programming.',
    inNav: true,
  },
  {
    id: 'achievements',
    index: '05',
    navLabel: 'Achievements',
    eyebrow: 'Recognition',
    title: 'Achievements',
    lead: 'A hackathon win, workplace awards and published research.',
    inNav: false,
  },
  {
    id: 'education',
    index: '06',
    navLabel: 'Education',
    eyebrow: 'Foundations',
    title: 'Education & Certifications',
    lead: 'Information Technology degrees, plus cloud and database credentials.',
    inNav: false,
  },
  {
    id: 'contact',
    index: '07',
    navLabel: 'Contact',
    eyebrow: "Let's build something",
    title: 'Get in touch',
    lead: 'Have a role, a project or a question? My inbox is open.',
    inNav: true,
  },
];

export const isSectionId = (value: unknown): value is SectionId =>
  typeof value === 'string' && SECTIONS.some((s) => s.id === value);

export const sectionMeta = (id: SectionId): SectionMeta => {
  const meta = SECTIONS.find((s) => s.id === id);
  if (!meta) throw new Error(`Unknown section "${id}"`);
  return meta;
};
