import type { Metadata } from "next";
import { SocialTeahouseApp } from "@/components/social-teahouse/social-teahouse-app";

export const metadata: Metadata = {
  title: "社交茶馆 | 小茶灵",
  description: "和茶友交换健康生活灵感，让每一次打卡都有人回应。",
};

export default function SocialTeahousePage() {
  return <SocialTeahouseApp />;
}
