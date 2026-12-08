import type { ProductSummary } from '../../api/types';

/** Lower case, no accents, single spaces: "Álcatel  ONE" -> "alcatel one". */
export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SearchableProduct {
  product: ProductSummary;
  haystack: string;
}

export function buildSearchIndex(products: ProductSummary[]): SearchableProduct[] {
  return products.map((product) => ({
    product,
    haystack: normalizeSearchText(`${product.brand} ${product.model}`),
  }));
}

/** Every word of the query must appear in the product's brand or model. */
export function filterProducts(index: SearchableProduct[], query: string): ProductSummary[] {
  const terms = normalizeSearchText(query).split(' ').filter(Boolean);
  if (terms.length === 0) return index.map((entry) => entry.product);
  return index
    .filter((entry) => terms.every((term) => entry.haystack.includes(term)))
    .map((entry) => entry.product);
}
