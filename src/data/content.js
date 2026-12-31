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
    'I build pixel-perfect web apps and reusable components with frontend teams — and design the interfaces behind them, from logo to landing page to motion.',
  links: {
    linkedin: 'https://www.linkedin.com/in/prashant-shrestha-132829184',
    dribbble: 'https://dribbble.com/Prashant_stha',
  },
};

export const skills = [
  'HTML',
  'CSS / SCSS',
  'JavaScript',
  'Vue.js',
  'jQuery',
  'Elementor / WordPress',
  'UI Design',
  'UX Research',
  'Wireframing',
  'Responsive Design',
  'Logo Design',
  'Banner Design',
];

export const services = [
  {
    title: 'Logo & Brand Design',
    detail: 'Identities with a system behind them — lockups, icons, tokens.',
  },
  {
    title: 'Social Media Design',
    detail: 'Campaign banners and templates that stay on-brand at speed.',
  },
  {
    title: 'Landing Page & Website Design',
    detail: 'Conversion-led pages, including WooCommerce storefronts.',
  },
  {
    title: 'Mobile App Design',
    detail: 'Complete flows from research and wireframes to hi-fi UI.',
  },
  {
    title: 'Motion Graphics',
    detail: 'Kinetic promos and micro-interactions that explain the product.',
  },
];

export const processSteps = [
  { title: 'Research', detail: 'Personas, competitors and the pains worth solving first.' },
  { title: 'Ideate', detail: 'Directions sketched fast, one chosen with a stated rationale.' },
  { title: 'Wireframe', detail: 'Flows and low-fi screens before any visual commitment.' },
  { title: 'Hi-fi Design', detail: 'Complete screens with real content — no placeholder bars.' },
  { title: 'Build & Test', detail: 'Pixel-perfect frontend, unit + e2e tests, device checks.' },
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
