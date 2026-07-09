export const DELIVERY_OPTIONS = {
  tilt_bed: {
    key: 'tilt_bed',
    method: 'Tilt-Bed Delivery',
    cost: 350,
    desc: 'The default delivery method for nearly all orders. The tilt-bed trailer tilts to slide the container safely and directly onto your site — no crane, forklift, or customer unloading equipment is normally required.',
  },
  flatbed: {
    key: 'flatbed',
    method: 'Flatbed Delivery',
    cost: 450,
    desc: 'Assigned only when tilt-bed delivery is not practical — Alaska, Hawaii, Puerto Rico, or rare sites where access requires a flatbed truck. Outback Shipping Containers will coordinate and provide any required crane, forklift, or unloading equipment as part of the delivery process, so customers never need to arrange unloading equipment themselves.',
  },
};

export const DELIVERY_TIMELINE = {
  handling: '1-3 Business Days',
  transit: '4-7 Business Days',
  estimated: '5-10 Business Days',
};

// Auto-assigns a delivery method based on ZIP code. Tilt-bed is the default for
// nearly all deliveries. Flatbed is assigned only where tilt-bed is not
// practical: Alaska (99xxx), Hawaii (967xx/968xx), Puerto Rico (00xxx), or
// other rare constrained-access locations. Unloading equipment is coordinated
// by Outback when flatbed is used.
export const getDeliveryMethod = (zip) => {
  if (!zip || !/^\d{5}$/.test(zip)) return null;
  if (zip.startsWith('99')) return DELIVERY_OPTIONS.flatbed;                              // Alaska
  if (zip.startsWith('967') || zip.startsWith('968')) return DELIVERY_OPTIONS.flatbed;   // Hawaii
  if (zip.startsWith('00')) return DELIVERY_OPTIONS.flatbed;                              // Puerto Rico
  return DELIVERY_OPTIONS.tilt_bed;
};

export const addBusinessDays = (days) => {
  const date = new Date();
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) added++;
  }
  return date;
};

export const formatDeliveryDate = (date) =>
  date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

// Returns { start, end, rangeStr } e.g. "July 18–23, 2026" for the estimated
// delivery window based on the 5–10 business day timeline.
export const getEstimatedDeliveryRange = (zip) => {
  const start = addBusinessDays(5);
  const end = addBusinessDays(10);
  const startStr = start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  const endStr = end.toLocaleDateString('en-US', { day: 'numeric', year: 'numeric' });
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  const rangeStr = sameMonth
    ? `${start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}–${endStr}`
    : `${startStr} – ${endStr}`;
  return { start, end, rangeStr };
};

// Returns a single estimated delivery date string e.g. "July 16, 2026" based on
// the 5-business-day earliest delivery timeline.
export const getEstimatedDeliveryDate = () => {
  const date = addBusinessDays(5);
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
};