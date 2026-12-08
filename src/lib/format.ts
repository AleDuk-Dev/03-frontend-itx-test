const priceFormatter = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatPrice(price: number | null): string {
  return price === null ? 'Price on request' : priceFormatter.format(price);
}
