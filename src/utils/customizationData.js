export const SIZES = [
  { id: '10ft', label: '10ft Standard', price: 1800, dims: { w: 3.0, h: 2.6, d: 2.4 } },
  { id: '20ft', label: '20ft Standard', price: 2500, dims: { w: 6.0, h: 2.6, d: 2.4 } },
  { id: '20ft-hc', label: '20ft High Cube', price: 3200, dims: { w: 6.0, h: 2.9, d: 2.4 } },
  { id: '40ft', label: '40ft Standard', price: 3800, dims: { w: 12.0, h: 2.6, d: 2.4 } },
  { id: '40ft-hc', label: '40ft High Cube', price: 4500, dims: { w: 12.0, h: 2.9, d: 2.4 } },
  { id: '45ft-hc', label: '45ft High Cube', price: 5500, dims: { w: 13.5, h: 2.9, d: 2.4 } },
];

export const CONDITIONS = [
  { id: 'new', label: 'New (One-Trip)', priceModifier: 0 },
  { id: 'used', label: 'Used (WWT)', priceModifier: -800 },
  { id: 'refurbished', label: 'Refurbished', priceModifier: -400 },
];

export const CATEGORIES = [
  {
    id: 'doors', label: 'Door Type', icon: 'DoorOpen',
    options: [
      { id: 'standard', label: 'Standard Cargo Doors', price: 0 },
      { id: 'rollup', label: 'Roll-Up Door', price: 850 },
      { id: 'doubledoor', label: 'Double Door (Both Ends)', price: 1200 },
      { id: 'openside', label: 'Open Side Doors', price: 1800 },
      { id: 'french', label: 'French Glass Doors', price: 2200 },
    ],
  },
  {
    id: 'windows', label: 'Windows', icon: 'Sun',
    options: [
      { id: 'none', label: 'No Windows', price: 0 },
      { id: '1', label: '1 Window', price: 350 },
      { id: '2', label: '2 Windows', price: 650 },
      { id: '3', label: '3 Windows', price: 900 },
      { id: '4', label: '4+ Windows', price: 1200 },
    ],
  },
  {
    id: 'insulation', label: 'Insulation', icon: 'Layers',
    options: [
      { id: 'none', label: 'No Insulation', price: 0 },
      { id: 'blanket', label: 'Blanket Insulation', price: 700 },
      { id: 'panel', label: 'Panel Insulation', price: 1100 },
      { id: 'spray', label: 'Spray Foam Insulation', price: 1500 },
    ],
  },
  {
    id: 'electrical', label: 'Electrical', icon: 'Plug',
    options: [
      { id: 'none', label: 'No Electrical', price: 0 },
      { id: 'basic', label: 'Basic (2 Outlets + Lighting)', price: 800 },
      { id: 'full', label: 'Full (Panel + 6 Outlets + LED)', price: 2200 },
      { id: 'solar', label: 'Solar Ready Wiring', price: 3500 },
    ],
  },
  {
    id: 'plumbing', label: 'Plumbing', icon: 'Droplets',
    options: [
      { id: 'none', label: 'No Plumbing', price: 0 },
      { id: 'basic', label: 'Basic (Sink + Water Lines)', price: 1200 },
      { id: 'full', label: 'Full (Bathroom + Kitchen)', price: 3800 },
    ],
  },
  {
    id: 'hvac', label: 'HVAC', icon: 'Wind',
    options: [
      { id: 'none', label: 'No HVAC', price: 0 },
      { id: 'ac', label: 'Air Conditioning', price: 1800 },
      { id: 'mini', label: 'Mini-Split System', price: 2400 },
      { id: 'full', label: 'AC + Heating', price: 2800 },
    ],
  },
  {
    id: 'flooring', label: 'Flooring', icon: 'Wrench',
    options: [
      { id: 'original', label: 'Original Plywood', price: 0 },
      { id: 'epoxy', label: 'Epoxy Coating', price: 450 },
      { id: 'vinyl', label: 'Vinyl Plank', price: 600 },
      { id: 'laminate', label: 'Laminate Flooring', price: 900 },
      { id: 'tile', label: 'Tile Flooring', price: 1400 },
    ],
  },
  {
    id: 'paint', label: 'Exterior Paint', icon: 'PaintBucket',
    options: [
      { id: 'none', label: 'Original (No Paint)', price: 0 },
      { id: 'standard', label: 'Standard Color', price: 400 },
      { id: 'custom', label: 'Custom Color', price: 750 },
      { id: 'logo', label: 'Custom + Logo/Branding', price: 1200 },
    ],
  },
  {
    id: 'roofing', label: 'Roofing', icon: 'Home',
    options: [
      { id: 'standard', label: 'Standard Flat Roof', price: 0 },
      { id: 'shade', label: 'Shade Canopy', price: 1200 },
      { id: 'pitched', label: 'Pitched Roof', price: 1800 },
      { id: 'green', label: 'Green Roof', price: 3500 },
    ],
  },
  {
    id: 'security', label: 'Security', icon: 'Shield',
    options: [
      { id: 'none', label: 'Standard Locking', price: 0 },
      { id: 'hasp', label: 'High-Security Hasp', price: 180 },
      { id: 'lockbox', label: 'Lock Box', price: 250 },
      { id: 'alarm', label: 'Alarm System', price: 900 },
      { id: 'full', label: 'Full Security Suite', price: 1500 },
    ],
  },
  {
    id: 'solar', label: 'Solar Power', icon: 'Lightbulb',
    options: [
      { id: 'none', label: 'No Solar', price: 0 },
      { id: 'basic', label: 'Basic Solar Kit (1kW)', price: 3200 },
      { id: 'full', label: 'Full Solar + Battery (3kW)', price: 6800 },
    ],
  },
  {
    id: 'partition', label: 'Interior Partition', icon: 'Wrench',
    options: [
      { id: 'none', label: 'Open (No Partition)', price: 0 },
      { id: 'single', label: 'Single Partition Wall', price: 800 },
      { id: 'multi', label: 'Multi-Room Layout', price: 1800 },
    ],
  },
];

