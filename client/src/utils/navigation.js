export const VISITOR_ROUTES = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about-us', group: 'Association' },
  { label: 'About Wushu', path: '/about-wushu', group: 'Association' },
  { label: 'Association Members', path: '/members', group: 'Association' },
  { label: 'Recognitions', path: '/recognitions', group: 'Association' },
  { label: 'News', path: '/news' },
  { label: 'Events', path: '/events' },
  { label: 'Achievements', path: '/achievements' },
  { label: 'Explore Dojos', path: '/dojos' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'FAQs', path: '/faqs' },
  { label: 'Contact Us', path: '/contact-us' },
];

export const ASSOCIATION_DROPDOWN_ITEMS = VISITOR_ROUTES.filter(
  (route) => route.group === 'Association'
);

export const TOP_LEVEL_NAV_ITEMS = VISITOR_ROUTES.filter(
  (route) => route.path !== '/' && route.group !== 'Association'
);
