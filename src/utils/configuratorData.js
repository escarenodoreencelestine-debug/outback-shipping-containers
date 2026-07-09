export const CATEGORIES = [
  {
    id: 'container', label: 'Shipping Containers', icon: 'Package',
    image: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=800&q=80',
    description: 'Standard and high-cube shipping containers for storage, transport, and modification.',
    basePrice: 2500, buildTime: '1–2 weeks', deliveryTime: '5–10 business days',
    tagline: 'Secure, durable, ready to ship',
  },
  {
    id: 'home', label: 'Container Homes', icon: 'Home',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
    description: 'Fully livable container homes with insulation, utilities, and premium finishes.',
    basePrice: 45000, buildTime: '6–8 weeks', deliveryTime: '2–3 weeks',
    tagline: 'Modern living, reimagined',
  },
  {
    id: 'office', label: 'Container Offices', icon: 'Building2',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
    description: 'Turnkey modular offices with electrical, HVAC, data, and professional finishes.',
    basePrice: 18000, buildTime: '3–5 weeks', deliveryTime: '1–2 weeks',
    tagline: 'Workspace anywhere',
  },
  {
    id: 'pool', label: 'Container Pools', icon: 'Waves',
    image: 'https://media.base44.com/images/public/6a4f6e9d6f3fbfde34975c08/c1f34a124_generated_image.png',
    description: 'Stunning container pools with filtration, heating, lighting, and decking.',
    basePrice: 22000, buildTime: '4–6 weeks', deliveryTime: '1–2 weeks',
    tagline: 'Backyard luxury',
  },
];

export const SIZES = {
  container: [
    { id: '10ft', label: '10ft', price: 1800, dims: { w: 3.0, h: 2.6, d: 2.4 } },
    { id: '20ft', label: '20ft', price: 2500, dims: { w: 6.0, h: 2.6, d: 2.4 } },
    { id: '20ft-hc', label: '20ft High Cube', price: 3200, dims: { w: 6.0, h: 2.9, d: 2.4 } },
    { id: '40ft', label: '40ft', price: 3800, dims: { w: 12.0, h: 2.6, d: 2.4 } },
    { id: '40ft-hc', label: '40ft High Cube', price: 4500, dims: { w: 12.0, h: 2.9, d: 2.4 } },
    { id: '45ft', label: '45ft', price: 5500, dims: { w: 13.5, h: 2.9, d: 2.4 } },
    { id: '53ft', label: '53ft', price: 7200, dims: { w: 16.15, h: 2.9, d: 2.4 } },
  ],
  office: [
    { id: '10ft', label: '10ft Office', price: 12000, dims: { w: 3.0, h: 2.6, d: 2.4 } },
    { id: '20ft', label: '20ft Office', price: 18000, dims: { w: 6.0, h: 2.9, d: 2.4 } },
    { id: '40ft', label: '40ft Office', price: 32000, dims: { w: 12.0, h: 2.9, d: 2.4 } },
  ],
  pool: [
    { id: '10ft', label: '10ft Pool', price: 18000, dims: { w: 3.0, h: 2.4, d: 2.4 } },
    { id: '20ft', label: '20ft Pool', price: 22000, dims: { w: 6.0, h: 2.4, d: 2.4 } },
    { id: '40ft', label: '40ft Pool', price: 34000, dims: { w: 12.0, h: 2.4, d: 2.4 } },
  ],
};

