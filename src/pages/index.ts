import { consultation } from './consultation.ts'
import { home } from './home.ts'
import { catalog, gallery, collectionsPages } from './library.ts'
import type { Page } from '../layouts/base.ts'
import { picture } from '../utils/html.ts'
import { link, phone, mail } from '../components/ui.ts'
const steps = [
  [
    'Get in touch',
    'Call to arrange a free consultation at a convenient time. Tell us which spaces you want to change, from a small reach-in closet to an entire garage.',
    6,
    'Pantry with a wood work surface',
  ],
  [
    'Meet your designer',
    'Your designer visits your home or business to measure the space. Show us what you store, which items you reach for most often and what you want to change.',
    161,
    'Custom drawers between two hanging areas',
  ],
  [
    'Review the design',
    'See your space in 2D and 3D. Your proposal includes drawings, materials, accessories and a price estimate. We’ll revise it with you until the design, timing and budget work together.',
    3,
    'Dimensioned drawings of closet sections',
  ],
  [
    'Installation day',
    'After you approve the plans, we order materials and schedule installation. Your installer follows the final drawings, cleans the area and walks you through the new system to answer your questions.',
    5,
    'Finished gray closet installation',
  ],
] as const
export const pages: Record<string, Page> = {
  '/free-consultation': consultation,
  '/': home,
  '/gallery': gallery,
  '/catalog': catalog,
  ...collectionsPages,
  '/process': {
    title: 'Our process',
    description:
      'See how A to Z Closets takes your project from a free on-site consultation through measured drawings, pricing and installation.',
    body: `<section class="wrap block"><div class="label">Our process</div><h1>From the first call to installation</h1>
${steps.map(([name, text, id, alt], i) => `<article class="step">${picture(id, alt, '(max-width:620px) 88vw, 32vw')}<div><div class="label">Step 0${i + 1}</div><h2>${name}</h2><p>${text}</p>${i === 0 ? phone : i === 2 ? link('/catalog', 'See materials') : i === 3 ? link('/gallery', 'See our work') : ''}</div></article>`).join('')}</section>`,
  },
  '/about-us': {
    title: 'About Juan & Ranay Toledo',
    description:
      'Meet the family behind A to Z Closets in Queen Creek, Arizona, and learn about their background in design and installation.',
    body: `<section class="wrap block story"><div class="label">About us</div><h1>Juan &amp; Ranay Toledo</h1><div class="pair">${picture(13, 'Custom bookcase with a rolling ladder', '(max-width:900px) 88vw,44vw', true)}<div><h2>A family business in Queen Creek</h2><p>Our work began in Chicago. Juan brings more than a decade of experience in custom storage, including installing systems in homes and businesses with Closet Works.</p><p>Ranay worked with Closet Works and Plus Closets. She brings more than nine years of computer-aided design experience, including three focused on closets and other spaces in the home.</p><p>When we’re away from the drawings and installations, we enjoy exploring new places with our three children.</p></div></div><div class="copy"><h2>Our commitment</h2><p>We’ll listen to your needs, work within your budget and show you professionally drawn options after measuring your space. We offer a free consultation, professional installation and cleanup, and a 100% satisfaction guarantee.</p>${link('/process', 'How we work')}</div></section>`,
  },
  '/privacy': {
    title: 'Privacy and consultation data',
    description:
      'Read how this review build handles synthetic sample submissions, contact links, visitor information and privacy questions.',
    body: `<section class="wrap block copy"><h1>Privacy</h1><h2>Consultation demo</h2><p>This review site accepts only preset examples. Do not enter personal details. The demo checks a sample request and sends no email. It saves no contact information. Temporary abuse controls use the connection address and random codes in memory for up to two minutes.</p><h2>Browsing and contact</h2><p>The site runs without analytics, tracking cookies or browser storage. Search runs on your device. Category links include the selected category. Your browser may save those links in history.</p><p>Phone and email links open your own apps. Social links take you to external sites with their own privacy policies. If you contact the business directly, it will receive the information you choose to share.</p><h2>Questions</h2><p>Contact ${mail} with privacy questions.</p></section>`,
  },
}
