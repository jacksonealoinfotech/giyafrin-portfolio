import type { MediaAsset, Project } from '../types/portfolio.types';

/**
 * Portfolio projects.
 * Images live in /public/work. To use real work, drop your files there and update `src`,
 * `width` and `height` (the intrinsic pixel size — it reserves space and prevents layout shift).
 */

const L = { width: 1600, height: 1100 } as const;
const P = { width: 1200, height: 1500 } as const;

function img(src: string, size: { width: number; height: number }, alt: string, caption?: string): MediaAsset {
  return { src: `/work/${src}`, alt, ...size, ...(caption ? { caption } : {}) };
}

export const projects: Project[] = [
  {
    slug: 'kora-coffee-roasters',
    title: 'Kora Coffee Roasters',
    client: 'Kora Coffee Co.',
    category: 'Brand Identity',
    year: 2025,
    summary: 'A warm, tactile identity for a speciality roaster.',
    intro:
      'A complete identity for a neighbourhood roastery growing into wholesale — built around a split-bean mark, a terracotta palette and packaging that feels as good as the coffee tastes.',
    role: ['Brand strategy', 'Identity design', 'Packaging'],
    deliverables: ['Logo suite', 'Colour & type system', 'Bag range', 'Stationery', 'Brand guidelines'],
    accent: '#C8553D',
    cover: img('kora-cover.svg', L, 'Kora Coffee bag, business cards and cup lid on a terracotta background'),
    gallery: [
      img('kora-logo.svg', L, 'Kora logo, wordmark, tagline and colour swatches', 'Primary mark, wordmark & palette'),
      img('kora-bags.svg', L, 'Four Kora coffee bags in different colours', 'Single-origin bag range'),
    ],
    overview:
      'Kora started as a six-seat café with a roaster in the back room. As they moved into wholesale and online sales they needed an identity that could live on bags, cups, delivery vans and a growing Instagram presence without losing its neighbourhood warmth.',
    challenge:
      'Coffee shelves are crowded with craft clichés — kraft paper, line-drawn mountains, hand-lettered scripts. Kora needed to look premium and confident, yet still approachable enough for a Saturday morning regular.',
    process: [
      { title: 'Workshop', text: 'A half-day session with the founders to define tone: warm, honest, quietly expert.' },
      { title: 'Mark exploration', text: 'Forty sketches narrowed to a coffee bean split by a single flowing stroke.' },
      { title: 'System', text: 'Terracotta, espresso and sand tones paired with a wide geometric sans and an italic serif.' },
      { title: 'Rollout', text: 'Colour-coded bag range, cups, cards and a 40-page guideline document.' },
    ],
    results: [
      { value: '+38%', label: 'Online bag sales in first quarter' },
      { value: '14', label: 'New wholesale partners' },
      { value: '1', label: 'Packaging award shortlist' },
    ],
  },
  {
    slug: 'nocturne-film-festival',
    title: 'Nocturne Film Festival',
    client: 'Nocturne Collective',
    category: 'Poster Design',
    year: 2025,
    summary: 'Twelve nights of cinema, told through giant type.',
    intro:
      'Key art and a poster series for an after-dark film festival. Stacked, oversized letterforms and a single glowing moon turn every poster into a night sky.',
    role: ['Art direction', 'Poster design', 'Typography'],
    deliverables: ['Key visual', 'Poster series (3)', 'Programme cover', 'Social cut-downs'],
    accent: '#FF3D7F',
    cover: img('nocturne-cover.svg', P, 'Nocturne Film Festival poster with huge white lettering and a pink moon'),
    gallery: [
      img('nocturne-series.svg', L, 'Three Nocturne posters in navy, violet and pink', 'The three-poster series'),
      img('nocturne-wall.svg', P, 'Framed Nocturne poster on a wall', 'Risograph print, A2'),
    ],
    overview:
      'Nocturne screens forty films over twelve nights in unusual venues — rooftops, car parks, an old swimming pool. The festival wanted posters that people would steal off walls.',
    challenge:
      'With a small budget and risograph printing, the work had to rely on type and colour alone — no photography, no expensive finishes.',
    process: [
      { title: 'Concept', text: 'The name broken into syllables, stacked like apartment windows at night.' },
      { title: 'Colour', text: 'Three riso inks — midnight, violet, fluorescent pink — swapped across the series.' },
      { title: 'Production', text: 'Print-ready files built for two-colour overprint with deliberate misregistration.' },
    ],
    results: [
      { value: 'Sold out', label: 'Opening and closing nights' },
      { value: '600', label: 'Posters sold as merchandise' },
      { value: '3×', label: 'Social reach vs. previous year' },
    ],
  },
  {
    slug: 'verdance-skincare',
    title: 'Verdance Skincare',
    client: 'Verdance Botanicals',
    category: 'Packaging Design',
    year: 2024,
    summary: 'Soft, botanical packaging for clean skincare.',
    intro:
      'A packaging system for a botanical skincare line: blush and olive tones, recyclable materials and a typographic hierarchy that stays legible on a 50 ml bottle.',
    role: ['Packaging design', 'Label system', 'Retail graphics'],
    deliverables: ['Bottle & jar labels', 'Outer cartons', 'Dielines', 'Shelf talkers'],
    accent: '#6E7B3A',
    cover: img('verdance-cover.svg', L, 'Verdance serum bottle, tonic bottle and balm jar on a blush background'),
    gallery: [img('verdance-box.svg', P, 'Verdance face oil carton with leaf illustration', 'Outer carton, FSC board')],
    overview:
      'Verdance was moving from market stalls into boutique retail. The previous labels were printed at home; the new range needed to compete beside established luxury brands.',
    challenge:
      'Twelve SKUs, three container types and strict ingredient-labelling rules — while keeping the shelf calm, soft and premium.',
    process: [
      { title: 'Audit', text: 'Shelf study across 9 retailers to find a colour space nobody owned.' },
      { title: 'Label grid', text: 'One modular grid that adapts from a 15 ml dropper to a 200 ml jar.' },
      { title: 'Materials', text: 'Uncoated, recycled stocks with a single blind-emboss detail.' },
    ],
    results: [
      { value: '22', label: 'Retail doors in first six months' },
      { value: '+61%', label: 'Average order value' },
      { value: '100%', label: 'Recyclable outer packaging' },
    ],
  },
  {
    slug: 'northvale-atelier',
    title: 'Northvale Atelier',
    client: 'Northvale Outdoor Goods',
    category: 'Logo Design',
    year: 2024,
    summary: 'A monogram where an N becomes two peaks.',
    intro:
      'A logo for an outdoor goods atelier. The N is drawn from two mountain peaks on a golden grid — simple enough to stitch, stamp or laser-etch.',
    role: ['Logo design', 'Typography', 'Guidelines'],
    deliverables: ['Monogram', 'Wordmark', 'Lockups', 'Construction guide'],
    accent: '#3D5A45',
    cover: img('northvale-cover.svg', P, 'Northvale monogram, two sage peaks forming an N, on dark forest green'),
    gallery: [
      img('northvale-grid.svg', L, 'Northvale logo on a construction grid with circles and guides', 'Construction on a golden grid'),
      img('northvale-variations.svg', L, 'Four Northvale logo lockups on different colours', 'Lockups & colourways'),
    ],
    overview:
      'Northvale makes small-batch outdoor gear by hand. Their logo appears on everything from woven labels to leather patches and laser-cut aluminium tags.',
    challenge:
      'The mark had to survive embroidery at 12 mm wide and still feel distinctive on a storefront sign.',
    process: [
      { title: 'Sketching', text: 'Letterforms derived from mountain silhouettes, trails and contour lines.' },
      { title: 'Geometry', text: 'Built on a 1:1.618 grid with only straight strokes for clean production.' },
      { title: 'Testing', text: 'Embroidered, debossed and etched prototypes before final sign-off.' },
    ],
    results: [
      { value: '12 mm', label: 'Minimum embroidered size' },
      { value: '6', label: 'Production methods tested' },
      { value: '1', label: 'Logo for every surface' },
    ],
  },
  {
    slug: 'kinetic-club-social',
    title: 'Kinetic Club',
    client: 'Kinetic Fitness Club',
    category: 'Social Media Design',
    year: 2025,
    summary: 'An acid-lime social system for a training club.',
    intro:
      'A templated social media system that lets a small team publish punchy, on-brand posts every day — workouts, schedules, wins and member stories.',
    role: ['Social art direction', 'Template design', 'Motion guidelines'],
    deliverables: ['36 post templates', 'Story templates', 'Highlight covers', 'Canva kit'],
    accent: '#D7FF3A',
    cover: img('kinetic-cover.svg', P, 'Phone showing a Kinetic Club social post with lime "MOVE" graphic'),
    gallery: [img('kinetic-grid.svg', L, 'Nine-tile Kinetic Club Instagram grid', 'Grid planning & tile rhythm')],
    overview:
      'Kinetic’s coaches were creating posts on their phones between sessions. The feed looked inconsistent and the brand was getting lost.',
    challenge:
      'Design a system that non-designers can use in five minutes, without ever producing an off-brand post.',
    process: [
      { title: 'Content audit', text: 'Six recurring post types identified from a year of feed history.' },
      { title: 'Templates', text: 'Locked layouts in Canva with editable text and swappable photos only.' },
      { title: 'Training', text: 'A one-hour session and a two-page cheat sheet for the team.' },
    ],
    results: [
      { value: '+48K', label: 'New followers in 6 months' },
      { value: '5 min', label: 'Average time to publish a post' },
      { value: '2.4×', label: 'Engagement rate' },
    ],
  },
  {
    slug: 'fennel-finance-ui',
    title: 'Fennel Finance',
    client: 'Fennel Money',
    category: 'UI Graphics',
    year: 2024,
    summary: 'Friendly UI graphics for a savings app.',
    intro:
      'Interface graphics, data visualisation style and marketing screens for a savings app that wanted to make money feel calm instead of stressful.',
    role: ['UI graphics', 'Iconography', 'Data-viz style'],
    deliverables: ['Dashboard visuals', 'Icon set (64)', 'Chart style guide', 'App store screens'],
    accent: '#2B45FF',
    cover: img('fennel-cover.svg', L, 'Fennel finance dashboard with balance cards and a growth chart'),
    gallery: [img('fennel-phones.svg', L, 'Three Fennel mobile app screens on mint background', 'Mobile screens')],
    overview:
      'Fennel’s product team had solid UX but generic visuals. They asked for a graphic language for charts, icons and marketing screens.',
    challenge:
      'Make financial data feel optimistic and readable without becoming childish or gamified.',
    process: [
      { title: 'Visual language', text: 'Cobalt and mint palette with generous rounded containers.' },
      { title: 'Icons & charts', text: '64 icons on a 24 px grid and a chart style tuned for small screens.' },
      { title: 'Marketing', text: 'App-store screens and launch visuals from the same system.' },
    ],
    results: [
      { value: '4.8★', label: 'App store rating after redesign' },
      { value: '+27%', label: 'Store page conversion' },
      { value: '64', label: 'Custom icons delivered' },
    ],
  },
  {
    slug: 'wild-hours-illustration',
    title: 'Wild Hours',
    client: 'Self-initiated',
    category: 'Illustration',
    year: 2024,
    summary: 'Layered landscapes between dusk and dawn.',
    intro:
      'A personal illustration series exploring the colours of the hour after sunset — flat, layered landscapes and small spot illustrations, later licensed for prints and book covers.',
    role: ['Illustration', 'Colour', 'Print production'],
    deliverables: ['8 landscape plates', 'Spot illustration set', 'Giclée prints'],
    accent: '#F0743E',
    cover: img('wild-hours-cover.svg', P, 'Illustrated landscape with orange sun, layered purple and teal hills'),
    gallery: [
      img('wild-hours-night.svg', L, 'Night landscape illustration with crescent moon and small house', 'Plate 04 — Night Walk'),
      img('wild-hours-spots.svg', L, 'Three circular spot illustrations: fox, leaf and boat', 'Spot illustrations'),
    ],
    overview:
      'Wild Hours began as a daily sketch habit during long evening walks and grew into an eight-plate series.',
    challenge: 'Capture changing light using only flat shapes and a restricted six-colour palette.',
    process: [
      { title: 'Observation', text: 'Colour notes and thumbnails recorded on location at dusk.' },
      { title: 'Composition', text: 'Each plate built from 4–6 overlapping silhouette layers.' },
      { title: 'Print', text: 'Archival giclée prints on cotton rag paper.' },
    ],
    results: [
      { value: '320', label: 'Prints sold' },
      { value: '2', label: 'Book covers licensed' },
      { value: '1', label: 'Gallery group show' },
    ],
  },
  {
    slug: 'solenne-summer-campaign',
    title: 'Solenne Summer',
    client: 'Solenne Swimwear',
    category: 'Marketing Materials',
    year: 2023,
    summary: 'A sun-soaked campaign from billboard to tote.',
    intro:
      'A seasonal campaign for a swimwear label: one bold "Hello, Summer" idea adapted to billboards, flyers, in-store displays, totes and paid social.',
    role: ['Campaign design', 'Art direction', 'Print management'],
    deliverables: ['Billboard (48 sheet)', 'Flyers', 'Tote bags', 'In-store POS', 'Paid social'],
    accent: '#1E5BFF',
    cover: img('solenne-cover.svg', L, 'Solenne "Hello, Summer" billboard on a blue sky'),
    gallery: [img('solenne-collateral.svg', P, 'Solenne flyer and tote bag on yellow background', 'Flyers & totes')],
    overview:
      'Solenne needed a summer launch that worked equally well on a motorway billboard and a phone screen.',
    challenge: 'One idea, fourteen formats, a three-week production window.',
    process: [
      { title: 'Big idea', text: 'A friendly greeting set against sun, sea and sand stripes.' },
      { title: 'Adaptation', text: 'A master layout with rules for every format from 1:1 to 3:1.' },
      { title: 'Production', text: 'Print management with three suppliers and colour proofing.' },
    ],
    results: [
      { value: '14', label: 'Formats from one master' },
      { value: '+52%', label: 'Seasonal revenue' },
      { value: '3 wks', label: 'Concept to launch' },
    ],
  },
  {
    slug: 'hopline-brewing',
    title: 'Hopline Brewing',
    client: 'Hopline Brewing Co.',
    category: 'Packaging Design',
    year: 2023,
    summary: 'A colour-coded can system for a craft brewery.',
    intro:
      'Can designs for a craft brewery’s core range. A stacked wordmark band stays fixed while colour and pattern change per beer, so the range reads as one brand from across the store.',
    role: ['Packaging design', 'Pattern design'],
    deliverables: ['4 core cans', 'Seasonal template', 'Multipack cartons', 'Tap badges'],
    accent: '#FF5C39',
    cover: img('hopline-cover.svg', L, 'Four colourful Hopline cans on a black background'),
    gallery: [img('hopline-pattern.svg', P, 'Hopline pale ale can on a yellow hop-leaf pattern', 'Pattern system')],
    overview: 'Hopline’s cans used a different illustrator for every beer and lacked a family resemblance.',
    challenge: 'Create range consistency without killing the fun of seasonal releases.',
    process: [
      { title: 'Brand block', text: 'A fixed stacked wordmark band for instant recognition.' },
      { title: 'Colour code', text: 'One saturated colour per style, tested under fridge lighting.' },
      { title: 'Patterns', text: 'Hop-leaf pattern kit for limited editions.' },
    ],
    results: [
      { value: '+70%', label: 'Off-trade listings' },
      { value: '4', label: 'Core cans redesigned' },
      { value: '∞', label: 'Seasonal variations possible' },
    ],
  },
  {
    slug: 'mono-type-week',
    title: 'Mono Type Week',
    client: 'Mono Type Society',
    category: 'Poster Design',
    year: 2023,
    summary: 'Swiss-inspired posters for a typography festival.',
    intro:
      'A poster series for a week-long typography festival. Huge letter pairs, a single red rule and a strict grid — a love letter to Swiss modernism.',
    role: ['Poster design', 'Typography', 'Event identity'],
    deliverables: ['Poster series (3)', 'Programme', 'Badges', 'Signage'],
    accent: '#E5321B',
    cover: img('mono-type-cover.svg', P, 'Mono Type Week poster with a giant "Aa" and a red line'),
    gallery: [img('mono-type-series.svg', L, 'Three Mono Type Week posters: Aa, Rr and Gg', 'The series')],
    overview: 'The society asked for an identity that celebrated letters themselves.',
    challenge: 'Stand out at a festival where every visitor is a type nerd.',
    process: [
      { title: 'Grid', text: 'A 6-column grid shared across every printed item.' },
      { title: 'Letter pairs', text: 'One upper/lowercase pair per day of the festival.' },
      { title: 'Print', text: 'Two-colour screen print on uncoated stock.' },
    ],
    results: [
      { value: '1,200', label: 'Attendees' },
      { value: '3', label: 'Design publication features' },
      { value: '7', label: 'Day-specific posters' },
    ],
  },
];

export function getProjectBySlug(slug: string | undefined): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string): Project {
  const index = projects.findIndex((project) => project.slug === slug);
  const next = projects[(index + 1) % projects.length];
  if (!next) {
    throw new Error('Portfolio must contain at least one project.');
  }
  return next;
}
