'use client';

import { useRef } from 'react';
import { useCursorTrail } from '@/hooks/useCursorTrail';
import styles from './effects.module.css';

export function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);
  useCursorTrail(ref);
  return <canvas ref={ref} className={styles.trail} aria-hidden="true" />;
}
