"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveMapView } from "@/mocks/sajuMap";
import { rememberMapEntry, useMapExit } from "./navigation";
import styles from "./saju-map.module.css";

export default function MapHeader({ view, logo = false }: { view?: "easy" | "table"; logo?: boolean }) {
  const router = useRouter();
  const exit = useMapExit();
  useEffect(rememberMapEntry, []);
  return (
    <header className={`${styles.header} ${logo ? styles.logoHeader : ""}`}>
      {logo ? (
        <Image src="/images/saju-map/logo.svg" alt="SA:I" width={38} height={16} />
      ) : (
        <>
          <button type="button" aria-label="뒤로 가기" className={styles.back} onClick={() => router.push(exit())}>
            <Image src="/images/saju-map/back.svg" alt="" width={24} height={24} />
          </button>
          <p className={styles.headerTitle}>나의 사주 맵</p>
        </>
      )}
      {view && (
        <button
          type="button"
          className={styles.switch}
          onClick={() => {
            const to = view === "easy" ? "table" : "easy";
            saveMapView(to);
            router.replace(`/saju-map/${to}`);
          }}
        >
          {view === "easy" ? "전통 사주표 보기" : "쉬운 설명으로 보기"}
        </button>
      )}
    </header>
  );
}
