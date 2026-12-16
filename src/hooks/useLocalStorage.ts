import { useCallback, useState } from 'react';

/**
 * Hook seguro para persistir preferencias visuales en localStorage sin almacenar PII.
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initialValue;
      return JSON.parse(raw) as T;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T) => {
      setStoredValue(value);
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Degradación silenciosa si el navegador restringe almacenamiento local
      }
    },
    [key],
  );

  return [storedValue, setValue];
}
