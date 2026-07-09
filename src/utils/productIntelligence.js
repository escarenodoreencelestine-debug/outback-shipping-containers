import { getContainerSpecs, STANDARD_SPECS, CONDITION_INFO } from '@/utils/containerSpecs';
import { getProductBadges } from '@/utils/productBadges';

const SITE_URL = 'https://outbackshippingcontainers.com';

export function getProductKind(product) {
  const text = [product.name, product.category, product.container_type, ...(product.features || [])].join(' ').toLowerCase();
  if (text.includes('home') || text.includes('house') || text.includes('dwelling') || text.includes('cabin')) return 'home';
  if (text.includes('office')) return 'office';
  if (text.includes('pool') || text.includes('swim')) return 'pool';
  if (text.includes('custom') || text.includes('modular') || text.includes('build-out') || text.includes('buildout')) return 'custom';
  return 'container';
}

export function isContainerHome(product) {
  return getProductKind(product) === 'home';
}

export function requiresDrawings(product) {
  const kind = getProductKind(product);
  return kind === 'home' || kind === 'custom';
}

const KIND_LABELS = {
  home: 'Container Home',
  office: 'Container Office',
  pool: 'Container Pool',
  custom: 'Custom Modular Build',
  container: 'Shipping Container',
};

const SIZE_LABEL = { '10FT': '10-foot', '20FT': '20-foot', '40FT': '40-foot', '45FT': '45-foot', '53FT': '53-foot' };

