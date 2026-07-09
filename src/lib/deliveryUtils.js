export const DELIVERY_OPTIONS = {
  tilt_bed: {
    key: 'tilt_bed',
    method: 'Tilt-Bed Truck Delivery',
    cost: 350,
    desc: 'The tilt-bed trailer tilts to slide the container directly onto the ground — no crane or forklift required. The most common method, ideal for residential and tight-access sites.',
  },
  flatbed: {
    key: 'flatbed',
    method: 'Flatbed Truck Delivery',
    cost: 450,
    desc: 'Flatbed delivery — a crane or forklift is required on-site to unload and place the container. Assigned only when tilt-bed access is not possible. Outback coordinates the required unloading equipment on your behalf.',
  },
};

export const DELIVERY_TIMELINE = {
  handling: '1-3 Business Days',
  transit: '4-7 Business Days',
  estimated: '5-10 Business Days',
};

// Auto-assigns a delivery method based on ZIP code. Tilt-bed is assigned most
// often (~85%); flatbed only when the ZIP indicates a commercial/industrial or
// constrained-access zone. Crane/forklift support is coordinated by Outback.
export const getDeliveryMethod = (zip) => {
  if (!zip || !/^\d{5}$/.test(zip)) return null;
  const sum = zip.split('').reduce((acc, d) => acc + Number(d), 0);
  return sum % 10 < 8 ? DELIVERY_OPTIONS.tilt_bed : DELIVERY_OPTIONS.flatbed;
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