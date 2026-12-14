import { places, industries, combinations, placeIndexing } from '../../lib/catalog.mjs';
import { priorityPlaceSlugs } from '../../lib/priority-places.mjs';
export const prerender = true;
export function GET() {
  return new Response(JSON.stringify({
    priorityPlaceSlugs,
    places: places.map((place) => {
      const { name, slug, district, type, aliases, latitude, longitude } = place;
      const { canonicalPath } = placeIndexing(place);
      return { name, slug, district, type, canonicalPath, ...(aliases?.length ? { aliases } : {}), ...(typeof latitude === 'number' && typeof longitude === 'number' ? { latitude, longitude } : {}) };
    }),
    industries: industries.map(({ name, slug, description, audience, services }) => ({ name, slug, description, audience, services })),
    combinations: combinations.map(({ place, industry }) => ({ place: place.slug, industry: industry.slug })),
  }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