export function generateDescription(product) {
  const kind = getProductKind(product);
  const kindLabel = KIND_LABELS[kind];
  const sizeLabel = SIZE_LABEL[product.size] || '';
  const condition = product.condition || 'New';
  const condInfo = CONDITION_INFO[condition] || CONDITION_INFO['New'];
  const features = product.features || [];
  const name = product.name;

  const overview = `${name} is a ${condition.toLowerCase()} ${sizeLabel} ${kindLabel.toLowerCase()} engineered by Outback Shipping Containers for ${kind === 'container' ? 'secure storage and transport' : kind === 'home' ? 'comfortable, efficient living' : kind === 'office' ? 'productive modular workspace' : kind === 'pool' ? 'premium backyard recreation' : 'versatile custom use'}. ${condInfo.desc} Every unit is inspected, certified, and prepared to deliver reliable performance across residential, commercial, and industrial applications.`;

  const primaryUses = {
    home: ['Full-time residence or accessory dwelling unit (ADU)', 'Guest house or backyard cabin', 'Vacation or rental property', 'Off-grid living with solar compatibility', 'Tiny home and minimalist lifestyle'],
    office: ['Remote-work backyard office', 'On-site construction office', 'Studio or creative workspace', 'Clinic or field office', 'Satellite branch office'],
    pool: ['Backyard swimming pool', 'Plunge pool and spa', 'Rooftop or compact urban pool', 'Event and hospitality feature', 'Therapy and wellness pool'],
    custom: ['Bespoke modular structure to your specifications', 'Retail or pop-up space', 'Workshop or garage', 'Specialty commercial facility', 'Multi-container复合 structure'],
    container: ['On-site secure storage', 'Construction site storage', 'Inventory and equipment warehousing', 'Transport and cargo', 'Workshop, garage, or utility enclosure'],
  }[kind];

  const benefits = {
    home: ['Faster build timeline than traditional construction', 'Lower foundation and site costs', 'Energy-efficient with proper insulation', 'Portable and relocatable', 'Durable corten-steel structure rated for decades', 'Customizable floor plans and finishes'],
    office: ['Turnkey workspace in weeks, not months', 'Lower cost than commercial lease build-out', 'Relocatable as your needs change', 'Quiet, insulated, climate-controlled interior', 'Professional exterior and branded finish', 'Fully wired for power, data, and HVAC'],
    pool: ['Faster installation than concrete pools', 'Steel structure resists ground movement', 'Compact footprint fits tight yards', 'Lower water and chemical usage', 'Modern industrial aesthetic', 'Relocatable if you move'],
    custom: ['Built to your exact specifications', 'Engineered for your site and use case', 'Scalable by adding containers', 'Faster than conventional builds', 'Industrial-grade durability', 'Single-source design and fabrication'],
    container: ['Weatherproof, wind & watertight security', 'Rodent-proof and vandal-resistant', 'Stackable and modular', 'Minimal maintenance required', 'Decades of service life', 'Portable and reusable'],
  }[kind];

  const construction = `${name} is built from ${sizeLabel ? sizeLabel + ' ' : ''}ISO-standard corten steel corrugated panels welded to a tubular-steel frame with eight ISO 1161 corner castings. The floor is 28mm marine-grade plywood rated for up to 40,000 lbs of distributed load. Doors are cam-lock dual-leaf shipping doors with neoprene rubber gaskets forming a wind-and-watertight seal${kind === 'home' || kind === 'office' ? '. Interior framing, insulation, drywall, electrical, and plumbing are installed to residential code where applicable' : ''}.`;

  const materials = ['Corten steel — 14-gauge corrugated walls', 'Marine plywood — 28mm tongue-and-groove floor', 'Galvanized steel corner castings — ISO 1161', 'Neoprene rubber door gaskets', 'Marine-grade enamel exterior paint', 'Anti-corrosive primer undercoat', kind === 'home' || kind === 'office' ? 'Closed-cell spray foam or R-13+ batt insulation' : 'Factory-applied rust inhibitor', kind === 'home' || kind === 'office' ? 'Moisture-resistant drywall and treated framing' : 'Steel cross-members and floor bearers'].filter(Boolean);

  const featureList = features.length > 0 ? features : (kind === 'home' ? ['Insulated walls and ceiling', 'Electrical rough-in', 'Plumbing rough-in', 'Windows and entry door', 'HVAC compatibility'] : kind === 'office' ? ['Insulation', 'Electrical and data wiring', 'HVAC ready', 'Windows', 'Lockable entry door'] : ['Wind & watertight certification', 'Lock box for high security', 'Marine vents', 'CSC plate (where applicable)']);

  const advantages = ['Backed by Outback Shipping Containers’ nationwide delivery network', 'Pre-delivery quality inspection on every unit', 'Transparent pricing with no hidden fees', 'Expert logistics and site-placement coordination', 'Financing available for qualifying projects', '48-hour delivery-issue resolution window'];

  const industries = ['Construction & contracting', 'Agriculture & farming', 'Retail & e-commerce', 'Education & government', 'Oil, gas & energy', 'Events & hospitality', 'Manufacturing & warehousing', 'Disaster relief & emergency response'];

  const residential = kind === 'container'
    ? 'Homeowners use this container for secure backyard storage, workshop space, garage overflow, and emergency preparedness. With modification it becomes a shed, studio, or accessory structure.'
    : kind === 'home'
    ? 'Designed as a livable residence or ADU — bedroom, kitchen, bath, and living areas configured to your floor plan, with utilities, insulation, and finishes for year-round comfort.'
    : kind === 'pool'
    ? 'A backyard centerpiece — compact enough for residential lots, with filtration and finishing ready for family recreation and entertaining.'
    : 'Ideal for a backyard office, studio, hobby space, or custom residential addition that adds functional square footage without a major renovation.';

  const commercial = kind === 'container'
    ? 'Businesses deploy this unit for job-site storage, inventory overflow, equipment security, and portable warehousing across multiple locations.'
    : kind === 'home'
    ? 'Used for rental income, workforce housing, remote-site accommodation, and hospitality units where fast, durable, portable shelter is required.'
    : kind === 'office'
    ? 'Serves as a satellite office, on-site project office, clinic, or branded customer-facing space — delivered turnkey and relocatable.'
    : 'Custom commercial applications include retail pop-ups, workshops, kiosks, and modular facilities scaled by stacking or joining containers.';

  return { overview, primaryUses, benefits, construction, materials, featureList, advantages, industries, residential, commercial };
}

