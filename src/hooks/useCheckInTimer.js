import { useState, useRef, useEffect, useCallback } from 'react';

const DEFAULT_INTERVAL_MS = 20 * 60 * 1000; // 20 minutes

/**
 * Interval timer driving check-in pulse.
 *
 * @param {{ intervalMs?: number, isActive?: boolean }} [options]
 * @returns {{ isPulsing: boolean, resetPulse: () => void }}
 */
export function useCheckInTimer({ intervalMs = DEFAULT_INTERVAL_MS, isActive = false } = {}) {
  const [isPulsing, setIsPulsing] = useState(false);
  const intervalIdRef = useRef(null);

  const resetPulse = useCallback(() => {
    setIsPulsing(false);
  }, []);

  useEffect(() => {
    if (!isActive) {
      if (intervalIdRef.current != null) {
        clearInterval(intervalIdRef.current);
        intervalIdRef.current = null;
      }
      return;
    }

    intervalIdRef.current = setInterval(() => {
      setIsPulsing(true);
    }, intervalMs);

    return () => {
      if (intervalIdRef.current != null) {
        clearInterval(intervalIdRef.current);
        intervalIdRef.current = null;
      }
    };
  }, [intervalMs, isActive]);

  return { isPulsing, resetPulse };
}
