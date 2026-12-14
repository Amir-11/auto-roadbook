// Pure pricing rules. Shared by the UI and the server so totals always agree.

export const DISCOUNT_TIERS = [
  { minDays: 30, rate: 0.25 },
  { minDays: 14, rate: 0.15 },
  { minDays: 7, rate: 0.1 },
] as const;

export type AddonId = "delivery" | "second_driver" | "chauffeur" | "baby_seat";

/** Per-day add-on prices in DT. Paid ones are placeholders until the owner confirms them. */
export const ADDON_PRICES: Record<AddonId, number> = {
  delivery: 0,
  second_driver: 10,
  baby_seat: 8,
  chauffeur: 120,
};

export const ADDON_IDS = Object.keys(ADDON_PRICES) as AddonId[];

export function discountRate(days: number): number {
  for (const tier of DISCOUNT_TIERS) {
    if (days >= tier.minDays) return tier.rate;
  }
  return 0;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Billable days: every started 24h period counts, minimum 1. */
export function rentalDays(pickup: Date, ret: Date): number {
  const ms = ret.getTime() - pickup.getTime();
  if (!Number.isFinite(ms) || ms <= 0) return 1;
  return Math.max(1, Math.ceil(ms / 86_400_000));
}

export interface Quote {
  days: number;
  rate: number;
  dayPrice: number;
  base: number;
  discount: number;
  rental: number;
  addons: number;
  total: number;
}

export function quote(pricePerDay: number, days: number, addonIds: readonly AddonId[] = []): Quote {
  const d = Math.max(1, Math.floor(days));
  const rate = discountRate(d);
  const base = round2(pricePerDay * d);
  const discount = round2(base * rate);
  const rental = round2(base - discount);
  const perDay = addonIds.reduce((sum, id) => sum + ADDON_PRICES[id], 0);
  const addons = round2(perDay * d);
  return {
    days: d,
    rate,
    dayPrice: round2(pricePerDay * (1 - rate)),
    base,
    discount,
    rental,
    addons,
    total: round2(rental + addons),
  };
}

/** Long-term leasing: a 30-day month at the 30+ day rate. */
export function lldMonthly(pricePerDay: number): number {
  return quote(pricePerDay, 30).rental;
}

export type Currency = "TND" | "EUR" | "USD";

/** Indicative conversion rates from 1 DT. Payment is always in DT. */
export const CURRENCY_RATES: Record<Currency, number> = { TND: 1, EUR: 0.29, USD: 0.32 };

function group(n: string): string {
  return n.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
}

export function formatMoney(tnd: number, currency: Currency): string {
  const v = tnd * CURRENCY_RATES[currency];
  if (currency === "TND") {
    const s = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(".", ",");
    return `${group(s)} DT`;
  }
  const s = v < 100 ? v.toFixed(2) : String(Math.round(v));
  const [int = "0", dec] = s.split(".");
  const body = dec ? `${group(int)},${dec}` : group(int);
  return currency === "EUR" ? `${body} €` : `$${body}`;
}
