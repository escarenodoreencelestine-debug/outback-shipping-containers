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

// Build a comprehensive text blob from ALL product fields for robust matching
function productText(product) {
  const cat = (product.category || '').toLowerCase();
  const name = (product.name || '').toLowerCase();
  const type = (product.container_type || '').toLowerCase();
  const desc = (product.description || '').toLowerCase();
  const shortDesc = (product.short_description || '').toLowerCase();
  const apps = (product.applications || []).join(' ').toLowerCase();
  const features = (product.features || []).join(' ').toLowerCase();
  const specs = product.specifications || {};
  const specText = Object.values(specs).map(v => String(v).toLowerCase()).join(' ');
  const sku = (product.sku || '').toLowerCase();
  const cid = (product.container_id || '').toLowerCase();
  return `${cat} ${name} ${type} ${desc} ${shortDesc} ${apps} ${features} ${specText} ${sku} ${cid}`;
}

function isSpecialContainerType(text) {
  return text.includes('home') || text.includes('house') || text.includes('cabin') || text.includes('dwelling') ||
         text.includes('office') || text.includes('canteen') || text.includes('workspace') ||
         text.includes('pool') || text.includes('swim') ||
         text.includes('reefer') || text.includes('refrig') ||
         text.includes('custom') || text.includes('modular') ||
         text.includes('flat pack') || text.includes('flat-pack') || text.includes('foldable') ||
         text.includes('open top') || text.includes('tunnel');
}

function matchCategory(product, value) {
  const text = productText(product);
  switch (value) {
    case 'Shipping Containers':
      return (text.includes('shipping') || text.includes('storage')) && !isSpecialContainerType(text);
    case 'Container Homes':
      return text.includes('home') || text.includes('house') || text.includes('cabin') || text.includes('dwelling') || text.includes('living');
    case 'Container Offices':
      return text.includes('office') || text.includes('canteen') || text.includes('workspace');
    case 'Container Pools':
      return text.includes('pool') || text.includes('swim');
    case 'Refrigerated Containers':
      return text.includes('reefer') || text.includes('refrig');
    case 'Flat Pack Containers':
      return text.includes('flat pack') || text.includes('flat-pack') || text.includes('foldable');
    case 'Open Top Containers':
      return text.includes('open top');
    case 'Tunnel Containers':
      return text.includes('tunnel');
    case 'Double Door Containers':
      return text.includes('double door');
    case 'High Cube Containers':
      return text.includes('high cube') || text.includes('9.5') || text.includes("9'5") || (product.container_type || '').toLowerCase().includes('hc');
    case 'Custom Containers':
      return text.includes('custom') || text.includes('modular');
    default: return true;
  }
}

function matchSize(product, value) {
  const size = product.size || '';
  const type = (product.container_type || '').toLowerCase();
  const cat = (product.category || '').toLowerCase();
  if (value === '20FT Open Side') {
    return size === '20FT' && (type.includes('open side') || cat.includes('open side'));
  }
  if (value === '40FT High Cube') {
    return size === '40FT' && (type.includes('high cube') || cat.includes('high cube') || type.includes('hc'));
  }
  return size === value;
}

function matchCondition(product, value) {
  const cond = (product.condition || '').toLowerCase();
  switch (value) {
    case 'New (One-Trip)': return cond === 'new' || cond.includes('new') || cond.includes('one-trip') || cond.includes('one trip');
    case 'Used': return cond === 'used' || cond.includes('used');
    case 'Cargo Worthy': return cond.includes('cargo') || cond.includes('refurbished');
    case 'Wind & Watertight': return cond.includes('wind') || cond.includes('watertight') || cond.includes('like new');
    case 'As-Is': return cond.includes('as-is') || cond.includes('as is');
    default: return true;
  }
}

