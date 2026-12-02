"use client";

import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import type { MapChatContext } from "@/lib/sajuMap";

export function useMapState<T>(key: string, fallback: T) {
  const [value, setValue] = useState(fallback);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(`saju-map:${key}`);
      if (raw) setValue(JSON.parse(raw));
    } catch {
      /* Storage can be unavailable in private browsers. */
    }
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready) {
      try {
        sessionStorage.setItem(`saju-map:${key}`, JSON.stringify(value));
      } catch {
        /* In-memory navigation still works. */
      }
    }
  }, [key, ready, value]);
  return [value, setValue] as const;
}

export function useMapSwipe(onMove: (direction: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: TouchEvent) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd: (e: TouchEvent) => {
      const point = start.current;
      start.current = null;
      if (!point) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - point.x,
        dy = t.clientY - point.y;
      if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.5) onMove(dx < 0 ? 1 : -1);
    },
    onTouchCancel: () => {
      start.current = null;
    },
  };
}

export function useMapExit() {
  return useCallback(() => {
    let exit = "/home";
    try {
      const saved = sessionStorage.getItem("saju-map:entry");
      if (saved?.startsWith("/") && !saved.startsWith("//") && !saved.startsWith("/saju-map")) exit = saved;
    } catch {
      /* Home is the existing fallback. */
    }
    return exit;
  }, []);
}

export function rememberMapEntry() {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref?.origin === location.origin && !ref.pathname.startsWith("/saju-map")) sessionStorage.setItem("saju-map:entry", ref.pathname + ref.search);
  } catch {
    /* A direct entry returns home. */
  }
}

export function mapChatUrl(context: MapChatContext) {
  return `/chat/room?map=${encodeURIComponent(JSON.stringify(context))}`;
}
