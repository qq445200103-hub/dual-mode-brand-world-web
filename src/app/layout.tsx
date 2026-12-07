import type { Metadata, Viewport } from "next";
import "./globals.css";
import "../components/home/home.css";

export const metadata: Metadata = {
  title: "小茶灵｜工作与生活",
  description: "小茶灵工作与生活双入口：进入 BOSS AI 工作项目，或开始茶苗健康打卡。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#e3e5ce",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
