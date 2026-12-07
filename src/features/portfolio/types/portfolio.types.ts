export const PROJECT_CATEGORIES = [
  'Brand Identity',
  'Logo Design',
  'Social Media Design',
  'Poster Design',
  'Packaging Design',
  'UI Graphics',
  'Marketing Materials',
  'Illustration',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export type ImageOrientation = 'landscape' | 'portrait';

export interface MediaAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface ProjectStep {
  title: string;
  text: string;
}

export interface ProjectResult {
  value: string;
  label: string;
}

export interface Project {
  slug: string;
  title: string;
  client: string;
  category: ProjectCategory;
  year: number;
  /** One-line teaser shown on the grid card. */
  summary: string;
  /** Short paragraph shown at the top of the detail page. */
  intro: string;
  role: string[];
  deliverables: string[];
  /** Brand colour used for accents on the project page. */
  accent: string;
  cover: MediaAsset;
  gallery: MediaAsset[];
  overview: string;
  challenge: string;
  process: ProjectStep[];
  results: ProjectResult[];
}

export interface NavItem {
  id: SectionId;
  label: string;
}

export type SectionId =
  | 'home'
  | 'about'
  | 'work'
  | 'services'
  | 'process'
  | 'tools'
  | 'testimonials'
  | 'contact';

export type ServiceIconName =
  | 'identity'
  | 'logo'
  | 'social'
  | 'poster'
  | 'packaging'
  | 'print'
  | 'marketing'
  | 'illustration';

export interface Service {
  title: string;
  description: string;
  icon: ServiceIconName;
  deliverables: string[];
}

export interface ProcessStep {
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  duration: string;
}

export type ToolIconName = 'photoshop' | 'illustrator' | 'indesign' | 'figma' | 'canva' | 'aftereffects';

export interface Tool {
  name: string;
  icon: ToolIconName;
  usage: string;
  /** 0–100 */
  proficiency: number;
  years: number;
}

export interface ExpertiseGroup {
  title: string;
  skills: string[];
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  /** Optional photo. Initials are shown when omitted. */
  avatar?: string;
  avatarColor: string;
}

export interface SocialLink {
  label: 'Instagram' | 'Behance' | 'Dribbble' | 'LinkedIn';
  handle: string;
  href: string;
}

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}
