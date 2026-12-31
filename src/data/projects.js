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
    category: 'Logo + Mobile App',
    tagline: 'A calm wellness app — brand mark to bedtime flows.',
    concept: true,
    palette: { bg: '#1c2420', accent: '#9db89a', soft: '#e8e3d5' },
    summary:
      'Brand identity and mobile app concept for a fictional wellness studio — calm without being vague, with one clear action per screen.',
    role: 'Brand, UX research, UI design',
    deliverables: ['Logo suite', 'App icon', 'Mobile app UI', 'Design system'],
    card: {
      number: '01', subtitle: 'Wellness brand — logo & mobile app design',
      description: 'A calm identity and a two-tap path from opening the app to actually meditating — no streaks, no guilt trips.',
      bg: 'linear-gradient(150deg,#141a16,#0f130f)',
      tiles: [
        { span: 'tall phone', image: 'home', label: 'Aura · Home', title: 'Good morning', pill: 'Begin breathing', pillBg: '#3d6b52' },
        { span: 'wide', bg: '#f2efe6', color: '#22312a', label: 'Logo · Breath arcs', orb: 'conic-gradient(from 40deg,#2e7d5b,#9fd3b8,#e7dcc3,#2e7d5b)', title: 'Aura', text: 'One mark for app icon, loader and breathing guide.' },
        { span: '', bg: '#16211a', color: '#cfe0d4', label: 'Palette', swatches: ['#2e7d5b', '#9fd3b8', '#e7dcc3'], text: 'Pine · Green · Mist' },
        { span: 'mid phone', image: 'session-player', label: 'Sleep', title: 'Wind down' },
        { span: '', bg: '#1a241d', color: '#cfe0d4', label: 'Library by mood', title: 'Anxious? Tired? Focus?', text: 'Four moods first, catalogue second.' },
        { span: '', bg: '#f2efe6', color: '#22312a', label: 'Type', title: 'Aa', text: 'Rounded, quiet type at every size.' },
        { span: '', bg: '#13201c', color: '#cfe0d4', label: 'Breathe', title: '4 · 4 · 6', text: 'Inhale, hold, exhale — guided by the orb.' },
        { span: '', bg: '#f2efe6', color: '#22312a', label: 'Onboarding', title: 'What brings you here?', pill: 'Continue', pillBg: '#2e7d5b' },
      ],
    },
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
      competitors: [
        { name: "Meditation giants", note: "Deep libraries, but heavy onboarding and streak pressure." },
        { name: "Sleep-sound apps", note: "Great audio, weak daytime reset flows." },
        { name: "Habit trackers", note: "Clear progress, cold and gamified tone." }
      ],
    },
    painPoints: [
      { title: 'Onboarding overload', severity: 'High', detail: 'Long questionnaires before any value is felt.' },
      { title: 'Unclear session length', severity: 'Medium', detail: 'Users abandon sessions they cannot time-box.' },
      { title: 'Streak anxiety', severity: 'Medium', detail: 'Broken streaks read as failure and churn users.' },
    ],
    ideate: [
      { title: "One-tap start", detail: "Default 4-minute session, intent chosen after value is felt.", chosen: true },
      { title: "Questionnaire-first", detail: "Personalise deeply before the first session.", chosen: false },
      { title: "Streak-led home", detail: "Chain and flame as the hero motivator.", chosen: false }
    ],
    flow: ['Open app', 'Choose intent', 'Session player', 'Reflect', 'Progress'],
    wireframes: [
      { title: "Onboarding", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Home", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Session player", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Progress", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' }
    ],
    hifi: [
      { title: "Onboarding", image: 'onboarding', note: "Photo-led welcome, one promise, one action." },
      { title: "Home", image: 'home', note: "Today's practice first, intent chips, gentle list." },
      { title: "Session player", image: 'session-player', note: "Full-bleed nature photo, breath ring, clear time left." },
      { title: "Progress", image: 'progress', note: "Streak framed gently with weekly rhythm chart." },
      { title: "Profile", image: 'profile', note: "Membership, reminders and downloads in plain rows." },
      { title: "Logo lockups", image: 'logo-lockups', note: "Breath-circle mark across light and dark lockups." },
      { title: "App icon", image: 'app-icon', note: "Recognisable at home-screen size." }
    ],
    finalDesign: {
      tokens: [
        { name: 'Sage', hex: '#9DB89A' },
        { name: 'Cream', hex: '#E8E3D5' },
        { name: 'Charcoal', hex: '#232323' },
      ],
      type: 'Display serif for headlines, humanist sans for UI text.',
      components: ['Session card', 'Progress ring', 'Intent chip', 'Player controls'],
      typeScale: [
        { label: "Display", size: "Fraunces 40/44" },
        { label: "Title", size: "Fraunces 28/32" },
        { label: "Body", size: "Inter 16/24" },
        { label: "Caption", size: "Inter 13/18" }
      ],
      spacing: "4px base · 20px screen padding · 24px card radius · 44px min touch target",
      componentDetails: [
        { name: "Session card", detail: "Photo, length and Play in one glance." },
        { name: "Progress ring", detail: "Breath circle doubles as completion state." },
        { name: "Intent chip", detail: "Sleep / Focus / Stress without a filter maze." },
        { name: "Player controls", detail: "Large, thumb-first, time always visible." }
      ],
      screens: [
        { title: "Onboarding", image: 'onboarding', annotation: "Solves onboarding overload: value before questions." },
        { title: "Session player", image: 'session-player', annotation: "Solves unclear length: elapsed and remaining always visible." },
        { title: "Progress", image: 'progress', annotation: "Solves streak anxiety: consistency praised, absence never punished." },
        { title: "Logo lockups", image: 'logo-lockups', annotation: "Calm identity that stands apart from purple wellness clichés." }
      ],
      notes: "Real photography carries the calm; UI stays quiet — one primary action per screen, offline downloads for low-connectivity users."    },
    variants: [
      { name: "Dark player", detail: "Night sessions without glare." },
      { name: "Compact home", detail: "One-hand use on small phones." },
      { name: "Large-text mode", detail: "Accessibility scaling without layout breakage." }
    ],
  },
  {
    id: 'savoria',
    name: 'Savoria',
    category: 'Website / Landing',
    tagline: 'A restaurant site where the food does the talking.',
    concept: true,
    palette: { bg: '#171310', accent: '#d9a441', soft: '#f2e7d5' },
    summary:
      'Website and landing-page concept for a fictional fine-dining restaurant: moody photography, a menu that reads like a story, and reservations in two taps.',
    role: 'UX research, web design, landing page',
    deliverables: ['Desktop home', 'Mobile home', 'Menu', 'Reservation flow'],
    card: {
      number: '02', subtitle: 'Restaurant — website & landing page design',
      description: 'Most restaurant sites bury the two things visitors want — the menu and a table. Savoria puts both one tap away.',
      bg: 'linear-gradient(150deg,#1a1510,#120f0c)',
      tiles: [
        { span: 'wide mid', image: 'desktop-home', label: 'savoria.kitchen · Home', title: 'Fire-kissed. Season-led.', pill: 'Book a table', pillBg: '#f3efe8', pillColor: '#111' },
        { span: 'mid phone', bg: '#1c1712', color: '#efe6d8', label: 'Mobile menu', title: 'Tonight', text: 'Ember leeks · 14 VG — Charred trout · 24 GF', pill: 'Reserve · 7:30 PM', pillBg: '#c8a97e', pillColor: '#171310' },
        { span: '', image: 'menu', label: "Tonight's plate", title: 'Ember leeks' },
        { span: '', image: 'story', label: 'Story', title: 'From the market' },
        { span: '', bg: '#221b14', color: '#e6d3bd', label: 'Booking', title: 'Friday evening', text: 'Parties up to eight, online.', pill: '7:30 PM', pillBg: '#f3efe8', pillColor: '#111' },
        { span: '', bg: '#171310', color: '#e6d3bd', label: 'Palette', swatches: ['#c8a97e', '#8a4a38', '#f2efe6'], text: 'Champagne · Ember' },
        { span: '', bg: '#e9dfc9', color: '#2a2118', label: 'Landing', title: 'Winter, over fire', text: 'Five courses.' },
        { span: '', bg: '#1c1712', color: '#efe6d8', label: 'Menu promise', title: 'Real text, never a PDF' },
      ],
    },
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
      competitors: [
        { name: "Fine-dining sites", note: "Beautiful, but menus hidden in PDFs." },
        { name: "Booking platforms", note: "Fast tables, zero atmosphere." },
        { name: "Instagram-first restaurants", note: "Appetising feed, no reservation path." }
      ],
    },
    painPoints: [
      { title: 'Menu buried in PDF', severity: 'High', detail: 'Unreadable on phones, invisible to search.' },
      { title: 'No atmosphere proof', severity: 'High', detail: 'Stocky galleries do not sell a special occasion.' },
      { title: 'Reservation friction', severity: 'Medium', detail: 'Long forms before a time is even chosen.' },
    ],
    ideate: [
      { title: "Atmosphere-first hero", detail: "Candlelit room sells the occasion, Reserve always visible.", chosen: true },
      { title: "Menu-first home", detail: "Dishes above the fold, story below.", chosen: false },
      { title: "Chef-led story", detail: "Long editorial scroll before booking.", chosen: false }
    ],
    flow: ['Land on hero', 'Feel the room', 'Read menu', 'Pick date & time', 'Confirm'],
    wireframes: [
      { title: "Desktop home", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Mobile home", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Menu", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Reservation", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' }
    ],
    hifi: [
      { title: "Desktop home", image: 'desktop-home', note: "Dine with intent — hero, proof stats, reserve CTA." },
      { title: "Mobile home", image: 'mobile-home', note: "Same promise, thumb-first reserve bar." },
      { title: "Menu page", image: 'menu', note: "Designed HTML menu with dish photography and prices." },
      { title: "Reservation", image: 'reservation', note: "Date/time first, no card required." },
      { title: "Story / About", image: 'story', note: "Fire-cooking story with real room photography." }
    ],
    finalDesign: {
      tokens: [
        { name: 'Near-black', hex: '#171310' },
        { name: 'Amber', hex: '#D9A441' },
        { name: 'Warm cream', hex: '#F2E7D5' },
      ],
      type: 'High-contrast display serif, letterspaced small caps for labels.',
      components: ['Sticky reserve bar', 'Menu section', 'Dish card', 'Date picker'],
      typeScale: [
        { label: "Display", size: "Playfair Display 76/80" },
        { label: "Title", size: "Playfair Display 40/44" },
        { label: "Body", size: "Inter 17/26" },
        { label: "Label", size: "Inter caps 12/16" }
      ],
      spacing: "8px base · 72px desktop gutters · 18px card radius · sticky reserve bar",
      componentDetails: [
        { name: "Sticky reserve bar", detail: "Date/time first, details second." },
        { name: "Menu section", detail: "Dish photo, name and price in one row." },
        { name: "Dish card", detail: "Chef notes without clutter." },
        { name: "Date picker", detail: "Evening slots, not a calendar maze." }
      ],
      screens: [
        { title: "Desktop home", image: 'desktop-home', annotation: "Solves atmosphere proof before the menu." },
        { title: "Menu page", image: 'menu', annotation: "Solves PDF burial: readable, searchable, priced." },
        { title: "Reservation", image: 'reservation', annotation: "Solves friction: six fields, free cancellation stated." },
        { title: "Mobile home", image: 'mobile-home', annotation: "Reserve survives every scroll position." }
      ],
      notes: "Moody photography and amber on near-black; menu reads like a story, reservations take two taps."    },
    variants: [
      { name: "Lunch menu", detail: "Lighter grade, faster scanning." },
      { name: "Private dining", detail: "Group enquiry variant." },
      { name: "Gift cards", detail: "Occasion-led purchase flow." }
    ],
  },
  {
    id: 'shopora',
    name: 'Shopora',
    category: 'WooCommerce Store',
    tagline: 'A home & living WooCommerce store, warm and shoppable.',
    concept: true,
    palette: { bg: '#141a1c', accent: '#c9a96a', soft: '#efe9dc' },
    summary:
      'WooCommerce store concept for home & living: lifestyle-led storefront, filterable shop, product pages with express checkout, and an owner-friendly admin view.',
    role: 'UX research, e-commerce UI, WooCommerce theming direction',
    deliverables: ['Storefront', 'Shop / category', 'Product page', 'Cart', 'Checkout', 'Admin view'],
    card: {
      number: '03', subtitle: 'Home & living store — WooCommerce website design',
      description: 'A WooCommerce storefront designed like a calm editorial shop — real product photography, honest shipping, and a guest checkout with no account wall.',
      bg: 'linear-gradient(150deg,#181818,#0f0f0f)',
      tiles: [
        { span: 'wide mid', image: 'storefront', label: 'shopora.store · WooCommerce home', title: 'A calmer home, piece by piece.', pill: 'Shop the edit', pillBg: '#f6f1e9', pillColor: '#241611' },
        { span: 'tall phone', image: 'mobile-storefront', label: 'Product · Mobile', title: 'Haven vase', text: '$48 · In stock · Ships in 24h', pill: 'Add to bag', pillBg: '#a85b3f' },
        { span: '', image: 'product', label: 'Amber fig candle', title: '$32' },
        { span: '', image: 'shop', label: 'Stonewashed linen', title: '$89' },
        { span: '', bg: '#f6f1e9', color: '#241611', label: 'Cart', title: '2 items', text: 'Subtotal $80 — Total $80' },
        { span: '', bg: '#241611', color: '#f6f1e9', label: 'Checkout', title: 'Guest checkout', text: 'No account wall. Ever.' },
        { span: '', bg: '#171310', color: '#e8c39a', label: 'Palette', swatches: ['#a85b3f', '#e8c39a', '#f6f1e9'] },
      ],
    },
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
      competitors: [
        { name: "Marketplace giants", note: "Endless choice, impersonal product pages." },
        { name: "Boutique stores", note: "Warm brand, weak filtering and checkout." },
        { name: "Default WooCommerce themes", note: "Functional, dated, shipping surprises." }
      ],
    },
    painPoints: [
      { title: 'Category maze', severity: 'High', detail: 'Deep menus hide bestsellers from first-time visitors.' },
      { title: 'Hidden shipping costs', severity: 'High', detail: 'Surprises at checkout are the top abandonment trigger.' },
      { title: 'Slow product pages', severity: 'Medium', detail: 'Heavy galleries stall mobile shoppers.' },
    ],
    ideate: [
      { title: "Room-first storefront", detail: "Lifestyle tiles by room, bestsellers surfaced early.", chosen: true },
      { title: "Catalogue-first grid", detail: "All products immediately, filters on top.", chosen: false },
      { title: "Sale-led home", detail: "Discount banners as the hero.", chosen: false }
    ],
    flow: ['Storefront', 'Shop & filter', 'Product', 'Cart', 'Guest checkout', 'Confirmation'],
    wireframes: [
      { title: "Storefront", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Shop", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Product", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Checkout", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' }
    ],
    hifi: [
      { title: "Storefront home", image: 'storefront', note: "Autumn Edit hero, category tiles, product row." },
      { title: "Shop / category", image: 'shop', note: "Filter chips and a six-product grid with ratings." },
      { title: "Product page", image: 'product', note: "Gallery, size, express checkout, shipping/returns pinned." },
      { title: "Cart", image: 'cart', note: "Line items, free-shipping state, clear total." },
      { title: "Checkout", image: 'checkout', note: "Guest checkout, express payment, no account wall." },
      { title: "Mobile storefront", image: 'mobile-storefront', note: "Same store, thumb-first." },
      { title: "WooCommerce admin", image: 'admin', note: "Owner view: sales, orders, conversion, low stock." }
    ],
    finalDesign: {
      tokens: [
        { name: 'Deep teal-charcoal', hex: '#141A1C' },
        { name: 'Champagne', hex: '#C9A96A' },
        { name: 'Warm off-white', hex: '#EFE9DC' },
      ],
      type: 'Geometric sans for commerce UI, serif accents for editorial banners.',
      components: ['Product card', 'Filter rail', 'Express checkout', 'Cart drawer'],
      typeScale: [
        { label: "Display", size: "Archivo 44/48" },
        { label: "Title", size: "Archivo 30/34" },
        { label: "Body", size: "Inter 16/24" },
        { label: "Price", size: "Archivo 22/26" }
      ],
      spacing: "8px base · 18px card radius · 40px page gutters · 44px min touch target",
      componentDetails: [
        { name: "Product card", detail: "Photo, rating, price — no hover needed." },
        { name: "Filter rail", detail: "Room, price and delivery filters." },
        { name: "Express checkout", detail: "Buy-now beside add-to-cart." },
        { name: "Cart drawer", detail: "Totals and shipping state always visible." }
      ],
      screens: [
        { title: "Storefront home", image: 'storefront', annotation: "Solves category maze: rooms before product types." },
        { title: "Product page", image: 'product', annotation: "Solves hidden costs: shipping/returns under add-to-cart." },
        { title: "Checkout", image: 'checkout', annotation: "Guest-first with express options." },
        { title: "WooCommerce admin", image: 'admin', annotation: "Owner manages everything in WordPress." }
      ],
      notes: "Warm canvas with teal actions; lifestyle photography first, commerce mechanics always honest and visible."    },
    variants: [
      { name: "Sale collection", detail: "Discount framing without brand damage." },
      { name: "Bundle builder", detail: "Room sets with combined pricing." },
      { name: "Wishlist", detail: "Save-for-later with stock alerts." }
    ],
  },
  {
    id: 'amora',
    name: 'Amora',
    category: 'Motion Graphics',
    tagline: 'A dating app promo told in motion, not features.',
    concept: true,
    palette: { bg: '#1d1424', accent: '#e58bb1', soft: '#f6e8ef' },
    summary:
      'Motion graphics concept for a fictional dating platform: kinetic typography, a 6-second storyboard arc, and app screens designed to be animated, not just viewed.',
    role: 'Motion design, UI design, storyboard',
    deliverables: ['Motion storyboard', 'Splash', 'Discover', 'Match', 'Chat'],
    card: {
      number: '04', subtitle: 'Dating app — motion graphics promo',
      description: 'A 15-second promo storyboarded frame by frame — emotion first, features second, logo last.',
      bg: 'linear-gradient(150deg,#1d141c,#130f16)',
      tiles: [
        { span: 'tall phone', image: 'storyboard-0s', label: '0:00 · Hook', title: 'Two hearts', text: '“Some meetings are brief…”' },
        { span: 'tall phone', image: 'storyboard-6s', label: '0:06 · Match', title: 'One match', pill: "It's a match", pillBg: '#f3efe8', pillColor: '#2a1e3e' },
        { span: 'wide', bg: '#1d141c', color: '#e3cdd8', label: 'Storyboard · 15s grid', title: '0:00 Hook → 0:06 Match → 0:14 Your move', text: 'Timed to the music, captions burned in.' },
        { span: '', image: 'discover', label: 'Profile moment', title: 'Say hello' },
        { span: '', bg: 'linear-gradient(150deg,#c95d84,#5d4a7d)', color: '#fff', label: 'End card', title: 'Amora', text: 'Logo last, earned.' },
        { span: '', bg: '#241a33', color: '#e3cdd8', label: 'Captions', title: 'Sound-off ready' },
        { span: '', bg: '#33203e', color: '#f7e8f0', label: '0:14 · CTA', title: 'Your move' },
      ],
    },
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
      competitors: [
        { name: "Swipe giants", note: "Huge pools, swipe fatigue and trust issues." },
        { name: "Slow-dating apps", note: "Intent-led, but quiet and forgettable promos." },
        { name: "Social-first dating", note: "Familiar, safety signals buried." }
      ],
    },
    painPoints: [
      { title: 'Trust deficit', severity: 'High', detail: 'New dating brands are assumed unsafe until proven otherwise.' },
      { title: 'Swipe fatigue', severity: 'Medium', detail: 'Endless decks feel like work, not romance.' },
      { title: 'Generic promos', severity: 'Medium', detail: 'Stock couples and gradients say nothing memorable.' },
    ],
    ideate: [
      { title: "Kinetic match arc", detail: "Find Your Match assembles toward the match moment.", chosen: true },
      { title: "Feature-list promo", detail: "Safety and filters as headline claims.", chosen: false },
      { title: "Couple-story film", detail: "Romance narrative, product shown late.", chosen: false }
    ],
    flow: ['Splash', 'Discover', 'Match moment', 'Chat', 'Safety centre'],
    wireframes: [
      { title: "Splash", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Discover", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Match", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' },
      { title: "Chat", note: 'Low-fi layout: hierarchy, primary action and content order locked before visual design.' }
    ],
    hifi: [
      { title: "Storyboard 0s · Hook", image: 'storyboard-0s', note: "Your person is closer than you think." },
      { title: "Storyboard 2s · Discover", image: 'storyboard-2s', note: "Real people. Real intent." },
      { title: "Storyboard 4s · Match", image: 'storyboard-4s', note: "It's a match — emotional peak." },
      { title: "Storyboard 6s · End card", image: 'storyboard-6s', note: "Find Your Match. Amora." },
      { title: "Discover", image: 'discover', note: "Verified profile, intent stated up front." },
      { title: "Match", image: 'match', note: "Say hello in one tap." },
      { title: "Splash", image: 'splash', note: "Brand and promise in one frame." },
      { title: "Chat", image: 'chat', note: "Quick replies keep first chats comfortable." },
      { title: "Trust & safety", image: 'safety', note: "Verification, intent, reporting — by design." }
    ],
    finalDesign: {
      tokens: [
        { name: 'Deep violet', hex: '#1D1424' },
        { name: 'Blush', hex: '#E58BB1' },
        { name: 'Soft ivory', hex: '#F6E8EF' },
      ],
      type: 'Rounded display sans for kinetic type, clean sans for chat UI.',
      components: ['Match burst', 'Profile card', 'Chat bubble', 'Safety badge'],
      typeScale: [
        { label: "Kinetic display", size: "Sora 64/68" },
        { label: "Title", size: "Sora 32/36" },
        { label: "Body", size: "Inter 16/24" },
        { label: "Caption", size: "Inter 13/18" }
      ],
      spacing: "8px base · 24px card radius · 9:16 storyboard frames · 44px min touch target",
      componentDetails: [
        { name: "Match burst", detail: "Heart burst on mutual like." },
        { name: "Profile card", detail: "Photo, verification, intent." },
        { name: "Chat bubble", detail: "Quick-reply chips above keyboard." },
        { name: "Safety badge", detail: "Verified state everywhere it matters." }
      ],
      screens: [
        { title: "Storyboard 4s · Match", image: 'storyboard-4s', annotation: "Peak moment designed first, arc built toward it." },
        { title: "Discover", image: 'discover', annotation: "Solves trust deficit: verified badge and intent visible." },
        { title: "Chat", image: 'chat', annotation: "Solves first-message anxiety with prompts." },
        { title: "Trust & safety", image: 'safety', annotation: "Safety given equal weight to matching." }
      ],
      notes: "Kinetic type enters on the beat, hearts burst on match, end card holds with logo and tagline."    },
    variants: [
      { name: "Dark chat", detail: "Evening-friendly conversation theme." },
      { name: "Verified badge", detail: "Trust mark across surfaces." },
      { name: "Icebreaker prompts", detail: "Conversation starters by interest." }
    ],
  },
];

/** Look up a project by id. @param {string} id */
export function getProject(id) {
  return projects.find((project) => project.id === id) ?? null;
}
