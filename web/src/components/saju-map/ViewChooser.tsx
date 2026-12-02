"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import { saveMapView } from "@/mocks/sajuMap";
import MapHeader from "./MapHeader";
import styles from "./saju-map.module.css";

export function ChooserContent({ selected, onChoose }: { selected?: "easy" | "table"; onChoose?: (view: "easy" | "table") => void }) {
  return (
    <>
      <div className={styles.chooserGlow}>
        <Image src="/images/saju-map/chooser-glow.svg" alt="" width={576} height={496} className="absolute -top-12 -left-12 max-w-none" />
      </div>
      <MapHeader logo />
      <div className={styles.chooserContent}>
        <h1 className={styles.chooserTitle}>내 사주, 어떻게 볼까요?</h1>
        <p className={styles.chooserSubtitle}>편하게 보고 싶은 방식을 골라 주세요.</p>
        <div className={styles.chooserButtons}>
          <Button variant={selected === "easy" ? "primary" : "outline"} onClick={() => onChoose?.("easy")}>
            쉬운 설명으로 보기
          </Button>
          <Button variant={selected === "table" ? "primary" : "outline"} onClick={() => onChoose?.("table")}>
            전통 사주표로 보기
          </Button>
        </div>
        <p className={styles.chooserNote}>선택한 방식은 기억해 두며, 언제든 바꿀 수 있어요.</p>
      </div>
    </>
  );
}

export default function ViewChooser() {
  const router = useRouter();
  return (
    <main className={`${styles.screen} ${styles.chooser}`}>
      <ChooserContent
        onChoose={(view) => {
          saveMapView(view);
          router.replace(`/saju-map/${view}`);
        }}
      />
    </main>
  );
}
