import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { DemoStoreProvider } from "@/store/useDemoStore";
import type { AppTab } from "@/types";

const routeTabs: Record<string, AppTab> = {
  life: "life",
  "check-in": "today",
  "tea-seedling": "garden",
  "tea-house": "teahouse",
  work: "work",
  tea: "tea",
  today: "today",
  garden: "garden",
  knowledge: "knowledge",
  teahouse: "teahouse",
  community: "teahouse",
  profile: "profile",
};

export function generateStaticParams() {
  return Object.keys(routeTabs).map((tab) => ({ tab }));
}

export default async function CompanionPage({
  params,
}: {
  params: Promise<{ tab: string }>;
}) {
  const { tab } = await params;
  const initialTab = routeTabs[tab];

  if (!initialTab) notFound();

  return (
    <DemoStoreProvider initialTab={initialTab}>
      <AppShell />
    </DemoStoreProvider>
  );
}
