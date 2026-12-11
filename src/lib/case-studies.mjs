export const caseStudies = [
  {
    slug: 'mockapp',
    client: 'MockApp.in',
    sector: 'Education technology',
    title: 'Helping students find the right mock exam',
    description: 'How MockApp.in connects exam discovery, free mock tests and explanations of post-test analytics, with a separate path for institutions.',
    goal: 'MockApp.in serves students preparing for competitive exams and institutions running assessments. Each audience needs to understand a different workflow before committing to the platform.',
    work: [
      'Dedicated exam and mock-test pages help students find practice by exam and understand what they can do before signing up.',
      'The analysis guide explains what students see after a mock, including how to identify weaker topics and decide what to revise.',
      'A separate institutions page covers online tests and paper-based OMR workflows so administrators can evaluate the tools relevant to them.',
    ],
    outcome: 'A student can discover a mock, see how the analysis works, and start practising. An institution can evaluate its own assessment workflow through a dedicated page.',
    sources: [
      { label: 'MockApp exam discovery', href: 'https://mockapp.in/home' },
      { label: 'MockApp analysis walkthrough', href: 'https://mockapp.in/how-it-works' },
      { label: 'MockApp for institutions', href: 'https://mockapp.in/institutions' },
    ],
    services: ['seo', 'website-design'],
    places: [],
  },
  {
    slug: 'urja-earthing-solutions',
    client: 'Urja Earthing Solutions',
    sector: 'Industrial products · Chalakudy',
    title: 'Turning a technical catalogue into a quote workflow',
    description: 'A website and catalogue rebuild for a Chalakudy-based earthing supplier, with product specifications, quote enquiries and a plan to preserve legacy links.',
    goal: 'Installers and procurement teams need to identify the right earthing or lightning-protection product by model and specification before asking for a quote. The legacy WordPress catalogue had product details spread across individual pages.',
    work: [
      'Audited the public WordPress catalogue and mapped the existing product, category and contact URLs for migration.',
      'Imported product names, model references, specifications and images into a structured catalogue that staff can maintain.',
      'Built a product enquiry workflow that supplies the selected product as context when a buyer requests a quote.',
    ],
    outcome: 'The rebuild gives buyers a route from product specification to a quote request and gives staff a maintained source for the catalogue. This case study describes the rebuild and migration work.',
    sources: [{ label: 'Urja Earthing Solutions website', href: 'https://urjaearthingsolutions.com/' }],
    services: ['website-design', 'seo'],
    places: ['chalakudy'],
  },
  {
    slug: 'keraladeco-contracting',
    client: 'KeralaDeco Contracting',
    sector: 'Construction · Kodungallur',
    title: 'Connecting local construction searches to project evidence',
    description: 'Service pages, a project portfolio and practical cost guidance for a Kodungallur contractor serving Thrissur and Ernakulam.',
    goal: 'A prospective homeowner wants to know whether the contractor handles their project, works in their area and can show comparable work before they request a consultation.',
    work: [
      'Organised the site around distinct services, including home construction, commercial work, renovation and finishing.',
      'Made project examples such as Court Complex Kodungallur and Mathilakam Block Panchayat Convention Hall easy to find alongside service information.',
      'Added location information, cost guidance and a consultation route so buyers can assess scope and prepare a more specific brief.',
    ],
    outcome: 'Visitors can check services and service areas, inspect related projects, and request a consultation. The published service and project pages provide concrete examples of the work.',
    sources: [
      { label: 'KeralaDeco services', href: 'https://www.keraladecocontracting.com/services' },
      { label: 'KeralaDeco projects and consultation', href: 'https://www.keraladecocontracting.com/' },
    ],
    services: ['seo', 'website-design'],
    places: ['kodungallur-thrissur', 'mathilakam'],
  },
];

export const caseStudyPath = (study) => study ? `/work/${study.slug}/` : '/work/';
export const caseStudiesUpdated = '2026-12-11';