export const CATEGORY_OPTIONS = {
  container: [
    { id: 'condition', label: 'Condition', type: 'single', options: [
      { id: 'new', label: 'New (One-Trip)', price: 0 },
      { id: 'cargo-worthy', label: 'Cargo Worthy', price: -600 },
      { id: 'wwt', label: 'Wind & Watertight', price: -900 },
      { id: 'used', label: 'Used', price: -800 },
      { id: 'refurbished', label: 'Refurbished', price: -400 },
    ]},
    { id: 'doors', label: 'Door Configuration', type: 'single', options: [
      { id: 'standard-end', label: 'Standard End Door', price: 0 },
      { id: 'double-door', label: 'Double Door', price: 1200 },
      { id: 'tunnel', label: 'Tunnel (Both Ends)', price: 1800 },
      { id: 'open-side', label: 'Open Side', price: 2200 },
      { id: 'full-side-access', label: 'Full Side Access', price: 3200 },
    ]},
    { id: 'upgrades', label: 'Optional Upgrades', type: 'multi', options: [
      { id: 'rollup-door', label: 'Roll-up Door', price: 850 },
      { id: 'personnel-door', label: 'Personnel Door', price: 650 },
      { id: 'windows', label: 'Windows', price: 350 },
      { id: 'ventilation', label: 'Ventilation', price: 250 },
      { id: 'spray-foam', label: 'Spray Foam Insulation', price: 1500 },
      { id: 'polyurethane', label: 'Polyurethane Insulation', price: 1200 },
      { id: 'rock-wool', label: 'Rock Wool Insulation', price: 1000 },
      { id: 'shelving', label: 'Shelving', price: 700 },
      { id: 'interior-lighting', label: 'Interior Lighting', price: 450 },
      { id: 'electrical-package', label: 'Electrical Package', price: 2200 },
      { id: 'lock-box', label: 'Lock Box', price: 250 },
      { id: 'security-bars', label: 'Security Bars', price: 600 },
      { id: 'custom-paint', label: 'Custom Paint', price: 750 },
      { id: 'company-branding', label: 'Company Branding', price: 1100 },
      { id: 'flooring-upgrades', label: 'Flooring Upgrades', price: 900 },
    ]},
  ],
  home: [
    { id: 'bedrooms', label: 'Bedrooms', type: 'single', options: [
      { id: 'studio', label: 'Studio', price: 0 },
      { id: '1', label: '1 Bedroom', price: 8000 },
      { id: '2', label: '2 Bedrooms', price: 16000 },
      { id: '3', label: '3 Bedrooms', price: 26000 },
      { id: '4', label: '4 Bedrooms', price: 36000 },
      { id: '5+', label: '5+ Bedrooms', price: 48000 },
    ]},
    { id: 'bathrooms', label: 'Bathrooms', type: 'single', options: [
      { id: '1', label: '1 Bathroom', price: 0 },
      { id: '2', label: '2 Bathrooms', price: 6500 },
      { id: '3', label: '3 Bathrooms', price: 13000 },
      { id: '4', label: '4 Bathrooms', price: 20000 },
    ]},
    { id: 'floors', label: 'Floors', type: 'single', options: [
      { id: 'single', label: 'Single Story', price: 0 },
      { id: 'double', label: 'Double Story', price: 22000 },
    ]},
    { id: 'kitchen', label: 'Kitchen', type: 'single', options: [
      { id: 'standard', label: 'Standard', price: 0 },
      { id: 'premium', label: 'Premium', price: 6500 },
      { id: 'luxury', label: 'Luxury', price: 14000 },
    ]},
    { id: 'livingRoom', label: 'Living Room', type: 'single', options: [
      { id: 'standard', label: 'Standard', price: 0 },
      { id: 'open-concept', label: 'Open Concept', price: 4500 },
      { id: 'luxury', label: 'Luxury', price: 9000 },
    ]},
    { id: 'diningRoom', label: 'Dining Room', type: 'multi', options: [{ id: 'yes', label: 'Include Dining Room', price: 3500 }] },
    { id: 'laundryRoom', label: 'Laundry Room', type: 'multi', options: [{ id: 'yes', label: 'Include Laundry Room', price: 2800 }] },
    { id: 'balcony', label: 'Balcony', type: 'single', options: [
      { id: 'none', label: 'None', price: 0 },
      { id: 'small', label: 'Small', price: 3500 },
      { id: 'large', label: 'Large', price: 6500 },
      { id: 'rooftop', label: 'Rooftop', price: 9000 },
    ]},
    { id: 'roofStyle', label: 'Roof Style', type: 'single', options: [
      { id: 'flat', label: 'Flat', price: 0 },
      { id: 'modern', label: 'Modern', price: 4500 },
      { id: 'gable', label: 'Gable', price: 7500 },
    ]},
    { id: 'exteriorFinish', label: 'Exterior Finish', type: 'single', options: [
      { id: 'painted-steel', label: 'Painted Steel', price: 0 },
      { id: 'wood-cladding', label: 'Wood Cladding', price: 8500 },
      { id: 'composite-panels', label: 'Composite Panels', price: 12000 },
      { id: 'luxury-finish', label: 'Luxury Finish', price: 18000 },
    ]},
    { id: 'windows', label: 'Windows', type: 'single', options: [
      { id: 'standard', label: 'Standard', price: 0 },
      { id: 'floor-to-ceiling', label: 'Floor-to-Ceiling', price: 7500 },
      { id: 'panoramic', label: 'Panoramic', price: 12000 },
    ]},
    { id: 'doors', label: 'Doors', type: 'single', options: [
      { id: 'standard', label: 'Standard', price: 0 },
      { id: 'sliding-glass', label: 'Sliding Glass', price: 5500 },
      { id: 'double-entry', label: 'Double Entry', price: 7000 },
    ]},
    { id: 'utilities', label: 'Utilities', type: 'multi', options: [
      { id: 'plumbing', label: 'Plumbing', price: 6500 },
      { id: 'electrical', label: 'Electrical', price: 5500 },
      { id: 'solar', label: 'Solar Power', price: 12000 },
      { id: 'battery', label: 'Battery Storage', price: 8000 },
      { id: 'generator', label: 'Generator Ready', price: 3500 },
      { id: 'hvac', label: 'HVAC', price: 6500 },
      { id: 'smart-home', label: 'Smart Home System', price: 7500 },
      { id: 'security', label: 'Security System', price: 4500 },
      { id: 'water-tank', label: 'Water Tank', price: 3000 },
      { id: 'septic', label: 'Septic Ready', price: 4000 },
    ]},
    { id: 'interiorUpgrades', label: 'Interior Upgrades', type: 'multi', options: [
      { id: 'luxury-bathroom', label: 'Luxury Bathroom', price: 8500 },
      { id: 'fireplace', label: 'Fireplace', price: 5500 },
      { id: 'walk-in-closet', label: 'Walk-in Closet', price: 4000 },
      { id: 'built-in-cabinets', label: 'Built-in Cabinets', price: 5000 },
      { id: 'premium-flooring', label: 'Premium Flooring', price: 6500 },
      { id: 'led-lighting', label: 'LED Lighting Package', price: 3500 },
    ]},
  ],
  office: [
    { id: 'officeSize', label: 'Office Size', type: 'single', isSize: true, options: SIZES.office },
    { id: 'numOffices', label: 'Number of Offices', type: 'single', options: [
      { id: '1', label: '1 Office', price: 0 },
      { id: '2', label: '2 Offices', price: 4000 },
      { id: '3', label: '3 Offices', price: 8000 },
      { id: '4', label: '4 Offices', price: 13000 },
    ]},
    { id: 'features', label: 'Features', type: 'multi', options: [
      { id: 'reception', label: 'Reception Area', price: 3500 },
      { id: 'meeting-room', label: 'Meeting Room', price: 5000 },
      { id: 'restroom', label: 'Restroom', price: 6500 },
      { id: 'kitchenette', label: 'Kitchenette', price: 3500 },
      { id: 'hvac', label: 'HVAC', price: 4500 },
      { id: 'electrical', label: 'Electrical Package', price: 3500 },
      { id: 'data-network', label: 'Data Network', price: 3000 },
      { id: 'internet', label: 'Internet Ready', price: 1200 },
      { id: 'windows', label: 'Windows', price: 2500 },
      { id: 'accessible-ramp', label: 'Accessible Ramp', price: 2200 },
      { id: 'signage', label: 'Company Signage', price: 2800 },
    ]},
    { id: 'doors', label: 'Doors', type: 'single', options: [
      { id: 'standard', label: 'Standard', price: 0 },
      { id: 'sliding-glass', label: 'Sliding Glass', price: 3500 },
      { id: 'double-entry', label: 'Double Entry', price: 4500 },
    ]},
    { id: 'interiorFinish', label: 'Interior Finish', type: 'single', options: [
      { id: 'standard', label: 'Standard', price: 0 },
      { id: 'premium', label: 'Premium', price: 4500 },
      { id: 'luxury', label: 'Luxury', price: 8500 },
    ]},
    { id: 'exteriorFinish', label: 'Exterior Finish', type: 'single', options: [
      { id: 'painted-steel', label: 'Painted Steel', price: 0 },
      { id: 'wood-cladding', label: 'Wood Cladding', price: 5500 },
      { id: 'composite-panels', label: 'Composite Panels', price: 8000 },
    ]},
  ],
  pool: [
    { id: 'poolSize', label: 'Pool Size', type: 'single', isSize: true, options: SIZES.pool },
    { id: 'interiorFinish', label: 'Interior Finish', type: 'single', options: [
      { id: 'fiberglass', label: 'Fiberglass', price: 0 },
      { id: 'tile', label: 'Tile', price: 5500 },
      { id: 'vinyl', label: 'Vinyl', price: 2500 },
    ]},
    { id: 'waterType', label: 'Water Type', type: 'single', options: [
      { id: 'fresh', label: 'Fresh Water', price: 0 },
      { id: 'salt', label: 'Salt Water', price: 3500 },
    ]},
    { id: 'heating', label: 'Heating', type: 'single', options: [
      { id: 'none', label: 'None', price: 0 },
      { id: 'electric', label: 'Electric Heater', price: 4500 },
      { id: 'heat-pump', label: 'Heat Pump', price: 8000 },
    ]},
    { id: 'filtration', label: 'Filtration', type: 'single', options: [
      { id: 'standard', label: 'Standard', price: 0 },
      { id: 'premium', label: 'Premium', price: 3500 },
    ]},
    { id: 'lighting', label: 'Lighting', type: 'single', options: [
      { id: 'none', label: 'None', price: 0 },
      { id: 'led', label: 'LED', price: 2500 },
      { id: 'rgb', label: 'RGB Color-Changing', price: 4500 },
    ]},
    { id: 'steps', label: 'Steps', type: 'single', options: [
      { id: 'internal', label: 'Internal', price: 0 },
      { id: 'external', label: 'External', price: 1800 },
    ]},
    { id: 'decking', label: 'Decking', type: 'single', options: [
      { id: 'none', label: 'None', price: 0 },
      { id: 'timber', label: 'Timber', price: 4500 },
      { id: 'composite', label: 'Composite', price: 6500 },
      { id: 'aluminum', label: 'Aluminum', price: 8500 },
    ]},
    { id: 'features', label: 'Premium Features', type: 'multi', options: [
      { id: 'glass-panel', label: 'Glass Viewing Panel', price: 8500 },
      { id: 'spa-section', label: 'Spa Section', price: 6500 },
      { id: 'waterfall', label: 'Waterfall', price: 3500 },
      { id: 'auto-cover', label: 'Automatic Cover', price: 5500 },
      { id: 'safety-features', label: 'Safety Features', price: 2500 },
    ]},
  ],
};

