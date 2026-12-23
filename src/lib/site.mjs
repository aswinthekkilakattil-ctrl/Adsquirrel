import { localNotes } from './local.mjs';
import { getLocalIndustry } from './chalakudy-industries.mjs';
import { getPlaceProfile } from './place-profile.mjs';
import { getPlaybook } from './sector-playbooks.mjs';
import { serviceAreaTowns } from './service-areas.mjs';

const configuredOrigin = import.meta.env?.SITE_URL || process.env.SITE_URL || 'https://www.adsquirrel.in';
const officePhone = '+91 98467 30362';
const postalAddress = {
  streetAddress: '1st Floor, Kinfra Hi-Tech Park',
  addressLocality: 'Kalamassery',
  addressRegion: 'Kerala',
  postalCode: '683503',
  addressCountry: 'IN',
};
export const SITE = {
  name: 'AdSquirrel',
  url: configuredOrigin.replace(/\/$/, ''),
  email: 'support@nexston.in',
  phone: officePhone,
  phoneHref: `tel:${officePhone.replace(/ /g, '')}`,
  whatsapp: '919846730362',
  // The one description used on the home, about and contact pages, the footer, schema and llms.txt.
  description: 'AdSquirrel is a digital marketing agency based in Kalamassery, Kochi, serving businesses across Thrissur and Ernakulam districts in Central Kerala.',
  address: `${postalAddress.streetAddress}, ${postalAddress.addressLocality}, ${postalAddress.addressRegion} – ${postalAddress.postalCode}`,
  postalAddress,
  instagram: 'https://www.instagram.com/ad.squirrel',
  workspace: 'Kerala Startup Mission campus, Kinfra Hi-Tech Park, Kalamassery',
  // Campus position used for service-area distance estimates, and campus directions.
  geo: { latitude: 10.0521676, longitude: 76.3199033 },
  map: 'https://www.google.com/maps/search/?api=1&query=Kinfra+Hi-Tech+Park+Kalamassery+Kerala+683503',
  languages: ['English', 'Malayalam'],
  // Business Profile fields and optional details are tracked in docs/seo/brand-data.md.
  foundingDate: '',
  founders: [],
  openingHours: [{ days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '18:00' }],
  hoursText: 'Monday to Saturday, 9 AM to 6 PM',
  profiles: [
    { name: 'Clutch', url: 'https://clutch.co/profile/adsquirrel' },
    { name: 'Goodfirms', url: 'https://www.goodfirms.co/company/adsquirrel' },
    { name: 'TechBehemoths', url: 'https://techbehemoths.com/company/adsquirrel' },
  ],
};

// Date the page templates last changed in a way that matters to readers. Update when content changes;
// sitemaps report these as <lastmod>, and search engines ignore lastmod values that change without reason.
export const CONTENT_UPDATED = { site: '2026-12-11', locations: '2026-12-11', services: '2026-12-11' };

export const services = [
  { id: 'seo', number: '01', name: 'SEO & answer engine optimization', title: 'SEO & AEO', description: 'Technical foundations, helpful content and clear answers that make your business easier to discover in search and AI-assisted answers.', items: ['Technical SEO', 'Local search', 'Answer-led content'] },
  { id: 'performance', number: '02', name: 'Performance marketing', title: 'Performance marketing', description: 'Google and Meta campaigns shaped around qualified enquiries, with conversion tracking and a clear view of where your budget goes.', items: ['Google Ads', 'Meta Ads', 'Conversion tracking'] },
  { id: 'social', number: '03', name: 'Social media & content', title: 'Social media & content', description: 'A consistent brand voice, thoughtful content and campaigns that give your audience a reason to pay attention.', items: ['Social strategy', 'Content production', 'Community'] },
  { id: 'brand', number: '04', name: 'Brand strategy & design', title: 'Brand strategy & design', description: 'Positioning, identity and creative direction that help your business stand for something people can remember.', items: ['Positioning', 'Visual identity', 'Campaign creative'] },
  { id: 'web', number: '05', name: 'Websites & digital experiences', title: 'Websites & experiences', description: 'Fast, accessible websites with clear journeys from first impression to a meaningful conversation.', items: ['Website design', 'Development', 'Conversion design'] },
  { id: 'video', number: '06', name: 'Video & creative production', title: 'Video & creative', description: 'Product stories, short-form films and campaign assets designed for the way people actually watch and discover.', items: ['Short-form video', 'Product stories', 'Ad creative'] },
];

