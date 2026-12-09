"use client";

import { useCallback, useEffect, useState } from "react";

import { adminApi, errorMessage } from "@/lib/admin/client";

/** Loads an admin collection, with debounced search and arbitrary query filters. */
export function useAdminList<T>(endpoint: string, params: Record<string, string | undefined> = {}) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const paramsKey = JSON.stringify(params);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(search.trim()), 300);
    return () => window.clearTimeout(id);
  }, [search]);

  const fetchItems = useCallback(() => {
    const query = new URLSearchParams();
    if (debounced) query.set("search", debounced);
    for (const [key, value] of Object.entries(JSON.parse(paramsKey) as Record<string, string | undefined>)) {
      if (value !== undefined && value !== "") query.set(key, value);
    }
    const qs = query.toString();
    return adminApi.get<T[]>(`${endpoint}${qs ? `?${qs}` : ""}`);
  }, [endpoint, debounced, paramsKey]);

  useEffect(() => {
    let cancelled = false;
    fetchItems()
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setError(null);
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [fetchItems]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchItems());
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fetchItems]);

  return { items, setItems, loading, error, reload, search, setSearch };
}
