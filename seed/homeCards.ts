/**
 * The six picture cards under "Our community today" on the home page (editable in the CMS).
 * Each card covers one thing only: charity work is giving to people in need beyond our members;
 * community services are what the Mandir runs for families who come here.
 */
export const COMMUNITY_CARDS = [
  { title: 'Worship', text: 'Daily aarti, bhajans, satsang and festivals', file: 'bhajan-sabha.jpg', href: '/daily-rituals' },
  { title: 'Charity work', text: 'Food bank, soup kitchen, NHS meals and emergency appeals', file: 'soup-kitchen.jpg', href: '/charity' },
  { title: 'Community services', text: 'Health and wellbeing, carers’ support and advice for families', file: 'dementia-support.jpg', href: '/community' },
  { title: 'Serving all', text: 'Youth and seniors: Shakha, children’s theatre, outings and friendship', file: 'shakha.jpg', href: '/community#serving-young-and-old' },
  { title: 'Lunch club', text: 'A hot vegetarian lunch and good company, Monday and Tuesday', file: 'lunch-club.jpg', href: '/community#lunch-club' },
  { title: 'Sports and classes', text: 'Badminton, table tennis, yoga, dance and languages', file: 'badminton.jpg', href: '/activities' },
]

/** Charity work only: help for people in need across Peterborough and beyond. Shown on /charity. */
export const SEVA_CARDS = {
  heading: 'How we help',
  intro: 'Seva, selfless service, is at the heart of our faith. Our volunteers give food, time and money to people in need across Peterborough, whatever their background.',
  items: [
    { title: 'Food bank', text: 'Regular donations of tinned food, juices and essentials to Peterborough Foodbank, with collection points at the Mandir during festivals.', file: 'food-bank.jpg', href: '#feeding-people-who-need-it-most' },
    { title: 'Soup kitchen', text: 'Food bags for homeless and vulnerable people, sourced and delivered by our volunteers through Soup Kitchen Peterborough.', file: 'soup-kitchen.jpg', href: '#feeding-people-who-need-it-most' },
    { title: 'NHS and hospitals', text: 'Hot vegetarian meals, dry food and drinks for staff at Peterborough hospitals, cooked in our kitchen.', file: 'nhs-meals.jpg', href: '#supporting-the-nhs-and-our-neighbours' },
    { title: 'Neighbours in need', text: 'Groceries and essentials delivered to families who are shielding, unwell or going through a hard time.', file: 'nhs-deliveries.jpg', href: '#supporting-the-nhs-and-our-neighbours' },
    { title: 'Emergency appeals', text: 'When disaster strikes, in the UK or abroad, we collect donations and pass them on to registered relief charities.', file: 'community-support.jpg', href: '#emergency-and-seasonal-appeals' },
    { title: 'Seasonal giving', text: 'Winter warmth packs and festival collections of food, clothes and gifts for local charities.', file: 'aarti-thali.jpg', href: '#emergency-and-seasonal-appeals' },
  ],
}

/** Community services: what the Mandir runs for local families. Shown on /community. */
export const COMMUNITY_SERVICE_CARDS = {
  heading: 'Our community services',
  intro: 'Alongside worship, the Mandir is a community centre for every generation. Most services are run by volunteers and free for members.',
  items: [
    { title: 'Lunch club', text: 'A hot vegetarian lunch, chai and company for older members, every Monday and Tuesday.', file: 'lunch-club.jpg', href: '#lunch-club' },
    { title: 'Serving young and old', text: 'Shakha and theatre for children, outings and a friendly welcome for seniors.', file: 'shakha.jpg', href: '#serving-young-and-old' },
    { title: 'Health and wellbeing', text: 'Yoga, a memory café, carers’ support, health talks and first-aid training.', file: 'dementia-support.jpg', href: '/health-wellbeing' },
    { title: 'Classes and sport', text: 'Badminton, table tennis, yoga, dance and language classes through the week.', file: 'badminton.jpg', href: '/activities' },
    { title: 'Help and advice', text: 'A listening ear and help finding the right local service, from benefits to housing.', file: 'community-support.jpg', href: '#help-and-advice' },
    { title: 'A hall for the community', text: 'Weddings, birthdays, meetings and celebrations: see free dates and request a booking.', file: 'kids-theatre.jpg', href: '/services#hall' },
  ],
}
