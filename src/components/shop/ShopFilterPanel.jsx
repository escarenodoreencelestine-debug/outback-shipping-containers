import React from 'react';
import { Search } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

export const FILTER_GROUPS = [
  {
    key: 'category',
    label: 'Category',
    options: ['Shipping Containers', 'Container Homes', 'Container Offices', 'Container Pools', 'Refrigerated Containers', 'Flat Pack Containers', 'Open Top Containers', 'Tunnel Containers', 'Double Door Containers', 'High Cube Containers', 'Custom Containers'],
  },
  {
    key: 'size',
    label: 'Size',
    options: ['10FT', '16FT', '20FT', '20FT Open Side', '30FT', '40FT', '40FT High Cube', '45FT', '53FT'],
  },
  {
    key: 'condition',
    label: 'Condition',
    options: ['New (One-Trip)', 'Used', 'Cargo Worthy', 'Wind & Watertight', 'As-Is'],
  },
  {
    key: 'doorType',
    label: 'Door Configuration',
    options: ['Standard End Door', 'Double Doors', 'Tunnel (Both Ends)', 'Open Side', 'Full Side Access'],
  },
  {
    key: 'insulation',
    label: 'Insulation',
    options: ['None', 'Spray Foam', 'Polyurethane', 'Rock Wool'],
  },
  {
    key: 'intendedUse',
    label: 'Intended Use',
    options: ['Storage', 'Office', 'Home', 'Pool', 'Retail', 'Restaurant', 'Workshop', 'Tiny Home', 'Garage', 'Custom Project'],
  },
  {
    key: 'availability',
    label: 'Availability',
    options: ['In Stock', 'Ready to Ship', 'Custom Order'],
  },
];

function matchCategory(product, value) {
  const cat = (product.category || '').toLowerCase();
  switch (value) {
    case 'Shipping Containers':
      return cat.includes('shipping') || (cat.includes('container') && !cat.includes('home') && !cat.includes('office') && !cat.includes('pool') && !cat.includes('reefer') && !cat.includes('refrig') && !cat.includes('custom') && !cat.includes('flat') && !cat.includes('open top') && !cat.includes('tunnel'));
    case 'Container Homes': return cat.includes('home');
    case 'Container Offices': return cat.includes('office');
    case 'Container Pools': return cat.includes('pool');
    case 'Refrigerated Containers': return cat.includes('reefer') || cat.includes('refrig');
    case 'Flat Pack Containers': return cat.includes('flat');
    case 'Open Top Containers': return cat.includes('open top');
    case 'Tunnel Containers': return cat.includes('tunnel');
    case 'Double Door Containers': return cat.includes('double door');
    case 'High Cube Containers': return cat.includes('high cube');
    case 'Custom Containers': return cat.includes('custom');
    default: return true;
  }
}

function matchSize(product, value) {
  if (value === '20FT Open Side') {
    return product.size === '20FT' && (product.container_type || '').toLowerCase().includes('open side');
  }
  if (value === '40FT High Cube') {
    return product.size === '40FT' && ((product.container_type || '').toLowerCase().includes('high cube') || (product.category || '').toLowerCase().includes('high cube'));
  }
  return product.size === value;
}

function matchCondition(product, value) {
  const cond = (product.condition || '').toLowerCase();
  switch (value) {
    case 'New (One-Trip)': return cond === 'new' || cond.includes('new') || cond.includes('one-trip');
    case 'Used': return cond === 'used' || cond.includes('used');
    case 'Cargo Worthy': return cond.includes('cargo') || cond.includes('refurbished');
    case 'Wind & Watertight': return cond.includes('wind') || cond.includes('watertight') || cond.includes('like new');
    case 'As-Is': return cond.includes('as-is') || cond.includes('as is');
    default: return true;
  }
}

function matchDoorType(product, value) {
  const ct = (product.container_type || '').toLowerCase();
  const specs = product.specifications || {};
  const doorType = ((specs.door_type || '') + ' ' + (specs.doorType || '')).toLowerCase();
  const features = (product.features || []).join(' ').toLowerCase();
  const text = `${ct} ${doorType} ${features}`;
  switch (value) {
    case 'Standard End Door': return text.includes('standard') || text.includes('single end') || (!text.includes('double') && !text.includes('tunnel') && !text.includes('open side') && !text.includes('full side'));
    case 'Double Doors': return text.includes('double');
    case 'Tunnel (Both Ends)': return text.includes('tunnel');
    case 'Open Side': return text.includes('open side');
    case 'Full Side Access': return text.includes('full side');
    default: return true;
  }
}

function matchInsulation(product, value) {
  const specs = product.specifications || {};
  const features = (product.features || []).join(' ').toLowerCase();
  const insulation = ((specs.insulation || '') + ' ' + (specs.Insulation || '')).toLowerCase();
  const text = `${insulation} ${features}`;
  switch (value) {
    case 'None': return text.includes('none') || text.includes('no insulation') || (!text.includes('foam') && !text.includes('polyurethane') && !text.includes('rock wool') && !text.includes('insulat'));
    case 'Spray Foam': return text.includes('foam') || text.includes('spray');
    case 'Polyurethane': return text.includes('polyurethane') || text.includes('poly');
    case 'Rock Wool': return text.includes('rock wool') || text.includes('rock');
    default: return true;
  }
}

