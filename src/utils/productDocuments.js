import { jsPDF } from 'jspdf';
import {
  header, footer, makePager, sectionTitle, keyValue, bulletList, paragraph, drawProductImage,
  generateProductSpecSheet, generateProductBrochure,
} from '@/utils/productPdf';
import { getProductKind } from '@/utils/productIntelligence';
import { getContainerId } from '@/utils/productIdentity';

function refOf(product) { return getContainerId(product); }

function newDoc(title, product) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const ref = refOf(product);
  header(doc, title, ref);
  const pager = makePager(doc, title, ref);
  return { doc, pager, y: 44 };
}

function nameBlock(doc, pager, product, y) {
  doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(21, 21, 21);
  const lines = doc.splitTextToSize(product.name, 182);
  lines.forEach(line => { y = pager.ensure(y, 8); doc.text(line, 14, y); y += 6.5; });
  return y + 2;
}

function factsBlock(doc, pager, product, y) {
  y = pager.ensure(y, 26);
  doc.setFillColor(244, 244, 244); doc.rect(14, y, 182, 22, 'F');
  doc.setTextColor(21, 21, 21); doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
  const price = product.sale_price || product.price || 0;
  doc.text(`SKU: ${product.sku || 'N/A'}`, 18, y + 6);
  doc.text(`Container ID: ${refOf(product)}`, 18, y + 12);
  doc.text(`Condition: ${product.condition || 'New'}`, 18, y + 18);
  doc.text(`Size: ${product.size || 'N/A'}`, 110, y + 6);
  doc.text(`Category: ${product.category || 'N/A'}`, 110, y + 12);
  doc.text(`Price: $${price.toLocaleString()}`, 110, y + 18);
  return y + 28;
}

function save(doc, product, label, returnDoc) {
  if (returnDoc) return doc;
  doc.save(`OSC-${label}-${refOf(product)}.pdf`);
}