export const DEFAULT_CONFIGS = {
  container: { size: '20ft', condition: 'new', doors: 'standard-end', upgrades: [] },
  home: { bedrooms: 'studio', bathrooms: '1', floors: 'single', kitchen: 'standard', livingRoom: 'standard', diningRoom: [], laundryRoom: [], balcony: 'none', roofStyle: 'flat', exteriorFinish: 'painted-steel', windows: 'standard', doors: 'standard', utilities: [], interiorUpgrades: [] },
  office: { officeSize: '20ft', numOffices: '1', features: [], doors: 'standard', interiorFinish: 'standard', exteriorFinish: 'painted-steel' },
  pool: { poolSize: '20ft', interiorFinish: 'fiberglass', waterType: 'fresh', heating: 'none', filtration: 'standard', lighting: 'none', steps: 'internal', decking: 'none', features: [] },
};

const CATEGORY_BASE = { container: 0, home: 45000, office: 0, pool: 0 };

export function getDims(category, config) {
  const sizeKey = category === 'container' ? 'size' : category === 'home' ? null : category === 'office' ? 'officeSize' : 'poolSize';
  if (category === 'home') {
    const base = { w: 12.0, h: 2.9, d: 2.4 };
    return config.floors === 'double' ? { ...base, h: base.h * 2 } : base;
  }
  const sizes = SIZES[category];
  const found = sizes?.find(s => s.id === config[sizeKey]) || sizes?.[0];
  return found ? found.dims : { w: 6, h: 2.6, d: 2.4 };
}

