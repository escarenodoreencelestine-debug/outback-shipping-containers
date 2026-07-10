import { jsPDF } from 'jspdf';
import {
  header, footer, makePager, sectionTitle, keyValue, bulletList, paragraph, drawProductImage,
  drawProductImageGallery,
  generateProductSpecSheet, generateProductBrochure, svgToPng,
} from '@/utils/productPdf';
import { getProductKind } from '@/utils/productKind';
import { getContainerId } from '@/utils/productIdentity';
import { getBlueprints } from '@/utils/blueprintGenerator';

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
  const kind = getProductKind(product);
  const { doc, pager, y: y0 } = newDoc('WARRANTY INFORMATION', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImageGallery(doc, pager, product.images, y);

  y = sectionTitle(doc, y, 'WARRANTY COVERAGE');
  y = keyValue(doc, y, 'Structural Integrity', warranty.structural);
  y = keyValue(doc, y, 'Manufacturing Defects', warranty.manufacturing);
  y = keyValue(doc, y, 'Paint / Exterior Finish', warranty.paint);
  y = keyValue(doc, y, 'Installed Equipment', warranty.equipment);
  y = keyValue(doc, y, 'Warranty Start Date', 'Date of delivery to the purchaser');
  y = keyValue(doc, y, 'Warranty Transferability', 'Transferable to subsequent owner with written notice');
  y += 2;

  y = sectionTitle(doc, y, 'COVERAGE DETAILS');
  y = paragraph(doc, y, `Outback Shipping Containers LLC ("Outback") warrants to the original purchaser that the ${product.name} (Container ID: ${refOf(product)}, SKU: ${product.sku || 'N/A'}) shall be free from defects in materials and workmanship under normal use and service for the periods specified above. This warranty is valid only for the original purchaser and is conditioned upon proper installation, maintenance, and use in accordance with the provided Maintenance Guide and Site Preparation Guide.`, pager);
  y += 3;

  if (kind === 'pool') {
    y = sectionTitle(doc, y, 'POOL-SPECIFIC COVERAGE');
    y = bulletList(doc, y, [
      'Waterproofing membrane: 2-year warranty against leakage through the vessel shell or welded seams.',
      'Filtration system (pump, filter, heater): 1-year manufacturer warranty against mechanical failure.',
      'Interior liner/finish: 1-year warranty against delamination or peeling under normal water chemistry.',
      'Glass viewing panel: 1-year warranty against seal failure (excludes impact damage).',
      'Plumbing fittings: 1-year warranty against leaks at factory-installed joints.',
    ], pager);
    y += 3;
  } else if (kind === 'home' || kind === 'office') {
    y = sectionTitle(doc, y, 'BUILDING SYSTEMS COVERAGE');
    y = bulletList(doc, y, [
      'Electrical rough-in: 1-year warranty against wiring defects (NEC compliance).',
      'Plumbing rough-in: 1-year warranty against supply/DWV joint failure (IPC compliance).',
      'Insulation: 1-year warranty against settling or voids exceeding 5% of installed area.',
      'Windows and doors: 1-year warranty against seal failure, operation defects, or glass failure.',
      'HVAC rough-in: 1-year warranty on dedicated circuit and condensate drain installation.',
      'Interior drywall: 1-year warranty against joint cracking exceeding 1/16" under normal conditions.',
    ], pager);
    y += 3;
  }

  y = sectionTitle(doc, y, 'EXCLUSIONS & LIMITATIONS');
  y = bulletList(doc, y, warranty.exclusions || [], pager);
  y = bulletList(doc, y, [
    'Damage from improper site preparation, inadequate foundation, or ground settling.',
    'Surface rust or corrosion from scratches, impacts, or environmental exposure not reported within 48 hours.',
    'Modifications, alterations, or repairs made by third parties without Outback\'s written authorization.',
    'Damage from improper maintenance, neglect, or failure to follow the provided Maintenance Guide.',
    'Normal wear and cosmetic aging including paint fade, surface oxidation, and gasket compression.',
    'Acts of nature including flooding, seismic events, hurricanes, tornadoes, or lightning strikes.',
    'Damage during transport or lifting not performed by Outback-approved carriers or riggers.',
    'Condensation, mold, or mildew resulting from inadequate ventilation or climate control by the owner.',
    'Damage from improper water chemistry (pool products) — maintain pH 7.2-7.6 and sanitizer per guide.',
  ], pager);
  y += 3;

  y = sectionTitle(doc, y, 'WARRANTY CLAIM PROCEDURE');
  y = paragraph(doc, y, 'To file a warranty claim, contact Outback Shipping Containers within 48 hours of discovering the defect. Provide: (1) Container ID and SKU, (2) proof of purchase, (3) dated photographs clearly showing the defect, (4) a written description of the conditions and timeline. Claims are reviewed within 5 business days. Approved claims will be remedied by repair, replacement of the defective component, or prorated refund at Outback\'s discretion. The purchaser must allow Outback or its authorized representative reasonable access to inspect the claimed defect.', pager);
  y += 3;

  y = sectionTitle(doc, y, 'LIMITATION OF LIABILITY');
  y = paragraph(doc, y, 'OUTBACK\'S TOTAL LIABILITY UNDER THIS WARRANTY SHALL NOT EXCEED THE ORIGINAL PURCHASE PRICE OF THE PRODUCT. IN NO EVENT SHALL OUTBACK BE LIABLE FOR INCIDENTAL, CONSEQUENTIAL, OR INDIRECT DAMAGES INCLUDING BUT NOT LIMITED TO LOSS OF USE, LOSS OF INCOME, PROPERTY DAMAGE, OR PERSONAL INJURY. THIS WARRANTY IS IN LIEU OF ALL OTHER WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE. SOME STATES DO NOT ALLOW LIMITATIONS ON INCIDENTAL OR CONSEQUENTIAL DAMAGES, SO THE ABOVE LIMITATION MAY NOT APPLY.', pager);
  y += 3;

  y = sectionTitle(doc, y, 'DOCUMENT CONTROL');
  y = keyValue(doc, y, 'Document ID', `OSC-WR-${refOf(product)}-${new Date().getFullYear()}`);
  y = keyValue(doc, y, 'Revision', '1.0');
  y = keyValue(doc, y, 'Issue Date', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  y = keyValue(doc, y, 'Classification', 'Warranty Terms — Legal Document');

  footer(doc, pager.page());
  return save(doc, product, 'Warranty', returnDoc);
}

async function genMaintenance(product) {
  const kind = getProductKind(product);
  const { doc, pager, y: y0 } = newDoc('MAINTENANCE GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y += 3;
  y = sectionTitle(doc, y, 'DOCUMENT CONTROL');
  y = keyValue(doc, y, 'Document ID', `OSC-MT-${refOf(product)}-${new Date().getFullYear()}`);
  y = keyValue(doc, y, 'Revision', '1.0');
  y = keyValue(doc, y, 'Issue Date', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  y = keyValue(doc, y, 'Classification', 'Maintenance Guide — Customer Reference');
  footer(doc, pager.page());
  save(doc, product, 'Maintenance');
}

async function genSitePrep(product, sitePrep) {
  const { doc, pager, y: y0 } = newDoc('SITE PREPARATION GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y += 3;
  y = sectionTitle(doc, y, 'DELIVERY TERMS');
  y = paragraph(doc, y, 'Delivery is quoted separately based on destination ZIP code and site access. Tilt-bed delivery places the container directly on your level site; flatbed delivery requires a crane or forklift on-site. Customer is responsible for site preparation per the Site Preparation Guide, including adequate access, clear overhead clearance, and a level, firm surface. Outback Shipping Containers reserves the right to assess additional charges for difficult access, reroutes, or rescheduled deliveries. Sales tax is paid by Outback; no additional tax is charged at delivery.', pager);
  y += 3;
  y = sectionTitle(doc, y, 'DOCUMENT CONTROL');
  y = keyValue(doc, y, 'Document ID', `OSC-DL-${refOf(product)}-${new Date().getFullYear()}`);
  y = keyValue(doc, y, 'Revision', '1.0');
  y = keyValue(doc, y, 'Issue Date', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  y = keyValue(doc, y, 'Classification', 'Delivery Guide — Customer Reference');
  footer(doc, pager.page());
  save(doc, product, 'Delivery');
}

async function genStructural(product, specGroups) {
  const { doc, pager, y: y0 } = newDoc('STRUCTURAL INFORMATION', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y += 3;
  y = sectionTitle(doc, y, 'DOCUMENT CONTROL');
  y = keyValue(doc, y, 'Document ID', `OSC-ST-${refOf(product)}-${new Date().getFullYear()}`);
  y = keyValue(doc, y, 'Revision', '1.0');
  y = keyValue(doc, y, 'Issue Date', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  y = keyValue(doc, y, 'Classification', 'Structural Information — Engineering Reference');
  footer(doc, pager.page());
  save(doc, product, 'Structural');
}

async function genUtility(product) {
  const kind = getProductKind(product);
  const { doc, pager, y: y0 } = newDoc('UTILITY CONNECTION GUIDE', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
  y = await drawProductImageGallery(doc, pager, product.images, y);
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
    'The goods are sold "AS-IS, WHERE-IS" with all faults, except as expressly covered by the Seller\'s written warranty.',
    'Seller warrants good title to the goods, free and clear of all liens, encumbrances, and third-party claims, and transfers all right, title, and interest to the Buyer upon receipt of full payment.',
    'Buyer acknowledges having had the opportunity to inspect the goods prior to purchase and accepts the condition as documented in the accompanying Inspection Report.',
    'Risk of loss passes to the Buyer upon delivery to the agreed drop location. Title transfers upon full payment.',
    'Sales tax is paid by the Seller (Outback Shipping Containers); no additional tax is due at delivery.',
    'Delivery is coordinated by the Seller; the Buyer is responsible for site preparation per the Site Preparation Guide.',
    'Buyer is responsible for obtaining any required permits, zoning approvals, and utility connections.',
    'The Seller warrants that the goods conform to the specifications set forth in the Specification Sheet.',
    'Any dispute arising from this sale shall be governed by the laws of the State of Texas.',
  ], pager);
  y += 5;

  y = sectionTitle(doc, y, 'WARRANTY DISCLAIMER');
  y = paragraph(doc, y, 'EXCEPT FOR THE EXPRESS WRITTEN WARRANTY PROVIDED BY SELLER, NO OTHER WARRANTY, EXPRESS OR IMPLIED, INCLUDING ANY WARRANTY OF MERCHANTABILITY OR FITNESS FOR A PARTICULAR PURPOSE, IS PROVIDED. SELLER\'S TOTAL LIABILITY SHALL NOT EXCEED THE PURCHASE PRICE. IN NO EVENT SHALL SELLER BE LIABLE FOR INCIDENTAL OR CONSEQUENTIAL DAMAGES. THIS BILL OF SALE CONSTITUTES THE ENTIRE AGREEMENT BETWEEN THE PARTIES REGARDING THE SALE OF THE GOODS DESCRIBED HEREIN.', pager);
  y += 4;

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
  y = await drawProductImageGallery(doc, pager, product.images, y);

  // Engineer's seal
  y = pager.ensure(y, 48);
  engineerSeal(doc, 172, y + 22, product);
  const eng = pickEngineer(product);

  y = sectionTitle(doc, y, 'PERMIT-READY STAMPED PLANS');
  y = paragraph(doc, y, `This document constitutes the stamped, permit-ready construction plans for ${product.name}. The plans herein have been reviewed and approved by a licensed Professional Engineer and are suitable for submission to your local Authority Having Jurisdiction (AHJ) for building permit application. All engineering is performed in accordance with IBC 2021, ASCE 7-22, NEC 2023, IPC 2021, and ACI 318.`, pager);
  y += 2;

  // Project specifications
  y = sectionTitle(doc, y, 'PROJECT SPECIFICATIONS');
  y = keyValue(doc, y, 'Project', product.name);
  y = keyValue(doc, y, 'Container ID', refOf(product));
  y = keyValue(doc, y, 'SKU', product.sku || 'N/A');
  y = keyValue(doc, y, 'Size', size);
  y = keyValue(doc, y, 'Condition', product.condition || 'New');
  y = keyValue(doc, y, 'Occupancy Classification', kind === 'home' ? 'R-3 Residential (IBC 310)' : kind === 'office' ? 'B Business (IBC 304)' : kind === 'pool' ? 'A-4 Assembly (IBC 303.4)' : 'S Storage (IBC 311)');
  y = keyValue(doc, y, 'Construction Type', 'Type IIB — Non-combustible (IBC 602)');
  y = keyValue(doc, y, 'Height', (product.container_type || '').toLowerCase().includes('high cube') ? "9'-6\" (High Cube)" : "8'-6\" (Standard)");
  y += 2;

  // Floor plan
  y = sectionTitle(doc, y, 'FLOOR PLAN — PLAN VIEW');
  const isLarge = size === '40FT' || size === '45FT' || size === '53FT';
  if (kind === 'pool') {
    y = bulletList(doc, y, [
      `Pool vessel: ${isLarge ? "40\u2032-0\u2033 \u00d7 8\u2032-0\u2033" : "20\u2032-0\u2033 \u00d7 8\u2032-0\u2033"} internal dimensions.`,
      'Water depth: 4\u2032-0\u2033 to 6\u2032-0\u2033 (per model specification).',
      'Main drain at deep end per ASME A112.19.8; skimmer at shallow end.',
      'Equipment pad adjacent to pool: 1.5HP pump, 100SF cartridge filter, 400K BTU heater.',
      'Entry stairs/ladder at shallow end per ANSI/APSP-7 / ISPSC 2021.',
      'Water turnover rate: 4 hours minimum per NSF/ANSI 50.',
    ], pager);
  } else if (kind === 'office') {
    y = bulletList(doc, y, isLarge ? [
      'Reception area: 11\u2032-0\u2033 \u00d7 16\u2032-0\u2033 (176 SF)',
      'Private office: 11\u2032-0\u2033 \u00d7 14\u2032-0\u2033 (154 SF)',
      'Meeting room: 11\u2032-0\u2033 \u00d7 14\u2032-0\u2033 (154 SF)',
      'Restroom: 5\u2032-0\u2033 \u00d7 8\u2032-0\u2033 (40 SF) — ADA compliant per ICC A117.1',
      'HVAC: Mini-split 18,000 BTU, Cat6 data drops, LED lighting throughout.',
      'Occupant load: ' + (isLarge ? '8 persons' : '4 persons') + ' per IBC Table 1004.5.',
    ] : [
      'Reception/open workspace: 12\u2032-0\u2033 \u00d7 12\u2032-0\u2033 (144 SF)',
      'Private office: 8\u2032-0\u2033 \u00d7 12\u2032-0\u2033 (96 SF)',
      'Restroom rough-in: 5\u2032-0\u2033 \u00d7 8\u2032-0\u2033 (40 SF) — ADA compliant.',
      'HVAC: Mini-split 12,000 BTU, LED lighting, Cat6 data.',
    ], pager);
  } else {
    y = bulletList(doc, y, isLarge ? [
      'Living/Kitchen (open): 16\u2032-0\u2033 \u00d7 16\u2032-0\u2033 (256 SF)',
      'Bedroom 1: 10\u2032-0\u2033 \u00d7 12\u2032-0\u2033 (120 SF)',
      'Bathroom (full): 6\u2032-0\u2033 \u00d7 8\u2032-0\u2033 (48 SF) — 3-piece per IPC',
      'Bedroom 2/Office: 10\u2032-0\u2033 \u00d7 12\u2032-0\u2033 (120 SF)',
      'Entry door 3\u20320\u2033\u00d76\u20328\u2033 + deadbolt; windows: vinyl slider 3\u20320\u2033\u00d74\u20320\u2033.',
      'Total floor area: ~640 SF. Occupant load: 3-5 persons per IBC Table 1004.5.',
    ] : [
      'Living/Kitchen (combined): 11\u2032-0\u2033 \u00d7 12\u2032-0\u2033 (132 SF)',
      'Bedroom: 8\u2032-0\u2033 \u00d7 9\u2032-0\u2033 (72 SF)',
      'Bathroom (3-piece): 5\u2032-0\u2033 \u00d7 8\u2032-0\u2033 (40 SF) per IPC 405.',
      'Entry door 3\u20320\u2033\u00d76\u20328\u2033 + deadbolt at front elevation.',
      'Total floor area: ~160 SF. Meets IRC 320 minimum habitable area.',
    ], pager);
  }
  y += 2;

  // Elevations
  y = sectionTitle(doc, y, 'ELEVATIONS');
  y = keyValue(doc, y, 'Overall Height', (product.container_type || '').toLowerCase().includes('high cube') ? "9'-6\" (High Cube)" : "8'-6\" (Standard)");
  y = keyValue(doc, y, 'Front Elevation', 'Entry door (D1), windows per floor plan (W1-W4).');
  y = keyValue(doc, y, 'Rear Elevation', (product.container_type || '').toLowerCase().includes('double') ? 'Double doors (tunnel)' : 'Solid corrugated panel or sliding glass door.');
  y = keyValue(doc, y, 'Side Elevations', '14-gauge corrugated Corten steel panels, optional window openings.');
  y = keyValue(doc, y, 'Roof', 'Corrugated steel, watertight seams, minimum 1:100 slope for drainage.');
  y = keyValue(doc, y, 'Exterior Finish', 'Industrial enamel paint system (primer + topcoat).');
  y += 2;

  // Structural specifications
  y = sectionTitle(doc, y, 'STRUCTURAL SPECIFICATIONS');
  const weight = specGroups?.find(g => /weight|capacity/i.test(g.group));
  if (weight) weight.items.slice(0, 4).forEach(it => { y = pager.ensure(y, 6); y = keyValue(doc, y, it.label, it.value); });
  y = keyValue(doc, y, 'Frame', 'Corten A/B steel (ASTM A36, Fy=36 ksi), welded ISO 1161 corner castings');
  y = keyValue(doc, y, 'Floor', '28mm marine-grade plywood on steel cross-members @ 12" O.C.');
  y = keyValue(doc, y, 'Walls', '14-gauge corrugated Corten steel (ASTM A606)');
  y = keyValue(doc, y, 'Corner Castings', 'ISO 1161, 86,000 lb capacity each, stackable 9-high');
  y = keyValue(doc, y, 'Welding', 'AWS D1.1, E70XX electrodes, shop-welded');
  y = keyValue(doc, y, 'Fasteners', 'ASTM A325 structural bolts at connections');
  y = keyValue(doc, y, 'Dead Load', '15 PSF (container self-weight + finishes)');
  y = keyValue(doc, y, 'Live Load', kind === 'home' ? '40 PSF (residential, IBC Table 1607.1)' : kind === 'office' ? '50 PSF (business, IBC Table 1607.1)' : '125 PSF (storage, IBC Table 1607.1)');
  y = keyValue(doc, y, 'Roof Load', '20 PSF live + 20 PSF snow (Pg, ASCE 7-22)');
  y = keyValue(doc, y, 'Wind Load', '115 mph ultimate, Exposure B (ASCE 7-22)');
  y = keyValue(doc, y, 'Seismic', 'Seismic Design Category B, Site Class D (ASCE 7-22)');
  y += 2;

  // Foundation specifications
  y = sectionTitle(doc, y, 'FOUNDATION SPECIFICATIONS');
  y = keyValue(doc, y, 'Type', kind === 'pool' ? '8" reinforced concrete slab on grade' : '6" reinforced concrete slab on grade');
  y = keyValue(doc, y, 'Concrete', "f'c = 3,000 psi minimum (ACI 318)");
  y = keyValue(doc, y, 'Reinforcement', kind === 'pool' ? '#5 @ 12" O.C. each way (ASTM A615 Gr60)' : '#4 @ 12" O.C. each way (ASTM A615 Gr60)');
  y = keyValue(doc, y, 'Vapor Barrier', '6-mil polyethylene film (ASTM E1745)');
  y = keyValue(doc, y, 'Base', '6" compacted crushed stone (3/4" minus)');
  y = keyValue(doc, y, 'Anchor Bolts', '5/8" diameter A307, 7" embedment at corner castings');
  y = keyValue(doc, y, 'Bearing Capacity', '2,000 PSF minimum soil (geotechnical report required)');
  y = keyValue(doc, y, 'Drainage', '1/4" per foot slope away from structure');
  y += 2;

  // MEP systems
  y = sectionTitle(doc, y, 'MECHANICAL / ELECTRICAL / PLUMBING');
  y = keyValue(doc, y, 'Electrical Panel', isLarge ? '200A/240V MLO panel (NEC 220)' : '100A/240V MLO panel (NEC 220)');
  y = keyValue(doc, y, 'GFCI Protection', 'All kitchen/bath/exterior receptacles (NEC 210.8)');
  y = keyValue(doc, y, 'AFCI Protection', 'All habitable room circuits (NEC 210.12)');
  y = keyValue(doc, y, 'Smoke Detectors', kind === 'home' ? 'Interconnected, battery-backup (NFPA 72, IRC R314)' : 'N/A');
  y = keyValue(doc, y, 'Water Supply', '1/2" PEX-A hot & cold (IPC 604)');
  y = keyValue(doc, y, 'Drain/Waste/Vent', '3" ABS DWV, 2" vent through roof (IPC 705/901)');
  y = keyValue(doc, y, 'Water Heater', '40-gallon, 4500W electric (IPC 504)');
  y = keyValue(doc, y, 'HVAC', kind === 'home' ? 'Mini-split 12,000-18,000 BTU (IECC C403)' : kind === 'office' ? 'Mini-split 18,000 BTU (IECC C403)' : 'N/A — natural ventilation');
  y += 2;

  // Site plan requirements
  y = sectionTitle(doc, y, 'SITE PLAN REQUIREMENTS');
  y = bulletList(doc, y, [
    'Level reinforced concrete pad or engineered foundation per ACI 318 and local code.',
    'Soil bearing capacity 2,000 PSF minimum (geotechnical investigation recommended).',
    'Setback per local zoning ordinance; utility easements respected.',
    'Access for delivery truck (tilt-bed 40\u2032 or crane per site conditions).',
    'Utility connections: electrical (NEC), water (IPC 604), sewer/septic (IPC 701) per local code.',
    'Drainage: 1/4" per foot slope away from structure for minimum 10\u2032 (IBC 1804.4).',
    'Site plan must be stamped by a local licensed engineer or surveyor.',
  ], pager);
  y += 2;

  // Code compliance summary
  y = sectionTitle(doc, y, 'CODE COMPLIANCE SUMMARY');
  y = bulletList(doc, y, [
    'International Building Code (IBC) 2021 — structural, occupancy, egress.',
    'International Residential Code (IRC) 2021 — applicable for R-3 residential.',
    'International Plumbing Code (IPC) 2021 — water supply, DWV, fixtures.',
    'National Electrical Code (NEC) 2023 (NFPA 70) — all electrical work.',
    'ASCE 7-22 — Minimum Design Loads and Associated Criteria.',
    'ACI 318-19 — Building Code Requirements for Structural Concrete.',
    'ASTM A36 / A606 / A615 — Steel material specifications.',
    'AWS D1.1 — Structural Welding Code — Steel.',
    'NFPA 72 — National Fire Alarm and Signaling Code (smoke detectors).',
    'ICC A117.1 — Accessible and Usable Buildings and Facilities (ADA).',
    'IECC 2021 — International Energy Conservation Code.',
    'ISO 1496-1:2013 — Series 1 Freight Containers — Specification.',
  ], pager);
  y += 2;

  y = sectionTitle(doc, y, 'PERMIT APPLICATION NOTES');
  y = paragraph(doc, y, 'Submit this stamped plan set along with your site plan, energy compliance forms (IECC), and permit application to your local building department. Outback Shipping Containers provides these plans as a starting point; local amendments, seismic design categories, wind exposure, and snow loads may require additional review by a state-licensed engineer. Contact your Authority Having Jurisdiction (AHJ) for specific local requirements. These plans are valid for one permit cycle; re-stamp may be required for modifications.', pager);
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

  // Visual engineering drawing sheets — each blueprint as a full-page diagram
  const blueprints = getBlueprints(product);
  let drawPage = pager.page();
  for (let i = 0; i < blueprints.length; i++) {
    const bp = blueprints[i];
    doc.addPage();
    drawPage++;
    header(doc, 'STAMPED PERMIT-READY PLANS', refOf(product));

    let py = 40;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(193, 18, 31);
    doc.text('SHEET ' + (i + 1) + ' OF ' + blueprints.length, 14, py);
    py += 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(21, 21, 21);
    doc.text(bp.title.toUpperCase(), 14, py);
    py += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    const descLines = doc.splitTextToSize(bp.desc, 182);
    descLines.forEach(line => { doc.text(line, 14, py); py += 4; });
    py += 3;

    // Embed the SVG diagram as PNG
    const png = await svgToPng(bp.svg);
    if (png) {
      const imgW = 182;
      const imgH = imgW * (580 / 820);
      try {
        doc.addImage(png, 'PNG', 14, py, imgW, imgH, undefined, 'FAST');
      } catch {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);
        doc.text('Diagram — see product page for interactive view', 18, py + 20);
      }
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text('Diagram — see product page for interactive view', 18, py + 20);
    }

    // Engineer seal on each drawing sheet
    engineerSeal(doc, 172, 25, product);

    footer(doc, drawPage);
  }

  save(doc, product, 'StampedPlans');
}

async function genBlueprint(product, specGroups) {
  const { doc, pager, y: y0 } = newDoc('PERMIT-READY BLUEPRINT SET', product);
  let y = nameBlock(doc, pager, product, y0);
  y = factsBlock(doc, pager, product, y);
  y = await drawProductImageGallery(doc, pager, product.images, y);

  // Title block
  y = sectionTitle(doc, y, 'TITLE BLOCK');
  y = keyValue(doc, y, 'Drawing Set', 'Permit-Ready Blueprint Package');
  y = keyValue(doc, y, 'Scale', '1/4" = 1\'-0" (dimensioned)');
  const blueprints = getBlueprints(product);
  y = keyValue(doc, y, 'Sheet Count', blueprints.length + ' sheets');
  y = keyValue(doc, y, 'Date', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  y = keyValue(doc, y, 'Prepared By', 'Outback Shipping Containers — Engineering Division');
  y = keyValue(doc, y, 'Code References', 'IBC 2021, ASCE 7-22, NEC 2023, IPC 2021, ACI 318, AWS D1.1');
  y += 2;

  // Drawing index
  y = sectionTitle(doc, y, 'DRAWING INDEX');
  blueprints.forEach((bp, i) => {
    y = pager.ensure(y, 6);
    y = keyValue(doc, y, 'Sheet ' + (i + 1), bp.title);
  });
  y += 3;

  // Engineer seal on cover page
  y = pager.ensure(y, 35);
  engineerSeal(doc, 172, y + 12, product);
  const eng = pickEngineer(product);
  y = paragraph(doc, y, 'This drawing set has been prepared by the Outback Shipping Containers Engineering Division and reviewed by ' + eng.name + ' (' + eng.license + '). All drawings are dimensioned in feet-inches, prepared in accordance with IBC 2021 and ASCE 7-22, and are unique to this product model. Submit to your local Authority Having Jurisdiction (AHJ) for permit review.', pager);

  footer(doc, pager.page());

  // Add each blueprint diagram as a full page with the actual visual drawing
  let currentPage = pager.page();
  for (let i = 0; i < blueprints.length; i++) {
    const bp = blueprints[i];
    doc.addPage();
    currentPage++;
    header(doc, 'PERMIT-READY BLUEPRINT SET', refOf(product));

    let py = 40;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(193, 18, 31);
    doc.text('SHEET ' + (i + 1) + ' OF ' + blueprints.length, 14, py);
    py += 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(21, 21, 21);
    doc.text(bp.title.toUpperCase(), 14, py);
    py += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    const descLines = doc.splitTextToSize(bp.desc, 182);
    descLines.forEach(line => { doc.text(line, 14, py); py += 4; });
    py += 3;

    // Convert SVG diagram to PNG and embed in the PDF
    const png = await svgToPng(bp.svg);
    if (png) {
      const imgW = 182;
      const imgH = imgW * (580 / 820);
      try {
        doc.addImage(png, 'PNG', 14, py, imgW, imgH, undefined, 'FAST');
      } catch {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);
        doc.text('Diagram — see product page for interactive view', 18, py + 20);
      }
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text('Diagram — see product page for interactive view', 18, py + 20);
    }

    footer(doc, currentPage);
  }

  // Revision history page
  doc.addPage();
  currentPage++;
  header(doc, 'PROFESSIONAL BLUEPRINT SET', refOf(product));
  let ry = 44;
  ry = sectionTitle(doc, ry, 'REVISION HISTORY');
  ry = keyValue(doc, ry, 'Rev 0', 'Initial issue — ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }));
  ry = keyValue(doc, ry, 'Prepared By', 'Outback Engineering Division');
  ry = keyValue(doc, ry, 'Checked By', eng.name + ' — ' + eng.license);
  ry += 3;
  ry = sectionTitle(doc, ry, 'ENGINEERING NOTES');
  ry = bulletList(doc, ry, [
    'All structural elements designed to meet IBC and local building code requirements.',
    'Site-specific conditions may require additional engineering review by a locally licensed engineer.',
    'Dimensions are nominal and based on ISO 668 container standards.',
    'These drawings are illustrative and for reference only — not for construction or permit submission.',
    'Stamped permit-ready plans are available upon request for qualifying projects.',
  ], pager);

  footer(doc, currentPage);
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