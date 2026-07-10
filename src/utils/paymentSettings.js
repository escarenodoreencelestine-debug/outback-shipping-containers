import { base44 } from '@/api/base44Client';

const DEFAULTS_OUTBACK = {
  brand_key: 'outback',
  bank_name: 'Outback Shipping Containers LLC',
  account_name: 'Outback Shipping Containers LLC',
  account_number: '9876543210',
  routing_number: '026009593',
  payment_window_hours: 72,
  notification_email: 'payments@outbackshippingcontainers.com',
};

const DEFAULTS_LEASELANE = {
  brand_key: 'leaselane',
  bank_name: '',
  account_name: 'Lease Lane Containers LLC',
  account_number: '',
  routing_number: '',
  payment_window_hours: 72,
  notification_email: 'payments@leaselanecontainers.com',
};

let cache = null;
let fetching = null;

export async function getPaymentSettings(brandKey = 'outback') {
  if (cache && cache.brand_key === brandKey) return cache;
  if (fetching) return fetching;
  fetching = (async () => {
    const DEFAULTS = brandKey === 'leaselane' ? DEFAULTS_LEASELANE : DEFAULTS_OUTBACK;
    try {
      const list = await base44.entities.PaymentSetting.filter({ brand_key: brandKey });
      cache = list && list[0] ? { id: list[0].id, ...DEFAULTS, ...list[0] } : { ...DEFAULTS };
    } catch {
      cache = { ...DEFAULTS };
    }
    fetching = null;
    return cache;
  })();
  return fetching;
}

export function clearPaymentSettingsCache() {
  cache = null;
  fetching = null;
}