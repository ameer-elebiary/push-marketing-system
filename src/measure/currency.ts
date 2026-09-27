// src/measure/currency.ts
// Reporting currencies. Only two-decimal currencies: amounts are stored in
// hundredths, so KWD, BHD and OMR (thousandths) would be off by ten.
export var CURRENCIES = ["USD", "EUR", "GBP", "EGP", "SAR", "AED", "QAR"] as const;
export type Currency = typeof CURRENCIES[number];

export function isCurrency(c: unknown): c is Currency {
  return typeof c === "string" && (CURRENCIES as readonly string[]).includes(c);
}

/** The app's money format: whole units with separators, minor units only under 100. */
export function formatMoney(minor: number, currency: string = "USD"): string {
  const cur = isCurrency(currency) ? currency : "USD";
  const v = (Number(minor) || 0) / 100, a = Math.abs(v);
  const showMinor = a < 100 && Math.round(a * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: cur, currencyDisplay: "narrowSymbol",
    minimumFractionDigits: showMinor ? 2 : 0, maximumFractionDigits: showMinor ? 2 : 0
  }).format(v);
}

export async function accountCurrency(db, accountId: string): Promise<Currency> {
  const r = await db.prepare("SELECT currency FROM settings WHERE account_id = ?").bind(accountId).first().catch(() => null);
  return isCurrency(r?.currency) ? r.currency : "USD";
}
