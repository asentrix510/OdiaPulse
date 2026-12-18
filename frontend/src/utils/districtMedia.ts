import { useEffect, useMemo, useState } from "react";

export interface MediaAsset {
  src: string;
  alt: string;
  captionEn: string;
  captionOd: string;
  sourceUrl?: string;
}

function getInitialSlot(poolLength: number): number {
  if (poolLength <= 1) return 0;
  // Rotate starting photo every hour so revisiting shows a fresh real photograph
  return Math.floor(Date.now() / 3_600_000) % poolLength;
}

/**
 * Rotate smoothly through real Wikimedia Commons photos every `intervalMs`
 * (paused when prefers-reduced-motion is enabled), while letting users step manually.
 */
export function useRotatingMedia(
  pool: MediaAsset[],
  intervalMs = 9_000,
  resetKey?: string
): { current: MediaAsset | null; index: number; total: number; select: (idx: number) => void } {
  const [index, setIndex] = useState<number>(() => getInitialSlot(pool.length));

  useEffect(() => {
    setIndex(getInitialSlot(pool.length));
  }, [resetKey, pool.length]);

  useEffect(() => {
    if (pool.length <= 1 || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % pool.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [pool.length, intervalMs, resetKey]);

  const safeIndex = pool.length > 0 ? index % pool.length : 0;
  const current = useMemo(
    () => (pool.length > 0 ? pool[safeIndex] : null),
    [pool, safeIndex]
  );

  return { current, index: safeIndex, total: pool.length, select: setIndex };
}

