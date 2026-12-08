import { useCallback, useEffect, useState } from 'react';

export type ResourceState<T> =
  | { status: 'loading'; data: T | undefined; error: null }
  | { status: 'success'; data: T; error: null }
  | { status: 'error'; data: T | undefined; error: unknown };

export type Resource<T> = ResourceState<T> & {
  /** True once loading has taken longer than `slowAfterMs`. */
  isSlow: boolean;
  retry: () => void;
};

interface Options<T> {
  /** Shown while loading, e.g. a cached summary for a detail page. */
  placeholder?: T;
  slowAfterMs?: number;
}

/**
 * Runs `load` whenever `key` changes and tracks its state. Results that arrive
 * after the key changed or the component unmounted are ignored.
 */
export function useResource<T>(
  key: string,
  load: () => Promise<T>,
  { placeholder, slowAfterMs = 4000 }: Options<T> = {},
): Resource<T> {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    attempt: number;
    state: ResourceState<T>;
  } | null>(null);
  const [slowFor, setSlowFor] = useState<string | null>(null);
  const requestId = `${key}#${attempt}`;

  useEffect(() => {
    let active = true;
    const slowTimer = setTimeout(() => {
      if (active) setSlowFor(requestId);
    }, slowAfterMs);

    load().then(
      (data) => {
        if (active) setResult({ key, attempt, state: { status: 'success', data, error: null } });
      },
      (error: unknown) => {
        if (active) setResult({ key, attempt, state: { status: 'error', data: undefined, error } });
      },
    );

    return () => {
      active = false;
      clearTimeout(slowTimer);
    };
    // `load` is expected to change with `key`; re-running on identity changes
    // would refetch on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt, slowAfterMs]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  const current = result && result.key === key && result.attempt === attempt ? result.state : null;
  let state: ResourceState<T>;
  if (current === null) state = { status: 'loading', data: placeholder, error: null };
  else if (current.status === 'error') state = { ...current, data: current.data ?? placeholder };
  else state = current;

  return { ...state, isSlow: state.status === 'loading' && slowFor === requestId, retry };
}
