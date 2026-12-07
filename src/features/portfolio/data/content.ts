import type { ExpertiseGroup, ProcessStep, Service, Testimonial, Tool } from '../types/portfolio.types';

export const services: Service[] = [
  {
    title: 'Brand Identity Design',
    description: 'Complete visual identities — strategy, logo, colour, type and guidelines that scale.',
    icon: 'identity',
    deliverables: ['Brand strategy', 'Visual system', 'Guidelines'],
  },
  {
    title: 'Logo Design',
    description: 'Distinctive marks, monograms and wordmarks built to work at every size.',
    icon: 'logo',
    deliverables: ['Logo suite', 'Lockups', 'Construction'],
  },
  {
    title: 'Social Media Creatives',
    description: 'Scroll-stopping post systems and easy templates your team can use daily.',
    icon: 'social',
    deliverables: ['Post templates', 'Stories', 'Canva kits'],
  },
  {
    title: 'Poster & Flyer Design',
    description: 'Typographic posters and flyers for events, launches and cultural spaces.',
    icon: 'poster',
    deliverables: ['Key art', 'Poster series', 'Flyers'],
  },
  {
    title: 'Packaging Design',
    description: 'Shelf-ready packaging, labels and dielines that sell from two metres away.',
    icon: 'packaging',
    deliverables: ['Labels', 'Cartons', 'Dielines'],
  },
  {
    title: 'Print Design',
    description: 'Editorial layouts, stationery and brochures with production-ready files.',
    icon: 'print',
    deliverables: ['Brochures', 'Stationery', 'Editorial'],
  },
  {
    title: 'Marketing & Advertising',
    description: 'Campaign concepts adapted across billboards, ads, POS and digital formats.',
    icon: 'marketing',
    deliverables: ['Campaign idea', 'OOH', 'Paid social'],
  },
  {
    title: 'Digital Illustrations',
    description: 'Custom illustrations, spot art and patterns with a flat, layered style.',
    icon: 'illustration',
    deliverables: ['Spot art', 'Hero art', 'Patterns'],
  },
];

export const processSteps: ProcessStep[] = [
  {
    title: 'Discovery',
    tagline: 'Understanding your vision',
    description:
      'We start with a conversation and a short questionnaire about your audience, goals, competitors and the feeling you want people to leave with.',
    deliverables: ['Kick-off call', 'Creative brief', 'Timeline & scope'],
    duration: '2–3 days',
  },
  {
    title: 'Research',
    tagline: 'Exploring ideas & directions',
    description:
      'Market and competitor audits, mood boards and visual references help us find territory your brand can own.',
    deliverables: ['Competitor audit', 'Mood boards', 'Direction memo'],
    duration: '3–5 days',
  },
  {
    title: 'Concept',
    tagline: 'Creating initial concepts',
    description:
      'Two or three distinct creative routes, each presented in context — on packaging, posters, screens — so you can feel them, not just see them.',
    deliverables: ['2–3 concept routes', 'Mock-ups in context', 'Presentation'],
    duration: '1–2 weeks',
  },
  {
    title: 'Refinement',
    tagline: 'Improving the chosen direction',
    description:
      'We focus on one route and refine every detail: proportions, colour, typography and how the system flexes across applications.',
    deliverables: ['Two refinement rounds', 'System build-out', 'Production checks'],
    duration: '1–3 weeks',
  },
  {
    title: 'Delivery',
    tagline: 'Delivering polished assets',
    description:
      'Organised, production-ready files and simple guidelines, plus a hand-over call so your team can use everything with confidence.',
    deliverables: ['Final artwork files', 'Brand guidelines', 'Hand-over session'],
    duration: '2–4 days',
  },
];

export const tools: Tool[] = [
  { name: 'Adobe Illustrator', icon: 'illustrator', usage: 'Logos, vector art & identity systems', proficiency: 96, years: 9 },
  { name: 'Adobe Photoshop', icon: 'photoshop', usage: 'Compositing, retouching & mock-ups', proficiency: 92, years: 9 },
  { name: 'Adobe InDesign', icon: 'indesign', usage: 'Editorial, guidelines & print layouts', proficiency: 88, years: 7 },
  { name: 'Figma', icon: 'figma', usage: 'UI graphics, presentations & collaboration', proficiency: 85, years: 5 },
  { name: 'After Effects', icon: 'aftereffects', usage: 'Logo animation & social motion', proficiency: 72, years: 4 },
  { name: 'Canva', icon: 'canva', usage: 'Editable template kits for client teams', proficiency: 90, years: 4 },
];

export const expertise: ExpertiseGroup[] = [
  { title: 'Brand & Identity', skills: ['Brand strategy', 'Logo design', 'Typography', 'Colour systems', 'Guidelines'] },
  { title: 'Print & Packaging', skills: ['Packaging', 'Dielines', 'Prepress', 'Risograph', 'Editorial layout'] },
  { title: 'Digital & Motion', skills: ['Social systems', 'UI graphics', 'Logo animation', 'Illustration', 'Art direction'] },
];

export const testimonials: Testimonial[] = [
  {
    quote:
      'Giyafrin understood our café better than we did. The new identity made us look like the roaster we always wanted to be — wholesale enquiries doubled within a season.',
    name: 'Amara Osei',
    role: 'Founder',
    company: 'Kora Coffee Roasters',
    avatarColor: '#C8553D',
  },
  {
    quote:
      'Our posters were being taken off walls within hours. That is the best compliment a festival poster can get. Bold, fast and a joy to collaborate with.',
    name: 'Julien Marchetti',
    role: 'Festival Director',
    company: 'Nocturne Collective',
    avatarColor: '#6B4CFF',
  },
  {
    quote:
      'The packaging system is beautiful, but what impressed me most was how practical it is. Twelve products launched without a single printing issue.',
    name: 'Priya Raman',
    role: 'Co-founder',
    company: 'Verdance Botanicals',
    avatarColor: '#6E7B3A',
  },
  {
    quote:
      'Our coaches can now make on-brand posts in minutes. The templates are smart, flexible and look far more expensive than they were.',
    name: 'Marcus Lee',
    role: 'Head of Community',
    company: 'Kinetic Fitness Club',
    avatarColor: '#0E0E0E',
  },
  {
    quote:
      'Clear process, thoughtful presentations and zero ego. Giyafrin brought calm and colour to a product that deals with stressful things.',
    name: 'Sofia Lindqvist',
    role: 'Product Design Lead',
    company: 'Fennel Money',
    avatarColor: '#2B45FF',
  },
];

export const budgetOptions = ['Under $1k', '$1k – $3k', '$3k – $7k', '$7k – $15k', '$15k+'] as const;
