/**
 * Types for every piece of portfolio content.
 * The content itself lives in `core/data/portfolio.data.ts`.
 */

/** Ids of the scrollable sections; also used by the 3D objects and the info panel. */
export type SectionId =
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'achievements'
  | 'education'
  | 'contact';

/**
 * A value we know should exist but don't have yet (e.g. the IEEE paper title).
 * The UI never shows these to visitors as raw text: links are hidden and
 * cards show a neutral "details coming soon" state instead.
 */
export interface Placeholder {
  readonly kind: 'placeholder';
  /** What's missing, for the person updating the data file. */
  readonly label: string;
}

export type OrPlaceholder<T> = T | Placeholder;

export const placeholder = (label: string): Placeholder => ({ kind: 'placeholder', label });

export const isPlaceholder = (value: unknown): value is Placeholder =>
  typeof value === 'object' &&
  value !== null &&
  (value as { kind?: unknown }).kind === 'placeholder';

/** Returns the value, or `null` when it is still a placeholder. */
export const known = <T>(value: OrPlaceholder<T> | null | undefined): T | null =>
  value === null || value === undefined || isPlaceholder(value) ? null : value;

// ── Profile ────────────────────────────────────────────────

export interface Highlight {
  readonly value: string;
  readonly label: string;
}

export interface Pillar {
  readonly title: string;
  readonly body: string;
}

export interface Profile {
  readonly name: string;
  readonly firstName: string;
  readonly initials: string;
  /** "Software Engineer | Full Stack Developer | Cloud & AI Enthusiast" */
  readonly designations: readonly string[];
  readonly currentRole: { readonly title: string; readonly company: string };
  readonly credential: string;
  readonly location: string;
  /** One-line intro under the name. */
  readonly headline: string;
  /** About paragraphs. */
  readonly summary: readonly string[];
  /** Engineering philosophy, written from resume statements. Edit in your own voice. */
  readonly pillars: readonly Pillar[];
  readonly expertise: readonly string[];
  /** "What I'm focused on": taken from the resume's "passionate about…" line. */
  readonly focus: string;
  readonly highlights: readonly Highlight[];
}

// ── Experience ─────────────────────────────────────────────

export interface Experience {
  readonly id: string;
  readonly company: string;
  readonly role: string;
  readonly employmentType: 'Full-time' | 'Internship';
  /** ISO year-month, e.g. "2025-07". */
  readonly start: string;
  /** ISO year-month, or null while current. */
  readonly end: string | null;
  readonly periodLabel: string;
  readonly location: string;
  readonly summary: string;
  readonly responsibilities: readonly string[];
  readonly technologies: readonly string[];
  readonly recognition?: readonly string[];
}

// ── Projects ───────────────────────────────────────────────

export type ProjectPreview = 'notes' | 'editor' | 'database';

export interface Project {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly tagline: string;
  readonly description: string;
  readonly features: readonly string[];
  readonly impact?: string;
  readonly technologies: readonly string[];
  /** `null` = not applicable; placeholder = exists but URL not provided yet. */
  readonly github: OrPlaceholder<string> | null;
  readonly demo: OrPlaceholder<string> | null;
  /** Which illustrated preview to draw on the card. */
  readonly preview: ProjectPreview;
}

// ── Skills ─────────────────────────────────────────────────

export type EvidenceKind = 'work' | 'project' | 'certified';

export interface Evidence {
  readonly kind: EvidenceKind;
  /** e.g. "Verisk", "Smart Notes" */
  readonly label: string;
}

export interface Skill {
  readonly name: string;
  /** Where the resume shows this skill being used. Empty = listed skill. */
  readonly evidence: readonly Evidence[];
}

export interface SkillCategory {
  readonly id: string;
  readonly title: string;
  readonly icon: 'code' | 'layout' | 'server' | 'cloud' | 'database' | 'brain' | 'wrench';
  readonly skills: readonly Skill[];
}

// ── Recognition ────────────────────────────────────────────

export interface Achievement {
  readonly id: string;
  readonly kind: 'hackathon' | 'award' | 'publication';
  readonly title: OrPlaceholder<string>;
  readonly issuer: OrPlaceholder<string>;
  readonly date: OrPlaceholder<string>;
  readonly description: string;
  readonly link?: OrPlaceholder<string>;
  readonly featured?: boolean;
}

export interface Certification {
  readonly id: string;
  readonly title: string;
  readonly issuer: string;
  readonly code?: string;
  readonly date: string;
  readonly verifyUrl: OrPlaceholder<string> | null;
}

export interface Education {
  readonly id: string;
  readonly institution: string;
  readonly qualification: string;
  readonly field: string;
  readonly period: string;
  readonly location: string;
  readonly result: string;
}

export interface Portfolio {
  readonly profile: Profile;
  readonly experience: readonly Experience[];
  readonly projects: readonly Project[];
  readonly skills: readonly SkillCategory[];
  readonly achievements: readonly Achievement[];
  readonly certifications: readonly Certification[];
  readonly education: readonly Education[];
}
