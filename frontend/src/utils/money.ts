export function rupeesToPaise(rupees: number): number {
  if (!Number.isFinite(rupees)) return 0;
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number): number {
  return paise / 100;
}

export function formatRupees(paise: number): string {
  const value = paise / 100;
  const hasFraction = paise % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export interface PriceSavings {
  savingsPaise: number;
  discountPercent: number;
  hasGenuineSaving: boolean;
}

export function calculateSavings(
  mrpPaise: number,
  sellingPricePaise: number,
): PriceSavings {
  if (mrpPaise <= 0 || sellingPricePaise >= mrpPaise) {
    return {
      savingsPaise: 0,
      discountPercent: 0,
      hasGenuineSaving: false,
    };
  }
  const savingsPaise = mrpPaise - sellingPricePaise;
  const discountPercent = Math.round((savingsPaise / mrpPaise) * 100);
  return {
    savingsPaise,
    discountPercent,
    hasGenuineSaving: savingsPaise > 0 && discountPercent > 0,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
