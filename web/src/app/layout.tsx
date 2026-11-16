import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import ClientGate from "@/components/ClientGate";
import "./globals.css";

export const metadata: Metadata = {
  title: "SA:I",
  description: "나를 닮은 작은 우주",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="font-sans">
        <div className="app-frame">
          <ClientGate>{children}</ClientGate>
        </div>
      </body>
    </html>
  );
}
