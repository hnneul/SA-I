import Image from "next/image";
import { ELEMENT_STYLE, type Glyph } from "@/lib/sajuMap";

/** Figma 원본 오행 이미지. 화면별 36px/56px 슬롯 크기를 유지한다. */
export function ElementIcon({ element, className = "h-9 w-9" }: { element: Glyph["element"]; className?: string }) {
  return <Image src={ELEMENT_STYLE[element].icon} alt="" width={56} height={56} className={className} />;
}
