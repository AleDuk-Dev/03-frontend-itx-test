import { createCache, type Cache } from '../lib/cache';
import { getBrowserStorage } from '../lib/storage';
import { API_BASE_URL, PRODUCT_CACHE_TTL_MS } from './config';
import { NetworkError, requestJson } from './http';
import { toProductDetail, toProductList } from './normalize';
import type { ProductDetail, ProductSummary } from './types';

const LIST_KEY = 'products';
const detailKey = (id: string) => `product:${id}`;

function isProductList(data: unknown): data is ProductSummary[] {
  return Array.isArray(data);
}

function isProductDetail(data: unknown): data is ProductDetail {
  return (
    typeof data === 'object' &&
    data !== null &&
    'id' in data &&
    'specs' in data &&
    'colors' in data &&
    'storages' in data
  );
}

export interface ProductsApi {
  getProducts(): Promise<ProductSummary[]>;
  getProduct(id: string): Promise<ProductDetail>;
  /** List entry for `id` from the cache (even if stale), for instant placeholders. */
  peekSummary(id: string): ProductSummary | null;
  /**
   * True when a cached product list exists and does not contain `id`.
   * Used to tell "unknown product" apart from a server error, since the API
   * answers both with HTTP 500.
   */
  isKnownMissing(id: string): boolean;
}

export function createProductsApi(cache: Cache, baseUrl = API_BASE_URL): ProductsApi {
  const readList = () => cache.read(LIST_KEY, isProductList)?.data ?? null;

  return {
    getProducts: () =>
      cache.getOrLoad(
        LIST_KEY,
        async () => toProductList(await requestJson(`${baseUrl}/product`)),
        isProductList,
      ),

    getProduct: (id) =>
      cache.getOrLoad(
        detailKey(id),
        async () =>
          toProductDetail(
            await requestJson(`${baseUrl}/product/${encodeURIComponent(id)}`, {
              // Unknown ids return 500, so only retry when there was no response.
              shouldRetry: (error) => error instanceof NetworkError,
            }),
          ),
        isProductDetail,
      ),

    peekSummary: (id) => readList()?.find((product) => product.id === id) ?? null,

    isKnownMissing: (id) => {
      const list = readList();
      return list !== null && !list.some((product) => product.id === id);
    },
  };
}

export function createDefaultProductsApi(storage = getBrowserStorage()): ProductsApi {
  return createProductsApi(createCache({ storage, ttlMs: PRODUCT_CACHE_TTL_MS }));
}
