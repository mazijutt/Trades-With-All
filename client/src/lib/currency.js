/*
 * The backend keeps balances / candle data in USD (USDT).
 * Everything shown in the app is converted to INR with the
 * admin-controlled `inr_rate` (1 USDT = inr_rate INR).
 */

export const DEFAULT_INR_RATE = 85;

let inrRate = DEFAULT_INR_RATE;

export function setInrRate(value) {
  const rate = Number(value);

  if (Number.isFinite(rate) && rate > 0) {
    inrRate = rate;
  }
}

export function getInrRate() {
  return inrRate;
}

export function usdToInr(amount) {
  return (Number(amount) || 0) * inrRate;
}

export function inrToUsd(amount) {
  return (Number(amount) || 0) / inrRate;
}

/* `amount` is already an INR value. Whole rupees by default (no decimals). */
export function formatInr(amount, decimals = 0) {
  const value = Math.round(Number(amount) || 0);

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/* `amount` is a USD / USDT value coming from the backend. */
export function formatUsdAsInr(amount) {
  return formatInr(usdToInr(amount));
}

/* Coin prices are USD; small coins need more precision. */
export function formatPriceInr(price) {
  const value = usdToInr(price);

  return formatInr(value, value < 1 ? 4 : 0);
}
