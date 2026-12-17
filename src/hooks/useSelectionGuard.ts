'use client';

import { useEffect } from 'react';

const BLOCKED = ['copy', 'cut', 'dragstart', 'contextmenu'] as const;

/** Blocks double/triple-click selection plus copy, cut, drag and context menu. CSS handles user-select. */
export function useSelectionGuard() {
  useEffect(() => {
    const noMultiClick = (e: MouseEvent) => { if (e.detail > 1) e.preventDefault(); };
    const cancel = (e: Event) => e.preventDefault();
    document.addEventListener('mousedown', noMultiClick);
    BLOCKED.forEach((t) => document.addEventListener(t, cancel));
    return () => {
      document.removeEventListener('mousedown', noMultiClick);
      BLOCKED.forEach((t) => document.removeEventListener(t, cancel));
    };
  }, []);
}