export function generateSpecifications(product) {
  const specs = getContainerSpecs(product);
  const kind = getProductKind(product);
  const groups = [];

  groups.push({
    group: 'Dimensions',
    items: [
      { label: 'External Length', value: specs.dimensions.external_length },
      { label: 'External Width', value: specs.dimensions.external_width },
      { label: 'External Height', value: specs.dimensions.external_height },
      { label: 'Internal Length', value: specs.dimensions.internal_length },
      { label: 'Internal Width', value: specs.dimensions.internal_width },
      { label: 'Internal Height', value: specs.dimensions.internal_height },
    ],
  });

  groups.push({
    group: 'Door Opening',
    items: [
      { label: 'Door Width', value: specs.dimensions.door_width },
      { label: 'Door Height', value: specs.dimensions.door_height },
    ],
  });

  groups.push({
    group: 'Weight & Capacity',
    items: [
      { label: 'Tare Weight', value: specs.dimensions.tare_weight },
      { label: 'Max Payload', value: specs.dimensions.payload },
      { label: 'Max Gross Weight', value: specs.dimensions.max_gross },
      { label: 'Cubic Capacity', value: specs.dimensions.volume },
    ],
  });

  const buildItems = STANDARD_SPECS.map(s => ({ label: s.label, value: s.value }));
  buildItems.push({ label: 'Steel Grade', value: 'Corten A/B — high-strength corrosion-resistant steel' });
  buildItems.push({ label: 'Condition Grade', value: specs.conditionInfo.grade });
  groups.push({ group: 'Construction & Materials', items: buildItems });

  if (kind === 'home' || kind === 'office' || kind === 'custom') {
    groups.push({
      group: 'Building Systems',
      items: [
        { label: 'Insulation', value: 'Closed-cell spray foam (R-13 to R-21) or batt insulation' },
        { label: 'Electrical', value: '100A or 200A panel, outlets, lighting — NEC compliant rough-in' },
        { label: 'HVAC', value: 'Mini-split or central system compatible — dedicated circuit provided' },
        { label: 'Windows', value: kind === 'home' ? 'Double-pane low-E vinyl windows (per floor plan)' : 'Double-pane vinyl window(s)' },
        { label: 'Entry Door', value: 'Insulated steel or fiberglass entry door with deadbolt' },
        { label: 'Internet / Data', value: 'Cat6 rough-in and structured cabling' },
        ...(kind === 'home' ? [
          { label: 'Plumbing', value: 'Pex supply + ABS drain rough-in for kitchen and bath' },
          { label: 'Water System', value: 'City connection or 250–500 gal pressure-tank well system' },
          { label: 'Septic Compatibility', value: 'Compatible with standard septic or municipal sewer' },
          { label: 'Solar Compatibility', value: 'Roof load-rated for PV array; inverter conduit pre-installed' },
        ] : []),
      ],
    });
  }

  if (kind === 'pool') {
    groups.push({
      group: 'Pool Systems',
      items: [
        { label: 'Waterproofing', value: 'Industrial marine-grade epoxy + membrane liner system' },
        { label: 'Filtration', value: 'Cartridge or sand filter system with 1.5 HP pump' },
        { label: 'Plumbing', value: 'PVC supply/return + main drain rough-in' },
        { label: 'Water Capacity', value: 'Approx. 5,000–8,000 gal (size dependent)' },
        { label: 'Liner', value: 'Reinforced PVC or tiled interior finish' },
        { label: 'Heater Compatibility', value: 'Gas or electric heat-pump ready' },
      ],
    });
  }

  if (product.specifications && Object.keys(product.specifications).length > 0) {
    groups.push({
      group: 'Additional Specifications',
      items: Object.entries(product.specifications).map(([k, v]) => ({ label: k.replace(/_/g, ' '), value: String(v) })),
    });
  }

  return groups;
}

