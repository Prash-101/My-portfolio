/**
 * Site content — profile, skills, services and process.
 * Kept as data so copy edits never touch component code.
 */

export const profile = {
  name: 'Prashant Shrestha',
  role: 'UI Developer & Designer',
  location: 'Kathmandu, Nepal',
  yearsExperience: '7+ years',
  currentRole: 'UI Developer at UBA Solutions since Nov 2022',
  intro:
    'I design interfaces, then build them pixel-perfect. Seven-plus years turning ideas into web and mobile experiences people enjoy using — currently at UBA Solutions.',
  links: {
    linkedin: 'https://www.linkedin.com/in/prashant-shrestha-132829184',
    dribbble: 'https://dribbble.com/Prashant_stha',
  },
};

export const skills = [
  'UI Design','UX Research','Wireframing','Responsive Design','HTML','CSS/SCSS',
  'JavaScript','Vue.js','jQuery','WordPress/Elementor','Logo Design','Banner Design',
];

export const services = [
  { title: 'Logo Design', detail: 'Identities with a system behind them — lockups, icons, tokens.' },
  { title: 'Social Banners', detail: 'Campaign banners and templates that stay on-brand at speed.' },
  { title: 'Landing Pages', detail: 'Conversion-led pages that sell one clear next step.' },
  { title: 'Website Design', detail: 'Complete sites, including WooCommerce storefronts.' },
  { title: 'Mobile App Design', detail: 'Complete flows from research and wireframes to hi-fi UI.' },
  { title: 'Motion Graphics', detail: 'Kinetic promos and micro-interactions that explain the product.' },
];

export const processSteps = [
  { title: 'Discover', detail: 'Personas, competitors and the pains worth solving first.' },
  { title: 'Define', detail: 'Directions sketched fast, one chosen with a stated rationale.' },
  { title: 'Design', detail: 'Flows, wireframes and complete hi-fi screens with real content.' },
  { title: 'Build & polish', detail: 'Pixel-perfect frontend, unit + e2e tests, device checks.' },
];

/** Layer order for the dive. Index in this array = depth. */
export const layers = [
  { id: 'hero', label: 'Surface' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Selected Work' },
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: 'Contact' },
];
