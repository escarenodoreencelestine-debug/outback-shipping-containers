function productText(p) {
  return [
    p.name, p.description, p.short_description,
    p.category, p.container_type, p.condition, p.size,
    ...(p.features || []),
  ].filter(Boolean).join(' ').toLowerCase();
}

function filterByCategory(products, category) {
  const filters = {
    shipping: p => {
      const c = (p.category || '').toLowerCase();
      return !c.includes('home') && !c.includes('pool') && !c.includes('office') && !c.includes('custom');
    },
    home: p => (p.category || '').toLowerCase().includes('home'),
    office: p => (p.category || '').toLowerCase().includes('office'),
    pool: p => (p.category || '').toLowerCase().includes('pool'),
  };
  return products.filter(filters[category] || (() => true));
}

const has = (answers, key) => {
  const v = answers[key];
  return v !== undefined && v !== '' && v !== 'either' && !(Array.isArray(v) && v.length === 0);
};

const BUDGET_RANGES = {
  under_3k: [0, 3000],
  '3k_10k': [3000, 10000],
  '10k_50k': [10000, 50000],
  '50k_plus': [50000, Infinity],
};

function budgetScore(p, ans) {
  if (!ans || ans === 'none') return { frac: 0.85 };
  const range = BUDGET_RANGES[ans];
  if (!range) return { frac: 0.85 };
  const price = p.sale_price || p.price || 0;
  const hi = range[1];
  if (price <= hi) return { frac: 1, reason: `Within your budget ($${price.toLocaleString()})` };
  if (price <= hi * 1.2) return { frac: 0.5 };
  return { frac: 0 };
}

function sizeScore(p, ans, label) {
  if (!ans) return { frac: 0.85 };
  if (ans === 'multi' || ans === 'custom') return { frac: 0.8 };
  if (p.size === ans) return { frac: 1, reason: `${p.size} ${label}` };
  return { frac: 0.15 };
}

function featureScore(text, selected, fMap) {
  if (!selected || selected.length === 0) return { frac: 0.85 };
  const matched = selected.filter(f => text.includes(fMap[f] || f));
  const frac = matched.length / selected.length;
  return { frac, reason: matched.length > 0 ? `${matched.length} of ${selected.length} desired features included` : null };
}

function textMatch(text, ans, map, reasonPrefix) {
  if (!ans) return { frac: 0.85 };
  const t = map[ans];
  if (!t) return { frac: 0.7 };
  return text.includes(t) ? { frac: 1, reason: `${reasonPrefix} ${t}` } : { frac: 0.15 };
}

