import { townMarketingBriefs } from './town-marketing-briefs.mjs';

export const townMarketingRoot = '/digital-marketing/';
export const townMarketingUpdated = '2026-12-24';

const allMarketingTopics = [
  {
    key: 'agency',
    slug: 'digital-marketing-agency-services',
    label: 'Digital marketing agency services',
    description: (town) => `Digital marketing agency services in ${town}. Set a clear scope for SEO, ads, creative and websites, with reporting and account access agreed upfront.`,
    eyebrow: 'Agency scope and deliverables',
    outline: [
      ['What goes into the proposal', 'AdSquirrel can scope search, paid campaigns, creative and website work around the same business objective. A proposal identifies which pages or assets will be delivered, who supplies photos and information, who approves the work and which changes depend on another supplier. Ask for a starting list and a reporting date you can plan around.'],
      ['Access, fees and reporting', 'Agree on access to your ad accounts, analytics, website and published files. Separate ongoing management fees from media spend and one-off production. Agree how your team will record calls, forms and WhatsApp enquiries so the report reflects what the business can act on.'],
    ],
    faq: (town) => [
      { question: `What can an agency manage for a business in ${town}?`, answer: 'We can scope SEO, Google and Meta ads, campaign creative, branding and website improvements. The proposal gives each deliverable an owner, an approval process and a way to review results.' },
      { question: 'What should I ask about budget and account access?', answer: 'Request an itemised scope for management, production and ad spend. Agree who can access the domain, website, analytics and ad accounts, and how the work is handed over.' },
    ],
    links: [['/services/performance-marketing/', 'Performance marketing'], ['/services/creative-agency/', 'Creative agency'], ['/work/', 'Client case studies']],
    cta: 'Discuss an agency brief',
  },
  {
    key: 'ai',
    slug: 'ai-digital-marketing',
    label: 'AI digital marketing',
    description: (town) => `AI digital marketing in ${town}. Draft content, organise customer questions and test campaigns with approved information and human review.`,
    eyebrow: 'AI-assisted marketing',
    outline: [
      ['Choose a process with a reliable source', 'Start with one repeatable job, such as turning a service brief into ad drafts or preparing an outline from common customer questions. Give the tool material you can verify and share, such as approved product details, public pages or anonymous themes. Assign a person to verify facts and choose the version that fits the audience.'],
      ['Test the work and review the outcome', 'Use a small test and agree how it will be judged. For ad copy, compare relevant enquiries from the same offer and keep the approval record. For an FAQ, have staff check the wording and see whether customers still ask the same questions. For AI-assisted search visibility, publish useful answers, clear business details and verifiable project evidence on accessible pages.'],
    ],
    faq: (town) => [
      { question: `How can a business in ${town} use AI in digital marketing?`, answer: 'It can start with an approved task such as sorting anonymous customer questions, drafting bilingual copy, preparing content briefs or testing ad wording. A person reviews the output against the original material.' },
      { question: 'What information is suitable for AI-assisted drafts?', answer: 'Use material the business has approved to share, such as public service information, approved imagery and anonymous summaries. Keep personal information, confidential documents and account access out of the drafting tools.' },
    ],
    links: [['/services/seo/', 'SEO and answer engine optimisation'], ['/services/social-media-marketing/', 'Social media marketing'], ['/services/website-design/', 'Website design']],
    cta: 'Discuss an AI-assisted workflow',
  },
  {
    key: 'services',
    slug: 'digital-marketing-services',
    label: 'Digital marketing services',
    description: (town) => `Digital marketing services in ${town}. Plan local SEO, Google and Meta ads, branding and web design around the enquiries your business needs.`,
    eyebrow: 'Marketing services',
    outline: [
      ['Choose the channel for the next customer decision', 'Use local SEO when customers need to find the location, opening hours or a particular service. Test Google Ads when people already search for a quote or booking. Try Meta ads and creative for offers customers need to see or understand before enquiring. Give each channel a page or contact route with up-to-date information.'],
      ['Fix the enquiry path before growing spend', 'Check the site on a phone. A clear page explains the offer, coverage, booking process and contact options. Once people reach you, record which calls, messages or forms result in the kind of work you want. Use that feedback to select the next service, improve the page or adjust campaign coverage.'],
    ],
    faq: (town) => [
      { question: `Which digital marketing services should I start with in ${town}?`, answer: 'Start with the customer action you want. Improve local SEO if people struggle to find you, improve the website if enquiries arrive without enough detail, or test ads for a specific offer you can deliver.' },
      { question: 'Can I start with one service and add more later?', answer: 'Yes. We can agree a single deliverable, a baseline and a review date, then add channels when the first work is ready for more demand.' },
    ],
    links: [['/services/seo/', 'Local SEO'], ['/services/google-ads/', 'Google Ads'], ['/services/meta-ads/', 'Meta ads'], ['/services/website-design/', 'Web design and development']],
    cta: 'Choose a starting service',
  },
];

// The "agency services" topic competed with each town's main page for "digital marketing agency in <town>".
// Its pages now 301 to /locations/<town>/ (vercel.json), and the town brief is shown on that page instead.
export const retiredTopicSlugs = ['digital-marketing-agency-services'];
export const marketingTopics = allMarketingTopics.filter((topic) => !retiredTopicSlugs.includes(topic.slug));

export function townMarketingPath(place, topic) {
  return `${townMarketingRoot}${place.slug}/${topic.slug}/`;
}

export function getTownMarketingBrief(place, topic) {
  return townMarketingBriefs[place.slug][topic.key];
}
