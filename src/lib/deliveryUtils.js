export const DELIVERY_OPTIONS = {
  tilt_bed: {
    key: 'tilt_bed',
    method: 'Tilt Bed Truck Delivery',
    cost: 350,
    desc: 'Tilt-bed truck tilts the bed to slide the container off directly onto the ground — no crane or forklift required. Ideal for residential and tight-access sites.',
  },
  flatbed: {
    key: 'flatbed',
    method: 'Flatbed Truck Delivery',
    cost: 450,
    desc: 'Flatbed truck delivery — a crane or forklift is required at the delivery site to unload and place the container. Ideal for commercial and industrial sites.',
  },
};

export const DELIVERY_TIMELINE = {
  handling: '1-3 Business Days',
  transit: '4-7 Business Days',
  estimated: '5-10 Business Days',
};

export const getDeliveryMethod = (zip) => {
  if (!zip || !/^\d{5}$/.test(zip)) return null;
  const sum = zip.split('').reduce((acc, d) => acc + Number(d), 0);
  return sum % 2 === 0 ? DELIVERY_OPTIONS.tilt_bed : DELIVERY_OPTIONS.flatbed;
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