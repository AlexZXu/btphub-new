import { redirect } from "next/navigation";
import PortalPage from "@/components/PortalPage";
import Tabs from "@/components/Tabs";
import { getAvailabilityRules, getViewer } from "@/lib/data";
import AvailabilitiesManager from "./AvailabilitiesManager";

const TABS = [
  { key: "recurring", label: "Every week" },
  { key: "oneTime", label: "One time" },
  { key: "exclusion", label: "Time off" },
];

export default async function ProviderAvailabilitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer?.provider) redirect("/login");
  const { tab = "recurring" } = await searchParams;
  const active = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rules = await getAvailabilityRules(String(viewer.provider._id));

  return (
    <PortalPage title="Availability">
      <Tabs tabs={TABS} selected={active.key} basePath="/home/provider/availabilities" />
      <AvailabilitiesManager
        kind={active.key as "recurring" | "oneTime" | "exclusion"}
        rules={rules.filter((r) => r.kind === active.key)}
      />
    </PortalPage>
  );
}
