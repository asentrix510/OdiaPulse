import { useEffect, useRef, useState } from "react";
import { peekApiCache } from "../services/api.ts";

interface CachedApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/**
 * Stale-while-revalidate hook backed by `api.ts` cache:
 * renders cached data synchronously on mount (zero skeleton flash) and
 * silently refreshes stale entries in the background.
 */
export function useCachedApi<T>(
  cachePath: string | null,
  fetcher: () => Promise<T>,
  errorMessage: string
): CachedApiState<T> {
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const [state, setState] = useState<CachedApiState<T>>(() => {
    if (!cachePath) return { data: null, loading: false, error: null };
    const hit = peekApiCache<T>(cachePath);
    return hit
      ? { data: hit.data, loading: false, error: null }
      : { data: null, loading: true, error: null };
  });

  useEffect(() => {
    if (!cachePath) {
      setState({ data: null, loading: false, error: null });
      return;
    }

    const hit = peekApiCache<T>(cachePath);
    if (hit) {
      setState({ data: hit.data, loading: false, error: null });
      if (hit.isFresh) return;
    } else {
      setState((prev) => ({ data: prev.data, loading: true, error: null }));
    }

    let active = true;
    fetcherRef
      .current()
      .then((res) => {
        if (active) setState({ data: res, loading: false, error: null });
      })
      .catch(() => {
        if (active && !hit) {
          setState({ data: null, loading: false, error: errorMessage });
        }
      });

    return () => {
      active = false;
    };
  }, [cachePath, errorMessage]);

  return state;
}

/** Return a debounced copy of `value` after `delayMs` milliseconds of inactivity. */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