export function calculateConfigPrice(category, config) {
  const cat = CATEGORIES.find(c => c.id === category);
  const lineItems = [];
  const sizeKey = category === 'container' ? 'size' : category === 'office' ? 'officeSize' : 'poolSize';
  const sizes = SIZES[category];
  let basePrice;
  if (sizes) {
    const sizeOpt = sizes.find(s => s.id === config[sizeKey]) || sizes[0];
    basePrice = sizeOpt.price;
  } else {
    basePrice = cat.basePrice;
  }

  const groups = CATEGORY_OPTIONS[category] || [];
  groups.forEach(group => {
    if (group.isSize) return;
    if (group.type === 'single') {
      const opt = group.options.find(o => o.id === config[group.id]);
      if (opt && opt.price !== 0) lineItems.push({ label: `${group.label}: ${opt.label}`, price: opt.price });
    } else {
      const selected = config[group.id] || [];
      selected.forEach(selId => {
        const opt = group.options.find(o => o.id === selId);
        if (opt && opt.price !== 0) lineItems.push({ label: opt.label, price: opt.price });
      });
    }
  });

  const upgrades = lineItems.reduce((sum, li) => sum + li.price, 0);
  const total = basePrice + upgrades;
  return { basePrice, lineItems, upgrades, total, category: cat };
}

