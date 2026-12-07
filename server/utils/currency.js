import Setting from '../models/Setting.js';

const DEFAULT_INR_RATE = 85;

/* 1 USD / 1 USDT = inr_rate (admin controlled) */
export async function getInrRate() {
  try {
    const setting = await Setting.findOne({ key: 'inr_rate' });
    const rate = Number(setting?.value);

    return Number.isFinite(rate) && rate > 0
      ? rate
      : DEFAULT_INR_RATE;
  } catch {
    return DEFAULT_INR_RATE;
  }
}

/* Amounts are stored in USD/USDT, but shown to users in INR. Whole rupees. */
export async function formatInrFromUsd(amount) {
  const rate = await getInrRate();
  const value = Math.round((Number(amount) || 0) * rate);

  return `₹${value.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}
