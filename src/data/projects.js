/**
 * Case-study data — concept projects.
 *
 * Prashant's real client work is under NDA, so the portfolio shows
 * original concept projects, clearly labelled as such. No client
 * metrics are invented: outcomes are framed as design goals.
 *
 * Each project carries the full process shown in Portfolio V2:
 * research → pain points → ideate → user flow → wireframes →
 * masonry hi-fi showcase → final design + design system.
 * The expanded case-study box renders straight from this shape,
 * so adding a project is a data change, not a code change.
 */

/** @typedef {{ title: string, severity: 'High'|'Medium'|'Low', detail: string }} PainPoint */

export const projects = [
  {
    id: 'aura',
    name: 'Aura',
    category: 'Logo & Mobile App Design',
    tagline: 'A calm wellness companion for daily breathing and meditation.',
    concept: true,
    palette: { bg: '#1c2420', accent: '#9db89a', soft: '#e8e3d5' },
    summary:
      'Brand identity and mobile app concept for a fictional wellness studio — calm without being vague, with one clear action per screen.',
    role: 'Brand, UX research, UI design',
    deliverables: ['Logo suite', 'App icon', 'Mobile app UI', 'Design system'],
    research: {
      personas: [
        { name: 'Maya, 31 — busy professional', need: 'Two-minute resets between meetings, no long setup.' },
        { name: 'Daniel, 44 — returning meditator', need: 'Progress he can see, without streak guilt.' },
      ],
      insights: [
        'Calm apps fail when the first screen asks too many questions.',
        'Users trust a visible session length before they press play.',
        'Progress should reward return, not punish absence.',
      ],
    },
    painPoints: [
      { title: 'Onboarding overload', severity: 'High', detail: 'Long questionnaires before any value is felt.' },
      { title: 'Unclear session length', severity: 'Medium', detail: 'Users abandon sessions they cannot time-box.' },
      { title: 'Streak anxiety', severity: 'Medium', detail: 'Broken streaks read as failure and churn users.' },
    ],
    ideate: [
      'One-tap start with a default 4-minute session.',
      'Soft sage/cream identity to stand apart from purple wellness clichés.',
      'Progress shown as a growing ring, never a broken chain.',
    ],
    flow: ['Open app', 'Choose intent', 'Session player', 'Reflect', 'Progress'],
    wireframes: ['Onboarding', 'Home', 'Session player', 'Progress'],
    hifi: ['Onboarding', 'Home', 'Session player', 'Progress', 'Profile', 'Logo lockups', 'App icon'],
    finalDesign: {
      tokens: [
        { name: 'Sage', hex: '#9DB89A' },
        { name: 'Cream', hex: '#E8E3D5' },
        { name: 'Charcoal', hex: '#232323' },
      ],
      type: 'Display serif for headlines, humanist sans for UI text.',
      components: ['Session card', 'Progress ring', 'Intent chip', 'Player controls'],
    },
    variants: ['Dark player', 'Compact home', 'Large-text mode'],
  },
  {
    id: 'savoria',
    name: 'Savoria',
    category: 'Website & Landing Page Design',
    tagline: 'Dine with intent — a restaurant site that sells the evening, not just the menu.',
    concept: true,
    palette: { bg: '#171310', accent: '#d9a441', soft: '#f2e7d5' },
    summary:
      'Website and landing-page concept for a fictional fine-dining restaurant: moody photography, a menu that reads like a story, and reservations in two taps.',
    role: 'UX research, web design, landing page',
    deliverables: ['Desktop home', 'Mobile home', 'Menu', 'Reservation flow'],
    research: {
      personas: [
        { name: 'Priya, 36 — anniversary planner', need: 'Confidence the room feels special before booking.' },
        { name: 'Marco, 29 — food-first browser', need: 'Menu and prices without hunting through PDFs.' },
      ],
      insights: [
        'Diners decide on atmosphere first, menu second, price third.',
        'PDF menus kill mobile bookings.',
        'A visible “Reserve” action must survive every scroll position.',
      ],
    },
    painPoints: [
      { title: 'Menu buried in PDF', severity: 'High', detail: 'Unreadable on phones, invisible to search.' },
      { title: 'No atmosphere proof', severity: 'High', detail: 'Stocky galleries do not sell a special occasion.' },
      { title: 'Reservation friction', severity: 'Medium', detail: 'Long forms before a time is even chosen.' },
    ],
    ideate: [
      'Candlelit, near-black grade with amber accents.',
      'Menu as designed HTML sections with chef notes.',
      'Sticky reserve bar with date/time first, details second.',
    ],
    flow: ['Land on hero', 'Feel the room', 'Read menu', 'Pick date & time', 'Confirm'],
    wireframes: ['Desktop home', 'Mobile home', 'Menu', 'Reservation'],
    hifi: ['Desktop home', 'Mobile home', 'Menu', 'Reservation', 'Story / About'],
    finalDesign: {
      tokens: [
        { name: 'Near-black', hex: '#171310' },
        { name: 'Amber', hex: '#D9A441' },
        { name: 'Warm cream', hex: '#F2E7D5' },
      ],
      type: 'High-contrast display serif, letterspaced small caps for labels.',
      components: ['Sticky reserve bar', 'Menu section', 'Dish card', 'Date picker'],
    },
    variants: ['Lunch menu', 'Private dining', 'Gift cards'],
  },
  {
    id: 'shopora',
    name: 'Shopora',
    category: 'WooCommerce Website Design',
    tagline: 'A home & living store concept built for WooCommerce, from storefront to checkout.',
    concept: true,
    palette: { bg: '#141a1c', accent: '#c9a96a', soft: '#efe9dc' },
    summary:
      'WooCommerce store concept for home & living: lifestyle-led storefront, filterable shop, product pages with express checkout, and an owner-friendly admin view.',
    role: 'UX research, e-commerce UI, WooCommerce theming direction',
    deliverables: ['Storefront', 'Shop / category', 'Product page', 'Cart', 'Checkout', 'Admin view'],
    research: {
      personas: [
        { name: 'Sana, 34 — new homeowner', need: 'Room-by-room browsing with honest delivery info.' },
        { name: 'Tom, 41 — gift buyer', need: 'Fast filtering by price and same-week delivery.' },
      ],
      insights: [
        'Shoppers filter by room before they filter by product type.',
        'Delivery and returns answers belong on the product page, not in a footer.',
        'Guest checkout is expected; account walls lose carts.',
      ],
    },
    painPoints: [
      { title: 'Category maze', severity: 'High', detail: 'Deep menus hide bestsellers from first-time visitors.' },
      { title: 'Hidden shipping costs', severity: 'High', detail: 'Surprises at checkout are the top abandonment trigger.' },
      { title: 'Slow product pages', severity: 'Medium', detail: 'Heavy galleries stall mobile shoppers.' },
    ],
    ideate: [
      'Room-first category tiles with lifestyle photography.',
      'Shipping/returns strip pinned under add-to-cart.',
      'One-page guest checkout with express payment options.',
    ],
    flow: ['Storefront', 'Shop & filter', 'Product', 'Cart', 'Guest checkout', 'Confirmation'],
    wireframes: ['Storefront', 'Shop', 'Product', 'Checkout'],
    hifi: ['Storefront home', 'Shop / category', 'Product page', 'Cart', 'Checkout', 'Mobile storefront', 'WooCommerce admin'],
    finalDesign: {
      tokens: [
        { name: 'Deep teal-charcoal', hex: '#141A1C' },
        { name: 'Champagne', hex: '#C9A96A' },
        { name: 'Warm off-white', hex: '#EFE9DC' },
      ],
      type: 'Geometric sans for commerce UI, serif accents for editorial banners.',
      components: ['Product card', 'Filter rail', 'Express checkout', 'Cart drawer'],
    },
    variants: ['Sale collection', 'Bundle builder', 'Wishlist'],
  },
  {
    id: 'amora',
    name: 'Amora',
    category: 'Motion Graphics & App Promo',
    tagline: 'Find your match — a motion-first promo concept for a dating platform.',
    concept: true,
    palette: { bg: '#1d1424', accent: '#e58bb1', soft: '#f6e8ef' },
    summary:
      'Motion graphics concept for a fictional dating platform: kinetic typography, a 6-second storyboard arc, and app screens designed to be animated, not just viewed.',
    role: 'Motion design, UI design, storyboard',
    deliverables: ['Motion storyboard', 'Splash', 'Discover', 'Match', 'Chat'],
    research: {
      personas: [
        { name: 'Lena, 27 — cautious dater', need: 'Safety signals before she ever swipes.' },
        { name: 'Arjun, 30 — busy professional', need: 'Quality matches without endless swiping.' },
      ],
      insights: [
        'Playfulness earns attention; safety earns sign-ups.',
        'The match moment is the emotional peak — design the whole arc toward it.',
        'Motion should explain the product, not decorate it.',
      ],
    },
    painPoints: [
      { title: 'Trust deficit', severity: 'High', detail: 'New dating brands are assumed unsafe until proven otherwise.' },
      { title: 'Swipe fatigue', severity: 'Medium', detail: 'Endless decks feel like work, not romance.' },
      { title: 'Generic promos', severity: 'Medium', detail: 'Stock couples and gradients say nothing memorable.' },
    ],
    ideate: [
      'Kinetic type: “Find Your Match” assembles from two halves.',
      'Violet/blush gradient identity with warm photography.',
      'Trust & safety panel given equal weight to the match screen.',
    ],
    flow: ['Splash', 'Discover', 'Match moment', 'Chat', 'Safety centre'],
    wireframes: ['Splash', 'Discover', 'Match', 'Chat'],
    hifi: ['Storyboard 0s', 'Storyboard 2s', 'Storyboard 4s', 'Storyboard 6s', 'Discover', 'Match', 'Chat'],
    finalDesign: {
      tokens: [
        { name: 'Deep violet', hex: '#1D1424' },
        { name: 'Blush', hex: '#E58BB1' },
        { name: 'Soft ivory', hex: '#F6E8EF' },
      ],
      type: 'Rounded display sans for kinetic type, clean sans for chat UI.',
      components: ['Match burst', 'Profile card', 'Chat bubble', 'Safety badge'],
    },
    variants: ['Dark chat', 'Verified badge', 'Icebreaker prompts'],
  },
];

/** Look up a project by id. @param {string} id */
export function getProject(id) {
  return projects.find((project) => project.id === id) ?? null;
}