export function generateSitePrep(product) {
  const kind = getProductKind(product);
  const size = product.size || '20FT';
  const isLarge = size === '40FT' || size === '45FT' || size === '53FT';
  const intro = `Proper site preparation ensures safe delivery and long-term performance of your ${product.name}. Follow these requirements before your scheduled delivery date.`;

  const requirements = [
    { label: 'Ground Requirements', value: 'Level, well-drained, firm surface free of soft soil or standing water' },
    { label: 'Concrete Pad', value: kind === 'home' || kind === 'pool' ? 'Recommended — 4"–6" reinforced concrete slab on compacted base' : 'Optional — 4" slab or pre-cast pads at corner castings' },
    { label: 'Gravel Option', value: '6" compacted crushed-stone base acceptable for storage containers' },
    { label: 'Leveling', value: 'Use corner plates, concrete blocks, or adjustable jacks — max 1" out of level across container' },
    { label: 'Minimum Access Width', value: isLarge ? '14 feet clear width' : '12 feet clear width' },
    { label: 'Delivery Clearance', value: isLarge ? '75 feet straight approach + 18 feet overhead clearance' : '60 feet straight approach + 14 feet overhead clearance' },
    { label: 'Turning Radius', value: isLarge ? '60-foot turning radius for truck + trailer' : '40-foot turning radius' },
    { label: 'Crane Requirements', value: kind === 'pool' || isLarge ? 'Crane recommended for placement (site-dependent)' : 'Not required with tilt-bed delivery' },
    { label: 'Forklift Requirements', value: 'Pockets accessible at base — 15,000 lb capacity forklift for 40FT+' },
    { label: 'Foundation Recommendation', value: kind === 'home' ? 'Engineered foundation per local code — strip footing or slab-on-grade' : 'Corner supports or continuous footing to prevent settling' },
    { label: 'Utility Planning', value: kind === 'home' || kind === 'office' ? 'Coordinate electrical, water, and drain connections before unit placement' : 'Not applicable for storage use' },
  ];

  const notes = kind === 'home' || kind === 'office'
    ? 'Schedule utility rough-ins to coincide with placement. Confirm permits and inspections with your local building department before delivery.'
    : 'Remove overhead obstructions (power lines, branches) and ensure the truck can leave the site after unloading. Our logistics team confirms access during scheduling.';

  return { intro, requirements, notes };
}

export function generatePlansDrawings(product) {
  if (!requiresDrawings(product)) return null;
  return [
    { name: 'Floor Plans', desc: 'Dimensioned layout of each level showing rooms, doors, and traffic flow.', key: 'floor-plan' },
    { name: 'Roof Plan', desc: 'Roof structure, drainage, and any PV or mechanical placements.' },
    { name: 'Elevation Drawings', desc: 'All four exterior elevations with finishes and openings.' },
    { name: 'Structural Drawings', desc: 'Steel frame, reinforcing, and connection details stamped for permit.', key: 'structural' },
    { name: 'Plumbing Layout', desc: 'Supply, drain, and vent routing for kitchen and bath.', key: 'plumbing' },
    { name: 'Electrical Layout', desc: 'Panel, circuits, outlets, lighting, and device locations.', key: 'electrical' },
    { name: 'HVAC Layout', desc: 'Equipment, ducting/conduit, and thermostat placement.' },
    { name: 'Utility Layout', desc: 'Service entry, meter, and main distribution.' },
    { name: 'Foundation Drawings', desc: 'Engineered foundation sized to soil bearing capacity.' },
    { name: 'Site Plan', desc: 'Setback, access, and utility tie-in on the subject parcel.' },
    { name: 'Window & Door Schedule', desc: 'Sizes, types, and glazing specs for every opening.' },
    { name: 'Construction Details', desc: 'Insulation, flashing, and joinery details for weatherproofing.' },
    { name: 'Permit-Ready Architectural Drawings', desc: 'Stamped set ready for submittal to your building department (where applicable).' },
  ];
}

export function generateWarranty(product) {
  const kind = getProductKind(product);
  const condition = product.condition || 'New';
  const isNew = condition === 'New' || condition === 'Like New';

  return {
    structural: isNew ? '10-year structural warranty against frame failure and weld defects.' : '5-year structural warranty on certified cargo-worthy frame.',
    manufacturing: '1-year manufacturing warranty covering workmanship and material defects.',
    paint: isNew ? '2-year paint warranty against peeling and excessive fading.' : 'Paint sold as-is; touch-up recommended during routine maintenance.',
    equipment: kind === 'home' || kind === 'office'
      ? '1-year warranty on installed electrical, plumbing, and HVAC rough-ins.'
      : kind === 'pool'
      ? '1-year warranty on filtration, pump, and liner; 2-year on waterproofing membrane.'
      : 'N/A — no installed equipment on standard containers.',
    exclusions: [
      'Damage from improper site preparation, settling, or ground movement.',
      'Surface rust from scratches or impacts not reported within 48 hours of delivery.',
      'Modifications made by third parties after delivery.',
      'Normal wear and cosmetic aging from environmental exposure.',
      'Acts of nature, flooding, or seismic events.',
    ],
  };
}

