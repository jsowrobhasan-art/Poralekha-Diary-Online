import { useEffect, useRef, useState } from "react";
import { get, set } from "idb-keyval";

/** ছোট ডেটার জন্য localStorage হুক */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      /* ignore */
    }
    return initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* ignore */
    }
  }, [key, value]);

  return [value, setValue] as const;
}

/** ছবিসহ বড় ডেটার জন্য IndexedDB হুক (অনেক বেশি জায়গা পাওয়া যায়) */
export function useIDBState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const v = await get<T>(key);
        if (alive && v !== undefined) setValue(v);
      } catch {
        /* ignore */
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    if (first.current) {
      first.current = false;
      return;
    }
    set(key, value)
      .then(() => setError(false))
      .catch(() => setError(true));
  }, [key, value, ready]);

  useEffect(() => {
    try {
      navigator.storage?.persist?.();
    } catch {
      /* ignore */
    }
  }, []);

  return [value, setValue, ready, error] as const;
}
