import type { NavItem, SocialLink, Stat } from '../types/portfolio.types';

/**
 * Central identity & contact details.
 * Replace the placeholder values below with the designer's real information.
 */
export const site = {
  name: 'Giyafrin',
  role: 'Graphic Designer',
  title: 'Graphic Designer & Visual Storyteller',
  tagline: 'Designing identities, posters and packaging that people remember.',
  intro:
    'I build bold, considered visual systems for brands that want to be felt, not just seen — from the first sketch of a logo to the last fold of a package.',
  availability: 'Booking new projects from January 2027',
  email: 'hello@giyafrin.design',
  phone: '+1 (555) 014-2290',
  phoneHref: 'tel:+15550142290',
  location: 'Studio based · Working worldwide',
  timezone: 'GMT+4',
  url: 'https://giyafrin.design',
  startYear: 2017,
} as const;

export const navItems: NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Works' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
];

export const socials: SocialLink[] = [
  { label: 'Instagram', handle: '@giyafrin.design', href: 'https://instagram.com/' },
  { label: 'Behance', handle: 'behance.net/giyafrin', href: 'https://www.behance.net/' },
  { label: 'Dribbble', handle: 'dribbble.com/giyafrin', href: 'https://dribbble.com/' },
  { label: 'LinkedIn', handle: 'in/giyafrin', href: 'https://www.linkedin.com/' },
];

export const stats: Stat[] = [
  { value: 9, suffix: '+', label: 'Years of practice' },
  { value: 240, suffix: '+', label: 'Projects delivered' },
  { value: 85, suffix: '', label: 'Brands & studios served' },
  { value: 12, suffix: '', label: 'Design awards & features' },
];

export const disciplines = [
  'Brand Identity',
  'Logo Design',
  'Poster Design',
  'Packaging',
  'Social Media',
  'Illustration',
  'Print',
  'Art Direction',
];

export const journey = [
  { year: '2017', text: 'Started freelancing — gig posters for local venues and bands.' },
  { year: '2019', text: 'Joined an independent branding studio as junior designer.' },
  { year: '2022', text: 'Led identity & packaging projects as senior designer.' },
  { year: '2024', text: 'Went independent. Partnering directly with founders & agencies.' },
];

export const principles = [
  {
    title: 'Clarity before decoration',
    text: 'Every mark, colour and typeface has to earn its place by making the message easier to understand.',
  },
  {
    title: 'Systems, not one-offs',
    text: 'I design flexible visual languages that stay consistent from a favicon to a forty-eight sheet billboard.',
  },
  {
    title: 'Made together',
    text: 'Clients see thinking early and often. Fewer surprises, better decisions, work everybody owns.',
  },
];
