import { createMemoryStorage } from '../../lib/storage';
import { CART_COUNT_KEY, createCartStore, parseCount } from './cartStore';

describe('parseCount', () => {
  it.each([
    [null, 0],
    ['', 0],
    ['abc', 0],
    ['-2', 0],
    ['1.5', 0],
    ['{"count":2}', 0],
    ['99999999999999999999', 0],
    ['4', 4],
  ])('parses %j as %i', (raw, expected) => {
    expect(parseCount(raw)).toBe(expected);
  });
});

describe('createCartStore', () => {
  it('adds to the persisted total and notifies subscribers', () => {
    const storage = createMemoryStorage();
    storage.setItem(CART_COUNT_KEY, '2');
    const store = createCartStore(storage);
    const listener = vi.fn();
    store.subscribe(listener);

    expect(store.add(1)).toBe(3);
    expect(storage.getItem(CART_COUNT_KEY)).toBe('3');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ignores invalid amounts', () => {
    const store = createCartStore(createMemoryStorage());
    expect(store.add(0)).toBe(0);
    expect(store.add(-1)).toBe(0);
    expect(store.add(Number.NaN)).toBe(0);
  });

  it('keeps counting in memory when storage writes fail', () => {
    const storage = createMemoryStorage();
    storage.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
    const store = createCartStore(storage);
    store.add(1);
    expect(store.add(1)).toBe(2);
  });

  it('picks up changes made in another tab', () => {
    const store = createCartStore(window.localStorage);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    localStorage.setItem(CART_COUNT_KEY, '7');
    window.dispatchEvent(new StorageEvent('storage', { key: CART_COUNT_KEY, newValue: '7' }));

    expect(store.getCount()).toBe(7);
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });
});
