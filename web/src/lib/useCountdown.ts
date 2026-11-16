"use client";

import { useCallback, useEffect, useState } from "react";

/** 초 단위 카운트다운. restart(초)로 다시 시작 */
export function useCountdown(initialSeconds: number) {
  const [left, setLeft] = useState(initialSeconds);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const restart = useCallback((seconds = initialSeconds) => setLeft(seconds), [initialSeconds]);
  const label = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;
  return { left, label, restart };
}
