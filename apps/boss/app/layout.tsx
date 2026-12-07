import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "小茶灵 AI 老板工作台",
  description: "一支每天主动上班、主动汇报、主动寻找客户的 AI 员工团队。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