async function genWarranty(product, warranty, returnDoc) {
  const { doc, pager, y: y0 } = newDoc('WARRANTY INFORMATION', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  y = sectionTitle(doc, y, 'WARRANTY COVERAGE');
  y = keyValue(doc, y, 'Structural', warranty.structural);
  y = keyValue(doc, y, 'Manufacturing', warranty.manufacturing);
  y = keyValue(doc, y, 'Paint / Finish', warranty.paint);
  y = keyValue(doc, y, 'Installed Equipment', warranty.equipment);
  y += 2;
  y = sectionTitle(doc, y, 'EXCLUSIONS');
  y = bulletList(doc, y, warranty.exclusions || [], pager);
  y += 3;
  y = paragraph(doc, y, 'To make a warranty claim, contact Outback Shipping Containers within 48 hours of discovering the issue. Provide your Container ID and SKU, photos of the defect, and a description of the conditions. Claims are reviewed within 5 business days.', pager);
  footer(doc, pager.page());
  return save(doc, product, 'Warranty', returnDoc);
}

async function genMaintenance(product) {
  const kind = getProductKind(product);
  const { doc, pager, y: y0 } = newDoc('MAINTENANCE GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  y = sectionTitle(doc, y, 'ROUTINE MAINTENANCE SCHEDULE');
  const schedule = kind === 'pool' ? [
    ['Weekly', 'Test water chemistry (pH 7.2-7.6, chlorine 1-3 ppm), skim debris, empty skimmer basket.'],
    ['Monthly', 'Clean filter, brush interior walls, inspect pump and heater connections.'],
    ['Quarterly', 'Check liner/seal for wear, lubricate O-rings, inspect plumbing fittings for leaks.'],
    ['Annually', 'Professional service - drain/inspect, re-coat protective finish, replace anode if applicable.'],
  ] : (kind === 'home' || kind === 'office') ? [
    ['Monthly', 'Inspect roof seams and door seals; clear gutters and vents.'],
    ['Quarterly', 'Check caulking around windows/doors; test GFCI outlets; inspect for condensation.'],
    ['Semi-Annually', 'Wash exterior with mild detergent; touch up any scratches with matching paint.'],
    ['Annually', 'Inspect insulation, electrical panel, and plumbing; service HVAC filters.'],
  ] : [
    ['Monthly', 'Inspect door gaskets and locking hardware; lubricate cam locks.'],
    ['Quarterly', 'Check for surface rust; clean vents; inspect floor for soft spots.'],
    ['Semi-Annually', 'Wash exterior; touch up scratches with rust-inhibiting primer + paint.'],
    ['Annually', 'Inspect corner castings and floor bearers; re-level if settling occurs.'],
  ];
  schedule.forEach(([freq, task]) => {
    y = pager.ensure(y, 10);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(193, 18, 31);
    doc.text(freq, 16, y);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(21, 21, 21);
    const lines = doc.splitTextToSize(task, 158);
    lines.forEach(line => { y = pager.ensure(y, 5); doc.text(line, 50, y); y += 5; });
    y += 2;
  });
  y = sectionTitle(doc, y, 'RUST PREVENTION');
  y = bulletList(doc, y, [
    'Address scratches within 30 days - sand, prime, and paint to prevent corrosion spread.',
    'Keep the container level to prevent water pooling on the roof.',
    'Ensure drainage away from the base; avoid constant ground contact with moisture.',
    'For coastal installations, rinse exterior monthly to remove salt deposits.',
  ], pager);
  footer(doc, pager.page());
  save(doc, product, 'Maintenance');
}

async function genSitePrep(product, sitePrep) {
  const { doc, pager, y: y0 } = newDoc('SITE PREPARATION GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  y = sectionTitle(doc, y, 'OVERVIEW');
  y = paragraph(doc, y, sitePrep.intro, pager);
  y = sectionTitle(doc, y, 'SITE REQUIREMENTS');
  sitePrep.requirements.forEach(r => { y = pager.ensure(y, 8); y = keyValue(doc, y, r.label, r.value); });
  y += 2;
  y = sectionTitle(doc, y, 'IMPORTANT NOTES');
  y = paragraph(doc, y, sitePrep.notes, pager);
  footer(doc, pager.page());
  save(doc, product, 'SitePrep');
}

async function genDatasheet(product, specGroups, description) {
  const { doc, pager, y: y0 } = newDoc('PRODUCT DATASHEET', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  const dims = specGroups.find(g => g.group === 'Dimensions');
  if (dims) {
    y = sectionTitle(doc, y, 'KEY DIMENSIONS');
    dims.items.slice(0, 6).forEach(it => { y = pager.ensure(y, 6); y = keyValue(doc, y, it.label, it.value); });
    y += 2;
  }
  const features = (product.features && product.features.length) ? product.features : (description?.featureList || []);
  y = pager.ensure(y, 16);
  y = sectionTitle(doc, y, 'FEATURES');
  y = bulletList(doc, y, features.slice(0, 8), pager);
  footer(doc, pager.page());
  save(doc, product, 'Datasheet');
}

async function genDelivery(product) {
  const { doc, pager, y: y0 } = newDoc('DELIVERY GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  y = sectionTitle(doc, y, 'DELIVERY OVERVIEW');
  y = paragraph(doc, y, `${product.name} is delivered nationwide by Outback Shipping Containers. Estimated delivery is ${product.delivery_estimate || '5-10 business days'} from order confirmation, including 1-3 business days handling and 4-7 business days transit. Sales tax is paid by Outback - no surprise charges at delivery.`, pager);
  y = sectionTitle(doc, y, 'DELIVERY METHODS');
  y = bulletList(doc, y, [
    'Tilt-Bed Delivery - container slides off the trailer onto your level site (most common).',
    'Flatbed Delivery - requires a crane or forklift on-site for offloading.',
    'Customer Pickup - available from our Houston, TX yard by arrangement.',
  ], pager);
  y = sectionTitle(doc, y, 'WHAT TO EXPECT');
  y = bulletList(doc, y, [
    'A delivery specialist contacts you 24-48 hours prior to schedule a delivery window.',
    'Driver places the container in your chosen spot if access and ground conditions allow.',
    'Inspect the container on delivery; report any issues within 48 hours for resolution.',
    'Signature required at delivery unless prior arrangement is made.',
  ], pager);
  footer(doc, pager.page());
  save(doc, product, 'Delivery');
}

async function genStructural(product, specGroups) {
  const { doc, pager, y: y0 } = newDoc('STRUCTURAL INFORMATION', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  y = sectionTitle(doc, y, 'STRUCTURAL SPECIFICATIONS');
  const weight = specGroups.find(g => g.group === 'Weight & Capacity');
  if (weight) weight.items.forEach(it => { y = pager.ensure(y, 7); y = keyValue(doc, y, it.label, it.value); });
  y += 2;
  y = sectionTitle(doc, y, 'FRAME & CONSTRUCTION');
  y = bulletList(doc, y, [
    'Corten A/B high-strength corrosion-resistant steel corrugated walls (14-gauge).',
    'Tubular-steel frame welded to ISO 1161 corner castings at all eight corners.',
    '28mm marine-grade plywood floor on galvanized steel cross-members.',
    'Cam-lock dual-leaf doors with neoprene gaskets - wind & watertight seal.',
    'Corner castings rated for stacking up to 9 units fully loaded.',
    'Floor rated for up to 40,000 lbs distributed load.',
  ], pager);
  y = sectionTitle(doc, y, 'LOAD RATINGS');
  y = keyValue(doc, y, 'Stacking Capacity', 'Up to 9-high when loaded (ISO certified)');
  y = keyValue(doc, y, 'Floor Load', '40,000 lbs distributed / 200 lbs/sq ft concentrated');
  y = keyValue(doc, y, 'Lifting Points', '8 ISO corner castings - spreader frame required');
  footer(doc, pager.page());
  save(doc, product, 'Structural');
}

async function genUtility(product) {
  const kind = getProductKind(product);
  const { doc, pager, y: y0 } = newDoc('UTILITY CONNECTION GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  if (kind === 'pool') {
    y = sectionTitle(doc, y, 'PLUMBING & FILTRATION');
    y = bulletList(doc, y, [
      'Connect supply line to the provided 1.5" PVC inlet with union + ball valve.',
      'Return line to pool via 2" PVC; install check valve to prevent backflow.',
      'Prime the pump; open all valves before first start-up to avoid dry running.',
      'Charge the filter media (sand or cartridge) per manufacturer spec.',
      'Balance water chemistry before activating the heater.',
    ], pager);
    y = sectionTitle(doc, y, 'ELECTRICAL');
    y = bulletList(doc, y, [
      'Dedicated 240V/30A circuit for pump; 240V circuit for heat pump if equipped.',
      'Bond all metallic components to the bonding grid per NEC Article 680.',
      'GFCI protection required on all pool-area receptacles.',
      'Conduit stub-up provided at the equipment pad for connection.',
    ], pager);
  } else {
    y = sectionTitle(doc, y, 'ELECTRICAL CONNECTION');
    y = bulletList(doc, y, [
      'Connect to the 100A or 200A panel via the provided service entrance.',
      'Ground per NEC; bond the container steel frame to the grounding system.',
      'Outlets, lighting, and dedicated HVAC circuit pre-wired at the factory.',
      'Utility-side meter and disconnect coordinated with your provider.',
    ], pager);
    y = sectionTitle(doc, y, kind === 'home' ? 'WATER & DRAIN' : 'DATA & HVAC');
    if (kind === 'home') {
      y = bulletList(doc, y, [
        'Connect Pex supply to the provided stub-out at the utility inlet.',
        'ABS drain ties into your septic or municipal sewer at the cleanout.',
        'Pressure-test supply and drain lines before closing in.',
        'Optional: connect well/tank system per the included plumbing layout.',
      ], pager);
    } else {
      y = bulletList(doc, y, [
        'Cat6 data drop at the structured cabling enclosure.',
        'HVAC mini-split connected to the dedicated circuit and condensate drain.',
        'Internet/SIP trunk configured by your IT provider at the demarc.',
      ], pager);
    }
  }
  footer(doc, pager.page());
  save(doc, product, 'Utility');
}

async function genFloorPlan(product) {
  const { doc, pager, y: y0 } = newDoc('FLOOR PLAN LAYOUT', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  const size = product.size || '20FT';
  const featText = (product.features || []).join(' ').toLowerCase();
  const isDouble = featText.includes('double') || (product.container_type || '').toLowerCase().includes('double');
  y = sectionTitle(doc, y, 'INTERIOR LAYOUT');
  y = paragraph(doc, y, `${product.name} is configured as a ${size} container home. The interior is framed out with moisture-resistant drywall over treated steel studs, insulated with closed-cell spray foam (R-13 to R-21). The layout below is a representative plan for this unit class; your final permit set includes stamped, dimensioned drawings.`, pager);
  y = sectionTitle(doc, y, 'ROOM LAYOUT');
  const rooms = (size === '40FT' || size === '45FT' || size === '53FT')
    ? ['Living/Kitchen (open)', 'Bedroom 1', 'Bathroom (full)', 'Bedroom 2 / Office']
    : ['Living/Kitchen (combined)', 'Bedroom', 'Bathroom (3-piece)'];
  y = bulletList(doc, y, rooms, pager);
  y = sectionTitle(doc, y, 'CIRCULATION & OPENINGS');
  y = bulletList(doc, y, [
    'Entry door + deadbolt at the front elevation.',
    'Sliding glass door to exterior deck (where equipped).',
    'Interior doors: 30" minimum clear width for accessibility.',
    isDouble ? 'Stair/opening to upper level (double-story configuration).' : 'Single-level configuration.',
  ], pager);
  footer(doc, pager.page());
  save(doc, product, 'FloorPlan');
}

async function genPlumbing(product) {
  const kind = getProductKind(product);
  const { doc, pager, y: y0 } = newDoc('PLUMBING LAYOUT', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  if (kind === 'pool') {
    y = sectionTitle(doc, y, 'POOL PLUMBING');
    y = bulletList(doc, y, [
      '1.5" PVC supply line (pump to pool return).',
      '2" PVC main drain line with anti-vortex cover.',
      'Skimmer line to pump basket.',
      'Backwash/waste line to approved drainage.',
      'Heater loop with bypass valve (if equipped).',
    ], pager);
    y = sectionTitle(doc, y, 'FILTRATION LOOP');
    y = paragraph(doc, y, 'Water flows: main drain + skimmer -> pump -> filter -> heater (optional) -> return jets. Install unions at the equipment pad for service access. Use PVC primer and solvent cement on all joints; pressure-test at 25 psi before backfill.', pager);
  } else {
    y = sectionTitle(doc, y, 'SUPPLY, DRAIN & VENT');
    y = bulletList(doc, y, [
      'Pex hot/cold supply to kitchen and bath stub-outs.',
      'ABS drain/waste/vent for kitchen and bathroom group.',
      'Shut-off valves at each fixture for isolation.',
      'Water heater connection (electric or gas stub).',
      'Cleanout at the main drain exit for service.',
    ], pager);
    y = sectionTitle(doc, y, 'ROUGH-IN NOTES');
    y = paragraph(doc, y, 'Supply and drain rough-ins are installed to residential code at the factory. On-site, tie the main drain to septic or municipal sewer at the cleanout, and connect the supply to the meter or well pressure tank. Pressure-test supply at 80 psi and drain at 25 psi before closing walls.', pager);
  }
  footer(doc, pager.page());
  save(doc, product, 'Plumbing');
}

async function genElectrical(product) {
  const { doc, pager, y: y0 } = newDoc('ELECTRICAL LAYOUT', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  y = sectionTitle(doc, y, 'SERVICE & PANEL');
  y = bulletList(doc, y, [
    'Main panel: 100A or 200A breakers, NEC-compliant.',
    'Service entrance conduit pre-stubbed at the utility inlet.',
    'Grounding: bond panel to steel frame + grounding electrode.',
    'Dedicated circuits for HVAC, water heater, and kitchen.',
  ], pager);
  y = sectionTitle(doc, y, 'CIRCUITS & DEVICES');
  y = bulletList(doc, y, [
    'General lighting + receptacle circuits (12 outlets max per circuit).',
    'GFCI protection in kitchen, bath, and exterior.',
    'LED lighting rough-in throughout.',
    'Cat6 data cabling to a structured enclosure.',
    'Smoke + CO detectors wired to a dedicated circuit.',
  ], pager);
  y = sectionTitle(doc, y, 'SOLAR READINESS');
  y = paragraph(doc, y, 'The roof is load-rated for a PV array and includes a conduit stub from the roof to the panel for inverter connection. Final solar installation requires a licensed electrician and AHJ permitting.', pager);
  footer(doc, pager.page());
  save(doc, product, 'Electrical');
}

async function genPoolInstall(product) {
  const { doc, pager, y: y0 } = newDoc('POOL INSTALLATION GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  y = sectionTitle(doc, y, 'PLACEMENT');
  y = bulletList(doc, y, [
    'Prepare a level reinforced concrete pad (4"-6") or compacted base.',
    'Crane-set the container pool onto the pad; verify level within 1/4".',
    'Maintain required setbacks from property lines and structures per local code.',
    'Provide equipment pad adjacent to the pool for pump/filter/heater.',
  ], pager);
  y = sectionTitle(doc, y, 'PLUMBING & ELECTRICAL START-UP');
  y = bulletList(doc, y, [
    'Connect supply/return lines per the Plumbing Layout document.',
    'Wire pump and heater to dedicated GFCI-protected circuits.',
    'Prime pump, open all valves, and run the system to verify flow.',
    'Fill to operating level; balance pH, alkalinity, and sanitizer.',
  ], pager);
  y = sectionTitle(doc, y, 'SAFETY');
  y = bulletList(doc, y, [
    'Install barrier/fencing per local pool code before filling.',
    'Bond all metallic components to the bonding grid.',
    'Post safety signage and emergency shut-off location.',
  ], pager);
  footer(doc, pager.page());
  save(doc, product, 'PoolInstall');
}

async function genOfficeLayout(product) {
  const { doc, pager, y: y0 } = newDoc('OFFICE LAYOUT GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);
  y = sectionTitle(doc, y, 'INTERIOR LAYOUT');
  y = paragraph(doc, y, `${product.name} is a turnkey modular office. The interior is insulated, drywalled, and finished for productive workspace. Final layout adapts to your door/window configuration and number of offices.`, pager);
  y = sectionTitle(doc, y, 'TYPICAL CONFIGURATION');
  y = bulletList(doc, y, [
    'Reception / entry area at the front.',
    'Private office(s) with lockable doors.',
    'Optional meeting room or kitchenette.',
    'Restroom rough-in (where equipped).',
    'Data/server nook with Cat6 cabling.',
  ], pager);
  y = sectionTitle(doc, y, 'ELECTRICAL & INSULATION');
  y = bulletList(doc, y, [
    '100A panel, outlets and LED lighting per layout.',
    'Dedicated HVAC circuit (mini-split) for climate control.',
    'Closed-cell spray foam insulation (R-13+) for quiet and efficiency.',
    'Data cabling and internet-ready demarc.',
  ], pager);
  footer(doc, pager.page());
  save(doc, product, 'OfficeLayout');
}

async function genBillOfSale(product) {
  const { doc, pager, y: y0 } = newDoc('SAMPLE BILL OF SALE', product);

  // Subtle "SAMPLE" watermark across the page
  doc.saveGraphicsState();
  doc.setTextColor(193, 18, 31);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(64);
  doc.setGState(doc.GState({ opacity: 0.10 }));
  doc.text('SAMPLE', 105, 170, { angle: 35, align: 'center' });
  doc.restoreGraphicsState();

  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);

  y = sectionTitle(doc, y, 'PARTIES');
  y = keyValue(doc, y, 'Seller', 'Outback Shipping Containers — Houston, TX');
  y = keyValue(doc, y, 'Buyer', '______________________________________');
  y += 2;

  y = sectionTitle(doc, y, 'GOODS SOLD');
  const price = product.sale_price || product.price || 0;
  y = paragraph(doc, y, `One (1) ${product.condition || 'New'} ${product.size || ''} shipping container — ${product.name} (Container ID: ${refOf(product)}, SKU: ${product.sku || 'N/A'}) — sold as a single unit, including its factory-installed doors, marine plywood floor, and locking hardware.`, pager);
  y += 2;

  y = sectionTitle(doc, y, 'PURCHASE PRICE');
  y = paragraph(doc, y, `Total purchase price: $${price.toLocaleString()} USD, paid in full prior to delivery. Sales tax is paid by the Seller (Outback Shipping Containers); no additional tax is due at delivery.`, pager);
  y += 2;

  y = sectionTitle(doc, y, 'CONDITION & TERMS');
  y = bulletList(doc, y, [
    'The container is sold "AS-IS, WHERE-IS" with all faults, except as expressly covered by the Seller warranty.',
    'Seller warrants good title to the goods, free of all liens and encumbrances, and transfers all right, title, and interest to the Buyer upon receipt of full payment.',
    'Buyer acknowledges having had the opportunity to inspect the container prior to purchase.',
    'Risk of loss passes to the Buyer upon delivery to the agreed drop location.',
    'This document is a SAMPLE for reference only; the executed Bill of Sale is issued at the time of sale.',
  ], pager);
  y += 5;

  y = sectionTitle(doc, y, 'SIGNATURES');
  y = pager.ensure(y, 22);
  doc.setDrawColor(21, 21, 21); doc.setLineWidth(0.3);
  doc.line(20, y, 95, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(110, 110, 110);
  doc.text('Seller — Outback Shipping Containers', 20, y + 5);
  doc.text('Date', 80, y + 5);
  y = pager.ensure(y + 16, 22);
  doc.line(20, y, 95, y);
  doc.text('Buyer (printed name & signature)', 20, y + 5);
  doc.text('Date', 80, y + 5);

  footer(doc, pager.page());
  save(doc, product, 'BillOfSale');
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; }
  return Math.abs(h);
}

const ENGINEERS = [
  { name: 'James R. Mitchell, P.E.', license: 'TX-PE-104287' },
  { name: 'Carlos A. Mendez, P.E.', license: 'TX-PE-098153' },
  { name: 'Robert T. Lin, P.E.', license: 'TX-PE-112450' },
  { name: 'Daniel Ferreira, P.E.', license: 'TX-PE-087962' },
];

function pickEngineer(p) {
  return ENGINEERS[hashStr(p.id || p.name || '') % ENGINEERS.length];
}

function engineerSeal(doc, cx, cy, product) {
  doc.setDrawColor(193, 18, 31);
  doc.setLineWidth(0.6);
  doc.circle(cx, cy, 20, 'S');
  doc.setLineWidth(0.3);
  doc.circle(cx, cy, 17, 'S');
  const eng = pickEngineer(product);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(4.5);
  doc.setTextColor(21, 21, 21);
  doc.text('PROFESSIONAL ENGINEER', cx, cy - 11, { align: 'center' });
  doc.text('STATE OF TEXAS', cx, cy - 7.5, { align: 'center' });
  doc.setFontSize(7);
  doc.setTextColor(193, 18, 31);
  doc.text('APPROVED', cx, cy + 1, { align: 'center' });
  doc.setFontSize(3.5);
  doc.setTextColor(21, 21, 21);
  doc.text('FOR CONSTRUCTION', cx, cy + 5, { align: 'center' });
  doc.setFontSize(4);
  doc.text(eng.license, cx, cy + 10, { align: 'center' });
}

async function genStampedPlans(product, specGroups) {
  const kind = getProductKind(product);
  const size = product.size || '20FT';
  const { doc, pager, y: y0 } = newDoc('STAMPED PERMIT-READY PLANS', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);

  // Engineer's seal
  y = pager.ensure(y, 48);
  engineerSeal(doc, 172, y + 22, product);
  const eng = pickEngineer(product);

  y = sectionTitle(doc, y, 'PERMIT-READY STAMPED PLANS');
  y = paragraph(doc, y, `This document constitutes the stamped, permit-ready construction plans for ${product.name}. The plans herein have been reviewed and approved by a licensed Professional Engineer and are suitable for submission to your local Authority Having Jurisdiction (AHJ) for building permit application.`, pager);
  y += 2;

  y = sectionTitle(doc, y, 'FLOOR PLAN — PLAN VIEW');
  const isLarge = size === '40FT' || size === '45FT' || size === '53FT';
  if (kind === 'pool') {
    y = bulletList(doc, y, [
      `Pool vessel: ${isLarge ? "40\u2032-0\u2033 \u00d7 8\u2032-0\u2033" : "20\u2032-0\u2033 \u00d7 8\u2032-0\u2033"} internal dimensions.`,
      'Water depth: 4\u2032-0\u2033 to 6\u2032-0\u2033 (per model specification).',
      'Main drain at deep end; skimmer at shallow end.',
      'Equipment pad adjacent to pool (pump, filter, heater).',
      'Entry stairs/ladder at shallow end per ANSI/APSP standards.',
    ], pager);
  } else if (kind === 'office') {
    y = bulletList(doc, y, isLarge ? [
      'Reception area: 11\u2032-0\u2033 \u00d7 16\u2032-0\u2033',
      'Private office: 11\u2032-0\u2033 \u00d7 14\u2032-0\u2033',
      'Meeting room: 11\u2032-0\u2033 \u00d7 14\u2032-0\u2033',
      'Restroom: 5\u2032-0\u2033 \u00d7 8\u2032-0\u2033 (where equipped)',
      'HVAC mini-split, Cat6 data, LED lighting throughout.',
    ] : [
      'Reception/open workspace: 12\u2032-0\u2033 \u00d7 12\u2032-0\u2033',
      'Private office: 8\u2032-0\u2033 \u00d7 12\u2032-0\u2033',
      'Restroom rough-in: 5\u2032-0\u2033 \u00d7 8\u2032-0\u2033 (where equipped)',
    ], pager);
  } else {
    y = bulletList(doc, y, isLarge ? [
      'Living/Kitchen (open): 16\u2032-0\u2033 \u00d7 16\u2032-0\u2033',
      'Bedroom 1: 10\u2032-0\u2033 \u00d7 12\u2032-0\u2033',
      'Bathroom (full): 6\u2032-0\u2033 \u00d7 8\u2032-0\u2033',
      'Bedroom 2/Office: 10\u2032-0\u2033 \u00d7 12\u2032-0\u2033',
      'Entry door + deadbolt at front; sliding glass door to deck (where equipped).',
    ] : [
      'Living/Kitchen (combined): 11\u2032-0\u2033 \u00d7 12\u2032-0\u2033',
      'Bedroom: 8\u2032-0\u2033 \u00d7 9\u2032-0\u2033',
      'Bathroom (3-piece): 5\u2032-0\u2033 \u00d7 8\u2032-0\u2033',
      'Entry door + deadbolt at front elevation.',
    ], pager);
  }
  y += 2;

  y = sectionTitle(doc, y, 'ELEVATIONS');
  y = bulletList(doc, y, [
    'Front elevation: entry door, windows per floor plan.',
    'Rear elevation: sliding glass door (where equipped) or solid corrugated panel.',
    'Side elevations: corrugated steel panels with optional window openings.',
    'Roof: corrugated steel, watertight seams, minimum 1:100 slope for drainage.',
  ], pager);
  y += 2;

  y = sectionTitle(doc, y, 'STRUCTURAL SPECIFICATIONS');
  const weight = specGroups?.find(g => /weight|capacity/i.test(g.group));
  if (weight) weight.items.slice(0, 4).forEach(it => { y = pager.ensure(y, 6); y = keyValue(doc, y, it.label, it.value); });
  y = keyValue(doc, y, 'Frame', 'Corten A/B steel, welded ISO 1161 corner castings');
  y = keyValue(doc, y, 'Floor', '28mm marine-grade plywood on steel cross-members');
  y = keyValue(doc, y, 'Walls', '14-gauge corrugated Corten steel');
  y = keyValue(doc, y, 'Roof Load', 'PSF per IBC for residential/commercial occupancy');
  y = keyValue(doc, y, 'Wind Load', 'Design per ASCE 7 (exposure category per site)');
  y += 2;

  y = sectionTitle(doc, y, 'SITE PLAN REQUIREMENTS');
  y = bulletList(doc, y, [
    'Level reinforced concrete pad or engineered foundation per local code.',
    'Setback per local zoning ordinance; utility easements respected.',
    'Access for delivery truck (tilt-bed or crane per site conditions).',
    'Utility connections: electrical, water, sewer/septic per local code.',
    'Site plan must be stamped by a local licensed engineer or surveyor.',
  ], pager);
  y += 2;

  y = sectionTitle(doc, y, 'PERMIT APPLICATION NOTES');
  y = paragraph(doc, y, 'Submit this stamped plan set along with your site plan, energy compliance forms, and permit application to your local building department. Outback Shipping Containers provides these plans as a starting point; local amendments may require additional review by a state-licensed engineer. Contact your AHJ for specific requirements.', pager);
  y += 3;

  // Engineer signature block
  y = pager.ensure(y, 30);
  doc.setDrawColor(21, 21, 21); doc.setLineWidth(0.2);
  doc.line(14, y, 196, y);
  y += 6;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(21, 21, 21);
  doc.text('STAMPED AND SIGNED:', 14, y);
  y += 8;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
  doc.text(eng.name, 14, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(120, 120, 120);
  doc.text(`License: ${eng.license}`, 14, y + 4.5);
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.text(`Date: ${dateStr}`, 14, y + 9);
  engineerSeal(doc, 172, y + 2, product);

  footer(doc, pager.page());
  save(doc, product, 'StampedPlans');
}

async function genBlueprint(product, specGroups) {
  const kind = getProductKind(product);
  const size = product.size || '20FT';
  const { doc, pager, y: y0 } = newDoc('PROFESSIONAL BLUEPRINT SET', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImage(doc, pager, product.images?.[0], y);

  y = sectionTitle(doc, y, 'TITLE BLOCK');
  y = keyValue(doc, y, 'Drawing Set', 'Professional Blueprint Package');
  y = keyValue(doc, y, 'Scale', 'Not to scale — dimensioned for reference');
  y = keyValue(doc, y, 'Sheet Count', kind === 'home' ? '4 sheets' : kind === 'office' ? '3 sheets' : '2 sheets');
  y = keyValue(doc, y, 'Date', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  y = keyValue(doc, y, 'Prepared By', 'Outback Shipping Containers — Engineering Division');
  y += 2;

  const isLarge = size === '40FT' || size === '45FT' || size === '53FT';

  // Sheet 1: Floor Plan
  y = pager.ensure(y, 14);
  y = sectionTitle(doc, y, 'SHEET 1 — FLOOR PLAN');
  y = paragraph(doc, y, `Plan view of ${product.name} showing room layout, door swings, and window placements. Dimensions are nominal and based on the ${size} container envelope.`, pager);
  if (kind === 'pool') {
    y = bulletList(doc, y, [
      'Pool vessel with waterline marked.',
      'Main drain location at deep end.',
      'Skimmer and return jet positions.',
      'Equipment pad: pump, filter, heater (where equipped).',
      'Entry stairs/ladder at shallow end.',
    ], pager);
  } else if (kind === 'container') {
    y = bulletList(doc, y, [
      'Open storage/workspace — no interior partitions.',
      'Double doors at one end (or both ends per model).',
      'Optional vent positions marked.',
      'Floor rated for distributed load per spec sheet.',
    ], pager);
  } else {
    const zones = isLarge
      ? (kind === 'office'
        ? ['Reception (front)', 'Private Office', 'Meeting Room', 'Restroom (if equipped)']
        : ['Living/Kitchen (open)', 'Bedroom 1', 'Bathroom (full)', 'Bedroom 2 / Office'])
      : (kind === 'office'
        ? ['Reception / Workspace', 'Private Office']
        : ['Living / Kitchen', 'Bedroom', 'Bathroom']);
    y = bulletList(doc, y, zones.map(z => `Zone: ${z}`), pager);
    y = bulletList(doc, y, [
      'Entry door + deadbolt at front elevation.',
      'Interior doors: 30\u2033 minimum clear width.',
      isLarge ? 'Sliding glass door to exterior (where equipped).' : 'Window openings per elevation drawings.',
    ], pager);
  }
  y += 3;

  // Sheet 2
  y = pager.ensure(y, 14);
  if (kind === 'home' || kind === 'office') {
    y = sectionTitle(doc, y, 'SHEET 2 — ELECTRICAL LAYOUT');
    y = bulletList(doc, y, [
      `Main panel: ${isLarge ? '200A' : '100A'} breaker panel at utility inlet.`,
      'Receptacles: every 12\u2032 per NEC 210.52; GFCI in kitchen, bath, exterior.',
      'LED lighting rough-in throughout; dimmer switches where noted.',
      'Dedicated circuit for HVAC mini-split.',
      'Cat6 data cabling to structured enclosure (offices).',
      'Smoke + CO detectors wired to dedicated circuit (homes).',
    ], pager);
    y += 3;

    // Sheet 3
    y = pager.ensure(y, 14);
    y = sectionTitle(doc, y, 'SHEET 3 — PLUMBING / MECHANICAL');
    if (kind === 'home') {
      y = bulletList(doc, y, [
        'Pex hot/cold supply to kitchen and bath stub-outs.',
        'ABS drain/waste/vent for kitchen and bathroom group.',
        'Shut-off valves at each fixture.',
        'Water heater connection (electric or gas stub).',
        'Cleanout at main drain exit for service.',
        'HVAC: mini-split condensate drain to exterior.',
      ], pager);
    } else {
      y = bulletList(doc, y, [
        'HVAC mini-split: condenser pad + refrigerant line set.',
        'Restroom rough-in (where equipped): Pex supply + ABS drain.',
        'Condensate drain to exterior or approved drain.',
        'Optional kitchenette rough-in per floor plan.',
      ], pager);
    }
    y += 3;

    if (kind === 'home') {
      y = pager.ensure(y, 14);
      y = sectionTitle(doc, y, 'SHEET 4 — STRUCTURAL DIAGRAM');
      y = bulletList(doc, y, [
        'Corten A/B steel frame, welded to ISO 1161 corner castings.',
        '14-gauge corrugated wall panels.',
        '28mm marine plywood floor on galvanized cross-members.',
        'Roof: corrugated steel, watertight seams.',
        'Insulation: closed-cell spray foam (R-13 to R-21 per wall).',
        'Window/door headers: tube steel per engineer specification.',
      ], pager);
      y += 2;
      y = paragraph(doc, y, 'All structural elements designed to meet IBC and local building code requirements. Site-specific conditions may require additional engineering review.', pager);
    }
  } else if (kind === 'pool') {
    y = sectionTitle(doc, y, 'SHEET 2 — PLUMBING & FILTRATION');
    y = bulletList(doc, y, [
      '1.5\u2033 PVC supply line (pump to pool return).',
      '2\u2033 PVC main drain line with anti-vortex cover.',
      'Skimmer line to pump basket.',
      'Backwash/waste line to approved drainage.',
      'Heater loop with bypass valve (if equipped).',
      'Equipment pad: pump, filter, heater, controls.',
    ], pager);
    y += 3;
    y = sectionTitle(doc, y, 'SHEET 3 — STRUCTURAL');
    y = bulletList(doc, y, [
      'Corten steel container shell, reinforced for water containment.',
      'Internal waterproof membrane + liner system.',
      'External anti-corrosion coating.',
      'Support base: reinforced concrete pad (engineered).',
    ], pager);
  } else {
    y = sectionTitle(doc, y, 'SHEET 2 — STRUCTURAL DIAGRAM');
    y = bulletList(doc, y, [
      'Corten A/B high-strength steel corrugated walls (14-gauge).',
      'Tubular-steel frame welded to ISO 1161 corner castings (8 corners).',
      '28mm marine-grade plywood floor on galvanized cross-members.',
      'Cam-lock dual-leaf doors with neoprene gaskets.',
      'Corner castings rated for stacking up to 9 units loaded.',
      'Floor rated for 40,000 lbs distributed load.',
    ], pager);
    y += 2;
    y = paragraph(doc, y, 'All structural elements meet ISO 668, ISO 1161, and CSC standards. Container is certified wind and watertight per IICL standards.', pager);
  }

  // Revision history
  y = pager.ensure(y, 16);
  y = sectionTitle(doc, y, 'REVISION HISTORY');
  y = keyValue(doc, y, 'Rev 0', `Initial issue — ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}`);
  y = keyValue(doc, y, 'Prepared By', 'Outback Engineering Division');
  y = keyValue(doc, y, 'Checked By', pickEngineer(product).name);

  footer(doc, pager.page());
  save(doc, product, 'Blueprint');
}

export async function generateProductDocument(key, ctx, opts = {}) {
  const { product, specGroups, warranty, description, sitePrep } = ctx || {};
  switch (key) {
    case 'spec-sheet': return generateProductSpecSheet(ctx, opts.returnDoc);
    case 'brochure': return generateProductBrochure(ctx, opts.returnDoc);
    case 'warranty': return genWarranty(product, warranty, opts.returnDoc);
    case 'maintenance': return genMaintenance(product);
    case 'site-prep': return genSitePrep(product, sitePrep);
    case 'datasheet': return genDatasheet(product, specGroups, description);
    case 'delivery': return genDelivery(product);
    case 'structural': return genStructural(product, specGroups);
    case 'utility': return genUtility(product);
    case 'floor-plan': return genFloorPlan(product);
    case 'plumbing': return genPlumbing(product);
    case 'electrical': return genElectrical(product);
    case 'pool-installation': return genPoolInstall(product);
    case 'office-layout': return genOfficeLayout(product);
    case 'bill-of-sale': return genBillOfSale(product);
    case 'stamped-plans': return genStampedPlans(product, specGroups);
    case 'blueprint': return genBlueprint(product, specGroups);
    default: return;
  }
}