export function generateDownloads(product) {
  const kind = getProductKind(product);
  const base = [
    { title: 'Specification Sheet', desc: 'Complete dimensions, weights, and material specs.', key: 'spec-sheet' },
    { title: 'Product Brochure', desc: 'Overview, features, and applications.', key: 'brochure' },
    { title: 'Warranty Information', desc: 'Full warranty terms and exclusions.', key: 'warranty' },
    { title: 'Maintenance Guide', desc: 'Rust prevention, cleaning, and care schedule.', key: 'maintenance' },
    { title: 'Delivery Guide', desc: 'Delivery methods, timelines, and what to expect.', key: 'delivery' },
    { title: 'Site Preparation Guide', desc: 'Checklist to ready your site before delivery.', key: 'site-prep' },
    { title: 'Structural Information', desc: 'Frame, corner castings, and load ratings.', key: 'structural' },
    { title: 'Product Datasheet', desc: 'One-page technical summary for quick reference.', key: 'datasheet' },
  ];
  if (kind === 'home' || kind === 'office' || kind === 'custom') {
    base.push({ title: 'Utility Connection Guide', desc: 'Electrical, water, and drain connection details.', key: 'utility' });
  }
  if (kind === 'pool') {
    base.push({ title: 'Utility Connection Guide', desc: 'Plumbing, filtration, and electrical hook-up.', key: 'utility' });
    base.push({ title: 'Pool Installation Guide', desc: 'Placement, plumbing, electrical, and start-up.', key: 'pool-installation' });
  }
  if (kind === 'home') {
    base.push({ title: 'Floor Plan Layout', desc: 'Room layout and circulation for this home.', key: 'floor-plan' });
    base.push({ title: 'Plumbing Layout', desc: 'Supply, drain, and vent routing.', key: 'plumbing' });
    base.push({ title: 'Electrical Layout', desc: 'Panel, circuits, outlets, and lighting.', key: 'electrical' });
  }
  if (kind === 'office') {
    base.push({ title: 'Office Layout Guide', desc: 'Interior layout, electrical, and insulation.', key: 'office-layout' });
  }
  return base;
}

export function generateFAQs(product) {
  const kind = getProductKind(product);
  const price = (product.sale_price || product.price || 0).toLocaleString();
  const size = SIZE_LABEL[product.size] || '';
  const base = [
    { question: `How much does the ${product.name} cost?`, answer: `The ${product.name} is priced at $${price}. Final pricing includes the unit and pre-delivery inspection; delivery is quoted separately based on your ZIP code. Request a quote for an all-in delivered price.` },
    { question: `What size is this ${KIND_LABELS[kind].toLowerCase()}?`, answer: `This is a ${size} unit. Full exterior and interior dimensions are listed in the Specifications tab above.` },
    { question: 'How long does delivery take?', answer: 'Delivery takes 5–10 business days total: 1–3 business days handling plus 4–7 business days transit. Enter your ZIP code in the delivery calculator for an estimated delivery date.' },
    { question: 'Do you deliver nationwide?', answer: 'Yes. We deliver to all 50 states via tilt-bed or flatbed truck. A delivery specialist coordinates timing and site access with you.' },
    { question: 'Is financing available?', answer: kind === 'home' ? 'Yes. Financing is available for container homes through our lending partners. See the Financing page for options and to pre-qualify.' : 'Financing is available for qualifying container home projects. Standard containers are purchased outright; contact us to discuss terms.' },
  ];
  if (kind === 'home' || kind === 'office') {
    base.push({ question: 'Are permits required?', answer: 'Permanent placements typically require permits. We provide specification sheets, engineering documents, and site plans to support your permit application. Check with your local building department.' });
  }
  if (kind === 'pool') {
    base.push({ question: 'How is the pool installed?', answer: 'The container pool is delivered and placed on a prepared level base, then connected to filtration and plumbing rough-ins. Installation typically takes 1–3 days after placement.' });
  }
  return base;
}

