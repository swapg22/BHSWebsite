/**
 * The six picture cards under "Our community today" on the home page (editable in the CMS).
 * Each card covers one thing only: charity work is giving to people in need beyond our members;
 * community services are what the Mandir runs for families who come here.
 */
export const COMMUNITY_CARDS = [
  { title: 'Worship', text: 'Daily aarti, bhajans, satsang and poojas', file: 'bhajan-sabha.jpg', href: '/daily-rituals' },
  { title: 'Festivals', text: 'Diwali, Navratri, Janmashtami and celebrations all year', file: 'aarti-thali.jpg', href: '/festivals' },
  { title: 'Charity work', text: 'Food bank, soup kitchen, NHS meals and emergency appeals', file: 'soup-kitchen.jpg', href: '/charity' },
  { title: 'Community services', text: 'Lunch club, help for seniors and advice for families', file: 'lunch-club.jpg', href: '/community' },
  { title: 'Sports and classes', text: 'Badminton, table tennis, yoga, dance and languages', file: 'badminton.jpg', href: '/activities' },
  { title: 'Youth engagement', text: 'Shakha, youth bhajans, theatre and volunteering', file: 'shakha.jpg', href: '/youth' },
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
