import { useCallback, useRef, useState } from 'react';
import { postToCart, type AddToCartRequest } from '../../api/cart';
import { useCartStore } from './cartStore';

export type AddToCartState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'success'; total: number }
  | { status: 'error' };

/**
 * Posts to the cart and adds the returned count to the persisted total.
 *
 * The API counts per session cookie, which a cross-origin browser request
 * never sends, so it answers `{count: 1}` every time. Adding that value to a
 * local total keeps the header count meaningful (see README).
 */
export function useAddToCart() {
  const store = useCartStore();
  const [state, setState] = useState<AddToCartState>({ status: 'idle' });
  // A ref, not state, so a second click in the same frame is also ignored.
  const pending = useRef(false);

  const add = useCallback(
    async (item: AddToCartRequest) => {
      if (pending.current) return;
      pending.current = true;
      setState({ status: 'pending' });
      try {
        const count = await postToCart(item);
        setState({ status: 'success', total: store.add(count) });
      } catch {
        setState({ status: 'error' });
      } finally {
        pending.current = false;
      }
    },
    [store],
  );

  return { state, add };
}
