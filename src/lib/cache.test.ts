import { createCache } from './cache';
import { createMemoryStorage, type KeyValueStorage } from './storage';

const HOUR = 60 * 60 * 1000;
const isNumberList = (data: unknown): data is number[] => Array.isArray(data);

function setup(storage: KeyValueStorage = createMemoryStorage()) {
  let time = 1_000_000;
  const cache = createCache({ storage, ttlMs: HOUR, now: () => time });
  return {
    cache,
    storage,
    advance: (ms: number) => {
      time += ms;
    },
  };
}

describe('createCache', () => {
  it('serves stored data for up to an hour, then loads again', async () => {
    const { cache, advance } = setup();
    const load = vi.fn().mockResolvedValueOnce([1]).mockResolvedValueOnce([2]);

    expect(await cache.getOrLoad('k', load, isNumberList)).toEqual([1]);
    advance(59 * 60 * 1000);
    expect(await cache.getOrLoad('k', load, isNumberList)).toEqual([1]);
    expect(load).toHaveBeenCalledTimes(1);

    advance(2 * 60 * 1000);
    expect(await cache.getOrLoad('k', load, isNumberList)).toEqual([2]);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('shares one request between concurrent callers', async () => {
    const { cache } = setup();
    const load = vi.fn(() => Promise.resolve([1]));
    const [a, b] = await Promise.all([
      cache.getOrLoad('k', load, isNumberList),
      cache.getOrLoad('k', load, isNumberList),
    ]);
    expect(a).toEqual(b);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('does not store failures, so the next call retries', async () => {
    const { cache } = setup();
    const load = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce([1]);
    await expect(cache.getOrLoad('k', load, isNumberList)).rejects.toThrow('down');
    expect(await cache.getOrLoad('k', load, isNumberList)).toEqual([1]);
  });

  it('treats corrupt or wrongly shaped entries as a miss and removes them', () => {
    const { cache, storage } = setup();
    storage.setItem('itx:v1:bad-json', '{not json');
    storage.setItem('itx:v1:bad-shape', JSON.stringify({ data: [1] }));
    storage.setItem('itx:v1:bad-data', JSON.stringify({ savedAt: 1, data: 'text' }));

    expect(cache.read('bad-json', isNumberList)).toBeNull();
    expect(cache.read('bad-shape', isNumberList)).toBeNull();
    expect(cache.read('bad-data', isNumberList)).toBeNull();
    expect(storage.length).toBe(0);
  });

  it('reports stale entries as not fresh, including timestamps from the future', () => {
    const { cache, storage, advance } = setup();
    cache.write('k', [1]);
    advance(HOUR + 1);
    expect(cache.read('k', isNumberList)).toMatchObject({ data: [1], isFresh: false });

    storage.setItem(
      'itx:v1:future',
      JSON.stringify({ savedAt: Number.MAX_SAFE_INTEGER, data: [1] }),
    );
    expect(cache.read('future', isNumberList)?.isFresh).toBe(false);
  });

  it('evicts its own entries when storage is full, leaving other keys alone', () => {
    const base = createMemoryStorage();
    let full = true;
    const storage: KeyValueStorage = {
      get length() {
        return base.length;
      },
      key: (i) => base.key(i),
      getItem: (k) => base.getItem(k),
      removeItem: (k) => {
        full = false;
        base.removeItem(k);
      },
      setItem: (k, v) => {
        if (full) throw new DOMException('full', 'QuotaExceededError');
        base.setItem(k, v);
      },
    };
    base.setItem('itx:v1:old', 'x');
    base.setItem('other-app', 'keep');

    const { cache } = setup(storage);
    cache.write('k', [1]);

    expect(base.getItem('itx:v1:old')).toBeNull();
    expect(base.getItem('other-app')).toBe('keep');
    expect(cache.read('k', isNumberList)?.data).toEqual([1]);
  });

  it('keeps working when storage throws on every call', async () => {
    const broken: KeyValueStorage = {
      length: 0,
      key: () => null,
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      },
    };
    const { cache } = setup(broken);
    expect(await cache.getOrLoad('k', () => Promise.resolve([1]), isNumberList)).toEqual([1]);
  });
});
