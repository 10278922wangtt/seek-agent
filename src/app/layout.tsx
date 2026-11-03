import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Noto_Sans_SC, Shippori_Mincho } from "next/font/google";
import "./globals.css";
import { SiteFrame } from "@/components/site-frame";
import { ProgressProvider } from "@/lib/progress";

const sans = Noto_Sans_SC({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto",
  fallback: ["PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "WenQuanYi Micro Hei", "sans-serif"],
});

const mincho = Shippori_Mincho({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mincho",
  fallback: ["Songti SC", "Noto Serif CJK JP", "Yu Mincho", "WenQuanYi Micro Hei", "serif"],
});

export const metadata: Metadata = {
  title: "四級手帖 · 日语 N4 十二周",
  description:
    "从 N5 走到 JLPT N4 的十二周计划。每天一页：语法、词汇、汉字、跟读和小测。进度记在这台浏览器里。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className={`${sans.variable} ${mincho.variable} h-full antialiased`}>
      <body className="min-h-full">
        <ProgressProvider>
          <SiteFrame>{children}</SiteFrame>
        </ProgressProvider>
      </body>
    </html>
  );
}