export function calculatePrice(config) {
  const sizeData = SIZES.find(s => s.id === config.size) || SIZES[1];
  const conditionData = CONDITIONS.find(c => c.id === config.condition) || CONDITIONS[0];
  const basePrice = sizeData.price + conditionData.priceModifier;

  const modifications = CATEGORIES.map(cat => {
    const opt = cat.options.find(o => o.id === config[cat.id]);
    if (!opt || opt.price === 0) return null;
    return { category: cat.label, label: opt.label, price: opt.price };
  }).filter(Boolean);

  const modsTotal = modifications.reduce((sum, m) => sum + m.price, 0);
  const total = basePrice + modsTotal;

  return { basePrice, modsTotal, total, modifications, sizeData, conditionData };
}

export function buildQuoteMessage(config, priceData) {
  const lines = [
    `Container Size: ${priceData.sizeData.label}`,
    `Condition: ${priceData.conditionData.label}`,
    '',
    'Selected Modifications:',
  ];
  if (priceData.modifications.length === 0) {
    lines.push('- None (standard container)');
  } else {
    priceData.modifications.forEach(m => {
      lines.push(`- ${m.category}: ${m.label} — $${m.price.toLocaleString()}`);
    });
  }
  lines.push('', `Estimated Total: $${priceData.total.toLocaleString()}`);
  return lines.join('\n');
}

export const DEFAULT_CONFIG = {
  size: '20ft',
  condition: 'used',
  doors: 'standard',
  windows: 'none',
  insulation: 'none',
  electrical: 'none',
  plumbing: 'none',
  hvac: 'none',
  flooring: 'original',
  paint: 'none',
  roofing: 'standard',
  security: 'none',
  solar: 'none',
  partition: 'none',
};