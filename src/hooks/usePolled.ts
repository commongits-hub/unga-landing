'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Starts from server-rendered data, then refreshes in the browser every `intervalMs`
 * (and right away on mount when `immediate`). Pauses while the tab is hidden.
 * A failed refresh keeps the last good value. `refreshEvent` triggers an extra refresh from anywhere.
 */
export function usePolled<T>(
  initial: T,
  load: () => Promise<T>,
  { intervalMs, enabled = true, immediate = false, refreshEvent }: { intervalMs: number; enabled?: boolean; immediate?: boolean; refreshEvent?: string },
): T {
  const [value, setValue] = useState(initial);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const run = () => {
      if (document.visibilityState === 'hidden') return;
      loadRef.current().then(
        (v) => alive && setValue(v),
        () => {},
      );
    };
    if (immediate) run();
    const id = setInterval(run, intervalMs);
    document.addEventListener('visibilitychange', run);
    if (refreshEvent) window.addEventListener(refreshEvent, run);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener('visibilitychange', run);
      if (refreshEvent) window.removeEventListener(refreshEvent, run);
    };
  }, [enabled, immediate, intervalMs, refreshEvent]);

  return value;
}
