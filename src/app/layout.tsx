import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Manrope, Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm",
});

const notoSans = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans",
});

const notoSerif = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-noto-serif",
});

export const metadata: Metadata = {
  title: "DeepSeek Agent",
  description: "可连接 DeepSeek 的工具调用 Agent，含演示模式与操作说明。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} ${notoSans.variable} ${notoSerif.variable} antialiased`}
        style={
          {
            "--font-display":
              "var(--font-fraunces), var(--font-noto-serif), serif",
            "--font-body": "var(--font-manrope), var(--font-noto-sans), sans-serif",
            "--font-mono": "var(--font-ibm), ui-monospace, monospace",
          } as React.CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
