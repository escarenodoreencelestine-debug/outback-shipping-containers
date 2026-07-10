/**
 * Shared financing logic — used across the Financing page, product pages,
 * calculators, proposals, quotations, invoices, and PDFs.
 *
 * Positioning: premium container homes ($50K–$300K+).
 * Minimum advertised monthly payment: $1,799/month.
 * Rates are NOT advertised as fixed APRs — "subject to approval" language.
 */

// Available financing terms (months)
export const FINANCING_TERMS = [12, 24, 60, 84];

// The lowest monthly payment shown anywhere on the website
export const MIN_MONTHLY_PAYMENT = 1799;

// Representative internal rate used ONLY for illustrative calculations.
// Never displayed to users — all rates are "subject to approval."
const REPRESENTATIVE_APR = 0.0699;

// Minimum purchase price eligible for financing
export const MIN_FINANCE_PRICE = 50000;

/**
 * Standard amortization formula: M = P * r * (1+r)^n / ((1+r)^n - 1)
 * @param {number} price - Purchase price in dollars
 * @param {number} termMonths - Loan term in months
 * @param {number} apr - Annual percentage rate (decimal, e.g. 0.0699)
 * @returns {number} Monthly payment in dollars
 */
export function calculateMonthlyPayment(price, termMonths, apr = REPRESENTATIVE_APR) {
  const p = Number(price) || 0;
  const n = Number(termMonths) || 12;
  if (p <= 0 || n <= 0) return 0;

  // 0% APR edge case (12-month promotional term)
  if (apr === 0) return p / n;

  const r = apr / 12;
  const factor = Math.pow(1 + r, n);
  return (p * r * factor) / (factor - 1);
}

/**
 * Returns financing estimates for all available terms for a given price.
 * Enforces the $1,799/month minimum floor.
 * @param {number} price - Purchase price
 * @returns {Array<{term: number, monthly: number, raw: number, floored: boolean}>}
 */
export function getFinancingEstimates(price) {
  const p = Number(price) || 0;
  return FINANCING_TERMS.map(term => {
    // 12-month term uses 0% promotional rate for qualified buyers
    const apr = term === 12 ? 0 : REPRESENTATIVE_APR;
    const raw = calculateMonthlyPayment(p, term, apr);
    const floored = raw < MIN_MONTHLY_PAYMENT;
    return {
      term,
      raw: Math.round(raw),
      monthly: Math.max(Math.round(raw), MIN_MONTHLY_PAYMENT),
      floored,
    };
  });
}

/**
 * Returns the lowest (84-month) monthly payment for a price, with floor.
 * Used for "From $X/month" badges on product cards and pages.
 */
export function getStartingMonthly(price) {
  const estimates = getFinancingEstimates(price);
  const lowest = estimates[estimates.length - 1]; // 84 months
  return lowest.monthly;
}

// Premium financing plan descriptions (no fixed APRs advertised)
export const FINANCING_PLANS = [
  {
    term: '12 Months',
    rateLabel: '0% Promotional',
    desc: 'For qualified buyers — pay off your container home quickly with no interest.',
    badge: 'Pay Off Fast',
  },
  {
    term: '24 Months',
    rateLabel: 'Competitive Rate',
    desc: 'Lower monthly payments with competitive financing for qualified buyers.',
    badge: null,
  },
  {
    term: '60 Months',
    rateLabel: 'Premium Financing',
    desc: 'Designed for luxury container homes — balanced term and monthly payment.',
    badge: null,
  },
  {
    term: '84 Months',
    rateLabel: 'Lowest Payment',
    desc: 'Maximum flexibility with the lowest monthly payment for premium builds.',
    badge: 'Lowest Payment',
  },
];

// Illustrative premium financing examples (NOT guaranteed offers)
export const PREMIUM_EXAMPLES = [
  {
    title: 'Premium Container Home',
    price: '$120,000',
    term: '84 months',
    monthly: '$1,799/mo',
    desc: 'Entry-level luxury container home with premium finishes, insulation, and electrical.',
  },
  {
    title: 'Luxury Family Container Home',
    price: '$185,000',
    term: '84 months',
    monthly: '$2,599/mo',
    desc: 'Multi-container family home with full plumbing, HVAC, and high-end interior finishes.',
  },
  {
    title: 'Luxury Estate Container Home',
    price: '$295,000',
    term: '84 months',
    monthly: '$3,999/mo',
    desc: 'Estate-scale multi-container home with custom floor plan, solar, and luxury upgrades.',
  },
];

// Disclaimer text used across all financing presentations
export const FINANCING_DISCLAIMER =
  'Financing examples are illustrative only and not a guarantee of credit. Monthly payments shown are starting estimates based on representative rates for qualified buyers. Actual rate, term, and monthly payment depend on your credit profile, down payment, and final lender terms. Financing is subject to credit approval and is available for container home purchases only.';