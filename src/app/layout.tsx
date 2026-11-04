import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SiteFrame } from "@/components/site-frame";
import { ProgressProvider } from "@/lib/progress";

export const metadata: Metadata = {
  title: "日语手帖 · N4 与 N3",
  description:
    "N4 和 N3 各十二周。每天一页：语法、词汇、汉字、跟读和小测。页面顶部切换级别，两级进度分开记在这台手机上。",
  applicationName: "四級手帖",
  appleWebApp: {
    capable: true,
    title: "四級手帖",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#314e7a",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-dvh bg-[#1a2230]">
        <ProgressProvider>
          <SiteFrame>{children}</SiteFrame>
        </ProgressProvider>
      </body>
    </html>
  );
}