function matchDoorType(product, value) {
  const text = productText(product);
  switch (value) {
    case 'Standard End Door':
      return text.includes('standard') || text.includes('single end') ||
             (!text.includes('double') && !text.includes('tunnel') && !text.includes('open side') && !text.includes('full side') && !text.includes('roll'));
    case 'Double Doors':
      return text.includes('double door') || text.includes('double end');
    case 'Tunnel (Both Ends)':
      return text.includes('tunnel');
    case 'Open Side':
      return text.includes('open side') || text.includes('side door');
    case 'Full Side Access':
      return text.includes('full side') || text.includes('four side') || text.includes('4 side');
    default: return true;
  }
}

function matchInsulation(product, value) {
  const text = productText(product);
  switch (value) {
    case 'None':
      return text.includes('no insulation') || text.includes('none') ||
             (!text.includes('foam') && !text.includes('polyurethane') && !text.includes('rock wool') && !text.includes('rockwool') && !text.includes('insulat'));
    case 'Spray Foam':
      return text.includes('spray foam') || text.includes('closed-cell') || text.includes('closed cell') || (text.includes('foam') && !text.includes('polyurethane'));
    case 'Polyurethane':
      return text.includes('polyurethane') || text.includes('poly foam') || text.includes('pu foam');
    case 'Rock Wool':
      return text.includes('rock wool') || text.includes('rockwool');
    default: return true;
  }
}

function matchIntendedUse(product, value) {
  const text = productText(product);
  switch (value) {
    case 'Storage': return text.includes('storage') || text.includes('warehouse');
    case 'Office': return text.includes('office') || text.includes('workspace') || text.includes('canteen');
    case 'Home': return text.includes('home') || text.includes('living') || text.includes('residential') || text.includes('dwelling');
    case 'Pool': return text.includes('pool') || text.includes('swim');
    case 'Retail': return text.includes('retail') || text.includes('shop') || text.includes('store');
    case 'Restaurant': return text.includes('restaurant') || text.includes('food') || text.includes('cafe') || text.includes('kitchen') || text.includes('bar');
    case 'Workshop': return text.includes('workshop') || text.includes('garage');
    case 'Tiny Home': return text.includes('tiny') || text.includes('cabin') || text.includes('adu');
    case 'Garage': return text.includes('garage') || text.includes('parking') || text.includes('vehicle');
    case 'Custom Project': return text.includes('custom') || text.includes('modular') || text.includes('specialty');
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

const MATCH_FUNCTIONS = {
  category: matchCategory,
  size: matchSize,
  condition: matchCondition,
  doorType: matchDoorType,
  insulation: matchInsulation,
  intendedUse: matchIntendedUse,
  availability: matchAvailability,
};

// Compute which filter options have at least one matching product.
// Empty options are hidden from the filter panel.
export function getAvailableFilterOptions(products) {
  const available = {};
  FILTER_GROUPS.forEach(group => {
    available[group.key] = group.options.filter(opt =>
      products.some(p => MATCH_FUNCTIONS[group.key](p, opt))
    );
  });
  return available;
}

export function matchProduct(product, filters, priceRange, searchQuery) {
  if (searchQuery) {
    const q = searchQuery.toLowerCase().trim();
    const searchText = productText(product);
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
  availableOptions,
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

      {/* Filter groups — hide groups and options with no matching products */}
      {FILTER_GROUPS.map(group => {
        const available = availableOptions?.[group.key] ?? group.options;
        if (available.length === 0) return null;
        return (
          <div key={group.key}>
            <label className="font-heading font-bold text-[11px] uppercase tracking-widest text-outback-charcoal mb-2.5 block">
              {group.label}
            </label>
            <div className="flex flex-wrap gap-2">
              <FilterButton active={!filters[group.key]} onClick={() => toggleFilter(group.key, '')}>ALL</FilterButton>
              {available.map(opt => (
                <FilterButton key={opt} active={filters[group.key] === opt} onClick={() => toggleFilter(group.key, opt)}>
                  {opt}
                </FilterButton>
              ))}
            </div>
          </div>
        );
      })}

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