function matchIntendedUse(product, value) {
  const apps = (product.applications || []).join(' ').toLowerCase();
  const cat = (product.category || '').toLowerCase();
  const text = `${apps} ${cat}`;
  switch (value) {
    case 'Storage': return text.includes('storage');
    case 'Office': return text.includes('office');
    case 'Home': return text.includes('home') || text.includes('living');
    case 'Pool': return text.includes('pool');
    case 'Retail': return text.includes('retail') || text.includes('shop');
    case 'Restaurant': return text.includes('restaurant') || text.includes('food') || text.includes('cafe');
    case 'Workshop': return text.includes('workshop');
    case 'Tiny Home': return text.includes('tiny') || text.includes('cabin');
    case 'Garage': return text.includes('garage') || text.includes('parking');
    case 'Custom Project': return text.includes('custom');
    default: return true;
  }
}

function matchAvailability(product, value) {
  switch (value) {
    case 'In Stock': return (product.stock_quantity || 0) > 0;
    case 'Ready to Ship': return (product.stock_quantity || 0) > 0 && !(product.category || '').toLowerCase().includes('custom');
    case 'Custom Order': return (product.category || '').toLowerCase().includes('custom') || (product.stock_quantity || 0) === 0;
    default: return true;
  }
}

export function matchProduct(product, filters, priceRange, searchQuery) {
  if (searchQuery) {
    const q = searchQuery.toLowerCase().trim();
    const searchText = `${product.name || ''} ${product.description || ''} ${product.short_description || ''} ${product.category || ''} ${product.sku || ''} ${product.container_type || ''} ${(product.features || []).join(' ')}`.toLowerCase();
    if (!searchText.includes(q)) return false;
  }
  if (filters.category && !matchCategory(product, filters.category)) return false;
  if (filters.size && !matchSize(product, filters.size)) return false;
  if (filters.condition && !matchCondition(product, filters.condition)) return false;
  if (filters.doorType && !matchDoorType(product, filters.doorType)) return false;
  if (filters.insulation && !matchInsulation(product, filters.insulation)) return false;
  if (filters.intendedUse && !matchIntendedUse(product, filters.intendedUse)) return false;
  if (filters.availability && !matchAvailability(product, filters.availability)) return false;
  const price = product.sale_price || product.price || 0;
  if (price < priceRange[0] || price > priceRange[1]) return false;
  return true;
}

function FilterButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`press px-3 py-2 text-[11px] font-heading font-bold uppercase tracking-wider border-2 rounded-none transition-all whitespace-nowrap ${
        active
          ? 'bg-outback-red text-white border-outback-red'
          : 'bg-white text-outback-charcoal border-outback-charcoal/15 hover:border-outback-charcoal/40 hover:bg-outback-concrete/50'
      }`}
    >
      {children}
    </button>
  );
}

export default function ShopFilterPanel({
  searchQuery, setSearchQuery,
  filters, toggleFilter,
  priceRange, setPriceRange, priceBounds,
}) {
  return (
    <div className="space-y-5">
      {/* Search */}
      <div>
        <label className="font-heading font-bold text-[11px] uppercase tracking-widest text-outback-charcoal mb-2.5 block">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full h-11 pl-10 pr-4 bg-white border-2 border-outback-charcoal/15 rounded-none text-sm focus:border-outback-red outline-none transition-colors"
          />
        </div>
      </div>

      {/* Filter groups */}
      {FILTER_GROUPS.map(group => (
        <div key={group.key}>
          <label className="font-heading font-bold text-[11px] uppercase tracking-widest text-outback-charcoal mb-2.5 block">
            {group.label}
          </label>
          <div className="flex flex-wrap gap-2">
            <FilterButton active={!filters[group.key]} onClick={() => toggleFilter(group.key, '')}>ALL</FilterButton>
            {group.options.map(opt => (
              <FilterButton key={opt} active={filters[group.key] === opt} onClick={() => toggleFilter(group.key, opt)}>
                {opt}
              </FilterButton>
            ))}
          </div>
        </div>
      ))}

      {/* Price Range */}
      <div>
        <label className="font-heading font-bold text-[11px] uppercase tracking-widest text-outback-charcoal mb-2.5 block">
          Price Range
        </label>
        <div className="px-1 pt-2 pb-1">
          <Slider
            value={priceRange}
            onValueChange={setPriceRange}
            min={priceBounds[0]}
            max={priceBounds[1]}
            step={500}
            minStepsBetweenThumbs={1}
          />
          <div className="flex items-center justify-between text-sm mt-3">
            <span className="font-heading font-bold text-outback-charcoal">${priceRange[0].toLocaleString()}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">to</span>
            <span className="font-heading font-bold text-outback-charcoal">${priceRange[1].toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}