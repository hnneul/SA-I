import type { ReactNode } from "react";
import styles from "@/components/saju-map/saju-map.module.css";

export default function SajuMapLayout({ children }: { children: ReactNode }) {
  return <div className={styles.theme}>{children}</div>;
}
