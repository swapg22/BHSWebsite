export interface NavItem {
  label: string
  href: string
  description?: string
}

export interface NavGroup {
  label: string
  href: string
  items?: NavItem[]
}

export const NAV: NavGroup[] = [
  { label: 'New Mandir', href: '/new-mandir' },
  {
    label: 'Visit',
    href: '/visit',
    items: [
      { label: 'Plan your visit', href: '/visit', description: 'Times, parking, dress code and etiquette' },
      { label: 'Daily rituals', href: '/daily-rituals', description: 'Aarti, bhog and prayers' },
      { label: 'Hindu festivals', href: '/festivals', description: 'What we celebrate through the year' },
      { label: 'Photo gallery', href: '/gallery', description: 'Albums from Mandir life' },
    ],
  },
  {
    label: 'Events',
    href: '/events',
    items: [
      { label: 'Upcoming events', href: '/events', description: 'Festivals, workshops and fundraisers' },
      { label: 'Calendar', href: '/calendar', description: 'Month view and calendar feed' },
      { label: 'Festival calendar 2026', href: '/festival-calendar', description: 'Key dates for the year' },
    ],
  },
  {
    label: 'Services',
    href: '/services',
    items: [
      { label: 'Poojas & ceremonies', href: '/services#pooja', description: 'Priest services, at the Mandir or at home' },
      { label: 'Hall & kitchen hire', href: '/services#hall', description: 'See free dates on the calendar and request a booking' },
    ],
  },
  {
    label: 'Community',
    href: '/community',
    items: [
      { label: 'Community services', href: '/community', description: 'Lunch club, youth and seniors, support for families' },
      { label: 'Youth engagement', href: '/community#youth-engagement', description: 'Shakha, youth bhajans, sport and volunteering' },
      { label: 'Classes & sport', href: '/activities', description: 'Badminton, yoga, dance, languages and more' },
      { label: 'Youth table tennis', href: '/activities#youth-table-tennis', description: 'Club and coaching for children and teenagers' },
      { label: 'Health & wellbeing', href: '/health-wellbeing', description: 'Yoga, memory café, carers and health talks' },
      { label: 'Charity work', href: '/charity', description: 'Food bank, soup kitchen, NHS and emergency appeals' },
      { label: 'Volunteer', href: '/volunteer', description: 'Register to give your time and skills' },
    ],
  },
  {
    label: 'About',
    href: '/about',
    items: [
      { label: 'Our story', href: '/about', description: 'From 1972 to today' },
      { label: 'Committee & trustees', href: '/committee', description: 'The people who run the Samaj' },
      { label: 'Governance & accounts', href: '/governance', description: 'Charity details, policies and accounts' },
      { label: 'News & press releases', href: '/news', description: 'Our news, statements and media coverage' },
      { label: 'Contact us', href: '/contact', description: 'Address, phone and message form' },
    ],
  },
]

export const FOOTER_LINKS: NavItem[][] = [
  [
    { label: 'Donate', href: '/donate' },
    { label: 'Sponsor a brick', href: '/donate/sponsor' },
    { label: 'Pledge a major gift', href: '/donate/pledge' },
    { label: 'Donor wall', href: '/donor-wall' },
    { label: 'Become a member', href: '/membership' },
    { label: 'Register to volunteer', href: '/volunteer' },
  ],
  [
    { label: 'Plan your visit', href: '/visit' },
    { label: 'Events', href: '/events' },
    { label: 'Book a service', href: '/services' },
    { label: 'Charity work', href: '/charity' },
    { label: 'Member sign in', href: '/account' },
    { label: 'Search', href: '/search' },
    { label: 'Contact', href: '/contact' },
  ],
  [
    { label: 'Privacy notice', href: '/privacy' },
    { label: 'Cookies', href: '/cookies' },
    { label: 'Safeguarding', href: '/safeguarding' },
    { label: 'Accessibility', href: '/accessibility' },
    { label: 'Gift Aid', href: '/gift-aid' },
    { label: 'Governance & accounts', href: '/governance' },
  ],
]
