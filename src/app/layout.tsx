import type { Metadata } from "next";
import { Inter, Noto_Serif_SC, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const notoSerif = Noto_Serif_SC({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MarkFlow — 让写作回归流动",
  description:
    "MarkFlow 不只是一个编辑器。它是为专注而生的写作空间——分屏预览、一键导出、自动保存，让工具隐身，让文字成为唯一的主角。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} ${notoSerif.variable} ${jetbrainsMono.variable}`}
      data-theme="light"
    >
      <body>{children}</body>
    </html>
  );
}
