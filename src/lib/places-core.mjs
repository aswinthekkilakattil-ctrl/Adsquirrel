// Place records, indexing and distances, kept free of site.mjs so that both the catalog and the
// page-copy helpers can use them without an import cycle.
import placesData from '../data/places.json' with { type: 'json' };
import { classifyPlaces } from './indexing.mjs';
import { localNotes } from './local.mjs';
import { vypin } from './priority-places.mjs';

export const places = [...placesData, vypin];
export const placesBySlug = new Map(places.map((place) => [place.slug, place]));
export const { indexable: indexablePlaceSlugs, canonicalOf } = classifyPlaces(places, new Set(Object.keys(localNotes)));
export const isIndexablePlace = (place) => indexablePlaceSlugs.has(place.slug);
export const indexablePlaces = places.filter(isIndexablePlace);

export const hasPosition = (place) => Number.isFinite(place?.latitude) && Number.isFinite(place?.longitude);
export function distanceKm(from, to) {
  if (!hasPosition(from) || !hasPosition(to)) return undefined;
  const radians = (degrees) => degrees * Math.PI / 180;
  const a = Math.sin(radians(to.latitude - from.latitude) / 2) ** 2 + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(radians(to.longitude - from.longitude) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}
export const office = placesBySlug.get('kalamassery');
export const officeDistanceKm = (place) => distanceKm(office, place);
