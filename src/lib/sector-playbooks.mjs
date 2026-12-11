// How each group of industries is usually marketed: how customers choose, the channels that tend to
// work, what to measure, the mistakes we most often fix, and common questions. Industry pages combine
// this with the category's own description, audience and intent from industries.json.
const playbooks = {
  health: {
    label: 'Healthcare',
    slugs: ['healthcare', 'dental-clinics', 'ayurveda', 'pharmacies', 'diagnostic-labs', 'physiotherapy', 'veterinary-clinics'],
    journey: 'Patients rarely choose on price alone. They search for a symptom or treatment, check who the doctor is, how far the clinic is, the timings and whether they can book, then read reviews before they call. Trust is built by specific, accurate information, not by promises.',
    channels: [
      ['Google Business Profile', 'Most patients find a clinic on Maps. Correct timings, departments, photographs and replies to reviews decide who gets the call.'],
      ['Treatment and doctor pages', 'One page per treatment or specialty, with who it is for, what happens and how to book, answers the questions patients search.'],
      ['Google search ads', 'Useful for high-intent searches such as a specialty near a town, with calls and bookings tracked.'],
      ['Awareness content', 'Short videos explaining procedures or preventive care build familiarity, within the rules on medical advertising.'],
    ],
    measure: ['Calls and WhatsApp messages from Maps and the website', 'Appointment requests by treatment', 'Cost per booked appointment, not per click', 'Review volume and rating over time'],
    mistakes: ['Advertising claims that medical advertising rules do not allow, such as guaranteed cures', 'Doctor timings that differ between Google, the website and the clinic', 'A single generic page for every treatment'],
    faqs: (name) => [
      { question: `Are there rules for advertising ${name}?`, answer: 'Yes. Medical and pharmacy advertising in India is regulated, and the platforms have their own healthcare policies. We avoid outcome guarantees and before-and-after claims, and keep content factual.' },
      { question: 'Should we ask patients for Google reviews?', answer: 'You can invite every patient to leave honest feedback, but you should not offer incentives or filter who is asked. Replying politely to all reviews, without sharing medical details, builds trust.' },
    ],
  },
  hospitality: {
    label: 'Travel and hospitality',
    slugs: ['hotels', 'resorts', 'homestays', 'houseboats', 'travel-agencies', 'tour-operators'],
    journey: 'Travellers compare several options across booking platforms, Google and Instagram, often weeks ahead. They look for photographs that match reality, the total price, location and access, cancellation terms and recent reviews. A direct booking needs to feel as safe and easy as booking through a platform.',
    channels: [
      ['Direct booking website', 'Clear room or package pages, prices or rate guidance and a simple booking or enquiry flow reduce commission costs.'],
      ['Google Business Profile and Hotel listings', 'Accurate location, photographs and review replies influence travellers searching on Maps.'],
      ['Instagram and short video', 'Reels show the experience in a way listings cannot, and help travellers imagine the stay.'],
      ['Search ads in source markets', 'Target the cities your guests travel from, timed to their holiday planning.'],
    ],
    measure: ['Confirmed direct bookings and their value', 'Enquiry-to-booking rate', 'Share of bookings from direct channels compared with platforms', 'Cancellations by campaign'],
    mistakes: ['Old or heavily edited photographs that create disappointment', 'No clear price, so travellers leave to check elsewhere', 'Advertising only to the local district instead of where guests come from'],
    faqs: (name) => [
      { question: `Can ${name} reduce dependence on booking platforms?`, answer: 'Usually partly. Platforms remain useful for discovery, but a strong website, a good Business Profile and campaigns for repeat and referred guests can shift a share of bookings to direct.' },
      { question: 'When should we run campaigns?', answer: 'Before guests plan, not when they arrive. For Kerala’s main season, planning and booking often start weeks or months ahead, so campaigns should start early.' },
    ],
  },
  food: {
    label: 'Food and dining',
    slugs: ['restaurants', 'bakeries', 'cafes', 'catering', 'cloud-kitchens'],
    journey: 'Most food decisions are quick and local. People search “near me”, look at photographs, the menu, the rating and opening hours, then call, order or get directions. For catering, the decision is slower and depends on menus, capacity and price per plate.',
    channels: [
      ['Google Maps', 'Menu, hours, photographs and reviews on your Business Profile drive most walk-ins and calls.'],
      ['Instagram reels', 'Short videos of signature dishes and the space give people a reason to choose you.'],
      ['Delivery platforms and direct ordering', 'Platforms bring reach, while WhatsApp or website ordering helps repeat customers order without commission.'],
      ['Local Meta ads', 'Small radius campaigns for launches, festival menus and offers.'],
    ],
    measure: ['Calls, direction requests and orders from Maps', 'Direct orders compared with platform orders', 'Catering enquiries by event type', 'Review rating and volume'],
    mistakes: ['Out-of-date menus and holiday hours on Google', 'Food photographs that do not match what is served', 'Running ads across a radius the kitchen cannot deliver to'],
    faqs: (name) => [
      { question: `What matters most for ${name} on Google Maps?`, answer: 'Correct hours, a current menu, good photographs, the right categories and regular replies to reviews. These are often more valuable than paid ads.' },
      { question: 'Do restaurants need a website?', answer: 'A simple, fast site with the menu, location, hours and ordering or booking links helps customers and supports your Maps listing. It does not need to be large.' },
    ],
  },
  education: {
    label: 'Education and training',
    slugs: ['education', 'schools', 'colleges', 'training-institutes', 'ielts-coaching', 'study-abroad', 'edtech', 'driving-schools'],
    journey: 'Education decisions are researched and often involve parents. Students compare courses, fees, faculty, results, schedules and location, read reviews, and usually speak to the institution before enrolling. Decisions cluster around admission and exam cycles.',
    channels: [
      ['Course and programme pages', 'One page per course with syllabus, duration, fees or fee guidance, batch timings and outcomes answers what people search for.'],
      ['Google search ads', 'High-intent searches for a course in a town convert well when they lead to the right course page.'],
      ['Meta lead campaigns', 'Useful ahead of admission windows, with fast follow-up by phone or WhatsApp.'],
      ['Video and student stories', 'Classroom walkthroughs and genuine student experiences build trust with parents.'],
    ],
    measure: ['Enquiries by course', 'Counselling calls and campus visits booked', 'Admissions by campaign', 'Cost per admission, not per lead'],
    mistakes: ['Pushing campaigns only after the admission window has started', 'Leads followed up too slowly to be useful', 'Unverifiable claims about results or placements'],
    faqs: (name) => [
      { question: `When should ${name} start admission campaigns?`, answer: 'Several weeks before the decision window. Build pages and creative first, start with smaller budgets to learn, then increase spend as the window opens.' },
      { question: 'How do we improve lead quality?', answer: 'Ask a few qualifying questions in forms, show fees or fee ranges clearly, follow up within hours, and tell us which leads enrolled so campaigns can be adjusted.' },
    ],
  },
  retail: {
    label: 'Retail and shops',
    slugs: ['retail', 'jewellery', 'fashion', 'boutiques', 'furniture', 'hardware-stores', 'paint-stores', 'tiles-sanitaryware', 'home-appliances', 'electronics', 'mobile-stores', 'supermarkets', 'grocery-stores', 'pet-stores', 'sports-businesses', 'ecommerce'],
    journey: 'Shoppers compare range, price, availability and trust. Many check a store on Google or Instagram before they visit, or message to ask if a product is in stock. Big purchases such as jewellery, furniture and appliances involve several visits and family discussion.',
    channels: [
      ['Google Business Profile', 'Hours, products, photographs and reviews bring store visits and calls.'],
      ['Instagram and WhatsApp catalogues', 'New arrivals and collections shown where customers already browse, with WhatsApp for questions and orders.'],
      ['Meta and Google ads around occasions', 'Festivals, weddings and sales periods are when most retail budgets earn their keep.'],
      ['Online store', 'Worth it when you can deliver reliably and keep stock and prices updated.'],
    ],
    measure: ['Direction requests and calls from Maps', 'WhatsApp enquiries by product or collection', 'Store visits or sales during campaign periods', 'Online orders and return rates'],
    mistakes: ['Starting festival campaigns too late to learn what works', 'Instagram posts with no prices, sizes or way to ask', 'An online store with stock that does not match the shop'],
    faqs: (name) => [
      { question: `Can online marketing bring footfall to ${name}?`, answer: 'Yes. A complete Google Business Profile, local ads and Instagram content with a clear call to visit or message all lead to store visits. We track direction requests and calls as signals.' },
      { question: 'Should we sell online?', answer: 'Only if you can keep stock, prices and delivery reliable. Many shops start with WhatsApp ordering and a product catalogue before building a full online store.' },
    ],
  },
  wellness: {
    label: 'Beauty, wellness and fitness',
    slugs: ['beauty-salons', 'spas', 'gyms', 'fitness-coaches'],
    journey: 'Customers choose a salon, spa or gym they can reach easily, that looks clean and professional, and that has trustworthy reviews and clear prices. Visuals matter more than in most sectors, and many first visits come from an offer or a friend’s recommendation.',
    channels: [
      ['Instagram', 'Before-and-after work (with consent), the space and the team show what customers can expect.'],
      ['Google Business Profile', 'Services, prices, hours and reviews decide nearby searches.'],
      ['Online booking or WhatsApp', 'Make it easy to book a slot without a phone call.'],
      ['Local Meta ads', 'Introductory offers within a small radius and reminders for regular customers.'],
    ],
    measure: ['Bookings and trial sign-ups by campaign', 'Repeat visits and memberships', 'Cost per new customer', 'Review rating and volume'],
    mistakes: ['No prices, so people leave to ask elsewhere', 'Offers that attract one-time visitors without a plan for return visits', 'Using client photographs without consent'],
    faqs: (name) => [
      { question: `Which platform works best for ${name}?`, answer: 'Instagram for showing the work and Google Maps for nearby searches. Most businesses need both, with WhatsApp or online booking to turn interest into appointments.' },
      { question: 'Do introductory offers work?', answer: 'They can bring first visits, but measure how many people return. Offers that lead to a package or membership are usually more valuable than one-off discounts.' },
    ],
  },
  home: {
    label: 'Property, construction and home services',
    slugs: ['real-estate', 'interior-design', 'architecture', 'builders', 'contractors', 'solar', 'electrical-services', 'plumbing'],
    journey: 'These are high-value, high-trust decisions. Buyers look for proof: completed projects, approvals, clear scope and cost guidance, and someone they can talk to. Many families involve relatives, including those working abroad, and take weeks or months to decide.',
    channels: [
      ['Project portfolio and service pages', 'Real projects with locations, scope and photographs are the strongest evidence you can offer.'],
      ['Google search ads and local SEO', 'Capture people searching for a service or property in a specific area.'],
      ['Meta and YouTube video', 'Walkthroughs and progress videos reach buyers, including families overseas.'],
      ['WhatsApp follow-up', 'Fast, organised follow-up with brochures, plans and site visit bookings.'],
    ],
    measure: ['Qualified enquiries by project or service', 'Site visits or consultations booked', 'Cost per qualified lead and per sale', 'Enquiries from overseas audiences'],
    mistakes: ['Stock photographs instead of your own projects', 'No indication of cost, leading to many unqualified enquiries', 'Leads collected but not followed up within a day'],
    faqs: (name) => [
      { question: `How do ${name} get better-quality leads?`, answer: 'Show real projects, give cost guidance or ranges, ask qualifying questions in forms, and follow up quickly. Share which leads progressed so campaigns can be adjusted toward them.' },
      { question: 'Can we reach Malayali buyers working abroad?', answer: 'Yes. Meta, Google and YouTube campaigns can target Malayali audiences in the Gulf and elsewhere, with video walkthroughs and online meetings for follow-up.' },
    ],
  },
  services: {
    label: 'Local services',
    slugs: ['repair-services', 'cleaning-services', 'laundry', 'pest-control', 'security-services', 'packers-movers'],
    journey: 'Customers usually need help soon. They search for the service with a town name or “near me”, check reviews and whether you cover their area, and call the first business that looks reliable and answers.',
    channels: [
      ['Google Business Profile', 'Service areas, hours and reviews decide who gets the call for urgent searches.'],
      ['Google search ads', 'Call-focused ads during working hours, limited to the areas you serve.'],
      ['Service pages', 'One page per service with what is included, pricing guidance and areas covered.'],
      ['WhatsApp', 'Quick quotes with photographs from the customer save site visits.'],
    ],
    measure: ['Calls and WhatsApp enquiries by service and area', 'Answered versus missed calls', 'Jobs booked by campaign', 'Cost per booked job'],
    mistakes: ['Missed calls during ad hours', 'Advertising across areas you cannot reach quickly', 'No pricing guidance at all'],
    faqs: (name) => [
      { question: `How do ${name} get more calls from Google?`, answer: 'Complete your Business Profile with the right categories and service areas, collect reviews from real customers, and run call ads only during the hours someone can answer.' },
      { question: 'Should we show prices?', answer: 'Starting prices or ranges help customers decide and reduce calls from people outside your budget range.' },
    ],
  },
  automotive: {
    label: 'Automotive',
    slugs: ['automotive', 'car-dealerships', 'used-cars', 'car-rentals', 'car-workshops', 'bike-dealerships'],
    journey: 'Vehicle buyers research models, prices, finance and stock online before visiting. Service customers want trustworthy workshops nearby with clear pricing and pickup options. Rental customers compare availability, price and terms.',
    channels: [
      ['Stock and service pages', 'Accurate, current listings with prices or price guidance and photographs.'],
      ['Google search and Maps', 'Model, service and rental searches with a town name show high intent.'],
      ['Meta and YouTube video', 'Walkarounds and test-drive videos build interest in specific vehicles.'],
      ['WhatsApp', 'Quick answers about stock, finance and service slots.'],
    ],
    measure: ['Test drives and showroom visits booked', 'Service bookings by campaign', 'Enquiries by model or vehicle', 'Cost per sale or booking'],
    mistakes: ['Listings for vehicles already sold', 'Hidden prices that make buyers leave', 'Slow replies to finance and stock questions'],
    faqs: (name) => [
      { question: `What online marketing works for ${name}?`, answer: 'Current stock or service information, a strong Google Business Profile, search ads for high-intent queries and video for specific vehicles. Fast WhatsApp replies turn interest into visits.' },
      { question: 'Should we advertise specific vehicles or the brand?', answer: 'Specific vehicles and offers usually bring more measurable enquiries. Brand campaigns help over time but are harder to tie to sales.' },
    ],
  },
  industrial: {
    label: 'Manufacturing, trade and logistics',
    slugs: ['manufacturing', 'rubber', 'plastics', 'metal-fabrication', 'machinery', 'food-processing', 'packaging', 'printing', 'exporters', 'wholesalers', 'logistics', 'warehousing', 'maritime', 'waste-management', 'recycling'],
    journey: 'B2B buyers, procurement teams and engineers compare suppliers on specifications, capacity, certifications, lead times and reliability. Several people are involved, and decisions take weeks. They expect to find detailed information before they contact you.',
    channels: [
      ['Product and capability pages', 'Specifications, model numbers, certifications, capacity and industries served, so buyers can shortlist you.'],
      ['Search engine optimisation', 'Buyers search for specific products and specifications; detailed pages capture those searches over time.'],
      ['LinkedIn and Google ads', 'Reach procurement and technical roles in target industries and regions.'],
      ['Quote and enquiry workflow', 'Forms that capture product, quantity and delivery location make follow-up faster.'],
    ],
    measure: ['Quote requests by product and region', 'Qualified enquiries from target industries', 'Enquiry-to-order conversion', 'Organic search traffic to product pages'],
    mistakes: ['A brochure website with no specifications', 'PDF catalogues that search engines and phones handle poorly', 'Enquiries without product or quantity details'],
    faqs: (name) => [
      { question: `Does digital marketing work for ${name}?`, answer: 'Yes, when it gives buyers the detail they need. Specification pages, good search visibility and targeted LinkedIn or Google campaigns bring enquiries from buyers you would not otherwise reach.' },
      { question: 'Can you help us reach export buyers?', answer: 'Yes. We build English product and capability pages and target importers and distributors in the regions you sell to.' },
    ],
  },
  produce: {
    label: 'Agriculture, food produce and traditional products',
    slugs: ['seafood', 'spices', 'coir', 'handloom', 'agriculture', 'organic-farms', 'plant-nurseries', 'dairy'],
    journey: 'Buyers range from households to retailers and importers. Direct customers want proof of origin, quality and freshness, and simple ordering and delivery. Trade buyers want grades, certifications, volumes and reliable supply.',
    channels: [
      ['Product pages with origin stories', 'Where and how the product is grown or made, with grades and certifications.'],
      ['Instagram and video', 'Show the farm, the process and the people behind the product.'],
      ['WhatsApp ordering or an online store', 'Simple ordering for repeat customers and buyers outside Kerala.'],
      ['B2B search and trade listings', 'For wholesale and export buyers comparing suppliers.'],
    ],
    measure: ['Orders and repeat orders', 'Trade enquiries by product', 'Delivery issues and returns', 'Cost per order'],
    mistakes: ['No delivery or shipping information', 'Generic claims such as “pure” or “organic” without certification', 'Selling outside Kerala without packaging and shelf-life planning'],
    faqs: (name) => [
      { question: `Can ${name} sell directly to customers across India?`, answer: 'Yes, with reliable packaging and delivery. A simple store or WhatsApp ordering, supported by Instagram and search, is a practical start.' },
      { question: 'Can we call our product organic?', answer: 'In India, products sold as organic need certification under the applicable standards. Describe your practices accurately if you are not certified.' },
    ],
  },
  professional: {
    label: 'Professional services',
    slugs: ['financial-advisors', 'accounting', 'insurance', 'legal-services', 'recruitment', 'software', 'saas', 'coworking'],
    journey: 'Clients choose professionals they trust. They look for expertise in their specific problem, credentials, a clear process and an easy first conversation. Referrals still matter, and most people check the website and reviews before making contact.',
    channels: [
      ['Expertise pages and guides', 'Clear explanations of the problems you solve, written for clients rather than peers.'],
      ['Search engine optimisation', 'People search for specific services and questions; useful answers build trust.'],
      ['LinkedIn', 'For business clients, consistent posts and targeted campaigns build credibility.'],
      ['Google search ads', 'For specific, high-intent service searches in your area.'],
    ],
    measure: ['Consultation requests by service', 'Qualified leads and conversion to clients', 'Organic traffic to service and guide pages', 'Cost per client acquired'],
    mistakes: ['Vague pages that do not explain the process or who it is for', 'Promising outcomes that professional rules do not allow', 'No easy way to book a first conversation'],
    faqs: (name) => [
      { question: `Are there advertising restrictions for ${name}?`, answer: 'Some professions, such as law and regulated financial services, have rules on advertising and solicitation. We plan content and campaigns within the rules that apply to you.' },
      { question: 'Does content marketing work for professional services?', answer: 'Yes. Clear answers to common client questions help people find you, understand your approach and feel confident contacting you.' },
    ],
  },
  events: {
    label: 'Events, weddings and creative services',
    slugs: ['photography', 'wedding-services', 'event-management', 'media-production'],
    journey: 'Clients judge creative work by your portfolio and reviews, then compare style, availability and packages. Weddings and large events are booked months ahead, often with family involvement.',
    channels: [
      ['Portfolio website', 'Your best, recent work organised by event or style, with packages and an enquiry form.'],
      ['Instagram and YouTube', 'Reels and highlight films are where couples and clients discover creative teams.'],
      ['Google Business Profile', 'Reviews and photographs for people searching locally.'],
      ['Meta ads', 'Showcase work to people planning events in your area and season.'],
    ],
    measure: ['Enquiries with event date and type', 'Consultations booked', 'Bookings by campaign', 'Enquiry-to-booking rate'],
    mistakes: ['A portfolio that is hard to browse on a phone', 'No starting prices, leading to many mismatched enquiries', 'Missing the planning window for wedding season'],
    faqs: (name) => [
      { question: `How far ahead should ${name} advertise?`, answer: 'Many weddings and events are planned months ahead, so campaigns should run before the planning window, not just before the date.' },
      { question: 'Should we show package prices?', answer: 'Starting prices or package ranges help clients self-select and save time on enquiries that will not book.' },
    ],
  },
  community: {
    label: 'Nonprofits and community organisations',
    slugs: ['nonprofits'],
    journey: 'Supporters, volunteers and partners want to understand what you do, who benefits, and how their help is used. Trust and transparency come before any request for support.',
    channels: [
      ['Clear impact pages', 'What you do, where, for whom, with stories and reports.'],
      ['Social media', 'Regular updates from the field build a community of supporters.'],
      ['Email and WhatsApp updates', 'Keep supporters informed and involved.'],
      ['Google Ad Grants', 'Eligible nonprofits may qualify for free search advertising through Google’s programme.'],
    ],
    measure: ['Volunteer and donor sign-ups', 'Donations by channel', 'Event participation', 'Newsletter and community growth'],
    mistakes: ['No visible information about registration and how funds are used', 'Asking for support before explaining impact', 'Irregular updates that let supporters drift away'],
    faqs: (name) => [
      { question: `Can ${name} advertise for free on Google?`, answer: 'Eligible registered nonprofits can apply for Google Ad Grants, which provides search advertising credit. Eligibility and rules are set by Google.' },
      { question: 'What should a nonprofit website include?', answer: 'Your mission, the work you do, the people it helps, registration details, reports or updates, and clear ways to volunteer or donate.' },
    ],
  },
};

const bySlug = new Map(Object.values(playbooks).flatMap((playbook) => playbook.slugs.map((slug) => [slug, playbook])));
export const getPlaybook = (industry) => industry && bySlug.get(industry.slug);
export const playbookSlugs = bySlug;
