import type { EasyMap, TraditionalMap } from "@/lib/sajuMap";

// 사주 맵 응답 (쉬운 버전·전통표 모두 API). 화면은 이 모양만 보고 그림

/** 쉬운 버전: 서버가 다 만들어 줌 (api/saju-map/easy) */
export async function fetchEasyMap(): Promise<EasyMap> {
  const res = await fetch("/api/saju-map/easy", { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/** 전통표: 서버가 다 만들어 줌 (api/saju-map/table) */
export async function fetchTraditionalMap(): Promise<TraditionalMap> {
  const res = await fetch("/api/saju-map/table", { cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

/** 03-H 보기 방식 저장. 화면 이동을 막지 않으려고 결과는 기다리지 않음 (실패하면 다음에 03-H가 다시 나올 뿐) */
export function saveMapView(view: "easy" | "table") {
  fetch("/api/saju-map/view", { method: "PUT", body: JSON.stringify({ view }), keepalive: true }).catch(() => {});
}
