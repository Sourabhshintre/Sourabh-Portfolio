/**
 * Site-wide settings: links, file paths and SEO text.
 * Paths are relative (no leading "/") so they keep working when the site
 * is served from a sub-folder such as GitHub Pages' /Sourabh-Portfolio/.
 */

export type SocialId = 'github' | 'linkedin' | 'email';

export interface SocialLink {
  readonly id: SocialId;
  readonly label: string;
  readonly href: string;
  readonly handle: string;
}

export const SITE_CONFIG = {
  title: 'Sourabh Shintre · Software Engineer',
  description:
    'Sourabh Shintre: Software Engineer building cloud-native, AI-powered applications with .NET, Angular, AWS and Amazon Bedrock.',
  /** Final public URL once deployed (GitHub Pages project site). */
  url: 'https://sourabhshintre.github.io/Sourabh-Portfolio/',

  email: 'sourabhshintre7171@gmail.com',

  social: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/Sourabhshintre', handle: '@Sourabhshintre' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/sourabhshintre', handle: 'in/sourabhshintre' },
    { id: 'email', label: 'Email', href: 'mailto:sourabhshintre7171@gmail.com', handle: 'sourabhshintre7171@gmail.com' },
  ] satisfies readonly SocialLink[],

  resume: {
    href: 'resume/Sourabh-Shintre-Resume.pdf',
    fileName: 'Sourabh-Shintre-Resume.pdf',
  },

  portrait: {
    src: 'assets/images/portrait.jpg',
    width: 864,
    height: 741,
    alt: 'Portrait of Sourabh Shintre in a black suit against a dark studio background',
  },

  /**
   * Contact form delivery. 'none' = no backend yet: the form validates and then
   * honestly offers a pre-filled email instead of pretending to send.
   */
  contact: { provider: 'none' as 'none' | 'endpoint', endpoint: null as string | null },
} as const;
