// Page copy for places that have no hand-written entry in local.mjs. Everything here comes from the
// sourced place record (type, taluk, official name, coordinates), distances that are calculated from it,
// and the district entry in district-notes.mjs. Nothing about an individual place is invented: when a
// fact is not in the data, the sentence that would need it is left out.
import { localNotes } from './local.mjs';
import { districtNotes } from './district-notes.mjs';
import { redirectedPlaces } from './service-areas.mjs';
import { places, placesBySlug, indexablePlaces, hasPosition, distanceKm, officeDistanceKm } from './places-core.mjs';

const districtSlug = (place) => `${place.district.toLowerCase()}-district`;
export const districtNoteFor = (place) => districtNotes[districtSlug(place)];

// Places with their own hand-written entry, used as reference points for nearby villages and localities.
const hubs = places.filter((place) => localNotes[place.slug] && place.type !== 'district' && !redirectedPlaces.has(place.slug));
const loose = (name = '') => name.toLowerCase().replace(/[^a-z]/g, '').replace(/h/g, '').replace(/(.)\1+/g, '$1');
const listNames = (items) => items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
const km = (value) => value < 1 ? 'under 1 km' : `about ${Math.round(value)} km`;

// The taluk's own town, found by name within the district (spellings such as Chalakkudy/Chalakudy match).
function talukTown(place) {
  const taluk = place.type === 'taluk' ? place.name : place.taluk;
  if (!taluk) return undefined;
  const key = loose(taluk);
  return hubs.find((hub) => hub.district === place.district && loose(hub.name) === key)
    || places.find((candidate) => candidate.district === place.district && hasPosition(candidate) && ['city', 'town', 'census-town'].includes(candidate.type) && loose(candidate.name) === key);
}

function nearestHubs(place, limit = 3) {
  const anchor = hasPosition(place) ? place : talukTown(place);
  if (hasPosition(anchor)) {
    const list = hubs.filter((hub) => hub.slug !== place.slug && hasPosition(hub)).map((hub) => ({ place: hub, km: distanceKm(anchor, hub) })).filter((item) => item.km <= 40).sort((a, b) => a.km - b.km).slice(0, limit);
    return { list, measured: anchor === place, anchor };
  }
  return { list: hubs.filter((hub) => hub.district === place.district && place.taluk && hub.taluk === place.taluk).slice(0, limit).map((hub) => ({ place: hub })), measured: false };
}

const indexableBy = Map.groupBy(indexablePlaces.filter((place) => place.taluk), (place) => `${place.district}/${loose(place.taluk)}`);
function talukNeighbours(place) {
  const taluk = place.type === 'taluk' ? place.name : place.taluk;
  if (!taluk) return [];
  return (indexableBy.get(`${place.district}/${loose(taluk)}`) || []).filter((item) => item.slug !== place.slug).toSorted((a, b) => a.name.localeCompare(b.name));
}

const kinds = {
  village: 'a revenue village',
  'census-town': 'a census town',
  town: 'a town',
  city: 'a city',
  suburb: 'a suburb',
  neighbourhood: 'a neighbourhood',
  quarter: 'a locality',
  locality: 'a locality',
  island: 'an island',
  taluk: 'a taluk',
};

function typeNote(place, neighbours) {
  switch (place.type) {
    case 'village': return 'Revenue villages are the units Kerala’s Revenue Department uses for land records and village office services. The name people use day to day is often a junction, post office or panchayat name, so a business here should show both on its website and Google Business Profile.';
    case 'census-town': return 'The Census of India classes a place as a census town when it has at least 5,000 residents, a density of at least 400 people per square kilometre and at least three quarters of its male main workers outside agriculture, while it is still governed by a gram panchayat. In practice that means an urban-style market under a rural local body.';
    case 'taluk': return `A taluk is a subdivision of a district, administered from a taluk office under a tahsildar, that groups several revenue villages.${neighbours.length ? ` Our directory lists ${neighbours.length} indexed places in ${place.name} taluk.` : ''}`;
    case 'town': case 'city': return 'A town like this is usually where people from the surrounding villages come to shop and use services, so its market reaches well beyond the town limits.';
    default: return 'People usually search for a neighbourhood together with the larger town around it, so pages and Business Profiles should mention both names.';
  }
}

function marketingNote(place, near) {
  const names = near.map((item) => item.place.name);
  const pair = names.length ? listNames(names.slice(0, 2)) : `the main towns of ${place.district} district`;
  switch (place.type) {
    case 'village': return `Many searches from ${place.name} name a nearby town such as ${pair}, or simply say “near me”. Set your Google Business Profile service area to cover ${place.name} and those towns, give a recognisable landmark with your map pin, and measure calls and direction requests by area before you widen ad targeting.`;
    case 'census-town': return `${place.name} behaves like a small town market, so competition plays out on Google Maps first. Keep your Business Profile complete with hours, photographs and replies to reviews, and run radius-based Google and Meta campaigns that cover ${place.name} together with ${pair}.`;
    case 'taluk': return `A business serving the whole of ${place.name} taluk should list its main towns and villages as service areas, use a separate page or section for each area it covers regularly, and compare enquiries by area before spreading budget across the taluk.`;
    case 'town': case 'city': return `Treat ${place.name} as its own local market: a dedicated page, a Business Profile with accurate hours and a map pin, and ad campaigns covering a radius that includes the villages around it. Customers comparing options may also look at ${pair}, so give them a clear reason to choose a business in ${place.name}.`;
    default: return `Mention ${place.name} together with ${pair} on your website and Business Profile, so you appear for searches that use either name. Keep ad radiuses tight around the streets you actually serve, and track calls and WhatsApp messages separately.`;
  }
}

