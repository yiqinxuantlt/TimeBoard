import { useEffect, useState } from "react";

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  normalize?: (value: unknown) => T,
) {
  const [value, setValue] = useState<T>(() => {
    const fallback = normalize ? normalize(initialValue) : initialValue;
    if (typeof window === "undefined") return fallback;

    try {
      const stored = window.localStorage.getItem(key);
      if (!stored) return fallback;
      const parsed = JSON.parse(stored);
      return normalize ? normalize(parsed) : (parsed as T);
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Browsers can reject localStorage writes in restricted modes.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
