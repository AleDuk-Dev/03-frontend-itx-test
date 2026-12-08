import { createContext, useContext, useSyncExternalStore } from 'react';
import { getBrowserStorage, type KeyValueStorage } from '../../lib/storage';

export const CART_COUNT_KEY = 'itx:v1:cart-count';

/** Anything that is not a non-negative integer counts as an empty cart. */
export function parseCount(raw: string | null): number {
  if (raw === null || !/^\d+$/.test(raw.trim())) return 0;
  const count = Number(raw);
  return Number.isSafeInteger(count) ? count : 0;
}

export interface CartStore {
  getCount: () => number;
  /** Adds to the persisted total and notifies subscribers. */
  add: (amount: number) => number;
  subscribe: (listener: () => void) => () => void;
}

export function createCartStore(storage: KeyValueStorage): CartStore {
  const listeners = new Set<() => void>();
  // Kept in memory too, so the count survives if storage writes fail.
  let count = readStored();

  function readStored() {
    try {
      return parseCount(storage.getItem(CART_COUNT_KEY));
    } catch {
      return 0;
    }
  }

  function emit() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(event: StorageEvent) {
    // Another tab changed the count (or cleared storage).
    if (event.key !== CART_COUNT_KEY && event.key !== null) return;
    count = readStored();
    emit();
  }

  return {
    getCount: () => count,
    add(amount) {
      if (!Number.isSafeInteger(amount) || amount <= 0) return count;
      count += amount;
      try {
        storage.setItem(CART_COUNT_KEY, String(count));
      } catch {
        // Keep the in-memory value.
      }
      emit();
      return count;
    },
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener('storage', onStorage);
      };
    },
  };
}

export const cartStore = createCartStore(getBrowserStorage());

/** Lets tests (or a future provider) swap the store without module mocks. */
export const CartStoreContext = createContext<CartStore>(cartStore);

export function useCartStore(): CartStore {
  return useContext(CartStoreContext);
}

export function useCartCount(): number {
  const store = useCartStore();
  return useSyncExternalStore(store.subscribe, store.getCount, store.getCount);
}
