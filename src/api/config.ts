const DEFAULT_API_BASE_URL = 'https://itx-frontend-test.onrender.com/api';

/** Base URL of the products API. Overridable with VITE_API_BASE_URL. */
export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? DEFAULT_API_BASE_URL;

/** The brief asks for product data to be revalidated after one hour. */
export const PRODUCT_CACHE_TTL_MS = 60 * 60 * 1000;
