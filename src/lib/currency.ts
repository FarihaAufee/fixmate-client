// USD is the canonical currency for stored monetary values and Stripe charges.
// UI prices are converted to BDT using this configured display rate. The default
// (120 BDT per USD) is a fixed application setting, not a live exchange rate.
export const DEFAULT_USD_TO_BDT_RATE = 120
export const USD_CURRENCY = "USD"
export const BDT_CURRENCY = "BDT"

export function parseUsdToBdtRate(
  raw: string | undefined,
  fallback: number = DEFAULT_USD_TO_BDT_RATE
): number {
  if (raw === undefined) return fallback
  const value = Number(raw.trim())
  return Number.isFinite(value) && value > 0 ? value : fallback
}

export const USD_TO_BDT_RATE = parseUsdToBdtRate(
  process.env.NEXT_PUBLIC_USD_TO_BDT_RATE
)

export function convertUsdToBdt(usdAmount: number, rate: number): number {
  if (!Number.isFinite(usdAmount) || !Number.isFinite(rate)) return 0
  return Math.round(usdAmount * rate * 100) / 100
}

export function convertBdtToUsd(
  bdtAmount: number,
  rate: number = USD_TO_BDT_RATE
): number {
  if (!Number.isFinite(bdtAmount) || !Number.isFinite(rate) || rate <= 0) {
    return 0
  }
  return Math.round((bdtAmount / rate) * 100) / 100
}

export function usdToBdt(usdAmount: number): number {
  return convertUsdToBdt(usdAmount, USD_TO_BDT_RATE)
}

export function bdtToUsd(bdtAmount: number): number {
  return convertBdtToUsd(bdtAmount, USD_TO_BDT_RATE)
}

const bdtNumberFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const usdNumberFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: USD_CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatBdt(amountBdt: number): string {
  const value = Number.isFinite(amountBdt) ? amountBdt : 0
  return `৳ ${bdtNumberFormat.format(value)}`
}

export function formatUsdPrice(usdAmount: number): string {
  return formatBdt(usdToBdt(usdAmount))
}

export function formatUsd(usdAmount: number): string {
  const value = Number.isFinite(usdAmount) ? usdAmount : 0
  return usdNumberFormat.format(value)
}