export function getPlaceProfile(place) {
  if (!place || localNotes[place.slug]) return undefined;
  const district = districtNoteFor(place);
  const { list: near, measured, anchor } = nearestHubs(place);
  const neighbours = talukNeighbours(place);
  const ownKm = officeDistanceKm(place);
  const officeKm = ownKm ?? (anchor ? officeDistanceKm(anchor) : undefined);
  const label = place.type === 'taluk' ? `${place.name} taluk` : place.name;
  const subject = ownKm === undefined && anchor ? `The ${anchor.name} area, the nearest point we can measure for ${label},` : label;
  const kind = kinds[place.type] || 'a place';
  const where = `${place.taluk && place.type !== 'taluk' ? `${place.taluk} taluk, ` : ''}${place.district} district`;
  const nearText = near.length ? (measured
    ? ` The nearest towns we cover in detail are ${listNames(near.map((item) => `${item.place.name} (${km(item.km)})`))}, measured in a straight line.`
    : ` Nearby towns we cover in detail include ${listNames(near.map((item) => item.place.name))}.`) : '';
  const official = place.officialName && place.officialName !== place.name ? ` Its official name in the Local Government Directory is ${place.officialName}.` : '';
  const about = `${label} is ${kind} in ${where}.${official}${nearText} ${typeNote(place, neighbours)}`;
  const industries = [...new Set([...near.flatMap((item) => localNotes[item.place.slug]?.industries || []), ...(district?.industries || [])])].slice(0, 6);
  const officeText = officeKm === undefined ? 'We work with businesses here from our Kalamassery office through calls, WhatsApp and planned visits.'
    : officeKm < 25 ? `${subject} is ${km(officeKm)} from our office at Kinfra Hi-Tech Park, Kalamassery, close enough for regular face-to-face meetings.`
    : officeKm < 90 ? `${subject} is ${km(officeKm)} from our Kalamassery office in a straight line. We work through calls and WhatsApp and plan visits for kick-off meetings and shoots.`
    : `${subject} is ${km(officeKm)} from our Kalamassery office in a straight line, so most of the work runs over calls, WhatsApp and shared reports, with visits planned for shoots or workshops.`;
  const names = near.map((item) => item.place.name);
  const typeFaq = {
    village: { question: `Should my business use ${place.name} or a nearby town name online?`, answer: `Use your real address, including ${place.name}, on your website and Business Profile. Then mention the town names customers use${names.length ? `, such as ${listNames(names.slice(0, 2))},` : ''} in your service areas and page copy, so you appear for searches that use either name.` },
    'census-town': { question: `Is ${place.name} a town or a village?`, answer: `${place.name} is classed as a census town: urban by census measures, but governed by a gram panchayat. For marketing, treat it like a small town market with its own Google Maps competition.` },
    taluk: { question: `Which places are in ${place.name} taluk?`, answer: neighbours.length ? `Our directory lists ${neighbours.length} indexed places in ${place.name} taluk, including ${listNames(neighbours.slice(0, 8).map((item) => item.name))}. Each has its own page with local marketing guidance.` : `${place.name} taluk is part of ${place.district} district. Browse the ${place.district} district directory for the villages and towns within it.` },
    town: { question: `How far around ${place.name} should my ads reach?`, answer: `Start with the area you can serve well, often a radius that covers ${place.name} and its surrounding villages. Compare enquiries by area after a few weeks${names.length ? `, then decide whether to extend to ${listNames(names.slice(0, 2))}` : ''}.` },
  }[place.type] || { question: `Should I target ${place.name} or the wider town around it?`, answer: `Both. Name ${place.name} on your website and Business Profile for people searching nearby, and include ${names.length ? listNames(names.slice(0, 2)) : 'the surrounding town'} in your service areas and campaigns for people who search more broadly.` };
  const faqs = [
    { question: `Do you work with businesses in ${label}?`, answer: `Yes. ${officeText} This page describes a service area, not a branch office.` },
    ...(names.length ? [{ question: `Which nearby areas should a ${place.name} business target?`, answer: `Start with ${place.name} itself and the towns customers already travel to, such as ${listNames(names)}. Measure enquiries from each area before increasing spend, and only list areas you can actually serve.` }] : []),
    typeFaq,
    ...(district ? [district.faqs[1]] : []),
  ];
  // The longest version that fits a search result snippet.
  const description = [
    names.length && `Digital marketing in ${label}, ${place.district} district: local SEO, Google and Meta ads and websites to reach customers in ${label} and nearby ${names[0]}.`,
    `Digital marketing in ${label}, ${place.district} district: local SEO, Google and Meta ads and websites to reach customers in and around ${label}.`,
    `Digital marketing in ${label}, ${place.district}: local SEO, Google and Meta ads and websites for local businesses.`,
  ].find((text) => text && text.length <= 170) || `Digital marketing in ${label}: local SEO, ads and websites from AdSquirrel.`;
  return {
    description,
    intro: `${label} is ${kind} in ${where}. We help local businesses here get found on Google and Maps, reach nearby customers with Meta and Google ads, and turn interest into calls, WhatsApp messages and visits.`,
    about,
    economy: district ? `${label} is part of the wider ${place.district} district economy. ${district.economy}` : undefined,
    marketing: marketingNote(place, near),
    office: officeText,
    seasons: district?.seasons || [],
    industries,
    near,
    measured,
    neighbours: neighbours.slice(0, 16),
    neighbourCount: neighbours.length,
    talukTown: talukTown(place),
    districtSlug: placesBySlug.has(districtSlug(place)) ? districtSlug(place) : undefined,
    faqs,
  };
}
