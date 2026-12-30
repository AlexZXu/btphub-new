import { redirect } from "next/navigation";
import AwaitingApproval from "@/components/AwaitingApproval";
import PortalPage from "@/components/PortalPage";
import { getOpenHours, getProviderRoster, getViewer } from "@/lib/data";
import { today } from "@/lib/time";
import FindBabysitter from "./FindBabysitter";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export default async function CustomerFindPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await getViewer();
  if (!viewer?.customer) redirect("/login");
  if (viewer.customer.status !== "active") return <AwaitingApproval who="customer" status={viewer.customer.status} />;

  const query = await searchParams;
  const pick = (key: string, shape: RegExp) => {
    const value = query[key];
    return typeof value === "string" && shape.test(value) ? value : null;
  };
  const date = pick("date", DATE);

  const roster = await getProviderRoster(String(viewer.customer.neighborhood._id));
  const slotsByProvider = await getOpenHours(roster.map((p) => p.id), today(), today(60));

  return (
    <PortalPage title="Find a sitter">
      <FindBabysitter
        // A new search in the URL starts the form over.
        key={JSON.stringify(query)}
        roster={roster}
        slotsByProvider={slotsByProvider}
        initial={date ? { date, start: pick("start", TIME), end: pick("end", TIME) } : null}
      />
    </PortalPage>
  );
}
