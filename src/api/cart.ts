import { API_BASE_URL } from './config';
import { requestJson } from './http';

export interface AddToCartRequest {
  id: string;
  colorCode: number;
  storageCode: number;
}

/**
 * Adds a product to the cart and returns the `count` the API reports.
 * The request is never retried, so a slow network cannot add an item twice.
 */
export async function postToCart(
  item: AddToCartRequest,
  baseUrl: string = API_BASE_URL,
): Promise<number> {
  const body = await requestJson(`${baseUrl}/cart`, { method: 'POST', body: item });
  const count = (body as { count?: unknown } | null)?.count;
  if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) {
    throw new TypeError('Cart response has no valid count');
  }
  return count;
}