export function pagePath({ place, industry } = {}) {
  if (place && industry) return `/locations/${place.slug}/${industry.slug}/`;
  if (place) return `/locations/${place.slug}/`;
  if (industry) return `/industries/${industry.slug}/`;
  return '/';
}

const pageMetadata = new Map([
  ['/', {
    title: 'Kerala Digital Marketing Agency | AdSquirrel',
    description: 'Kerala-based digital marketing team for Kodungallur and Central Kerala. Get SEO, Google and Meta ads, web design and enquiry tracking from AdSquirrel.',
  }],
  ['/locations/kodungallur-thrissur/', {
    title: 'Digital Marketing Agency in Kodungallur | AdSquirrel',
    description: 'Digital marketing in Kodungallur for shops and local services. Get SEO, Google and Meta ads, creative, branding and websites built for enquiries.',
  }],
  ['/locations/thiruvalla-pathanamthitta/', {
    title: 'Thiruvalla Digital Marketing & SEO | AdSquirrel',
    description: 'Digital marketing in Thiruvalla for clinics, schools and retailers. Improve Google Maps visibility and track calls from search and ads.',
  }],
  ['/locations/pandalam/', {
    title: 'Pandalam Digital Marketing & Local SEO | AdSquirrel',
    description: 'Digital marketing in Pandalam for shops, colleges and pilgrim services. Plan seasonal campaigns with local SEO, Google Ads and Meta ads.',
  }],
  ['/locations/thrissur-district/', {
    title: 'Thrissur District Digital Marketing: Towns We Serve | AdSquirrel',
    description: 'Digital marketing across Thrissur district, from Thrissur city to Chalakudy, Irinjalakuda, Kodungallur, Guruvayur and Kunnamkulam. Find your town.',
  }],
  ['/locations/ernakulam-district/', {
    title: 'Ernakulam District Digital Marketing: Towns We Serve | AdSquirrel',
    description: 'Digital marketing across Ernakulam district, from Kochi to Aluva, Kakkanad, Edappally, Angamaly, Perumbavoor and Muvattupuzha. Find your town.',
  }],
  ['/locations/kalamassery/', {
    title: 'Kalamassery Digital Marketing & Ads | AdSquirrel',
    description: 'Digital marketing in Kalamassery for startups and local businesses. Talk SEO, Google Ads or Meta ads with our team at Kinfra Hi-Tech Park.',
  }],
]);

export function getPageMeta({ place, industry, path } = {}) {
  const canonicalPath = path || pagePath({ place, industry });
  const canonical = `${SITE.url}${canonicalPath}`;
  const curated = pageMetadata.get(canonicalPath);
  if (curated) return { ...curated, canonical };

  const title = place && industry
    ? `Digital marketing for ${industry.name} in ${place.name} | AdSquirrel`
    : place ? `Digital marketing agency in ${place.name}, Kerala | AdSquirrel`
    : industry ? `Digital marketing for ${industry.name} businesses | AdSquirrel`
    : 'AdSquirrel — Digital marketing agency in Kerala';
  const localDescription = industry ? getLocalIndustry(place, industry)?.description : localNotes[place?.slug]?.description || getPlaceProfile(place)?.description;
  const description = localDescription || (industry
    ?`${industry.description} AdSquirrel supports ${industry.name.toLowerCase()} businesses${place ? ` in ${place.name}` : ' across Kerala'} with SEO, paid advertising, content and websites.`
    : `AdSquirrel helps businesses in ${place?.name || 'Kerala'} get found and turn interest into enquiries through local SEO, performance marketing, branding and websites.`);
  return { title, description, canonical };
}

