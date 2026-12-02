"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import EasyMapView from "@/components/saju-map/EasyMapView";
import { SajuError, SajuLoading } from "@/components/saju-map/Status";
import type { EasyMap } from "@/lib/sajuMap";
import { fetchEasyMap } from "@/mocks/sajuMap";

export default function SajuMapEasyPage() {
  const [map, setMap] = useState<EasyMap | null>(null);
  const [failed, setFailed] = useState(false);
  const request = useRef(0);
  const load = useCallback(() => {
    const id = ++request.current;
    setFailed(false);
    setMap(null);
    fetchEasyMap()
      .then((data) => {
        if (id === request.current) setMap(data);
      })
      .catch(() => {
        if (id === request.current) setFailed(true);
      });
  }, []);
  useEffect(() => {
    const activeRequest = request;
    load();
    return () => {
      activeRequest.current++;
    };
  }, [load]);
  if (failed) return <SajuError view="easy" onRetry={load} />;
  if (!map) return <SajuLoading view="easy" />;
  return <EasyMapView map={map} />;
}
