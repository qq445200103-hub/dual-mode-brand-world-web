import type { Metadata } from "next";
import { DesignTestHome } from "@/components/home/DesignTestHome";

export const metadata: Metadata = {
  title: "小茶灵首页设计测试｜工作与生活",
  description: "小茶灵工作与生活双入口的独立设计测试版本。",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignTestPage() {
  return <DesignTestHome />;
}
