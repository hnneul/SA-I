"use client";

import Image from "next/image";
import Button from "@/components/Button";
import MapHeader from "./MapHeader";
import { ChooserContent } from "./ViewChooser";
import styles from "./saju-map.module.css";

export function SajuLoading({ view = "easy" }: { view?: "easy" | "table" }) {
  return (
    <main className={`${styles.screen} ${styles.chooser}`} aria-busy="true">
      <div inert>
        <ChooserContent selected={view} />
      </div>
      <div className={styles.loadingOverlay} role="status">
        <Image src="/images/saju-map/spinner.svg" alt="" width={32} height={32} className={styles.spinner} />
        <p className={styles.loadingText}>내 사주를 풀어 보고 있어요</p>
      </div>
    </main>
  );
}

export function SajuError({ view, onRetry }: { view: "easy" | "table"; onRetry: () => void }) {
  return (
    <main className={styles.screen}>
      <MapHeader view={view} />
      <div className={styles.errorContent}>
        <div className="relative h-[159px] w-[193px] shrink-0">
          <Image src="/images/saju-map/load-error.png" alt="" width={252} height={186} className="absolute -top-[13.5px] -left-[29.5px] max-w-none" />
        </div>
        <h1 className={styles.errorTitle}>사주 맵을 불러오지 못했어요</h1>
        <p className={styles.errorBody}>
          잠시 후 다시 불러와 주세요.
          <br />
          계속 안 되면 인터넷 연결을 확인해 주세요.
        </p>
      </div>
      <div className={styles.footer}>
        <Button onClick={onRetry}>다시 불러오기</Button>
      </div>
    </main>
  );
}
