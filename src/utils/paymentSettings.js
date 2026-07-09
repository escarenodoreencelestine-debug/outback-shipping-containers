import { base44 } from '@/api/base44Client';

const DEFAULTS = {
  bank_name: 'Outback Shipping Containers LLC',
  account_name: 'Outback Shipping Containers LLC',
  account_number: '9876543210',
  routing_number: '026009593',
  ach_routing_number: '021000021',
  payment_window_hours: 72,
  notification_email: 'payments@outbackshippingcontainers.com',
};

let cache = null;
let fetching = null;

// Returns the single PaymentSetting record (or sensible defaults if none yet).
// Memoizes after the first successful fetch.
export async function getPaymentSettings() {
  if (cache) return cache;
  if (fetching) return fetching;
  fetching = (async () => {
    try {
      const list = await base44.entities.PaymentSetting.list('-created_date', 1);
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