export function generateTrustCards(product) {
  const kind = getProductKind(product);
  const condition = (product.condition || '').toLowerCase();
  const cards = [
    { icon: 'PackageCheck', title: 'Ready to Ship', desc: 'In inventory and prepared for fast nationwide dispatch.' },
    { icon: 'Truck', title: 'Nationwide Delivery', desc: 'All 50 states with tilt-bed or flatbed placement.' },
    { icon: 'ShieldCheck', title: 'Secure Checkout', desc: 'Encrypted payment and protected transaction.' },
    { icon: 'Receipt', title: 'Taxes Paid by Outback', desc: 'Sales tax covered — no surprise tax at delivery.' },
    { icon: 'HardHat', title: 'Professional Delivery Team', desc: 'Experienced drivers and site-placement crew.' },
    { icon: 'BadgeCheck', title: 'Quality Inspection', desc: 'Every unit inspected and certified before dispatch.' },
    { icon: 'CreditCard', title: 'Secure Payment Options', desc: 'Card, bank wire, and ACH accepted.' },
  ];
  if (kind === 'container' && (condition.includes('used') || condition.includes('cargo'))) {
    cards.push({ icon: 'Droplets', title: 'Wind & Watertight Guarantee', desc: 'Certified WWT — keeps out rain, wind, and pests.' });
  } else if (kind === 'container') {
    cards.push({ icon: 'Droplets', title: 'Wind & Watertight', desc: 'Weatherproof seals protect contents in any climate.' });
  }
  return cards;
}

export function generateRecommended(product, allProducts) {
  if (!allProducts || allProducts.length === 0) return { related: [], similar: [], frequentlyBought: [], recentlyViewed: [] };
  const sameCategory = allProducts.filter(p => p.id !== product.id && p.category === product.category);
  const sameSize = allProducts.filter(p => p.id !== product.id && p.size === product.size && p.category !== product.category);
  const related = sameCategory.slice(0, 4);
  const similar = sameSize.slice(0, 4);
  const frequentlyBought = allProducts.filter(p => p.id !== product.id && p.category !== product.category).slice(0, 4);
  return { related, similar, frequentlyBought };
}

export function generateSEO(product, reviewSummary) {
  const kind = getProductKind(product);
  const size = SIZE_LABEL[product.size] || '';
  const price = product.sale_price || product.price || 0;
  const seoTitle = `${product.name} | ${size ? size.charAt(0).toUpperCase() + size.slice(1) + ' ' : ''}${KIND_LABELS[kind]} for Sale`.slice(0, 70);
  const metaDescription = `Buy the ${product.name} — ${product.condition || 'New'} ${size} ${KIND_LABELS[kind].toLowerCase()} from Outback Shipping Containers. Nationwide delivery, quality inspected, $${price.toLocaleString()}. Get a quote today.`.slice(0, 160);
  const keywords = [
    `${size} shipping container`, `${KIND_LABELS[kind].toLowerCase()} for sale`, `buy ${size} container`, product.name.toLowerCase(),
    `${product.condition?.toLowerCase() || 'new'} container`, 'shipping container delivery', 'container for sale',
    KIND_LABELS[kind].toLowerCase(), size, `${product.category?.toLowerCase() || 'container'}`,
  ].filter(Boolean);

  const availability = (product.stock_quantity > 0) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images || [],
    description: metaDescription,
    sku: product.sku || product.id,
    category: product.category,
    brand: { '@type': 'Brand', name: 'Outback Shipping Containers' },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.id}`,
      priceCurrency: 'USD',
      price: price,
      availability: availability,
      itemCondition: product.condition === 'New' ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition',
      seller: { '@type': 'Organization', name: 'Outback Shipping Containers' },
    },
  };

  if (reviewSummary && reviewSummary.count > 0) {
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: reviewSummary.avg,
      reviewCount: reviewSummary.count,
    };
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE_URL}/shop` },
      { '@type': 'ListItem', position: 3, name: product.name, item: `${SITE_URL}/product/${product.id}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: generateFAQs(product).map(f => ({
      '@type': 'Question', name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  const reviewSchema = reviewSummary && reviewSummary.count > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    review: {
      '@type': 'Review',
      reviewRating: { '@type': 'Rating', ratingValue: reviewSummary.avg, bestRating: 5 },
      author: { '@type': 'Person', name: 'Verified Customer' },
    },
  } : null;

  return { seoTitle, metaDescription, keywords, productSchema, breadcrumbSchema, faqSchema, reviewSchema };
}

export { getProductBadges };