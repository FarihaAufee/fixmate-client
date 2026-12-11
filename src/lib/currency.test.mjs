import test from "node:test"
import assert from "node:assert/strict"

import {
  DEFAULT_USD_TO_BDT_RATE,
  USD_TO_BDT_RATE,
  convertBdtToUsd,
  convertUsdToBdt,
  formatBdt,
  formatUsd,
  formatUsdPrice,
  parseUsdToBdtRate,
} from "./currency.ts"

test("default USD to BDT display rate is 120", () => {
  assert.equal(DEFAULT_USD_TO_BDT_RATE, 120)
  assert.equal(USD_TO_BDT_RATE, 120)
})

test("parseUsdToBdtRate accepts positive values and falls back otherwise", () => {
  assert.equal(parseUsdToBdtRate("135"), 135)
  assert.equal(parseUsdToBdtRate(" 99.5 "), 99.5)
  assert.equal(parseUsdToBdtRate(undefined), 120)
  assert.equal(parseUsdToBdtRate(""), 120)
  assert.equal(parseUsdToBdtRate("0"), 120)
  assert.equal(parseUsdToBdtRate("-5"), 120)
  assert.equal(parseUsdToBdtRate("abc"), 120)
})

test("convertUsdToBdt converts USD amounts without mutating the source", () => {
  const usd = 40
  assert.equal(convertUsdToBdt(usd, 120), 4800)
  assert.equal(convertUsdToBdt(usd, 100), 4000)
  assert.equal(convertUsdToBdt(12.5, 120), 1500)
  assert.equal(convertUsdToBdt(Number.NaN, 120), 0)
  assert.equal(usd, 40)
})

test("convertBdtToUsd reverses the display conversion", () => {
  assert.equal(convertBdtToUsd(4800, 120), 40)
  assert.equal(convertBdtToUsd(5500, 120), 45.83)
})

test("formatBdt renders the taka symbol with two decimals", () => {
  assert.equal(formatBdt(5500), "৳ 5,500.00")
  assert.equal(formatBdt(4800), "৳ 4,800.00")
  assert.equal(formatBdt(0), "৳ 0.00")
})

test("formatUsdPrice converts canonical USD to BDT for display", () => {
  assert.equal(formatUsdPrice(40), "৳ 4,800.00")
  assert.equal(formatUsdPrice(45.83), "৳ 5,499.60")
})

test("formatUsd keeps the original USD amount for Stripe references", () => {
  assert.equal(formatUsd(40), "$40.00")
  assert.equal(formatUsd(1234.5), "$1,234.50")
})
