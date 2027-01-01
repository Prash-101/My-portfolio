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
  { title: 'Logo Design', detail: 'Marks with a reason — simple, memorable, built to scale from favicon to signage.' },
  { title: 'Social Banners', detail: 'Scroll-stopping banners and campaign visuals that stay on-brand everywhere.' },
  { title: 'Landing Pages', detail: 'One page, one goal — hierarchy, proof and a call to action that earns the click.' },
  { title: 'Website Design', detail: 'Full sites designed and built responsive, pixel-perfect, fast on real phones.' },
  { title: 'Mobile App Design', detail: 'Flows and screens that feel native — from wireframe to hi-fi prototype.' },
  { title: 'Motion Graphics', detail: 'Micro-interactions and promo motion that make products feel alive.' },
];

export const processSteps = [
  { title: 'Discover', detail: 'Goals, audience and constraints first. Research before pixels — always.' },
  { title: 'Define', detail: 'Wireframes and flows that prove the structure before styling begins.' },
  { title: 'Design', detail: 'Hi-fi screens, real imagery, a system of reusable components.' },
  { title: 'Build & polish', detail: 'I code what I design — responsive, animated, checked on real devices.' },
];

/** Layer order for the dive. Index in this array = depth. */
export const layers = [
  { id: 'hero', label: 'Surface' },
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Selected Work', navLabel: 'Work' },
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: 'Contact' },
];
