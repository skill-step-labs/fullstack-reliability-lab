export type CacheEntry<T> = {
  value: T;
  fetchedAt: number;
};

export async function staleWhileRevalidate<T>({
  cache,
  key,
  now,
  maxAgeMs,
  fetchFresh,
}: {
  cache: Map<string, CacheEntry<T>>;
  key: string;
  now: number;
  maxAgeMs: number;
  fetchFresh: () => Promise<T>;
}) {
  const cached = cache.get(key);

  if (!cached) {
    const fresh = await fetchFresh();
    cache.set(key, { value: fresh, fetchedAt: now });
    return { value: fresh, stale: false, refresh: Promise.resolve(fresh) };
  }

  if (now - cached.fetchedAt <= maxAgeMs) {
    return { value: cached.value, stale: false, refresh: Promise.resolve(cached.value) };
  }

  const refresh = fetchFresh().then((fresh) => {
    cache.set(key, { value: fresh, fetchedAt: now });
    return fresh;
  });

  return { value: cached.value, stale: true, refresh };
}
