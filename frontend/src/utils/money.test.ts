import { describe, expect, it } from 'vitest';
import { calculateSavings, formatRupees, rupeesToPaise } from './money';

describe('money utilities', () => {
  it('converts rupees to integer paise cleanly without float drift', () => {
    expect(rupeesToPaise(68.75)).toBe(6875);
    expect(rupeesToPaise(19.99)).toBe(1999);
  });

  it('formats Indian rupees cleanly', () => {
    expect(formatRupees(30900)).toBe('₹309');
    expect(formatRupees(1950)).toBe('₹19.50');
  });

  it('calculates genuine savings and suppresses false discounts', () => {
    expect(calculateSavings(10000, 8000)).toEqual({
      savingsPaise: 2000,
      discountPercent: 20,
      hasGenuineSaving: true,
    });

    expect(calculateSavings(10000, 10000)).toEqual({
      savingsPaise: 0,
      discountPercent: 0,
      hasGenuineSaving: false,
    });

    expect(calculateSavings(10000, 11000)).toEqual({
      savingsPaise: 0,
      discountPercent: 0,
      hasGenuineSaving: false,
    });
  });
});
