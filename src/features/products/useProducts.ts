import { productsApi } from '../../api/products';
import type { ProductDetail, ProductSummary } from '../../api/types';
import { useResource } from '../../lib/useResource';

export function useProducts() {
  return useResource<ProductSummary[]>('products', () => productsApi.getProducts());
}

/** Detail data, with the cached list entry as a placeholder while it loads. */
export function useProduct(id: string) {
  const summary = productsApi.peekSummary(id);
  return useResource<ProductSummary | ProductDetail>(
    `product:${id}`,
    () => productsApi.getProduct(id),
    { placeholder: summary ?? undefined },
  );
}

export function isProductDetail(
  product: ProductSummary | ProductDetail | undefined,
): product is ProductDetail {
  return product !== undefined && 'specs' in product;
}