export function getFaqs({ place, industry } = {}) {
  const profile = place && !industry && !localNotes[place.slug] ? getPlaceProfile(place) : undefined;
  const local = place && !industry ? localNotes[place.slug]?.faqs || profile?.faqs || [] : [];
  const playbook = getPlaybook(industry);
  const general = [
    { question: `What does AdSquirrel do${place ? ` for businesses in ${place.name}` : ''}?`, answer: `AdSquirrel helps ${industry ? `${industry.name.toLowerCase()} businesses` : 'businesses'}${place ? ` in ${place.name}` : ' across Kerala'} with search engine optimization, answer engine optimization, paid advertising, social media, branding, websites and video production. We start with your goals and recommend the channels that fit.` },
    { question: 'Where is your office?', answer: `Our office is at ${SITE.address}. We work with businesses across Kerala through remote collaboration and planned meetings. Service-area pages do not indicate additional branch offices.` },
    { question: industry ? `How do you approach marketing for ${industry.name.toLowerCase()}?` : 'How do you decide which marketing services we need?', answer: industry ? `${industry.audience} We review your offer, customer journey and existing marketing, then agree on a practical plan and measurable goals before launching campaigns.` : 'We review your audience, offer, website and current marketing, then agree on priorities, deliverables and success measures. A clear brief comes before a channel recommendation.' },
    { question: 'Can you guarantee first place on Google or an AI recommendation?', answer: 'No. Search engines and AI systems control their own results. We focus on sound technical foundations, useful content, accurate business information and measurable improvements, without promising a particular ranking or citation.' },
    { question: 'How much does digital marketing cost?', answer: 'The scope depends on your objectives, channels, content needs and advertising budget. Send us a short brief and we will discuss deliverables and a tailored proposal. Advertising spend and agency fees are explained separately.' },
  ];
  const area = place ? (place.type === 'district' ? `${place.name} district` : place.name) : 'Kerala';
  const hiring = {
    question: `How do I choose the best digital marketing agency for my business in ${area}?`,
    answer: !place && !industry
      ? 'Ask for comparable work, a written scope and a sample report. For a business in Central Kerala, ask how the team will reach customers in the towns you serve, create content in English and Malayalam, and measure qualified enquiries. Confirm who owns the ad accounts and website.'
      : 'Compare experience with businesses like yours, who will do the work, what the fee covers and how results will be reported. An independent digital marketer can suit a focused brief. An agency can cover campaigns, SEO, creative and your website when the work spans several channels.',
  };
  const industryFaqs = getLocalIndustry(place, industry)?.faqs;
  if (industryFaqs) return [...industryFaqs, general[1], general[4]];
  if (playbook) return [general[0], general[2], ...playbook.faqs(industry.name.toLowerCase()), general[3], general[4], hiring];
  if (profile) return [...local, hiring, general[3], general[4]];
  return local.length ? [...local, hiring, general[1], general[3]] : [...general, hiring];
}

