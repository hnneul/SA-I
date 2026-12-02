"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import TraditionalMapView from "@/components/saju-map/TraditionalMapView";
import { SajuError, SajuLoading } from "@/components/saju-map/Status";
import type { TraditionalMap } from "@/lib/sajuMap";
import { fetchTraditionalMap } from "@/mocks/sajuMap";

export default function SajuTablePage() {
  const [map, setMap] = useState<TraditionalMap | null>(null);
  const [failed, setFailed] = useState(false);
  const request = useRef(0);
  const load = useCallback(() => {
    const id = ++request.current;
    setFailed(false);
    setMap(null);
    fetchTraditionalMap()
      .then((data) => {
        if (id === request.current) {
          if (!data.reading) throw Error("Missing reading");
          setMap(data);
        }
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
  if (failed) return <SajuError view="table" onRetry={load} />;
  if (!map) return <SajuLoading view="table" />;
  return <TraditionalMapView map={map} />;
}