function criteriaFor(category) {
  if (category === 'shipping') {
    return [
      { key: 'condition', weight: 25, score: (p, a) => {
        if (!has(a, 'condition')) return { frac: 0.85 };
        if (p.condition === a.condition) return { frac: 1, reason: `${p.condition} condition` };
        return { frac: 0.1 };
      }},
      { key: 'containerType', weight: 25, score: (p, a, text) => textMatch(text, a.containerType, {
        high_cube: 'high cube', double_door: 'double door', open_side: 'open side',
        refrigerated: 'refrigerated', open_top: 'open top', standard: 'standard',
      }, 'Type:') },
      { key: 'size', weight: 15, score: (p, a) => sizeScore(p, a.size, 'size') },
      { key: 'primaryUse', weight: 10, score: (p, a, text) => textMatch(text, a.primaryUse, {
        storage: 'storage', shipping: 'cargo', workspace: 'workspace', modification: 'modif',
      }, 'Use:') },
      { key: 'budget', weight: 20, score: (p, a) => budgetScore(p, a.budget) },
    ];
  }
  if (category === 'home') {
    return [
      { key: 'size', weight: 15, score: (p, a) => sizeScore(p, a.size, 'size') },
      { key: 'bedrooms', weight: 12, score: (p, a, text) => textMatch(text, a.bedrooms, {
        studio: 'studio', '1': '1 bed', '2': '2 bed', '3': '3 bed', '4+': '4 bed',
      }, 'Layout:') },
      { key: 'bathrooms', weight: 10, score: (p, a, text) => textMatch(text, a.bathrooms, {
        '1': '1 bath', '2': '2 bath', '3+': '3 bath',
      }, 'Bath:') },
      { key: 'stories', weight: 10, score: (p, a, text) => textMatch(text, a.stories, {
        '1': 'single', '2': 'double',
      }, 'Stories:') },
      { key: 'insulation', weight: 8, score: (p, a, text) => textMatch(text, a.insulation, {
        standard: 'insulat', spray: 'spray foam', premium: 'spray foam',
      }, 'Insulation:') },
      { key: 'features', weight: 20, score: (p, a, text) => featureScore(text, a.features, {
        kitchen: 'kitchen', bathroom: 'bath', living: 'living', laundry: 'laundry',
        balcony: 'balcony', rooftop: 'rooftop', solar: 'solar', ac: 'air', heating: 'heat', smart: 'smart',
      }) },
      { key: 'finishLevel', weight: 10, score: (p, a, text) => textMatch(text, a.finishLevel, {
        basic: 'basic', standard: 'standard', premium: 'premium', luxury: 'luxury',
      }, 'Finish:') },
      { key: 'budget', weight: 15, score: (p, a) => budgetScore(p, a.budget) },
    ];
  }
  if (category === 'office') {
    return [
      { key: 'size', weight: 20, score: (p, a) => sizeScore(p, a.size, 'office') },
      { key: 'rooms', weight: 15, score: (p, a, text) => featureScore(text, a.rooms, {
        reception: 'reception', conference: 'conference', bathroom: 'bath', kitchenette: 'kitchen',
      }) },
      { key: 'features', weight: 20, score: (p, a, text) => featureScore(text, a.features, {
        ac: 'air', electrical: 'electr', internet: 'internet', windows: 'window', security: 'security', branding: 'brand',
      }) },
      { key: 'workstations', weight: 5, score: () => ({ frac: 0.8 }) },
      { key: 'budget', weight: 20, score: (p, a) => budgetScore(p, a.budget) },
    ];
  }
  if (category === 'pool') {
    return [
      { key: 'length', weight: 20, score: (p, a) => sizeScore(p, a.length, 'length') },
      { key: 'depth', weight: 10, score: (p, a, text) => textMatch(text, a.depth, {
        shallow: '4', standard: '5', deep: '6',
      }, 'Depth:') },
      { key: 'finish', weight: 15, score: (p, a, text) => textMatch(text, a.finish, {
        fiberglass: 'fiberglass', stainless: 'stainless',
      }, 'Finish:') },
      { key: 'system', weight: 15, score: (p, a, text) => textMatch(text, a.system, {
        saltwater: 'salt', chlorine: 'chlorin',
      }, 'System:') },
      { key: 'features', weight: 25, score: (p, a, text) => featureScore(text, a.features, {
        heater: 'heat', led: 'led', cover: 'cover', glass: 'glass', jacuzzi: 'jacuzzi',
        filtration: 'filtrat', waterfall: 'waterfall', stairs: 'stair', decking: 'deck', shower: 'shower',
      }) },
      { key: 'budget', weight: 15, score: (p, a) => budgetScore(p, a.budget) },
    ];
  }
  return [];
}

export function matchProducts(products, answers, category) {
  const candidates = filterByCategory(products, category);
  const criteria = criteriaFor(category);
  const activeCriteria = criteria.filter(c => has(answers, c.key));
  const totalW = activeCriteria.reduce((s, c) => s + c.weight, 0) || 1;

  const scored = candidates.map(p => {
    const text = productText(p);
    let gained = 0;
    const reasons = [];
    const seenReasons = new Set();
    activeCriteria.forEach(c => {
      const r = c.score(p, answers, text);
      gained += c.weight * r.frac;
      if (r.reason && !seenReasons.has(r.reason)) { seenReasons.add(r.reason); reasons.push(r.reason); }
    });
    let bonus = 0;
    if (p.status === 'active') bonus += 3;
    if (p.stock_quantity > 0) {
      bonus += 4;
      if (!seenReasons.has('In stock — ready to ship')) reasons.push('In stock — ready to ship');
    }
    let matchPercent = Math.round((gained / totalW) * 100 + bonus);
    matchPercent = Math.max(0, Math.min(100, matchPercent));
    return { product: p, matchPercent, reasons: reasons.slice(0, 4) };
  });

  return scored
    .filter(s => s.matchPercent >= 40)
    .sort((a, b) => b.matchPercent - a.matchPercent)
    .slice(0, 4);
}

export const CATEGORY_TO_CONFIG = {
  shipping: 'container', home: 'home', office: 'office', pool: 'pool',
};