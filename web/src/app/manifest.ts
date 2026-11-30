import type { MetadataRoute } from "next";

// PWA: 홈 화면에 추가하면 주소창 없이 앱처럼 열림
// ponytail: 아이콘은 104px 파비콘을 키운 것, 512px 원본이 생기면 public/icon-*.png 교체
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SA:I",
    short_name: "SA:I",
    description: "나를 닮은 작은 우주",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