export function getOrganization() {
  const organization = {
    '@type': 'ProfessionalService', '@id': `${SITE.url}/#organization`, name: SITE.name, alternateName: ['Ad Squirrel', 'AdSquirrel Digital Marketing'],
    description: SITE.description,
    url: `${SITE.url}/`, logo: { '@type': 'ImageObject', '@id': `${SITE.url}/#logo`, url: `${SITE.url}/logo.png`, width: 512, height: 512 }, image: `${SITE.url}/og-image.png`,
    email: SITE.email, telephone: SITE.phone, sameAs: [SITE.instagram, ...SITE.profiles.map(({ url }) => url)],
    address: { '@type': 'PostalAddress', ...SITE.postalAddress },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.latitude, longitude: SITE.geo.longitude },
    hasMap: SITE.map,
    areaServed: [
      { '@type': 'AdministrativeArea', name: 'Ernakulam district, Kerala' },
      { '@type': 'AdministrativeArea', name: 'Thrissur district, Kerala' },
      ...serviceAreaTowns.flatMap(({ district, towns }) => towns.map(({ name }) => ({ '@type': 'City', name, containedInPlace: { '@type': 'AdministrativeArea', name: `${district} district, Kerala` } }))),
    ],
    contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: SITE.phone, email: SITE.email, areaServed: 'IN', availableLanguage: SITE.languages },
    knowsLanguage: SITE.languages,
    knowsAbout: ['Search engine optimization', 'Answer engine optimization', 'Local SEO', 'Google Ads', 'Meta ads', 'Facebook advertising', 'Instagram marketing', 'Social media marketing', 'Branding', 'Website design', 'Video production', 'Conversion tracking'],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Digital marketing services', itemListElement: services.map((service) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: service.name, description: service.description } })) },
  };
  if (SITE.foundingDate) organization.foundingDate = SITE.foundingDate;
  if (SITE.founders.length) organization.founder = SITE.founders.map(({ name, role, profile }) => ({ '@type': 'Person', name, jobTitle: role, ...(profile ? { sameAs: [profile] } : {}) }));
  if (SITE.openingHours.length) organization.openingHoursSpecification = SITE.openingHours.map(({ days, opens, closes }) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes }));
  return organization;
}

// Visible breadcrumb trail for a location page: Home / Locations / District / Place. Shared with the schema.
export function placeCrumbs(place) {
  const trail = [{ name: 'Home', path: '/' }, { name: 'Locations', path: '/locations/' }];
  if (place.type !== 'district') trail.push({ name: `${place.district} district`, path: `/locations/${place.district.toLowerCase()}-district/` });
  trail.push({ name: place.type === 'district' ? `${place.name} district` : place.name, path: `/locations/${place.slug}/` });
  return trail;
}

export function getStructuredData({ place, industry, path, title, description } = {}) {
  const meta = getPageMeta({ place, industry, path });
  if (title) meta.title = title;
  if (description) meta.description = description;
  const organizationId = `${SITE.url}/#organization`;
  const crumbs = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE.url}/` }];
  if (place) {
    for (const crumb of placeCrumbs(place).slice(1)) crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: crumb.name, item: `${SITE.url}${crumb.path}` });
    if (industry) crumbs.push({ '@type': 'ListItem', position: crumbs.length + 1, name: industry.name, item: meta.canonical });
  } else if (industry) {
    crumbs.push({ '@type': 'ListItem', position: 2, name: 'Industries', item: `${SITE.url}/industries/` });
    crumbs.push({ '@type': 'ListItem', position: 3, name: industry.name, item: meta.canonical });
  }
  const graph = [
    getOrganization(),
    { '@type': 'WebSite', '@id': `${SITE.url}/#website`, name: SITE.name, url: `${SITE.url}/`, publisher: { '@id': organizationId } },
    { '@type': 'WebPage', '@id': `${meta.canonical}#webpage`, url: meta.canonical, name: meta.title, description: meta.description, isPartOf: { '@id': `${SITE.url}/#website` }, about: { '@id': organizationId }, inLanguage: 'en-IN' },
    { '@type': 'Service', name: industry ? `Digital marketing for ${industry.name}` : 'Digital marketing', serviceType: 'Digital marketing, SEO, AEO, performance marketing and branding', provider: { '@id': organizationId }, areaServed: { '@type': place?.type === 'district' ? 'AdministrativeArea' : place ? 'Place' : 'State', name: place?.name || 'Kerala' }, url: meta.canonical },
  ];
  if (!path || path === '/' || place || industry) graph.push({ '@type': 'FAQPage', mainEntity: getFaqs({ place, industry }).map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) });
  if (crumbs.length > 1) graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs });
  return { '@context': 'https://schema.org', '@graph': graph };
}
