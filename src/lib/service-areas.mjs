// The towns AdSquirrel serves in Central Kerala. Each has one page that targets "digital marketing agency in
// <town>"; the two hubs (Kochi for Ernakulam, Thrissur for Thrissur) link to every town in their district and
// every town links back to its hub. These are areas we serve: the only office is in Kalamassery.
// Data only, so site.mjs can use it for schema without an import cycle.
export const serviceAreaTowns = [
  {
    district: 'Ernakulam', hub: 'kochi', districtSlug: 'ernakulam-district',
    towns: [
      ['kochi', 'Kochi'], ['edappally', 'Edappally'], ['kakkanad-ernakulam', 'Kakkanad'], ['kalamassery', 'Kalamassery'],
      ['aluva-ernakulam', 'Aluva'], ['angamaly', 'Angamaly'], ['perumbavoor', 'Perumbavoor'], ['north-paravur', 'North Paravur'],
      ['thrippunithura', 'Thrippunithura'], ['muvattupuzha-ernakulam', 'Muvattupuzha'], ['kothamangalam-ernakulam', 'Kothamangalam'], ['piravom', 'Piravom'],
    ].map(([slug, name]) => ({ slug, name })),
  },
  {
    district: 'Thrissur', hub: 'thrissur', districtSlug: 'thrissur-district',
    towns: [
      ['thrissur', 'Thrissur'], ['chalakudy', 'Chalakudy'], ['irinjalakuda', 'Irinjalakuda'], ['kodungallur-thrissur', 'Kodungallur'],
      ['guruvayur', 'Guruvayur'], ['kunnamkulam-thrissur', 'Kunnamkulam'], ['chavakkad-thrissur', 'Chavakkad'], ['wadakkancherry', 'Wadakkancherry'],
      ['thriprayar', 'Thriprayar'], ['mala', 'Mala'],
    ].map(([slug, name]) => ({ slug, name })),
  },
];
export const serviceAreaBySlug = new Map(serviceAreaTowns.flatMap((group) => group.towns.map((town) => [town.slug, { ...town, ...group, towns: undefined }])));

// Location pages merged into another page with a permanent redirect (see vercel.json). They are not built,
// not in the sitemap, and every internal link goes straight to the target.
// Ernakulam city is the centre of Kochi; one page now covers both names.
export const redirectedPlaces = new Map([['ernakulam-ernakulam', 'kochi']]);
export const locationHref = (slug) => `/locations/${redirectedPlaces.get(slug) || slug}/`;
