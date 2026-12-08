import type { KeyValueStorage } from './storage';

export interface CacheEntry<T> {
  data: T;
  savedAt: number;
  isFresh: boolean;
}

export interface CacheOptions {
  storage: KeyValueStorage;
  ttlMs: number;
  /** Bump to discard entries written by an older data shape. */
  namespace?: string;
  now?: () => number;
}

export interface Cache {
  /** Reads an entry, fresh or not. Corrupt or invalid entries are removed. */
  read<T>(key: string, isValid: (data: unknown) => data is T): CacheEntry<T> | null;
  write<T>(key: string, data: T): void;
  /**
   * Returns fresh cached data, or runs `load`, stores and returns its result.
   * Concurrent calls for the same key share one request.
   */
  getOrLoad<T>(
    key: string,
    load: () => Promise<T>,
    isValid: (data: unknown) => data is T,
  ): Promise<T>;
}

interface StoredEntry {
  savedAt: number;
  data: unknown;
}

function isStoredEntry(value: unknown): value is StoredEntry {
  return (
    typeof value === 'object' &&
    value !== null &&
    'savedAt' in value &&
    typeof value.savedAt === 'number' &&
    Number.isFinite(value.savedAt) &&
    'data' in value
  );
}

export function createCache({
  storage,
  ttlMs,
  namespace = 'itx:v1:',
  now = Date.now,
}: CacheOptions): Cache {
  const inFlight = new Map<string, Promise<unknown>>();
  const storageKey = (key: string) => `${namespace}${key}`;

  function remove(key: string) {
    try {
      storage.removeItem(storageKey(key));
    } catch {
      // Nothing else to do if storage refuses.
    }
  }

  function evictNamespace() {
    const keys: string[] = [];
    for (let i = 0; i < storage.length; i += 1) {
      const key = storage.key(i);
      if (key?.startsWith(namespace)) keys.push(key);
    }
    keys.forEach((key) => storage.removeItem(key));
  }

  function read<T>(key: string, isValid: (data: unknown) => data is T): CacheEntry<T> | null {
    let raw: string | null;
    try {
      raw = storage.getItem(storageKey(key));
    } catch {
      return null;
    }
    if (raw === null) return null;

    try {
      const entry: unknown = JSON.parse(raw);
      if (!isStoredEntry(entry) || !isValid(entry.data)) throw new Error('Invalid cache entry');
      const age = now() - entry.savedAt;
      // A savedAt in the future (clock change) is treated as expired.
      return { data: entry.data, savedAt: entry.savedAt, isFresh: age >= 0 && age < ttlMs };
    } catch {
      remove(key);
      return null;
    }
  }

  function write<T>(key: string, data: T) {
    const value = JSON.stringify({ savedAt: now(), data } satisfies StoredEntry);
    try {
      storage.setItem(storageKey(key), value);
    } catch {
      // Most likely QuotaExceededError: drop our own entries and try once more.
      try {
        evictNamespace();
        storage.setItem(storageKey(key), value);
      } catch {
        // Caching is an optimisation; the app keeps working without it.
      }
    }
  }

  function getOrLoad<T>(
    key: string,
    load: () => Promise<T>,
    isValid: (data: unknown) => data is T,
  ): Promise<T> {
    const cached = read(key, isValid);
    if (cached?.isFresh) return Promise.resolve(cached.data);

    const pending = inFlight.get(key);
    if (pending) return pending as Promise<T>;

    const request = load()
      .then((data) => {
        write(key, data);
        return data;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, request);
    return request;
  }

  return { read, write, getOrLoad };
}