export function buildSpecLines(category, config, priceData) {
  const cat = CATEGORIES.find(c => c.id === category);
  const dims = getDims(category, config);
  const lines = [
    { label: 'Category', value: cat.label },
    { label: 'Configuration Reference', value: '' },
    { label: 'Estimated Build Time', value: cat.buildTime },
    { label: 'Estimated Delivery Time', value: cat.deliveryTime },
    { label: 'Estimated Total', value: `$${priceData.total.toLocaleString()}` },
    { label: 'External Dimensions (L×W×H)', value: `${dims.w}m × ${dims.d}m × ${dims.h}m` },
  ];

  const groups = CATEGORY_OPTIONS[category] || [];
  groups.forEach(group => {
    if (group.isSize) {
      const sizeKey = category === 'office' ? 'officeSize' : 'poolSize';
      const opt = group.options.find(o => o.id === config[sizeKey]);
      if (opt) lines.push({ label: group.label, value: opt.label });
      return;
    }
    if (group.type === 'single') {
      const opt = group.options.find(o => o.id === config[group.id]);
      if (opt) lines.push({ label: group.label, value: opt.label });
    } else {
      const selected = config[group.id] || [];
      if (selected.length === 0) {
        lines.push({ label: group.label, value: 'None' });
      } else {
        const labels = selected.map(selId => group.options.find(o => o.id === selId)?.label).filter(Boolean).join(', ');
        lines.push({ label: group.label, value: labels });
      }
    }
  });

  if (category === 'container') {
    const sizeOpt = SIZES.container.find(s => s.id === config.size);
    if (sizeOpt) lines.splice(6, 0, { label: 'Container Size', value: sizeOpt.label });
  }

  return lines;
}

export function generateRefNumber(category) {
  const prefix = category.toUpperCase().slice(0, 3);
  const ts = Date.now().toString(36).toUpperCase().slice(-6);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `OSC-${prefix}-${ts}-${rand}`;
}