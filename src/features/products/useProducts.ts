import { createContext, useContext } from 'react';
import { createDefaultProductsApi, type ProductsApi } from '../../api/products';
import type { ProductDetail, ProductSummary } from '../../api/types';
import { useResource } from '../../lib/useResource';

/** The app-wide API instance; tests provide their own through the context. */
export const ProductsApiContext = createContext<ProductsApi>(createDefaultProductsApi());

export function useProductsApi(): ProductsApi {
  return useContext(ProductsApiContext);
}

export function useProducts() {
  const api = useProductsApi();
  return useResource<ProductSummary[]>('products', () => api.getProducts());
}

/** Detail data, with the cached list entry as a placeholder while it loads. */
export function useProduct(id: string) {
  const api = useProductsApi();
  const summary = api.peekSummary(id);
  return useResource<ProductSummary | ProductDetail>(`product:${id}`, () => api.getProduct(id), {
    placeholder: summary ?? undefined,
  });
}

export function isProductDetail(
  product: ProductSummary | ProductDetail | undefined,
): product is ProductDetail {
  return product !== undefined && 'specs' in product;
}
