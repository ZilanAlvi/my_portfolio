import { useEffect, useState } from "react";

// Same-origin in production (FastAPI serves the SPA). Override for split hosting.
const API_BASE = import.meta.env.VITE_API_BASE || "";

export const asset = (path) => (path && path.startsWith("/") ? `${API_BASE}${path}` : path);

const cache = new Map();

async function getJSON(path) {
  if (cache.has(path)) return cache.get(path);
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const err = new Error(`Request failed: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  cache.set(path, data);
  return data;
}

/**
 * Fetch hook with a "slow" flag. The free-tier server sleeps when idle,
 * so the first request can take ~30-50s; `slow` lets the UI explain that.
 */
export function useApi(path) {
  const [state, setState] = useState({ data: cache.get(path) ?? null, error: null, loading: !cache.has(path), slow: false });

  useEffect(() => {
    if (cache.has(path)) {
      setState({ data: cache.get(path), error: null, loading: false, slow: false });
      return;
    }
    let alive = true;
    setState({ data: null, error: null, loading: true, slow: false });
    const timer = setTimeout(() => alive && setState((s) => ({ ...s, slow: true })), 3500);
    getJSON(path)
      .then((data) => alive && setState({ data, error: null, loading: false, slow: false }))
      .catch((error) => alive && setState({ data: null, error, loading: false, slow: false }))
      .finally(() => clearTimeout(timer));
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [path]);

  return state;
}
