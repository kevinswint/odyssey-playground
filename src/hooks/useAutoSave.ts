import { useEffect, useRef } from 'react';

export function useAutoSave<T>(data: T, saveFn: (data: T) => void, delayMs = 1000) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      saveFn(data);
    }, delayMs);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [data, saveFn, delayMs]);
}
