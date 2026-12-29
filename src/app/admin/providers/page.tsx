export const dynamic = "force-dynamic";

import { listProvidersAdmin, listStates, requireAdmin } from "@/lib/data";
import AdminProviders from "./AdminProviders";

export default async function AdminProvidersPage() {
  await requireAdmin();
  const [providers, states] = await Promise.all([listProvidersAdmin(), listStates()]);
  return <AdminProviders providers={providers} states={states.map((s) => ({ code: s.code }))} />;
}
