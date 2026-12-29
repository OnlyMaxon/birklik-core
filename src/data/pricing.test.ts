import {describe, expect, it} from 'vitest'
import {pricesFromDaily} from './pricing'

describe('pricesFromDaily', () => {
  it('считает неделю и месяц по суточной', () => {
    expect(pricesFromDaily(50)).toEqual({daily: 50, weekly: 300, monthly: 1200, currency: 'AZN'})
  })

  it('множители именно 6 и 24, а не 7 и 30', () => {
    // ⚠️ Проверка стоит на САМИ ЧИСЛА намеренно. В приложении когда-то стояло 7
    // и 30, и одни сутки давали разную недельную цену в зависимости от
    // площадки. Пункт 33 аудита 2026-12-24.
    const prices = pricesFromDaily(1)
    expect(prices.weekly).toBe(6)
    expect(prices.monthly).toBe(24)
  })

  it('ноль остаётся нулём, а не превращается в NaN', () => {
    expect(pricesFromDaily(0)).toEqual({daily: 0, weekly: 0, monthly: 0, currency: 'AZN'})
  })
})
